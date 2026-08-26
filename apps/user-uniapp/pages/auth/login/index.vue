<template>
	<view class="login-page">
		<view class="top-safe" />
		<view class="login-header">
			<view class="back-button" hover-class="button-pressed" @tap="goBack">
				<image src="/static/orders/icons/back.png" mode="aspectFit" />
			</view>
			<text>登录 / 注册</text>
			<view class="header-holder" />
		</view>
		<view>
			<scroll-view class="login-scroll" scroll-y :show-scrollbar="false">
				<view class="login-content">
					<view class="hero">
						<view class="hero-glow glow-one" />
						<view class="hero-glow glow-two" />
						<image src="/static/home/send-illustration.png" mode="aspectFit" />
						<text class="brand-title">同城快送</text>
						<text class="brand-desc">一键下单，专人直送</text>
					</view>

					<view class="login-card">
						<text class="form-title">手机号快捷登录</text>
						<text class="form-desc">未注册的手机号验证后将自动创建账号</text>

						<view class="input-group" :class="{ focused: focusField === 'phone', error: phoneError }">
							<text class="country-code">+86</text>
							<view class="input-divider" />
							<input v-model.trim="phone" type="number" maxlength="11" placeholder="请输入手机号"
								@focus="focusField = 'phone'" @blur="validatePhone" @input="clearPhoneError" />
							<image v-if="phoneValid" class="valid-icon" src="/static/profile/icons/verified.png"
								mode="aspectFit" />
						</view>
						<text v-if="phoneError" class="field-error">{{ phoneError }}</text>

						<view class="input-group code-group"
							:class="{ focused: focusField === 'code', error: codeError }">
							<input v-model.trim="code" type="number" maxlength="6" placeholder="请输入 6 位验证码"
								@focus="focusField = 'code'" @blur="focusField = ''" @input="codeError = ''" />
							<button class="code-button" :class="{ disabled: !phoneValid || sending || countdown > 0 }"
								:disabled="!phoneValid || sending || countdown > 0" @tap="sendCode">
								{{ codeButtonText }}
							</button>
						</view>
						<text v-if="codeError" class="field-error">{{ codeError }}</text>

						<view class="agreement" @tap="agreed = !agreed">
							<view class="agreement-box" :class="{ checked: agreed }">
								<text v-if="agreed">✓</text>
							</view>
							<view class="agreement-copy">
								<text>我已阅读并同意</text>
								<text @tap.stop="openDocument('用户协议')">《用户协议》</text>
								<text>和</text>
								<text @tap.stop="openDocument('隐私政策')">《隐私政策》</text>
							</view>
						</view>

						<button class="login-button" :class="{ disabled: !canSubmit }"
							hover-class="login-button-pressed" @tap="submitLogin">
							{{ submitting ? '正在登录…' : '登录' }}
						</button>

						<view class="divider">
							<view />
							<text>其他登录方式</text>
							<view />
						</view>

						<button class="wechat-button" hover-class="wechat-button-pressed" @tap="wechatLogin">
							<image src="/static/ui-icons/wechat.png" mode="aspectFit" />
							<text>微信快捷登录</text>
						</button>
					</view>

					<view class="security-tip">
						<image src="/static/ui-icons/shield.png" mode="aspectFit" />
						<text>手机号仅用于账号验证和配送联系，我们会严格保护你的个人信息。</text>
					</view>
				</view>
			</scroll-view>
		</view>
	</view>
</template>

