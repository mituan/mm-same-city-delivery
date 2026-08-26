/**
 * 实现鉴权执行器
 */
import {
  ApiError,
  ApiErrorCode,
  isAuthError
} from './api-error.js'

import {
  normalizeApiError
} from './error-normalizer.js'

import {
  authSession
} from './auth-session.js'

import {
  authRenewalLock
} from './auth-renewal-lock.js'

export class AuthExecutor {
  constructor(options = {}) {
    this.session = options.session || authSession

    this.renewalLock =
      options.renewalLock || authRenewalLock

    this.onAuthFailure =
      options.onAuthFailure || (() => {})
  }

  /**
   * 后续可以在App.vue中设置统一失效处理。
   */
  setAuthFailureHandler(handler) {
	  console.log("实现鉴权执行器1setAuthFailureHandler===》",handler)
    this.onAuthFailure =
      typeof handler === 'function'
        ? handler
        : () => {}
  }

  /**
   * 执行需要鉴权的业务请求。
   *
   * operation必须是函数，不能是已经执行的Promise。
   */
  async execute(operation, options = {}) {
	    console.log("实现鉴权执行器2execute===》",operation,'options===》', options)
    if (typeof operation !== 'function') {
      throw new TypeError(
        'AuthExecutor.execute的第一个参数必须是函数'
      )
    }

    const requiresAuth =
      options.requiresAuth !== false

    const retryOnAuthExpired =
      options.retryOnAuthExpired !== false

    let renewalAttempted = false

    /*
     * 请求发出前先检查本地会话。
     */
    if (
      requiresAuth &&
      !this.session.hasUsableSession()
    ) {
      /*
       * 完全没有Token，说明用户尚未登录。
       * 不执行微信静默续期，直接进入未登录处理。
       */
      if (!this.session.hasToken()) {
        const error = new ApiError(
          ApiErrorCode.AUTH_REQUIRED,
          '请先登录'
        )

        await this.handleAuthFailure(error)

        throw error
      }

      /*
       * 本地存在Token，但已经过期或即将过期，
       * 先尝试恢复会话。
       */
      await this.renewOrThrow()
      renewalAttempted = true
    }

    try {
      // return await operation()
	  return await this.runOperation(operation)
    } catch (rawError) {
      const error = normalizeApiError(rawError)

      /*
       * 账号封禁不是Token续期问题。
       * 直接结束登录状态，不要反复重新登录。
       */
      if (
        error.code === ApiErrorCode.ACCOUNT_DISABLED
      ) {
        await this.handleAuthFailure(error)
        throw error
      }

      /*
       * 普通业务错误、网络错误、403、500等，
       * 不进入Token续期流程。
       */
      if (
        !requiresAuth ||
        !isAuthError(error)
      ) {
        throw error
      }

      /*
       * 如果不允许重试，直接退出鉴权流程。
       */
      if (!retryOnAuthExpired) {
        await this.handleAuthFailure(error)
        throw error
      }

      /*
       * 本次业务请求已经续期过一次，
       * 服务端仍然返回Token错误。
       *
       * 禁止继续续期，防止无限循环。
       */
      if (renewalAttempted) {
        await this.handleAuthFailure(error)
        throw error
      }

      /*
       * 第一次遇到服务端Token错误，
       * 使用单次续期锁恢复会话。
       */
      await this.renewOrThrow()
      renewalAttempted = true

      /*
       * 续期成功后，只重试原请求一次。
       */
      try {
        // return await operation()
		return await this.runOperation(operation)
      } catch (retryRawError) {
        const retryError =
          normalizeApiError(retryRawError)

        /*
         * 重试后仍然是认证错误，结束会话。
         */
        if (
          isAuthError(retryError) ||
          retryError.code ===
            ApiErrorCode.ACCOUNT_DISABLED
        ) {
          await this.handleAuthFailure(retryError)
        }

        throw retryError
      }
    }
  }

  /**
   * 通过单次续期锁恢复会话。
   */
  async renewOrThrow() {
    try {
      return await this.renewalLock.renewSession()
    } catch (rawError) {
      const error = normalizeApiError(rawError)

      /*
       * 如果续期本身确认账号失效、禁用，
       * 才清理会话。
       *
       * 网络错误时不清Token，
       * 避免用户暂时断网就被强制退出。
       */
      if (
        isAuthError(error) ||
        error.code === ApiErrorCode.ACCOUNT_DISABLED
      ) {
        await this.handleAuthFailure(error)
      }

      throw error
    }
  }

  /**
   * 统一处理不可恢复的认证失败。
   */
  async handleAuthFailure(error) {
    this.session.clear()

    await Promise.resolve(
      this.onAuthFailure(error)
    )
  }

/**
 * 发现newToken 返回本地保存
 * @param {Object} operation
 */
  async runOperation(operation) {
    const result = await operation()

    if (
      result &&
      typeof result === 'object' &&
      result.newToken
    ) {
      this.session.saveNewToken(
        result.newToken
      )
    }

    return result
  }
}

export const authExecutor = new AuthExecutor()
