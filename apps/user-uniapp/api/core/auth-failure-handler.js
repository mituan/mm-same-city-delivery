/**
 * 鉴权失败处理器
 */

import {
  ApiErrorCode
} from './api-error.js'

const LOGIN_PAGE = 'pages/auth/login/index'

let redirectingToLogin = false

function getCurrentRoute() {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]

  return currentPage?.route || ''
}

function relaunchLogin(reason) {
  return new Promise((resolve, reject) => {
    const query = reason
      ? `?reason=${encodeURIComponent(reason)}`
      : ''

    uni.reLaunch({
      url: `/${LOGIN_PAGE}${query}`,

      success() {
        resolve()
      },

      fail(error) {
        redirectingToLogin = false
        reject(error)
      }
    })
  })
}

/**
 * AuthExecutor统一调用的鉴权失败处理器。
 */
export async function handleAuthFailure(error) {
  const currentRoute = getCurrentRoute()

  // 已经在登录页，不重复跳转
  if (currentRoute === LOGIN_PAGE) {
    return
  }

  // 多个并发请求只允许一个请求触发跳转
  if (redirectingToLogin) {
    return
  }

  redirectingToLogin = true

  if (
    error.code === ApiErrorCode.ACCOUNT_DISABLED
  ) {
    await new Promise((resolve) => {
      uni.showModal({
        title: '账号不可用',
        content: error.message || '当前账号已被禁用',
        showCancel: false,
        confirmText: '我知道了',
        complete: resolve
      })
    })

    await relaunchLogin('account-disabled')
    return
  }

  if (
    error.code === ApiErrorCode.AUTH_REQUIRED
  ) {
    await relaunchLogin('login-required')
    return
  }

  if (
    error.code === ApiErrorCode.AUTH_EXPIRED
  ) {
    await relaunchLogin('session-expired')
    return
  }

  // 未识别的情况释放跳转锁
  redirectingToLogin = false
}

/**
 * 登录成功后释放跳转锁。
 */
export function resetAuthRedirectLock() {
  redirectingToLogin = false
}

export function isRedirectingToLogin() {
  return redirectingToLogin
}
