<template>
	<view class="profile-edit-page">
		<view class="page-header">
			<view class="status-safe"></view>
			<view class="header-bar">
				<view class="back-button" hover-class="control-pressed" @tap="goBack">
					<image src="/static/orders/icons/back.png" mode="aspectFit" />
				</view>
				<text class="page-title">个人信息</text>
				<view class="capsule-safe"></view>
			</view>
		</view>

		<view class="page-content">
			<view class="avatar-card">
				<button class="avatar-wrap" hover-class="control-pressed" open-type="chooseAvatar"
					@chooseavatar="handleChooseAvatar">
					<image class="avatar-image" :src="avatarUrl || '/static/profile/avatar.png'" mode="aspectFill" />
					<view class="avatar-edit">
						<image src="/static/ui-icons/edit.png" mode="aspectFit" />
					</view>
				</button>
				<text class="avatar-tip">点击更换头像</text>
			</view>

			<view class="info-card">
				<view class="info-row">
					<text class="info-label">昵称</text>
					<view class="nickname-field">
						<input type="nickname" class="nickname-input" v-model.trim="nickname" maxlength="20" />
						<view class="clear-button" @click="clearModel('nickname')">×</view>
					</view>
				</view>
				<view class="info-row">
					<text class="info-label">电话号码</text>
					<view class="nickname-field">
						<input class="nickname-input" v-model.trim="mobile" maxlength="11" />
						<view class="clear-button" @click="clearModel('mobile')">×</view>
					</view>
				</view>
				<!-- <view class="info-row phone-row" hover-class="row-pressed">
					<text class="info-label">电话号码</text>
					<view class="phone-value">
						<button class="mobile-button" open-type="getPhoneNumber" @getphonenumber="handleGetPhoneNumber">
							{{ mobileBound ? '手机号已绑定' : '授权微信手机号' }}
						</button>
						<image src="/static/profile/icons/chevron.png" mode="aspectFit" />
					</view>
				</view> -->
			</view>
			<!-- <view class="security-tip">
				<image src="/static/ui-icons/shield.png" mode="aspectFit" />
				<text>更换电话号码需通过短信验证码验证</text>
			</view> -->
		</view>

		<view class="save-area">
			<button class="save-button" hover-class="save-button-pressed" @tap="doSave">保存</button>
		</view>
	</view>
</template>

