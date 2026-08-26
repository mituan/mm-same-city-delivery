<template>
	<view class="page">
		<view class="top-safe"></view>
		<view class="topbar">
			<view class="location" @tap="selectLocation">
				<image class="location-icon png-icon" src="/static/home/icons/location.png" mode="aspectFit" />
				<text class="location-text">成都市 · 高新区</text>
				<view class="caret"></view>
			</view>
			<view class="top-actions">
				<view class="round-button" @tap="contactService"><text class="headset">◉</text></view>
				<view class="round-button" @tap="showMessages">
					<view class="message-icon">
						<view></view>
					</view>
					<view class="unread"></view>
				</view>
			</view>
		</view>

		<scroll-view class="content" scroll-y :show-scrollbar="false" :refresher-enabled="true">
			<view class="service-list">
				<view class="service-card send" hover-class="card-pressed" @tap="openService('send')">
					<text class="service-title">帮我送</text>
					<text class="service-subtitle">同城快捷配送</text>
					<image class="service-illustration send-illustration png-icon"
						src="/static/home/send-illustration.png" mode="aspectFit" />
				</view>
				<view class="service-card pickup" hover-class="card-pressed" @tap="openService('pickup')">
					<text class="service-title">帮我取</text>
					<text class="service-subtitle">同城代取物品</text>
					<image class="service-illustration pickup-illustration png-icon"
						src="/static/home/pickup-illustration.png" mode="aspectFit" />
				</view>
			</view>

			<view class="order-card" @tap="openOrder">
				<view class="order-header">
					<view class="truck-wrap">
						<image class="truck-image png-icon" src="/static/home/icons/truck.png" mode="aspectFit" />
					</view>
					<view class="order-copy"><text class="order-title">预计 18 分钟送达</text><text
							class="order-subtitle">骑手正在运送中，请耐心等待</text></view>
					<text class="status">配送中</text>
				</view>
				<view class="progress">
					<view class="track"></view>
					<view class="track active"></view>
					<view v-for="(step, index) in steps" :key="step" class="step"
						:class="{ done: index < 2, current: index === 2 }">
						<view class="node">
							<image v-if="index < 2" class="check-image png-icon"
								src="/static/home/icons/check-white.png" mode="aspectFit" />
							<view v-if="index === 2" class="node-dot"></view>
						</view><text>{{ step }}</text>
					</view>
				</view>
			</view>

			<text class="section-title" v-if="addressList">常用地址</text>
			<view class="address-card" v-if="addressList">
				<view class="address-row" @tap="openAddress" v-for="address in addressList" :key="address._id">
					<view class="address-icon" :class="addressIconBgColor(address.tag)">
						<image class="address-image png-icon" :src="tagIcon(address)" mode="aspectFit" />
					</view>
					<view class="address-info">
						<view class="address-heading"><text>{{ tagLabel(address.tag) }}</text><text class="default-tag"
								v-if="address.is_default">默认</text></view><text class="address-detail">{{
									address.place_name }} {{ address.door_no }}</text><text class="contact">{{
								address.contact_name }} ·
							{{ address.contact_phone_masked }}</text>
					</view>
					<text class="more">•••</text>
				</view>
			</view>
			<view class="scroll-spacer"></view>
		</scroll-view>

		<view class="tabbar">
			<view class="tab active">
				<image class="nav-image png-icon" src="/static/tabbar/nav-home-active.png" mode="aspectFit" />
				<text>首页</text>
			</view>
			<view class="tab" @tap="switchTab('/pages/orders/index')">
				<image class="nav-image png-icon" src="/static/tabbar/nav-orders.png" mode="aspectFit" />
				<text>订单</text>
			</view>
			<view class="tab" @tap="switchTab('/pages/profile/index')">
				<image class="nav-image png-icon" src="/static/tabbar/nav-user.png" mode="aspectFit" />
				<text>我的</text>
			</view>
		</view>
	</view>
</template>

<script>
import { addressApi } from '../../api/module/address-api';

