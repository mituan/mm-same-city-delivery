'use strict'

const uniIdCommon = require('uni-id-common')

const db = uniCloud.database()
const userProfiles =
  db.collection('app-user-profiles')

function throwAuthError(errCode, errMsg) {
  throw {
    errCode,
    errMsg
  }
}

/**
 * 第一层：验证登录身份。
 *
 * 只负责：
 * 1. 获取Token
 * 2. 校验Token
 * 3. 返回可信uid
 * 4. 返回uni-id续发的新Token
 */
async function requireLogin(cloudObject) {
  const token = cloudObject.getUniIdToken()

  if (!token) {
    throwAuthError(
      'TOKEN_REQUIRED',
      '请先登录'
    )
  }

  const uniId = uniIdCommon.createInstance({
    clientInfo: cloudObject.getClientInfo()
  })

  const tokenResult =
    await uniId.checkToken(token)

  if (
    !tokenResult ||
    tokenResult.errCode
  ) {
    throwAuthError(
      tokenResult?.errCode ||
        'uni-id-check-token-failed',
      tokenResult?.errMsg ||
        '登录状态已失效'
    )
  }

  if (!tokenResult.uid) {
    throwAuthError(
      'uni-id-check-token-failed',
      '未获取到有效用户身份'
    )
  }

  return {
    uid: tokenResult.uid,

    newToken:
      tokenResult.token &&
      tokenResult.tokenExpired
        ? {
            token: tokenResult.token,
            tokenExpired:
              tokenResult.tokenExpired
          }
        : null
  }
}

/**
 * 查询业务用户资料。
 */
async function findUserProfile(uid) {
  const result = await userProfiles
    .where({
      user_id: uid
    })
    .limit(1)
    .get()

  return result.data[0] || null
}

/**
 * 检查业务用户状态。
 */
function assertActiveProfile(profile) {
  if (!profile) {
    throwAuthError(
      'PROFILE_NOT_FOUND',
      '用户业务资料不存在'
    )
  }

  if (profile.status === 'DISABLED') {
    throwAuthError(
      'ACCOUNT_DISABLED',
      '当前账号已被禁用'
    )
  }

  if (profile.status === 'CANCELLED') {
    throwAuthError(
      'ACCOUNT_CLOSED',
      '当前账号已注销'
    )
  }

  if (profile.status !== 'ACTIVE') {
    throwAuthError(
      'ACCOUNT_DISABLED',
      '当前账号不可用'
    )
  }
}

/**
 * 第二层：验证平台业务账号。
 *
 * 适用于地址、订单、支付、售后等业务接口。
 */
async function requireActiveUser(
  cloudObject,
  options = {}
) {
  const auth =
    await requireLogin(cloudObject)

  const profile =
    await findUserProfile(auth.uid)

  assertActiveProfile(profile)

  if (
    options.requireRealName === true &&
    profile.real_name_status !== 'VERIFIED'
  ) {
    throwAuthError(
      'REAL_NAME_REQUIRED',
      '请先完成实名认证'
    )
  }

  return {
    ...auth,
    profile
  }
}

/**
 * 将uni-id自动续发的Token附加到响应。
 */
function withNewToken(response, auth) {
  if (!auth?.newToken) {
    return response
  }

  return {
    ...response,
    newToken: auth.newToken
  }
}

module.exports = {
  requireLogin,
  requireActiveUser,
  assertActiveProfile,
  findUserProfile,
  withNewToken
}
