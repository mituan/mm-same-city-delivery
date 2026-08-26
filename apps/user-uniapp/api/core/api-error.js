/**
 * 客户端统一错误类型
 */

export const ApiErrorCode = Object.freeze({
  AUTH_REQUIRED: 'AUTH_REQUIRED',
  AUTH_EXPIRED: 'AUTH_EXPIRED',
  ACCOUNT_DISABLED: 'ACCOUNT_DISABLED',
  FORBIDDEN: 'FORBIDDEN',
  NETWORK_ERROR: 'NETWORK_ERROR',
  BUSINESS_ERROR: 'BUSINESS_ERROR',
  SYSTEM_ERROR: 'SYSTEM_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
})

export class ApiError extends Error {
  constructor(code, message, options = {}) {
    super(message || code)

    this.name = 'ApiError'
    this.code = code
    this.status = options.status || null
    this.rawCode = options.rawCode || ''
    this.retryable = Boolean(options.retryable)
    this.raw = options.raw || null
  }
}

export function isApiError(error) {
  return error instanceof ApiError
}

export function isAuthError(error) {
  return (
    error instanceof ApiError &&
    (
      error.code === ApiErrorCode.AUTH_REQUIRED ||
      error.code === ApiErrorCode.AUTH_EXPIRED
    )
  )
}