<script>
import { unicloudAuthProvider } from '../../../api/providers/unicloud-auth-provider';
import { authSession, AuthSession } from '../../../api/core/auth-session';
import { resetAuthRedirectLock } from '../../../api/core/auth-failure-handler';
import { userApi } from '../../../api/module/user-api';
import { authExecutor } from '../../../api/core/auth-executor';
export default {
	data() {
		return {
			phone: '',
			code: '',
			agreed: false,
			focusField: '',
			phoneError: '',
			codeError: '',
			sending: false,
			submitting: false,
			countdown: 0,
			timer: null
		}
	},
	computed: {
		phoneValid() {
			return /^1\d{10}$/.test(this.phone)
		},
		canSubmit() {
			return this.phoneValid && /^\d{6}$/.test(this.code) && this.agreed && !this.submitting
		},
		codeButtonText() {
			if (this.sending) return '发送中…'
			if (this.countdown > 0) return this.countdown + 's'
			return '获取验证码'
		}
	},
	onLoad(options) {
		console.log('登录options======》', options)
		const reason = options.reason

		if (reason === 'session-expired') {
			uni.showToast({
				title: '登录状态已过期，请重新登录',
				icon: 'none'
			})
		}

		if (reason === 'account-disabled') {
			// 可以展示账号禁用说明
			uni.showToast({
				title: '账号已被禁用，请联系客服进行解绑',
				icon: 'none'
			})
		}
	},
	onUnload() {
		this.clearTimer()
	},
	onShow() {
		if (!authSession.hasUsableSession()) {
			return
		}
		const profile = authSession.getProfile() || {};
		uni.reLaunch({
			url: profile.mobile_masked ? '/pages/home/index' : '/pages/profile/index'
		})
	},
	methods: {
		goBack() {
			uni.navigateBack({
				fail: () => uni.switchTab({ url: '/pages/profile/index' })
			})
		},
		clearPhoneError() {
			this.phoneError = ''
		},
		validatePhone() {
			this.focusField = ''
			if (this.phone && !this.phoneValid) this.phoneError = '请输入正确的 11 位手机号'
			return this.phoneValid
		},
		clearTimer() {
			if (this.timer) clearInterval(this.timer)
			this.timer = null
		},
		startCountdown() {
			this.countdown = 60
			this.clearTimer()
			this.timer = setInterval(() => {
				if (this.countdown > 1) {
					this.countdown -= 1
					return
				}
				this.countdown = 0
				this.clearTimer()
			}, 1000)
		},
		sendCode() {
			if (!this.validatePhone() || this.sending || this.countdown > 0) return
			this.sending = true
			setTimeout(() => {
				this.sending = false
				this.startCountdown()
				uni.showToast({
					title: '开发环境验证码：123456',
					icon: 'none',
					duration: 2500
				})
			}, 450)
		},
		submitLogin() {
			if (!this.phoneValid) {
				this.phoneError = '请输入正确的 11 位手机号'
				return
			}
			if (!/^\d{6}$/.test(this.code)) {
				this.codeError = '请输入 6 位验证码'
				return
			}
			if (!this.agreed) {
				uni.showToast({ title: '请先同意用户协议和隐私政策', icon: 'none' })
				return
			}
			if (this.code !== '123456') {
				this.codeError = '开发环境请输入验证码 123456'
				return
			}
			if (this.submitting) return

			this.submitting = true
			setTimeout(() => {
				this.submitting = false
				uni.setStorageSync('demo_auth_session', {
					mobileMasked: this.phone.slice(0, 3) + '****' + this.phone.slice(7),
					loginAt: Date.now()
				})
				uni.setStorageSync('user_info', {
					mobile: this.phone.slice(0, 3) + '****' + this.phone.slice(7)
				})
				uni.showToast({ title: '登录成功', icon: 'success' })
				setTimeout(() => uni.switchTab({ url: '/pages/profile/index' }), 350)
			}, 500)
		},
		// async getWeixinCode() {
		// 	return new Promise((resolve, reject) => {
		// 		uni.login({
		// 			provider: 'weixin',
		// 			success: resolve,
		// 			fail: reject
		// 		})
		// 	})
		// },
		async wechatLogin() {
			if (!this.agreed) {
				uni.showToast({ title: '请先同意用户协议和隐私政策', icon: 'none' })
				return
			}
			if (this.submitting) return

			this.submitting = true;
			let loginSucceeded = false;

			try {
				// 1. 微信登录并自动保存 Token
				const loginInfo = await unicloudAuthProvider.login();
				console.log('loginInfo====>', loginInfo)
				loginSucceeded = true
				// 2. 登录完成，释放鉴权跳转锁
				resetAuthRedirectLock()

				// 3. 获取并缓存业务用户资料，首次进入自动新增一条
				const profileResult = await userApi.getMyProfile();
				console.log('profileResult===>', profileResult)
				const profile = profileResult?.profile || authSession.getProfile() || {}
				const profileCompleted = Boolean(profile.nickname) && Boolean(profile.avatar_url) && Boolean(profile.mobile_masked)
				uni.showToast({
					title: '登录成功',
					icon: 'success'
				})
				setTimeout(() => {
					uni.switchTab({
						url: profileCompleted
							? '/pages/home/index'
							: '/pages/profile/index'
					})
				}, 500)

			} catch (error) {
				console.error(loginSucceeded ? '用户资料加载失败：' : '微信登录失败：', error)
				uni.showToast({
					title: error.message || (loginSucceeded ? '用户资料加载失败' : '微信登录失败'),
					icon: 'none'
				})
			} finally {
				this.submitting = false
			}



			// try {
			// 	const loginResult = await this.getWeixinCode()

			// 	if (!loginResult.code) {
			// 		throw new Error('未获取到微信登录凭证')
			// 	}

			// 	const uniIdCo = uniCloud.importObject('uni-id-co', {
			// 		customUI: true
			// 	})

			// 	const result = await uniIdCo.loginByWeixin({
			// 		code: loginResult.code
			// 	})

			// 	// uni.setStorageSync('uni_id_token', result.newToken.token)
			// 	// uni.setStorageSync(
			// 	// 	'uni_id_token_expired',
			// 	// 	result.newToken.tokenExpired
			// 	// )


			// 	const myProfile = await this.getMyProfile();
			// 	// uni.setStorageSync('myProfile',myProfile)
			// 	const profileCompleted = Boolean(myProfile.nickname) && Boolean(myProfile.avatar_url)

			// 	uni.showToast({
			// 		title: '登录成功',
			// 		icon: 'success'
			// 	})

			// 	setTimeout(() => {
			// 		if (!profileCompleted) {
			// 			uni.switchTab({
			// 				url: '/pages/profile/index'
			// 			})
			// 		} else {
			// 			uni.switchTab({
			// 				url: '/pages/home/index'
			// 			})
			// 		}

			// 	}, 500)

			// 	resetAuthRedirectLock();// 释放跳转锁
			// 	// uni.reLaunch({
			// 	//   url: '/pages/home/index'
			// 	// })
			// } catch (error) {
			// 	console.error('微信登录失败：', error)

			// 	uni.showToast({
			// 		title: error.errMsg || error.message || '微信登录失败',
			// 		icon: 'none'
			// 	})
			// }
		},

		// 获取云函数，进行用户业务资料（查询和新增）
		// async getMyProfile() {
		// 	const result = await userApi.getMyProfile();
		// 	return result.profile
		// },
		openDocument(title) {
			uni.showToast({ title: title + '页面待接入', icon: 'none' })
		}
	}
}
</script>

