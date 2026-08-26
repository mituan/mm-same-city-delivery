/**
 * 客户端会话管理器
 *
 * 只负责：
 * 1. 读取和保存Token
 * 2. 判断Token是否即将过期
 * 3. 读取和保存用户资料
 * 4. 清理本地登录状态
 */

export const AuthStorageKey = Object.freeze({
  ACCESS_TOKEN: 'uni_id_token',
  EXPIRES_AT: 'uni_id_token_expired',
  REFRESH_TOKEN: 'auth_refresh_token',
  PROFILE: 'myProfile'
})

const DEFAULT_EXPIRY_SKEW = 30 * 1000

const defaultStorage = {
  get(key) {
    return uni.getStorageSync(key)
  },

  set(key, value) {
    uni.setStorageSync(key, value)
  },

  remove(key) {
    uni.removeStorageSync(key)
  }
}

/**
 * 统一时间戳为毫秒。
 *
 * uni-id一般返回毫秒时间戳；
 * 部分NestJS接口可能返回秒级时间戳。
 */
function normalizeExpiresAt(value) {
  const timestamp = Number(value)

  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return 0
  }

  // 小于 10^12 通常可以认为是秒级时间戳
  if (timestamp < 1e12) {
    return timestamp * 1000
  }

  return timestamp
}

/**
 * 兼容目前项目中两种资料缓存结构：
 *
 * 1. { nickname, avatar_url }
 * 2. { errCode: 0, profile: { nickname, avatar_url } }
 */
function normalizeProfile(value) {
  if (!value || typeof value !== 'object') {
    return null
  }

  if (
    value.profile &&
    typeof value.profile === 'object'
  ) {
    return value.profile
  }

  return value
}

export class AuthSession {
  constructor(options = {}) {
    this.storage = options.storage || defaultStorage
    this.now = options.now || (() => Date.now())
  }

  getAccessToken() {
    const token = this.storage.get(
      AuthStorageKey.ACCESS_TOKEN
    )

    return typeof token === 'string' ? token : ''
  }

  getRefreshToken() {
    const token = this.storage.get(
      AuthStorageKey.REFRESH_TOKEN
    )

    return typeof token === 'string' ? token : ''
  }

  getExpiresAt() {
    return normalizeExpiresAt(
      this.storage.get(AuthStorageKey.EXPIRES_AT)
    )
  }

  getProfile() {
    return normalizeProfile(
      this.storage.get(AuthStorageKey.PROFILE)
    )
  }

  hasToken() {
    return Boolean(this.getAccessToken())
  }

  /**
   * 判断当前会话是否可用。
   *
   * 默认提前30秒认为Token不可用，
   * 避免“页面判断未过期，但请求到达服务器时已经过期”。
   */
  hasUsableSession(skewMs = DEFAULT_EXPIRY_SKEW) {
    const token = this.getAccessToken()
    const expiresAt = this.getExpiresAt()
    const safeSkew = Math.max(0, Number(skewMs) || 0)

    return (
      Boolean(token) &&
      expiresAt > this.now() + safeSkew
    )
  }

  isExpired(skewMs = DEFAULT_EXPIRY_SKEW) {
    return !this.hasUsableSession(skewMs)
  }

  getRemainingTime() {
    const expiresAt = this.getExpiresAt()

    if (!expiresAt) {
      return 0
    }

    return Math.max(0, expiresAt - this.now())
  }

  saveSession(session = {}) {
    const {
      accessToken,
      expiresAt,
      refreshToken
    } = session

    if (
      typeof accessToken !== 'string' ||
      !accessToken.trim()
    ) {
      throw new TypeError('accessToken不能为空')
    }

    const normalizedExpiresAt =
      normalizeExpiresAt(expiresAt)

    if (!normalizedExpiresAt) {
      throw new TypeError('expiresAt必须是有效时间戳')
    }

    this.storage.set(
      AuthStorageKey.ACCESS_TOKEN,
      accessToken
    )

    this.storage.set(
      AuthStorageKey.EXPIRES_AT,
      normalizedExpiresAt
    )

    if (
      typeof refreshToken === 'string' &&
      refreshToken
    ) {
      this.storage.set(
        AuthStorageKey.REFRESH_TOKEN,
        refreshToken
      )
    }

    if (
      Object.prototype.hasOwnProperty.call(
        session,
        'profile'
      )
    ) {
      this.saveProfile(session.profile)
    }
  }

  saveNewToken(newToken = {}) {
    const token = newToken.token
    const expiresAt = normalizeExpiresAt(
      newToken.tokenExpired
    )

    if (
      typeof token !== 'string' ||
      !token.trim() ||
      !expiresAt
    ) {
      return false
    }

    // 防止并发请求中较旧的响应覆盖较新的 Token
    if (expiresAt <= this.getExpiresAt()) {
      return false
    }

    this.saveSession({
      accessToken: token,
      expiresAt
    })

    return true
  }

  saveProfile(profile) {
    const normalizedProfile = normalizeProfile(profile)

    if (!normalizedProfile) {
      this.storage.remove(AuthStorageKey.PROFILE)
      return
    }

    this.storage.set(
      AuthStorageKey.PROFILE,
      normalizedProfile
    )
  }

  clear() {
    this.storage.remove(AuthStorageKey.ACCESS_TOKEN)
    this.storage.remove(AuthStorageKey.EXPIRES_AT)
    this.storage.remove(AuthStorageKey.REFRESH_TOKEN)
    this.storage.remove(AuthStorageKey.PROFILE)

    // 清除项目旧的模拟登录缓存
    this.storage.remove('demo_auth_session')
    this.storage.remove('user_info')
  }

  /**
   * 调试用，不返回完整Token，避免日志泄露。
   */
  getSnapshot() {
    return {
      hasToken: this.hasToken(),
      expiresAt: this.getExpiresAt(),
      remainingTime: this.getRemainingTime(),
      usable: this.hasUsableSession(),
      profile: this.getProfile()
    }
  }
}

export const authSession = new AuthSession()
