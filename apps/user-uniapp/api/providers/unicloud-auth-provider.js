/**
 * 定义统一接口
 */

/**
 * uniCloud 鉴权提供者
 *
 * 负责：
 * 1. 通过 uni.login 获取微信临时 code
 * 2. 调用 uni-id-co.loginByWeixin
 * 3. 把登录结果保存到 AuthSession
 *
 * 不负责：
 * 1. 请求重试
 * 2. 并发续期锁
 * 3. 页面跳转
 * 4. 用户协议检查
 * 5. 用户资料查询
 */

import {
  ApiError,
  ApiErrorCode
} from '../core/api-error.js'

import {
  normalizeApiError
} from '../core/error-normalizer.js'

import {
  authSession
} from '../core/auth-session.js'

function getDefaultWeixinCode() {
  return new Promise((resolve, reject) => {
    uni.login({
      provider: 'weixin',

      success(result) {
        if (!result.code) {
          reject(
            new ApiError(
              ApiErrorCode.SYSTEM_ERROR,
              '未获取到微信登录凭证',
              {
                raw: result
              }
            )
          )
          return
        }

        resolve(result.code)
      },

      fail(error) {
        reject(error)
      }
    })
  })
}

async function defaultLoginByWeixin(code) {
  const uniIdCo = uniCloud.importObject(
    'uni-id-co',
    {
      customUI: true
    }
  )

  return uniIdCo.loginByWeixin({
    code
  })
}

function extractSession(loginResult) {
  const tokenInfo = loginResult?.newToken

  if (
    !tokenInfo ||
    typeof tokenInfo.token !== 'string' ||
    !tokenInfo.token ||
    !tokenInfo.tokenExpired
  ) {
    throw new ApiError(
      ApiErrorCode.SYSTEM_ERROR,
      '登录响应中缺少有效Token',
      {
        raw: loginResult
      }
    )
  }

  return {
    accessToken: tokenInfo.token,
    expiresAt: tokenInfo.tokenExpired
  }
}

export class UniCloudAuthProvider {
  constructor(options = {}) {
    this.session = options.session || authSession

    // 允许注入测试实现，测试时不调用真实微信和云端
    this.getWeixinCode =
      options.getWeixinCode || getDefaultWeixinCode

    this.loginByWeixin =
      options.loginByWeixin || defaultLoginByWeixin
  }

  async login() {
    try {
      const code = await this.getWeixinCode()
      const loginResult = await this.loginByWeixin(code)
      const sessionData = extractSession(loginResult)
      this.session.saveSession(sessionData)
      return this.session.getSnapshot()
    } catch (error) {
      throw normalizeApiError(error)
    }
  }

  async renewSession() {
    return this.login()
  }

  logout() {
    this.session.clear()
  }
}

export const unicloudAuthProvider = new UniCloudAuthProvider()