export default {
	name: 'HomePage',
	data() {
		return {
			steps: ['已接单', '取货中', '配送中', '已送达'],
			addressList: [],
		}
	},
	onShow() {
		uni.hideTabBar({
			animation: false
		})
		this.loadAddresses();
	},
	methods: {
		selectLocation() {
			uni.showToast({
				title: '请选择服务地址',
				icon: 'none'
			})
		},
		contactService() {
			uni.showToast({
				title: '正在连接客服',
				icon: 'none'
			})
		},
		showMessages() {
			uni.showToast({
				title: '暂无新消息',
				icon: 'none'
			})
		},
		openService(type) {
			if (type !== 'send') {
				uni.showToast({
					title: '帮我取下单流程即将开放',
					icon: 'none'
				})
				return
			}
			uni.navigateTo({
				url: '/pages/order/create-send/index'
			})
		},
		openOrder() {
			uni.navigateTo({
				url: '/pages/order/detail/index'
			})
		},
		openAddress() {
			uni.navigateTo({
				url: '/pages/address/list/index'
			})
		},
		async loadAddresses() {
			try {
				const params = {
					page: 1,
					page_size: 3
				}
				const addressTemp = await addressApi.getMyAddresses(params);
				if (!addressTemp || addressTemp.errCode !== 0) {
					throw new Error(addressTemp?.errMsg || '地址加载失败')
				}
				const addressList = Array.isArray(addressTemp.addresses) ? addressTemp.addresses : []
				this.addressList = addressList.map((address) => this.normalizeStoredAddress(address))
			} catch (error) {
				uni.showToast({ title: error.errMsg || error.message || '地址加载失败', icon: 'none' })
			}
		},
		/**
	 * 标准化存储地址
	 * @param address
	 */
		normalizeStoredAddress(address = {}) {
			const longitude = Number(address.longitude)
			const latitude = Number(address.latitude)
			const tag = String(address.tag || 'OTHER').toUpperCase()

			return {
				_id: String(address._id || ''),
				contact_name: String(address.contact_name || ''),
				contact_phone_masked: String(address.contact_phone_masked || ''),
				city_code: String(address.city_code || ''),
				city_name: String(address.city_name || ''),
				district_code: String(address.district_code || ''),
				district_name: String(address.district_name || ''),
				place_name: String(address.place_name || ''),
				detail_address: String(address.detail_address || ''),
				door_no: String(address.door_no || ''),
				longitude: Number.isFinite(longitude) ? longitude : null,
				latitude: Number.isFinite(latitude) ? latitude : null,
				tag: ['HOME', 'COMPANY', 'SCHOOL', 'OTHER'].includes(tag) ? tag : 'OTHER',
				custom_tag: String(address.custom_tag || ''),
				is_default: address.is_default === true,
				serviceable: address.serviceable,
				validated_at: address.validated_at,
				created_at: address.created_at,
				updated_at: address.updated_at
			}
		},
		addressIconBgColor() {
			return { HOME: 'home-icon', COMPANY: 'work-icon', SCHOOL: 'school-icon', OTHER: 'other-icon' }
		},
		tagLabel(tag) {
			return { HOME: '家', COMPANY: '公司', SCHOOL: '学校', OTHER: '其他' }[tag] || '其他'
		},
		tagIcon(address) {
			if (address.tag === 'COMPANY') return '/static/home/icons/address-work.png'
			if (address.tag === 'HOME') return '/static/home/icons/address-home.png'
			return '/static/profile/icons/location.png'
		},
		switchTab(url) {
			uni.switchTab({
				url
			})
		}
	}
}
</script>

<style scoped>
.page {
	height: 100vh;
	background: #f8f9ff;
	color: #111a2e;
	overflow: hidden;
	font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif
}

.top-safe {
	height: calc(var(--status-bar-height) + 100rpx);
	min-height: 40rpx
}

.topbar {
	height: 120rpx;
	padding: 0 32rpx;
	display: flex;
	align-items: center;
	justify-content: space-between
}

.location {
	display: flex;
	align-items: center;
	min-width: 0
}

.location-text {
	font-size: 38rpx;
	font-weight: 700;
	letter-spacing: -1rpx;
	white-space: nowrap
}

.png-icon {
	display: block;
	background: transparent
}

.location-icon {
	width: 29rpx;
	height: 38rpx;
	flex: 0 0 29rpx;
	margin-right: 18rpx;
}

