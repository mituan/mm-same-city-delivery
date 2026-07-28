<template>
	<view class="app-page-header" :class="{ transparent }">
		<view class="app-page-header__safe"></view>
		<view class="app-page-header__bar">
			<view class="app-page-header__back" hover-class="app-page-header__pressed" @tap="goBack">
				<image src="/static/orders/icons/back.png" mode="aspectFit" />
			</view>
			<text class="app-page-header__title">{{ title }}111</text>
			<view
				class="app-page-header__holder"
				:class="{ 'app-page-header__right': rightText }"
				@tap="handleRight"
			>
				<text v-if="rightText">{{ rightText }}</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'AppPageHeader',
	props: {
		title: { type: String, default: '' },
		transparent: { type: Boolean, default: false },
		rightText: { type: String, default: '' }
	},
	methods: {
		goBack() {
			uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/home/index' }) })
		},
		handleRight() {
			if (this.rightText) this.$emit('right')
		}
	}
}
</script>

<style scoped>
.app-page-header { position: relative; z-index: 30; background: #f9f9ff; }
.app-page-header.transparent { background: transparent; }
.app-page-header__safe { height: var(--status-bar-height); min-height: 40rpx; }
.app-page-header__bar { height: 96rpx; padding: 0 24rpx; display: flex; align-items: center; justify-content: space-between; }
.app-page-header__back, .app-page-header__holder { width: 80rpx; height: 80rpx; display: flex; align-items: center; justify-content: center; }
.app-page-header__back image { width: 38rpx; height: 38rpx; background: transparent; }
.app-page-header__pressed { border-radius: 50%; background: #e9edff; }
.app-page-header__title { font-size: 36rpx; font-weight: 800; color: #121b2e; }
.app-page-header__right { color: #ff643f; font-size: 26rpx; font-weight: 700; }
</style>