<script>
export default {
	name: 'ProfileEditPage',
	data() {
		return {
			avatarUrl: null,
			avatarChooseFlag:false, //手动选择头像
			nickname: '',
			mobile: null,
		}
	},
	onLoad() {
			let myProfile=  uni.getStorageSync('myProfile').profile || uni.getStorageSync('myProfile');
			this.avatarUrl = myProfile.avatar_url;
			this.avatarChooseFlag = false;
			this.nickname = myProfile.nickname;
			this.mobile = myProfile.mobile_masked;
	},
	methods: {
		handleChooseAvatar(avatar) {
			this.avatarChooseFlag = true;
			this.avatarUrl = avatar.detail.avatarUrl || null;
		},
		clearModel(code){
			this[code] = '';
		},
		async doSave() {
			const avatarUrl = typeof this.avatarUrl === 'string'
				? this.avatarUrl.trim()
				: ''

			if (!avatarUrl) {
				uni.showToast({
					title: '请选择头像',
					icon: 'none'
				})
				return false
			}
			if(!this.nickname){
				uni.showToast({
					title: '请选择昵称',
					icon: 'none'
				})
				return false
			}
			if(!this.mobile){
				uni.showToast({
					title: '请输入电话号码',
					icon: 'none'
				})
				return false
			}


			// 默认沿用 onLoad 读取到的已上传头像，只有重新选择时才上传。
			let realImageUrl = avatarUrl
			if (this.avatarChooseFlag) {
				try {
					realImageUrl = await this.updateRealImageUrl(avatarUrl)
					if (!realImageUrl) {
						throw new Error('未获取到上传后的头像地址')
					}
					this.avatarChooseFlag = false
				} catch (error) {
					uni.showToast({
						title: error.errMsg || error.message || '头像上传失败',
						icon: 'none'
					})
					return false
				}
			}

			const userCo = uniCloud.importObject('user-co', {
				customUI: true
			})
			let param = {
				nickname: this.nickname,
				avatarUrl: realImageUrl,
				mobile: this.mobile
			}
			let myProfile = await userCo.updateMyProfile(param);
			if (myProfile.errMsg) {
				uni.showToast({
					title: myProfile.errMsg || '用户信息保存失败',
					icon: myProfile.errCode === 0?'success':'none'
				})
			}
			if(myProfile.errCode === 0){
				uni.setStorageSync('myProfile',myProfile);
				uni.reLaunch({
					url:'/pages/profile/index'
				});
			}

		},
		/**
		 * 上传实体的图片路径
		 * @param img
		 */
		async updateRealImageUrl(url) {
			return new Promise(async(resolve,reject)=>{
				uni.showLoading({
					title: '保存头像实体路径中'
				})
			try {
				let savedAvatarUrl = JSON.parse(JSON.stringify(url))
				const isTemporaryAvatar =
					savedAvatarUrl.startsWith('wxfile://') ||
					savedAvatarUrl.startsWith('http://tmp/') ||
					savedAvatarUrl.startsWith('https://tmp/')

				// 新选择的微信临时头像需要先上传
				if (isTemporaryAvatar) {
					const currentUser = uniCloud.getCurrentUserInfo()
					const uid = currentUser.uid || 'anonymous'

					const uploadResult = await uniCloud.uploadFile({
						filePath: savedAvatarUrl,
						cloudPath: `user/avatar/${uid}-${Date.now()}.jpg`
					})
					if(!uploadResult.success) reject({"errorMsg":'保存失败：实体路径为获取'})
					savedAvatarUrl = uploadResult.fileID
					resolve(savedAvatarUrl)
				}
			} catch (error) {
				console.error('保存失败：', error)
				reject({"errorMsg":'保存失败：'+error})
			}
			})
		},
		goBack() {
			uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/profile/index' }) })
		}
		// async handleGetPhoneNumber(event) {
		// 	console.log('mobile=====>', event)

		// 	const uniIdCo = uniCloud.importObject('uni-id-co', {
		// 		customUI: true
		// 	})
		// 	console.log('uniIdCo===>',uniIdCo)

		// 	const {user_id:userCode} = uni.getStorageSync('myProfile');
		// 	console.log('userCode====>',userCode)

		// 	const { code, errMsg } = event.detail || {}
		// 	// 用户可能拒绝授权
		// 	if (errMsg !== 'getPhoneNumber:ok' || !code) {
		// 		uni.showToast({
		// 			title: '未授权手机号',
		// 			icon: 'none'
		// 		})
		// 		return
		// 	}

		// 	uni.showLoading({
		// 		title: '绑定中'
		// 	})

		// 	try {
		// 		const result = await uniIdCo.bindMobileByMpWeixin({
		// 			code:loginResult.code
		// 		})

		// 		console.log('result=====>', result)

		// 		this.mobileBound = true

		// 		// 如果接口返回了新 Token，需要更新本地 Token
		// 		if (result.newToken) {
		// 			uni.setStorageSync(
		// 				'uni_id_token',
		// 				result.newToken.token
		// 			)

		// 			uni.setStorageSync(
		// 				'uni_id_token_expired',
		// 				result.newToken.tokenExpired
		// 			)
		// 		}

		// 		uni.showToast({
		// 			title: '绑定成功',
		// 			icon: 'success'
		// 		})
		// 	} catch (error) {
		// 		console.error('绑定手机号失败：', error)

		// 		uni.showToast({
		// 			title: error.errMsg || error.message || '绑定失败',
		// 			icon: 'none'
		// 		})
		// 	} finally {
		// 		uni.hideLoading()
		// 	}
		// },

	}
}
</script>