<style scoped>
.login-page {
	height: 100vh;
	overflow: hidden;
	color: #172033;
	background: linear-gradient(180deg, #fff3ee 0, #f9f9ff 38%, #f9f9ff 100%);
	font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif
}


.top-safe {
	height: var(--status-bar-height);
	min-height: 40rpx
}

.login-header {
	height: 96rpx;
	padding: 0 24rpx;
	display: flex;
	align-items: center;
	justify-content: space-between
}

.login-header>text {
	font-size: 34rpx;
	font-weight: 800
}

.back-button,
.header-holder {
	width: 80rpx;
	height: 80rpx;
	display: flex;
	align-items: center;
	justify-content: center
}

.back-button image {
	width: 38rpx;
	height: 38rpx;
	background: transparent
}

.button-pressed {
	border-radius: 50%;
	background: #f0e9e7
}

.login-scroll {
	height: calc(100vh - var(--status-bar-height) - 96rpx)
}

.login-content {
	padding: 0 32rpx calc(50rpx + env(safe-area-inset-bottom))
}

.hero {
	position: relative;
	height: 390rpx;
	display: flex;
	align-items: center;
	flex-direction: column;
	overflow: hidden
}

.hero>image {
	position: relative;
	z-index: 2;
	width: 235rpx;
	height: 235rpx;
	background: transparent
}

.brand-title {
	position: relative;
	z-index: 2;
	margin-top: -5rpx;
	font-size: 45rpx;
	font-weight: 900;
	letter-spacing: 3rpx
}

.brand-desc {
	position: relative;
	z-index: 2;
	margin-top: 10rpx;
	color: #795e56;
	font-size: 24rpx
}

.hero-glow {
	position: absolute;
	border-radius: 50%;
	filter: blur(2rpx)
}

.glow-one {
	top: 10rpx;
	left: 96rpx;
	width: 240rpx;
	height: 240rpx;
	background: rgba(255, 168, 61, .16)
}

.glow-two {
	top: 75rpx;
	right: 75rpx;
	width: 200rpx;
	height: 200rpx;
	background: rgba(108, 128, 224, .13)
}

.login-card {
	padding: 36rpx 32rpx;
	border: 2rpx solid #e6e9f8;
	border-radius: 30rpx;
	background: rgba(255, 255, 255, .96);
	box-shadow: 0 20rpx 55rpx rgba(45, 38, 73, .09)
}

.form-title {
	display: block;
	font-size: 34rpx;
	font-weight: 800
}

.form-desc {
	display: block;
	margin-top: 9rpx;
	color: #8d7169;
	font-size: 22rpx
}

.input-group {
	height: 102rpx;
	margin-top: 30rpx;
	padding: 0 24rpx;
	display: flex;
	align-items: center;
	border: 3rpx solid #e2e7f7;
	border-radius: 19rpx;
	box-sizing: border-box;
	background: #fafbff;
	transition: border-color .2s
}

.input-group.focused {
	border-color: #ff6b3d;
	background: #fff
}

.input-group.error {
	border-color: #df4c4c
}

.country-code {
	font-size: 27rpx;
	font-weight: 700
}

.input-divider {
	width: 2rpx;
	height: 37rpx;
	margin: 0 20rpx;
	background: #d9deef
}

.input-group input {
	min-width: 0;
	height: 96rpx;
	flex: 1;
	font-size: 27rpx
}

.valid-icon {
	width: 32rpx;
	height: 36rpx;
	background: transparent
}

.field-error {
	display: block;
	margin: 10rpx 4rpx 0;
	color: #c33434;
	font-size: 21rpx
}

.code-group {
	margin-top: 20rpx
}

.code-button {
	min-width: 180rpx;
	height: 68rpx;
	margin: 0;
	padding: 0 18rpx;
	border: 0;
	border-radius: 35rpx;
	color: #ae3203;
	background: #fff0ec;
	font-size: 23rpx;
	font-weight: 700;
	line-height: 68rpx
}

.code-button::after {
	border: 0
}

.code-button.disabled {
	color: #a99d99;
	background: #f0f1f7
}

.agreement {
	margin-top: 25rpx;
	display: flex;
	align-items: flex-start
}

.agreement-box {
	width: 32rpx;
	height: 32rpx;
	flex: 0 0 32rpx;
	margin-top: 2rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 3rpx solid #b8b0ae;
	border-radius: 8rpx;
	box-sizing: border-box;
	color: #fff;
	font-size: 20rpx
}

.agreement-box.checked {
	border-color: #ff6b3d;
	background: #ff6b3d
}

.agreement-copy {
	margin-left: 13rpx;
	display: flex;
	flex-wrap: wrap;
	color: #7b6963;
	font-size: 21rpx;
	line-height: 1.6
}

.agreement-copy text:nth-child(2),
.agreement-copy text:nth-child(4) {
	color: #d34c24
}

.login-button {
	width: 100%;
	height: 92rpx;
	margin-top: 29rpx;
	border: 0;
	border-radius: 48rpx;
	color: #fff;
	background: linear-gradient(135deg, #ff7b52, #ff5e32);
	box-shadow: 0 13rpx 27rpx rgba(255, 94, 50, .23);
	font-size: 29rpx;
	font-weight: 800
}

.login-button::after {
	border: 0
}

.login-button.disabled {
	opacity: .45;
	box-shadow: none
}

.login-button-pressed {
	opacity: .82;
	transform: scale(.985)
}

.divider {
	margin: 31rpx 0 24rpx;
	display: flex;
	align-items: center;
	gap: 15rpx;
	color: #9b8c87;
	font-size: 21rpx
}

.divider view {
	height: 2rpx;
	flex: 1;
	background: #e3e6f2
}

.wechat-button {
	width: 100%;
	height: 86rpx;
	margin: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 2rpx solid #dce3ef;
	border-radius: 45rpx;
	color: #355247;
	background: #fff;
	font-size: 26rpx;
	font-weight: 700
}

.wechat-button::after {
	border: 0
}

.wechat-button image {
	width: 44rpx;
	height: 44rpx;
	margin-right: 13rpx;
	background: transparent
}

.wechat-button-pressed {
	background: #edf8f1;
	transform: scale(.985)
}

.security-tip {
	margin: 23rpx 12rpx 0;
	display: flex;
	align-items: flex-start;
	justify-content: center;
	gap: 12rpx;
	color: #708078;
	font-size: 20rpx;
	line-height: 1.5
}

.security-tip image {
	width: 31rpx;
	height: 31rpx;
	flex: 0 0 31rpx;
	background: transparent
}

@media(max-width:375px) {
	.login-content {
		padding-left: 24rpx;
		padding-right: 24rpx
	}

	.login-card {
		padding-left: 25rpx;
		padding-right: 25rpx
	}

	.hero {
		height: 360rpx
	}

	.hero>image {
		width: 215rpx;
		height: 215rpx
	}
}
</style>
