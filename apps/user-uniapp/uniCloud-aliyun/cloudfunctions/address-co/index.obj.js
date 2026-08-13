'use strict'

/**
 * address-co 用户地址云对象
 *
 * 需要完成的职责：
 * 1. 校验 uni-id 登录状态，user_id 只取自可信 Token。
 * 2. 校验和规范化客户端参数，拒绝非法手机号、坐标和标签。
 * 3. 在云端加密真实手机号，并单独生成脱敏手机号。
 * 4. 新增地址；第一条地址自动成为默认地址。
 * 5. 查询当前用户的地址列表，不向列表返回手机号密文或明文。
 * 6. 查询地址详情，仅向地址所有者返回解密后的联系人手机号。
 * 7. 修改地址，并在位置变化后清除已过期的服务范围校验结果。
 * 8. 软删除地址；删除默认地址后自动选择另一条地址作为默认地址。
 * 9. 设置默认地址，并取消当前用户其他地址的默认状态。
 * 10. 所有详情、修改和删除操作同时校验 _id 与当前 uid，防止越权。
 *
 * 部署前必须为 address-co 配置云函数环境变量：
 * ADDRESS_PHONE_ENCRYPTION_KEY=<至少32个字符的随机密钥>
 *
 * 可使用以下命令生成密钥：openssl rand -hex 32
 * 不要把真实密钥硬编码或提交到 Git。
 */

const crypto = require('crypto')
const uniIdCommon = require('uni-id-common')

const db = uniCloud.database()
const dbCmd = db.command
const addresses = db.collection('app-user-addresses')

const VALID_TAGS = ['HOME', 'COMPANY', 'SCHOOL', 'OTHER']
const PHONE_PATTERN = /^1[3-9]\d{9}$/

function throwBusinessError(errCode, errMsg) {
  throw { errCode, errMsg }
}

function cleanString(value, maxLength, fieldName, required = false) {
  const result = typeof value === 'string' ? value.trim() : ''

  if (required && !result) {
    throwBusinessError(`${fieldName.toUpperCase()}_REQUIRED`, `${fieldName}不能为空`)
  }

  if (result.length > maxLength) {
    throwBusinessError(`${fieldName.toUpperCase()}_TOO_LONG`, `${fieldName}长度不能超过${maxLength}个字符`)
  }

  return result
}

function normalizeId(addressId) {
  const result = typeof addressId === 'string' ? addressId.trim() : ''
  if (!result) throwBusinessError('ADDRESS_ID_REQUIRED', '缺少地址ID')
  if (result.length > 128) throwBusinessError('ADDRESS_ID_INVALID', '地址ID不正确')
  return result
}

function normalizeCoordinate(value, type) {
  const result = Number(value)
  const isLongitude = type === 'longitude'
  const min = isLongitude ? -180 : -90
  const max = isLongitude ? 180 : 90

  if (!Number.isFinite(result) || result < min || result > max) {
    throwBusinessError('LOCATION_INVALID', '地址坐标不正确')
  }

  return result
}

function normalizeTag(value) {
  const tag = typeof value === 'string' ? value.trim().toUpperCase() : 'OTHER'
  if (!VALID_TAGS.includes(tag)) {
    throwBusinessError('ADDRESS_TAG_INVALID', '地址标签不正确')
  }
  return tag
}

function normalizePhone(value, required = true) {
  const phone = typeof value === 'string' ? value.trim() : ''
  if (!phone && !required) return ''
  if (!PHONE_PATTERN.test(phone)) {
    throwBusinessError('CONTACT_PHONE_INVALID', '请输入正确的11位手机号码')
  }
  return phone
}

