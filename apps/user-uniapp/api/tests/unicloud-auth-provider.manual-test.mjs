import assert from 'node:assert/strict'

import {
  ApiErrorCode
} from '../core/api-error.js'

import {
  AuthSession
} from '../core/auth-session.js'

import {
  UniCloudAuthProvider
} from '../providers/unicloud-auth-provider.js'

function createMemoryStorage() {
  const data = new Map()

  return {
    get(key) {
      return data.get(key)
    },

    set(key, value) {
      data.set(key, value)
    },

    remove(key) {
      data.delete(key)
    }
  }
}

async function testLoginAndLogout() {
  const session = new AuthSession({
    storage: createMemoryStorage()
  })

  let codeCallCount = 0
  let cloudCallCount = 0
  let receivedCode = ''

  const provider = new UniCloudAuthProvider({
    session,

    async getWeixinCode() {
      codeCallCount += 1
      return 'test-weixin-code'
    },

    async loginByWeixin(code) {
      cloudCallCount += 1
      receivedCode = code

      return {
        errCode: 0,
        newToken: {
          token: 'test-access-token',
          tokenExpired: Date.now() + 60 * 60 * 1000
        }
      }
    }
  })

  const snapshot = await provider.login()

  assert.equal(codeCallCount, 1)
  assert.equal(cloudCallCount, 1)
  assert.equal(receivedCode, 'test-weixin-code')
  assert.equal(session.getAccessToken(), 'test-access-token')
  assert.equal(snapshot.hasToken, true)
  assert.equal(snapshot.usable, true)
  assert.equal(snapshot.profile, null)

  provider.logout()

  assert.equal(session.hasToken(), false)
  assert.equal(session.getExpiresAt(), 0)
  assert.equal(session.getProfile(), null)
}

async function testInvalidLoginResponse() {
  const session = new AuthSession({
    storage: createMemoryStorage()
  })

  const provider = new UniCloudAuthProvider({
    session,
    getWeixinCode: async () => 'test-code',
    loginByWeixin: async () => ({ errCode: 0 })
  })

  await assert.rejects(
    () => provider.login(),
    (error) => {
      assert.equal(error.code, ApiErrorCode.SYSTEM_ERROR)
      assert.equal(error.message, '登录响应中缺少有效Token')
      return true
    }
  )

  assert.equal(session.hasToken(), false)
}

async function testExpiredErrorNormalization() {
  const session = new AuthSession({
    storage: createMemoryStorage()
  })

  const provider = new UniCloudAuthProvider({
    session,
    getWeixinCode: async () => 'test-code',
    loginByWeixin: async () => {
      throw {
        errCode: 'uni-id-token-expired',
        errMsg: 'Token已过期'
      }
    }
  })

  await assert.rejects(
    () => provider.login(),
    (error) => {
      assert.equal(error.code, ApiErrorCode.AUTH_EXPIRED)
      assert.equal(error.rawCode, 'uni-id-token-expired')
      assert.equal(error.retryable, true)
      return true
    }
  )
}

async function run() {
  const tests = [
    ['假登录与退出清理', testLoginAndLogout],
    ['缺少Token的异常响应', testInvalidLoginResponse],
    ['过期错误统一转换', testExpiredErrorNormalization]
  ]

  for (const [name, test] of tests) {
    await test()
    console.log(`PASS ${name}`)
  }

  console.log(`PASS 共 ${tests.length} 项鉴权Provider测试通过`)
}

run().catch((error) => {
  console.error('FAIL 鉴权Provider测试失败')
  console.error(error)
  process.exitCode = 1
})
