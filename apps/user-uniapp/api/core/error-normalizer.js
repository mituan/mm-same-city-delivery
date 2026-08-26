
import {
  ApiError,
  ApiErrorCode,
  isApiError
} from './api-error.js'

const EXPIRED_CODES = new Set([
  'uni-id-token-expired',
  'uni-id-check-token-failed',
  'AUTH_TOKEN_EXPIRED',
  'AUTH_TOKEN_INVALID'
])

const REQUIRED_CODES = new Set([
  'TOKEN_REQUIRED',
  'AUTH_REQUIRED',
  'UNAUTHORIZED'
])

const DISABLED_CODES = new Set([
  'uni-id-account-banned',
  'uni-id-account-closed',
  'ACCOUNT_DISABLED',
  'ACCOUNT_CLOSED'
])

function getRawCode(error) {
  return (
    error?.errCode ||
    error?.detail?.errCode ||
    error?.data?.code ||
    error?.response?.data?.code ||
    ''
  )
}

function getStatus(error) {
  return Number(
    error?.status ||
    error?.statusCode ||
    error?.response?.status ||
    error?.response?.statusCode ||
    0
  )
}

function getMessage(error, fallback) {
  return (
    error?.errMsg ||
    error?.message ||
    error?.detail?.errMsg ||
    error?.data?.message ||
    error?.response?.data?.message ||
    fallback
  )
}

function isNetworkError(error) {
  const message = getMessage(error, '').toLowerCase()

  return (
    message.includes('request:fail') ||
    message.includes('network') ||
    message.includes('timeout') ||
    message.includes('网络')
  )
}

/**
 * 文件负责把不同后端的错误转换成 ApiError
 * 将error类型进行分流
 */
export function normalizeApiError(error) {
  if (isApiError(error)) {
    return error
  }

  const rawCode = getRawCode(error)
  const status = getStatus(error)

  if (REQUIRED_CODES.has(rawCode)) {
    return new ApiError(
      ApiErrorCode.AUTH_REQUIRED,
      getMessage(error, '请先登录'),
      {
        status,
        rawCode,
        raw: error
      }
    )
  }

  if (status === 401 || EXPIRED_CODES.has(rawCode)) {
    return new ApiError(
      ApiErrorCode.AUTH_EXPIRED,
      getMessage(error, '登录状态已过期'),
      {
        status: status || 401,
        rawCode,
        retryable: true,
        raw: error
      }
    )
  }

  if (DISABLED_CODES.has(rawCode)) {
    return new ApiError(
      ApiErrorCode.ACCOUNT_DISABLED,
      getMessage(error, '当前账号不可用'),
      {
        status,
        rawCode,
        raw: error
      }
    )
  }

  if (status === 403) {
    return new ApiError(
      ApiErrorCode.FORBIDDEN,
      getMessage(error, '没有操作权限'),
      {
        status,
        rawCode,
        raw: error
      }
    )
  }

  if (isNetworkError(error)) {
    return new ApiError(
      ApiErrorCode.NETWORK_ERROR,
      '网络异常，请检查网络后重试',
      {
        status,
        rawCode,
        retryable: true,
        raw: error
      }
    )
  }

  if (status >= 500) {
    return new ApiError(
      ApiErrorCode.SYSTEM_ERROR,
      getMessage(error, '服务暂时不可用'),
      {
        status,
        rawCode,
        retryable: true,
        raw: error
      }
    )
  }

  if (rawCode) {
    return new ApiError(
      ApiErrorCode.BUSINESS_ERROR,
      getMessage(error, '操作失败'),
      {
        status,
        rawCode,
        raw: error
      }
    )
  }

  return new ApiError(
    ApiErrorCode.UNKNOWN_ERROR,
    getMessage(error, '未知错误'),
    {
      status,
      rawCode,
      raw: error
    }
  )
}