.caret {
	margin-left: 19rpx;
	border-left: 8rpx solid transparent;
	border-right: 8rpx solid transparent;
	border-top: 10rpx solid #604d48
}

.top-actions {
	display: flex;
	gap: 22rpx
}

.round-button {
	position: relative;
	width: 80rpx;
	height: 80rpx;
	border-radius: 50%;
	background: #e9edff;
	display: flex;
	align-items: center;
	justify-content: center
}

.headset {
	font-size: 38rpx;
	border: 6rpx solid #172035;
	border-bottom: 0;
	border-radius: 30rpx 30rpx 0 0;
	color: #172035;
	line-height: 30rpx
}

.message-icon {
	width: 39rpx;
	height: 38rpx;
	border: 6rpx solid #172035;
	box-sizing: border-box;
	position: relative
}

.message-icon:after {
	content: "";
	position: absolute;
	left: -6rpx;
	bottom: -12rpx;
	border-top: 12rpx solid #172035;
	border-right: 12rpx solid transparent
}

.message-icon view,
.message-icon view:after {
	content: "";
	position: absolute;
	width: 24rpx;
	height: 5rpx;
	left: 3rpx;
	top: 7rpx;
	background: #172035
}

.message-icon view:after {
	left: 0;
	top: 11rpx
}

.unread {
	position: absolute;
	right: 13rpx;
	top: 12rpx;
	width: 16rpx;
	height: 16rpx;
	border-radius: 50%;
	background: #c92c2c
}

.content {
	height: calc(100vh - var(--status-bar-height) - 120rpx - 100rpx );
	box-sizing: border-box;
	padding: 35rpx 32rpx 0
}

.service-list {
	display: flex;
	gap: 24rpx
}

.service-card {
	position: relative;
	flex: 1;
	height: 290rpx;
	padding: 33rpx;
	border-radius: 25rpx;
	overflow: hidden;
	box-sizing: border-box;
	box-shadow: 0 5rpx 12rpx rgba(30, 38, 62, .05);
	transition: transform .12s
}