function maskPhone(phone) {
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`
}

function getEncryptionKey() {
  const secret = String(process.env.ADDRESS_PHONE_ENCRYPTION_KEY || '').trim()

  if (secret.length < 32) {
    throwBusinessError(
      'ADDRESS_ENCRYPTION_KEY_MISSING',
      'address-co未配置手机号加密密钥'
    )
  }

  return crypto.createHash('sha256').update(secret, 'utf8').digest()
}

function encryptPhone(phone) {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv)
  const encrypted = Buffer.concat([
    cipher.update(phone, 'utf8'),
    cipher.final()
  ])
  const authTag = cipher.getAuthTag()

  return [
    'v1',
    iv.toString('base64'),
    authTag.toString('base64'),
    encrypted.toString('base64')
  ].join(':')
}

function decryptPhone(ciphertext) {
  try {
    const [version, ivText, authTagText, encryptedText] = String(ciphertext || '').split(':')
    if (version !== 'v1' || !ivText || !authTagText || !encryptedText) {
      throw new Error('invalid ciphertext')
    }

    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      getEncryptionKey(),
      Buffer.from(ivText, 'base64')
    )
    decipher.setAuthTag(Buffer.from(authTagText, 'base64'))

    return Buffer.concat([
      decipher.update(Buffer.from(encryptedText, 'base64')),
      decipher.final()
    ]).toString('utf8')
  } catch (error) {
    if (error && error.errCode) throw error
    throwBusinessError('CONTACT_PHONE_DECRYPT_FAILED', '联系人手机号解密失败')
  }
}

async function requireLogin(cloudObject) {
  const token = cloudObject.getUniIdToken()
  if (!token) throwBusinessError('TOKEN_REQUIRED', '请先登录')

  const uniId = uniIdCommon.createInstance({
    clientInfo: cloudObject.getClientInfo()
  })
  const tokenResult = await uniId.checkToken(token)

  if (tokenResult.errCode) {
    throwBusinessError(
      tokenResult.errCode,
      tokenResult.errMsg || '登录状态已失效'
    )
  }

  return {
    uid: tokenResult.uid,
    newToken: tokenResult.token && tokenResult.tokenExpired
      ? {
          token: tokenResult.token,
          tokenExpired: tokenResult.tokenExpired
        }
      : null
  }
}

function withNewToken(response, auth) {
  if (auth.newToken) response.newToken = auth.newToken
  return response
}

function normalizeAddressInput(params = {}) {
	console.log('normalizeAddressInput=====》',params)
  const contactPhone = normalizePhone(params.contact_phone)

  return {
    contact_name: cleanString(params.contact_name, 30, '联系人', true),
    contact_phone_ciphertext: encryptPhone(contactPhone),
    contact_phone_masked: maskPhone(contactPhone),
    city_code: cleanString(params.city_code, 20, '城市代码', true),
    city_name: cleanString(params.city_name, 40, '城市名称', true),
    district_code: cleanString(params.district_code, 20, '区县代码'),
    district_name: cleanString(params.district_name, 40, '区县名称'),
    place_name: cleanString(params.place_name, 120, '地点名称', true),
    detail_address: cleanString(params.detail_address, 200, '详细地址', true),
    door_no: cleanString(params.door_no, 80, '门牌号', true),
    longitude: normalizeCoordinate(params.longitude, 'longitude'),
    latitude: normalizeCoordinate(params.latitude, 'latitude'),
    tag: normalizeTag(params.tag),
    custom_tag: cleanString(params.custom_tag, 20, '自定义标签'),
    is_default: params.is_default === true
  }
}

function publicAddress(address) {
  return {
    _id: address._id,
    contact_name: address.contact_name,
    contact_phone_masked: address.contact_phone_masked,
    city_code: address.city_code,
    city_name: address.city_name,
    district_code: address.district_code || '',
    district_name: address.district_name || '',
    place_name: address.place_name,
    detail_address: address.detail_address,
    door_no: address.door_no,
    longitude: address.longitude,
    latitude: address.latitude,
    tag: address.tag,
    custom_tag: address.custom_tag || '',
    is_default: address.is_default === true,
    serviceable: address.serviceable,
    validated_at: address.validated_at,
    created_at: address.created_at,
    updated_at: address.updated_at
  }
}

async function findOwnedAddress(uid, addressId) {
  const result = await addresses
    .where({
      _id: normalizeId(addressId),
      user_id: uid,
      deleted_at: dbCmd.exists(false)
    })
    .limit(1)
    .get()

  const address = result.data[0]
  if (!address) throwBusinessError('ADDRESS_NOT_FOUND', '地址不存在或无权操作')
  return address
}

async function clearOtherDefaults(uid, exceptAddressId = '') {
  const where = {
    user_id: uid,
    is_default: true,
    deleted_at: dbCmd.exists(false)
  }

  if (exceptAddressId) where._id = dbCmd.neq(exceptAddressId)

  await addresses.where(where).update({
    is_default: false,
    updated_at: Date.now()
  })
}

async function createAddress(cloudObject, params = {}) {
  const auth = await requireLogin(cloudObject);
  const addressData = normalizeAddressInput(params)

  const countResult = await addresses
    .where({
      user_id: auth.uid,
      deleted_at: dbCmd.exists(false)
    })
    .count()

	console.log('countAddressResult====》',countResult)

  addressData.is_default = countResult.total === 0 || addressData.is_default

  if (addressData.is_default) await clearOtherDefaults(auth.uid)

  const now = Date.now()
  const createResult = await addresses.add({
    user_id: auth.uid,
    ...addressData,
    created_at: now,
    updated_at: now
  })

  return withNewToken({
    errCode: 0,
    errMsg: '地址保存成功',
    address_id: createResult.id
  }, auth)
}

module.exports = {
  async createAddress(params = {}) {
    return createAddress(this, params)
  },

  async getMyAddresses(params = {}) {
    const auth = await requireLogin(this)
    const page = Math.max(1, Number.parseInt(params.page, 10) || 1)
    const pageSize = Math.min(100, Math.max(1, Number.parseInt(params.page_size, 10) || 20))
    const condition = {
      user_id: auth.uid,
      deleted_at: dbCmd.exists(false)
    }

    const [queryResult, countResult] = await Promise.all([
      addresses
        .where(condition)
        .orderBy('is_default', 'desc')
        .orderBy('updated_at', 'desc')
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .get(),
      addresses.where(condition).count()
    ])

    return withNewToken({
      errCode: 0,
      errMsg: '获取地址列表成功',
      addresses: queryResult.data.map(publicAddress),
      pagination: {
        page,
        page_size: pageSize,
        total: countResult.total
      }
    }, auth)
  },

  async getAddressDetail(addressId) {
    const auth = await requireLogin(this)
    const address = await findOwnedAddress(auth.uid, addressId)

    return withNewToken({
      errCode: 0,
      errMsg: '获取地址详情成功',
      address: {
        ...publicAddress(address),
        contact_phone: decryptPhone(address.contact_phone_ciphertext)
      }
    }, auth)
  },

  async updateAddress(addressId, params = {}) {
    const auth = await requireLogin(this)
    const current = await findOwnedAddress(auth.uid, addressId)
    const updateData = normalizeAddressInput(params)

    if (updateData.is_default) {
      await clearOtherDefaults(auth.uid, current._id)
    } else if (current.is_default) {
      // 默认地址不能被普通编辑操作取消，避免当前用户没有默认地址。
      updateData.is_default = true
    }

    const locationChanged =
      current.longitude !== updateData.longitude ||
      current.latitude !== updateData.latitude

    if (locationChanged) {
      updateData.serviceable = dbCmd.remove()
      updateData.validated_at = dbCmd.remove()
    }

    updateData.updated_at = Date.now()

    await addresses.doc(current._id).update(updateData)
    const updated = await findOwnedAddress(auth.uid, current._id)

    return withNewToken({
      errCode: 0,
      errMsg: '地址修改成功',
      address: publicAddress(updated)
    }, auth)
  },

  async deleteAddress(addressId) {
    const auth = await requireLogin(this)
    const current = await findOwnedAddress(auth.uid, addressId)
    const now = Date.now()

    await addresses.doc(current._id).update({
      is_default: false,
      deleted_at: now,
      updated_at: now
    })

    if (current.is_default) {
      const replacementResult = await addresses
        .where({
          user_id: auth.uid,
          deleted_at: dbCmd.exists(false)
        })
        .orderBy('updated_at', 'desc')
        .limit(1)
        .get()

      const replacement = replacementResult.data[0]
      if (replacement) {
        await addresses.doc(replacement._id).update({
          is_default: true,
          updated_at: Date.now()
        })
      }
    }

    return withNewToken({
      errCode: 0,
      errMsg: '地址删除成功'
    }, auth)
  },

  async setDefaultAddress(addressId) {
    const auth = await requireLogin(this)
    const current = await findOwnedAddress(auth.uid, addressId)

    await clearOtherDefaults(auth.uid, current._id)
    await addresses.doc(current._id).update({
      is_default: true,
      updated_at: Date.now()
    })

    return withNewToken({
      errCode: 0,
      errMsg: '默认地址设置成功'
    }, auth)
  }
}
