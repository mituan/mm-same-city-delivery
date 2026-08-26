import {
  unicloudAuthProvider
} from '../providers/unicloud-auth-provider.js'

/**
 * 将同一时间发生的多个会话续期请求合并为一个请求。
 *
 * 本类只负责并发控制：
 * - 不判断错误类型
 * - 不清理会话
 * - 不跳转登录页
 * - 不重试业务请求
 */
export class AuthRenewalLock {
  constructor(options = {}) {
    const provider = options.provider || unicloudAuthProvider

    if (
      !provider ||
      typeof provider.renewSession !== 'function'
    ) {
      throw new TypeError(
        'AuthRenewalLock需要提供renewSession方法的provider'
      )
    }

    this.provider = provider
    this.pendingRenewal = null
  }

  isRenewing() {
    return Boolean(this.pendingRenewal)
  }

  renewSession() {
    if (this.pendingRenewal) {
      return this.pendingRenewal
    }

    // 放到Promise微任务中执行，确保provider同步抛错时也会转为拒绝态。
    const renewal = Promise.resolve().then(() => {
      return this.provider.renewSession()
    })

    this.pendingRenewal = renewal

    const release = () => {
      // 只释放当前任务，避免未来替换任务时被旧任务误清理。
      if (this.pendingRenewal === renewal) {
        this.pendingRenewal = null
      }
    }

    // 同时处理成功和失败，且不创建未处理的拒绝Promise。
    renewal.then(release, release)

    return renewal
  }
}

export const authRenewalLock = new AuthRenewalLock()
