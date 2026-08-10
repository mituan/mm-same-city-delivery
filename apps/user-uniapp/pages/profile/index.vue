<template>
	<view class="page">
		<view class="profile-header">
			<view class="top-safe"></view>
			<view v-if="isLoggedIn" class="user-profile" @tap="showProfile">
				<image class="avatar" :src="avatarUrl||'/static/profile/avatar.png'" mode="aspectFill" />
				<view class="user-info">
					<text class="phone">{{ nickname || '点击完善用户信息' }}</text>
					<text class="phone">{{ mobile }}</text>
					<view class="verified">
						<image class="verified-image png-icon" src="/static/profile/icons/verified.png" mode="aspectFit" />
						<text>手机号已验证</text>
					</view>
				</view>
			</view>
			<view v-else class="user-profile" @tap="login">
				<view class="avatar guest">
					<image class="guest-image png-icon" src="/static/profile/icons/user.png" mode="aspectFit" />
				</view>
				<view class="user-info"><text class="phone">登录 / 注册</text><text class="login-tip">登录后查看订单和常用地址</text></view>
			</view>
		</view>

		<scroll-view class="content" scroll-y :show-scrollbar="false">
			<view class="order-panel">
				<text class="panel-title">我的订单</text>
				<view class="order-shortcuts">
					<view v-for="entry in orderEntries" :key="entry.type" class="shortcut" hover-class="item-pressed" @tap="openOrders(entry.type)">
						<view class="shortcut-icon">
							<image class="shortcut-image png-icon"
								:src="'/static/profile/icons/' + entry.icon + '.png'" mode="aspectFit" />
							<text v-if="isLoggedIn && entry.count" class="count">{{ entry.count }}</text>
						</view>
						<text class="shortcut-label">{{ entry.label }}</text>
					</view>
				</view>
			</view>

			<view v-for="(group, groupIndex) in menuGroups" :key="groupIndex" class="menu-panel">
				<view v-for="(item, index) in group" :key="item.label" class="menu-row" :class="{ bordered: index < group.length - 1 }" hover-class="item-pressed" @tap="openMenu(item)">
					<view class="menu-left">
						<image class="menu-icon png-icon"
							:src="'/static/profile/icons/' + item.icon + '.png'" mode="aspectFit" />
						<text class="menu-label">{{ item.label }}</text>
					</view>
					<image class="chevron png-icon" src="/static/profile/icons/chevron.png" mode="aspectFit" />
				</view>
			</view>

			<view v-if="isLoggedIn" class="logout" hover-class="item-pressed" @tap="confirmLogout">
				<image class="logout-icon png-icon" src="/static/profile/icons/logout.png" mode="aspectFit" />
				<text>退出登录</text>
			</view>
			<view class="scroll-spacer"></view>
		</scroll-view>

		<view class="tabbar">
			<view class="bottom-tab" @tap="switchTab('/pages/home/index')">
				<image class="nav-image png-icon" src="/static/tabbar/nav-home.png" mode="aspectFit" /><text>首页</text>
			</view>
			<view class="bottom-tab" @tap="switchTab('/pages/orders/index')">
				<image class="nav-image png-icon" src="/static/tabbar/nav-orders.png" mode="aspectFit" /><text>订单</text>
			</view>
			<view class="bottom-tab selected">
				<view class="selected-user">
					<image class="nav-image png-icon" src="/static/tabbar/nav-user-active.png" mode="aspectFit" />
					<text>我的</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'ProfilePage',
	data() {
		return {
			isLoggedIn: false,
			avatarUrl:null,
			nickname:null,
			mobile:null,
			orderEntries: [
				{ label: '全部', type: 'all', icon: 'receipt', count: 0 },
				{ label: '进行中', type: 'processing', icon: 'truck', count: 2 },
				{ label: '已完成', type: 'completed', icon: 'check', count: 0 },
				{ label: '售后', type: 'afterSale', icon: 'service', count: 0 }
			],
			menuGroups: [
				[
					{ label: '地址管理', icon: 'location' },
					{ label: '我的评价', icon: 'star' },
					{ label: '售后记录', icon: 'history' }
				],
				[
					{ label: '联系客服', icon: 'service' },
					{ label: '用户协议', icon: 'document' },
					{ label: '隐私政策', icon: 'shield' }
				]
			]
		}
	},
	onLoad() {
		let myProfile= uni.getStorageSync('myProfile').profile || uni.getStorageSync('myProfile');
		this.avatarUrl = myProfile.avatar_url;
		this.nickname = myProfile.nickname;
		this.mobile = myProfile.mobile_masked;
		console.log('onLoad======>',myProfile)
	},
	onShow() {
		uni.hideTabBar({ animation: false })
		this.isLoggedIn = Boolean(uni.getStorageSync('uni_id_token') || uni.getStorageSync('demo_auth_session'))
	},
	
	methods: {
		showProfile() { 
			uni.navigateTo({ url: '/pages/profile/edit/index' })
		},
		login() { uni.navigateTo({ url: '/pages/auth/login/index' }) },
		openOrders(type) {
			uni.setStorageSync('order_active_tab', type)
			uni.switchTab({ url: '/pages/orders/index' })
		},
		openMenu(item) {
			if (item.label === '地址管理') {
				uni.navigateTo({ url: '/pages/address/list/index' })
				return
			}
			if (item.label === '售后记录') {
				uni.navigateTo({ url: '/pages/after-sale/detail/index' })
				return
			}
			if (item.label === '我的评价') {
				uni.navigateTo({ url: '/pages/order/review/index' })
				return
			}
			uni.showToast({ title: item.label, icon: 'none' })
		},
		confirmLogout() {
			uni.showModal({
				title: '退出登录',
				content: '退出后将无法查看订单和配送进度，确定退出吗？',
				confirmColor: '#ba1a1a',
				success: result => {
					if (!result.confirm) return
					['uni_id_token', 'uni_id_token_expired', 'user_info', 'demo_auth_session','myProfile'].forEach(key => uni.removeStorageSync(key))
					this.isLoggedIn = false
					uni.showToast({ title: '已退出登录', icon: 'none' })
				}
			})
		},
		switchTab(url) { uni.switchTab({ url }) }
	}
}
</script>

