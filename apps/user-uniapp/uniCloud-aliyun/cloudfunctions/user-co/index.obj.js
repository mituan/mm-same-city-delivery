'use strict'

const uniIdCommon = require('uni-id-common')

const db = uniCloud.database()
const userProfiles = db.collection('app-user-profiles')

function maskMobile(mobile) {
  return `${mobile.slice(0, 3)}****${mobile.slice(-4)}`
}

/**
 * 校验当前用户登录状态
 *
 * 不接收客户端传来的 user_id，
 * UID 只能从经过校验的 Token 中取得。
 */
async function requireLogin(cloudObject) {
  const token = cloudObject.getUniIdToken()

  if (!token) {
    throw {
      errCode: 'TOKEN_REQUIRED',
      errMsg: '请先登录'
    }
  }

  const uniId = uniIdCommon.createInstance({
    clientInfo: cloudObject.getClientInfo()
  })

  const tokenResult = await uniId.checkToken(token)

  if (tokenResult.errCode) {
    throw {
      errCode: tokenResult.errCode,
      errMsg: tokenResult.errMsg || '登录状态已失效'
    }
  }

  const result = {
    uid: tokenResult.uid,
    newToken: null
  }

  // Token 临近过期时，checkToken 可能返回新 Token
  if (tokenResult.token && tokenResult.tokenExpired) {
    result.newToken = {
      token: tokenResult.token,
      tokenExpired: tokenResult.tokenExpired
    }
  }

  return result
}

module.exports = {
  /**
   * 查询当前用户资料。
   *
   * 如果业务资料不存在，则自动创建一条。
   */
  async getMyProfile() {
    const auth = await requireLogin(this)

    const queryResult = await userProfiles
      .where({
        user_id: auth.uid
      })
      .limit(1)
      .get()

    let profile = queryResult.data[0]

    if (!profile) {
      const now = Date.now()

      const profileData = {
        user_id: auth.uid,
        nickname: '',
        avatar_url: '',
        mobile_masked: '',
        real_name_status: 'UNVERIFIED',
        status: 'ACTIVE',
        last_login_at: now,
        created_at: now,
        updated_at: now
      }

      const createResult = await userProfiles.add(profileData)

      profile = {
        _id: createResult.id,
        ...profileData
      }
    }

    const response = {
      errCode: 0,
      errMsg: '获取用户资料成功',
      profile
    }

    if (auth.newToken) {
      response.newToken = auth.newToken
    }

    return response
  },

  /**
   * 更新当前用户昵称、头像和手机号展示信息。
   *
   * avatarUrl 应该是头像上传后得到的 fileID，
   * 不能传 wxfile:// 或 http://tmp/ 临时地址。
   */
  async updateMyProfile(params = {}) {
    const auth = await requireLogin(this)

    const nickname =
      typeof params.nickname === 'string'
        ? params.nickname.trim()
        : ''

    const avatarUrl =
      typeof params.avatarUrl === 'string'
        ? params.avatarUrl.trim()
        : ''

    const mobile =
      typeof params.mobile === 'string'
        ? params.mobile.trim()
        : ''

    if (!nickname) {
      throw {
        errCode: 'NICKNAME_REQUIRED',
        errMsg: '请输入昵称'
      }
    }

    if (nickname.length > 40) {
      throw {
        errCode: 'NICKNAME_TOO_LONG',
        errMsg: '昵称不能超过40个字符'
      }
    }

    if (!avatarUrl) {
      throw {
        errCode: 'AVATAR_REQUIRED',
        errMsg: '请上传头像'
      }
    }

    if (!mobile) {
      throw {
        errCode: 'MOBILE_REQUIRED',
        errMsg: '请输入手机号码'
      }
    }

    if (!/^1[3-9]\d{9}$/.test(mobile)) {
      throw {
        errCode: 'MOBILE_INVALID',
        errMsg: '请输入正确的11位手机号码'
      }
    }

    // 禁止将微信本地临时路径保存到数据库
    if (
      avatarUrl.startsWith('wxfile://') ||
      avatarUrl.startsWith('http://tmp/') ||
      avatarUrl.startsWith('https://tmp/')
    ) {
      throw {
        errCode: 'AVATAR_NOT_UPLOADED',
        errMsg: '请先将头像上传到云存储'
      }
    }

    const queryResult = await userProfiles
      .where({
        user_id: auth.uid
      })
      .limit(1)
      .get()

    const profile = queryResult.data[0]

    if (!profile) {
      throw {
        errCode: 'PROFILE_NOT_FOUND',
        errMsg: '用户资料不存在，请先调用 getMyProfile'
      }
    }

    if (profile.status !== 'ACTIVE') {
      throw {
        errCode: 'ACCOUNT_DISABLED',
        errMsg: '当前账号不可修改资料'
      }
    }

    await userProfiles
      .doc(profile._id)
      .update({
        nickname,
        avatar_url: avatarUrl,
        mobile_masked: maskMobile(mobile),
        updated_at: Date.now()
      })

    const updatedResult = await userProfiles
      .doc(profile._id)
      .get()

    const response = {
      errCode: 0,
      errMsg: '用户资料保存成功',
      profile: updatedResult.data[0]
    }

    if (auth.newToken) {
      response.newToken = auth.newToken
    }

    return response
  }
}