.service-card.send {
	background: linear-gradient(135deg, #ff6845 0%, #ff7954 100%)
}

.service-card.pickup {
	background: linear-gradient(135deg, #ffad3c 0%, #ffc04e 100%)
}

.service-title,
.service-subtitle {
	position: relative;
	z-index: 2;
	display: block;
	color: #fff
}

.service-title {
	font-size: 43rpx;
	font-weight: 800
}

.service-subtitle {
	margin-top: 11rpx;
	font-size: 27rpx
}

.service-illustration {
	position: absolute;
	z-index: 1
}

.send-illustration {
	right: -27rpx;
	bottom: -25rpx;
	width: 225rpx;
	height: 225rpx
}

.pickup-illustration {
	right: 7rpx;
	bottom: 3rpx;
	width: 145rpx;
	height: 205rpx
}

.card-pressed {
	transform: scale(.97)
}

.order-card {
	margin-top: 46rpx;
	height: 333rpx;
	padding: 34rpx 32rpx;
	box-sizing: border-box;
	background: #fff;
	border: 2rpx solid #d3dfff;
	border-radius: 25rpx;
	box-shadow: 0 20rpx 38rpx rgba(28, 47, 96, .05)
}

.order-header {
	display: flex;
	align-items: flex-start
}

.truck-wrap {
	width: 80rpx;
	height: 80rpx;
	flex: 0 0 80rpx;
	border-radius: 50%;
	background: #fff0ec;
	display: flex;
	align-items: center;
	justify-content: center
}

.truck-image {
	width: 48rpx;
	height: 48rpx
}

.order-copy {
	display: flex;
	flex-direction: column;
	margin-left: 17rpx;
	flex: 1
}

.order-title {
	font-size: 31rpx;
	font-weight: 700
}

.order-subtitle {
	font-size: 24rpx;
	color: #614d47;
	margin-top: 7rpx;
	white-space: nowrap
}

.status {
	padding: 11rpx 17rpx;
	background: #e9f7f1;
	color: #00865d;
	border-radius: 30rpx;
	font-size: 23rpx;
	font-weight: 600
}

.progress {
	position: relative;
	display: flex;
	justify-content: space-between;
	margin-top: 64rpx
}

.track {
	position: absolute;
	left: 32rpx;
	right: 32rpx;
	top: 18rpx;
	height: 5rpx;
	background: #e9edff
}

.track.active {
	right: auto;
	width: 62%;
	background: #ff6845
}

.step {
	position: relative;
	width: 25%;
	display: flex;
	align-items: center;
	flex-direction: column;
	font-size: 21rpx;
	color: #5f504c
}

.node {
	width: 39rpx;
	height: 39rpx;
	border-radius: 50%;
	background: #e9edff;
	border: 7rpx solid #fff;
	box-sizing: content-box;
	margin-bottom: 17rpx;
	display: flex;
	align-items: center;
	justify-content: center
}

.done .node {
	background: #ff6845;
	color: #fff;
	font-size: 26rpx
}

.check-image {
	width: 22rpx;
	height: 22rpx
}

.current {
	color: #ff6845;
	font-weight: 700
}

.current .node {
	background: #fff;
	border-color: #fff;
	box-shadow: inset 0 0 0 5rpx #ff6845
}

.node-dot {
	width: 15rpx;
	height: 15rpx;
	border-radius: 50%;
	background: #ff6845
}

.section-title {
	display: block;
	margin: 48rpx 0 30rpx;
	font-size: 36rpx;
	font-weight: 800
}

.address-card {
	background: #fff;
	border: 2rpx solid #d3dfff;
	border-radius: 25rpx;
	overflow: hidden
}

.address-row {
	min-height: 237rpx;
	padding: 32rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	border-bottom: 2rpx solid #d9e2fc
}

.address-row:last-child {
	border-bottom: 0
}

.address-icon {
	width: 80rpx;
	height: 80rpx;
	flex: 0 0 80rpx;
	border-radius: 50%;
	margin-right: 24rpx;
	display: flex;
	align-items: center;
	justify-content: center
}

.home-icon {
	background: #eef6ff
}

.work-icon {
	background: #fff5e9
}

.school-icon {
	background: #eef6ff
}

.other-icon {
	background: #fff5e9
}

.address-image {
	width: 46rpx;
	height: 46rpx
}

.address-info {
	min-width: 0;
	flex: 1;
	display: flex;
	flex-direction: column
}

.address-heading {
	display: flex;
	align-items: center;
	gap: 14rpx;
	font-size: 31rpx;
	font-weight: 700
}

.default-tag {
	font-size: 21rpx;
	font-weight: 400;
	color: #654f48;
	background: #edf0ff;
	padding: 5rpx 10rpx;
	border-radius: 7rpx
}

.address-detail {
	font-size: 28rpx;
	line-height: 1.45;
	margin-top: 8rpx
}

.contact {
	font-size: 24rpx;
	color: #694f47;
	margin-top: 6rpx
}

.more {
	font-size: 28rpx;
	color: #684f48;
	letter-spacing: 2rpx
}

.scroll-spacer {
	height: 190rpx
}

.tabbar {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	height: 150rpx;
	padding-bottom: env(safe-area-inset-bottom);
	background: #fff;
	border-radius: 25rpx 25rpx 0 0;
	box-shadow: 0 -4rpx 15rpx rgba(22, 31, 55, .05);
	display: flex;
	justify-content: space-around;
	z-index: 20
}

.tab {
	width: 33.33%;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-direction: column;
	gap: 9rpx;
	color: #5e4b46;
	font-size: 24rpx;
	font-weight: 600
}

.tab.active {
	color: #ff6845
}

.nav-image {
	width: 42rpx;
	height: 42rpx
}

@media (max-width:375px) {
	.content {
		padding-left: 24rpx;
		padding-right: 24rpx
	}

	.topbar {
		padding-left: 24rpx;
		padding-right: 24rpx
	}

	.location-text {
		font-size: 35rpx
	}

	.round-button {
		width: 72rpx;
		height: 72rpx
	}

	.top-actions {
		gap: 14rpx
	}

	.service-card {
		padding: 28rpx
	}

	.order-card {
		padding-left: 26rpx;
		padding-right: 26rpx
	}

	.order-subtitle {
		font-size: 22rpx
	}
}
</style>