<style scoped>
.profile-edit-page {
	min-height: 100vh;
	box-sizing: border-box;
	overflow: hidden;
	color: #121b2e;
	background: #f9f9ff;
	font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

.page-header {
	position: relative;
	z-index: 10;
	background: #f9f9ff;
}

.status-safe {
	height: var(--status-bar-height);
	min-height: 40rpx;
}

.header-bar {
	position: relative;
	height: 96rpx;
	padding: 0 24rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.back-button,
.capsule-safe {
	width: 88rpx;
	height: 80rpx;
	display: flex;
	align-items: center;
	justify-content: center;
}

.back-button image {
	width: 36rpx;
	height: 36rpx;
	background: transparent;
}

.page-title {
	position: absolute;
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
	font-size: 36rpx;
	font-weight: 800;
	letter-spacing: 1rpx;
}

.page-content {
	padding: 24rpx 32rpx 220rpx;
	box-sizing: border-box;
}

.avatar-card,
.info-card {
	border: 2rpx solid #edf0ff;
	border-radius: 28rpx;
	background: #ffffff;
	box-shadow: 0 16rpx 48rpx rgba(23, 32, 51, 0.055);
}

.avatar-card {
	height: 310rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-direction: column;
}

.avatar-wrap {
	position: relative;
	width: 160rpx;
	height: 160rpx;
	border-radius: 50%;
	overflow: visible;
	outline: 0rpx;
	border: 0rpx;
	padding: 0rpx;
}

.avatar-wrap:after {
	border: 0rpx;
}

.avatar-image {
	width: 160rpx;
	height: 160rpx;
	box-sizing: border-box;
	border: 5rpx solid #ffffff;
	border-radius: 50%;
	background: #f1f3ff;
	box-shadow: 0 8rpx 24rpx rgba(23, 32, 51, 0.1);
}

.avatar-edit {
	position: absolute;
	right: -4rpx;
	bottom: 2rpx;
	width: 54rpx;
	height: 54rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	border: 4rpx solid #ffffff;
	border-radius: 50%;
	background: #ff6b3d;
	box-shadow: 0 5rpx 12rpx rgba(174, 50, 3, 0.22);
}

.avatar-edit image {
	width: 27rpx;
	height: 27rpx;
	filter: brightness(0) invert(1);
	background: transparent;
}

.avatar-tip {
	margin-top: 22rpx;
	color: #59413a;
	font-size: 25rpx;
	font-weight: 500;
}

.info-card {
	margin-top: 24rpx;
	padding: 0 30rpx;
	overflow: hidden;
}

.info-row {
	height: 116rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
	box-sizing: border-box;
}

.info-row:first-child {
	border-bottom: 2rpx solid #edf0ff;
}

.info-label {
	width: 170rpx;
	flex: 0 0 170rpx;
	font-size: 29rpx;
	font-weight: 700;
}

.nickname-field {
	min-width: 0;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: flex-end;
}

.nickname-input {
	width: 300rpx;
	height: 80rpx;
	color: #121b2e;
	font-size: 28rpx;
	text-align: right;
}

.clear-button {
	width: 38rpx;
	height: 38rpx;
	margin-left: 14rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	color: #ffffff;
	background: #a79a96;
	font-size: 30rpx;
	font-weight: 400;
	line-height: 1;
}

.phone-value {
	min-width: 0;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: flex-end;
	color: #59413a;
	font-size: 28rpx;
}

.phone-value image {
	width: 25rpx;
	height: 25rpx;
	margin-left: 18rpx;
	background: transparent;
}

.security-tip {
	margin-top: 25rpx;
	padding: 0 14rpx;
	display: flex;
	align-items: center;
	color: #6d5a54;
	font-size: 24rpx;
}

.security-tip image {
	width: 30rpx;
	height: 30rpx;
	margin-right: 12rpx;
	background: transparent;
}

.save-area {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 20;
	padding: 24rpx 32rpx calc(24rpx + env(safe-area-inset-bottom));
	box-sizing: border-box;
	background: rgba(255, 255, 255, 0.98);
	box-shadow: 0 -12rpx 36rpx rgba(23, 32, 51, 0.06);
}

.save-button {
	height: 96rpx;
	margin: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	border: 0;
	border-radius: 48rpx;
	color: #ffffff;
	background: #ff6b3d;
	box-shadow: 0 10rpx 24rpx rgba(174, 50, 3, 0.22);
	font-size: 30rpx;
	font-weight: 800;
}

.save-button::after {
	border: 0;
}

.control-pressed,
.row-pressed {
	background: #f1f3ff;
}

.control-pressed {
	transform: scale(0.96);
}

.save-button-pressed {
	transform: scale(0.985);
	background: #e65631;
}

@media (max-width: 375px) {

	.page-content,
	.save-area {
		padding-right: 24rpx;
		padding-left: 24rpx;
	}

	.info-card {
		padding: 0 26rpx;
	}

	.info-label {
		width: 150rpx;
		flex-basis: 150rpx;
	}
}
</style>