<style scoped>
.page { height: 100vh; overflow: hidden; background: #f9f9ff; color: #121b2e; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; }
.png-icon { display: block; background: transparent; }
.profile-header { height: 320rpx; box-sizing: border-box; background: linear-gradient(180deg, #ffd2c8 0%, #ffece9 55%, #f9f9ff 100%); }
.top-safe { height: var(--status-bar-height); min-height: 40rpx; }
.user-profile { height: 240rpx; padding: 54rpx 32rpx 30rpx; box-sizing: border-box; display: flex; align-items: center; }
.avatar { width: 128rpx; height: 128rpx; flex: 0 0 128rpx; border: 4rpx solid #fff; border-radius: 50%; box-sizing: border-box; box-shadow: 0 3rpx 8rpx rgba(18,27,46,.06); }
.avatar.guest { background: #fff; display: flex; align-items: center; justify-content: center; }.guest-image { width: 76rpx; height: 76rpx; }
.user-info { margin-left: 31rpx; display: flex; flex-direction: column; }.phone { font-size: 42rpx; font-weight: 700; letter-spacing: 1rpx; }.verified { margin-top: 8rpx; display: flex; align-items: center; gap: 12rpx; color: #5e4a44; font-size: 26rpx; }.verified-image { width: 27rpx; height: 31rpx; }.login-tip { margin-top: 10rpx; color: #68534d; font-size: 25rpx; }
.content { height: calc(100vh - 320rpx); box-sizing: border-box; padding: 0 32rpx; }
.order-panel, .menu-panel, .logout { background: #fff; border-radius: 25rpx; box-shadow: 0 16rpx 40rpx rgba(23,32,51,.055); }
.order-panel { height: 269rpx; padding: 35rpx 32rpx 26rpx; }.panel-title { font-size: 30rpx; font-weight: 700; }.order-shortcuts { margin-top: 34rpx; display: flex; justify-content: space-between; }.shortcut { width: 120rpx; display: flex; flex-direction: column; align-items: center; gap: 16rpx; }.shortcut-icon { position: relative; width: 80rpx; height: 80rpx; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: #e9edff; color: #604b45; box-sizing: border-box; }.shortcut-label { color: #5e4b46; font-size: 25rpx; }.count { position: absolute; right: -8rpx; top: -9rpx; min-width: 38rpx; height: 38rpx; padding: 0 7rpx; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border-radius: 23rpx; background: #ff6744; color: #fff; font-size: 23rpx; font-weight: 700; }
.shortcut-image { width: 48rpx; height: 48rpx; }
.menu-panel { margin-top: 24rpx; padding: 0 32rpx; overflow: hidden; }.menu-row { height: 113rpx; display: flex; align-items: center; justify-content: space-between; box-sizing: border-box; }.menu-row.bordered { border-bottom: 2rpx solid #dbe3fb; }.menu-left { display: flex; align-items: center; }.menu-icon { width: 50rpx; height: 50rpx; margin-right: 22rpx; flex: 0 0 50rpx; }.menu-label { font-size: 30rpx; }.chevron { width: 24rpx; height: 24rpx; }
.logout { height: 112rpx; margin-top: 32rpx; display: flex; align-items: center; justify-content: center; gap: 18rpx; color: #bd1c21; font-size: 30rpx; font-weight: 700; }.logout-icon { width: 40rpx; height: 40rpx; }
.item-pressed { background: #f1f3ff; transform: scale(.985); }.scroll-spacer { height: 190rpx; }
.tabbar { position: fixed; left: 0; right: 0; bottom: 0; height: 150rpx; padding-bottom: env(safe-area-inset-bottom); display: flex; justify-content: space-around; z-index: 20; border: 2rpx solid #fae2dd; border-bottom: 0; border-radius: 25rpx 25rpx 0 0; background: #fff; box-shadow: 0 -4rpx 15rpx rgba(22,31,55,.04); }
.bottom-tab { width: 33.33%; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 9rpx; color: #5e4b46; font-size: 24rpx; font-weight: 600; }.bottom-tab.selected { color: #ff6845; }.selected-user { width: 112rpx; height: 112rpx; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 8rpx; border-radius: 25rpx; background: #ffd9d1; }
.nav-image { width: 42rpx; height: 42rpx; }
@media (max-width: 375px) { .user-profile, .content { padding-left: 24rpx; padding-right: 24rpx; }.phone { font-size: 39rpx; }.order-panel { padding-left: 25rpx; padding-right: 25rpx; }.menu-panel { padding-left: 28rpx; padding-right: 28rpx; } }
</style>
