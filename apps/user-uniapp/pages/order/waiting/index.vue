<template>
	<view class="flow-page waiting-page">
		<app-page-header title="等待骑手接单" />
		<scroll-view class="flow-scroll" scroll-y :show-scrollbar="false">
			<view class="flow-content">
				<view class="waiting-hero">
					<view class="pulse-ring ring-one"></view><view class="pulse-ring ring-two"></view>
					<view class="truck-circle"><image src="/static/home/icons/truck.png" mode="aspectFit" /></view>
					<text class="waiting-title">正在为你寻找骑手</text>
					<text class="waiting-tip">已等待 {{ elapsedText }}，请保持手机畅通</text>
				</view>
				<view class="flow-card">
					<view class="summary-title"><text>帮我送</text><text>已支付 ¥23.00</text></view>
					<view class="route-points">
						<view class="route-row"><view class="route-dot"></view><text class="route-name">天府软件园 E区</text><text class="route-detail">立即取件</text></view>
						<view class="route-row"><view class="route-dot"></view><text class="route-name">东方希望天祥广场</text><text class="route-detail">预计 45 分钟送达</text></view>
					</view>
				</view>
				<view class="action-grid">
					<view hover-class="flow-pressed" @tap="addTip"><image src="/static/ui-icons/urgent.png" mode="aspectFit" /><text>增加小费</text><text>提高接单速度</text></view>
					<view hover-class="flow-pressed" @tap="contactService"><image src="/static/orders/icons/support.png" mode="aspectFit" /><text>联系客服</text><text>遇到问题找我们</text></view>
				</view>
				<view class="notice"><image src="/static/ui-icons/shield.png" mode="aspectFit" /><text>页面回到前台时会主动同步最新订单状态，不展示虚假骑手人数或倒计时。</text></view>
			</view>
		</scroll-view>
		<view class="flow-bottom waiting-bottom">
			<button class="flow-secondary cancel-button" hover-class="flow-pressed" @tap="cancelOrder">取消订单</button>
			<button class="flow-primary detail-button" hover-class="flow-pressed" @tap="openDetail">查看订单详情</button>
		</view>
	</view>
</template>

<script>
import AppPageHeader from '../../../components/app-page-header/app-page-header.vue'
export default {
	components: { AppPageHeader },
	data() { return { elapsed: 0, timer: null } },
	computed: { elapsedText() { const minute = Math.floor(this.elapsed / 60); const second = String(this.elapsed % 60).padStart(2, '0'); return minute + '分' + second + '秒' } },
	onShow() { this.syncStatus(); if (!this.timer) this.timer = setInterval(() => this.elapsed += 1, 1000) },
	onHide() { clearInterval(this.timer); this.timer = null },
	onUnload() { clearInterval(this.timer) },
	methods: {
		syncStatus() { /* 预留订单状态查询接口 */ },
		addTip() { uni.showActionSheet({ itemList: ['¥2', '¥5', '¥10'], success: result => uni.showToast({ title: '已增加 ' + ['¥2', '¥5', '¥10'][result.tapIndex] + ' 小费', icon: 'none' }) }) },
		contactService() { uni.showToast({ title: '正在连接客服', icon: 'none' }) },
		cancelOrder() { uni.navigateTo({ url: '/pages/order/cancel/index' }) },
		openDetail() { uni.navigateTo({ url: '/pages/order/detail/index' }) }
	}
}
</script>

<style scoped>
.waiting-hero{position:relative;height:380rpx;display:flex;align-items:center;justify-content:center;flex-direction:column;overflow:hidden}.truck-circle{position:relative;z-index:2;width:128rpx;height:128rpx;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#fff0ec;box-shadow:0 12rpx 28rpx rgba(174,50,3,.12)}.truck-circle image{width:78rpx;height:78rpx;background:transparent}.pulse-ring{position:absolute;top:45rpx;left:50%;border:3rpx solid rgba(255,107,61,.22);border-radius:50%;transform:translateX(-50%);animation:pulse 2s infinite}.ring-one{width:210rpx;height:210rpx}.ring-two{width:285rpx;height:285rpx;animation-delay:.6s}.waiting-title{position:relative;z-index:2;margin-top:28rpx;font-size:34rpx;font-weight:800}.waiting-tip{position:relative;z-index:2;margin-top:10rpx;color:#8d7169;font-size:24rpx}.summary-title{display:flex;align-items:center;justify-content:space-between;margin-bottom:15rpx}.summary-title text:first-child{font-size:30rpx;font-weight:800}.summary-title text:last-child{color:#22a06b;font-size:24rpx;font-weight:700}.action-grid{display:flex;gap:24rpx}.action-grid>view{flex:1;height:175rpx;display:flex;align-items:center;justify-content:center;flex-direction:column;border-radius:22rpx;background:#fff;box-shadow:0 10rpx 28rpx rgba(23,32,51,.05)}.action-grid image{width:50rpx;height:50rpx;background:transparent}.action-grid text:nth-child(2){margin-top:12rpx;font-size:27rpx;font-weight:700}.action-grid text:last-child{margin-top:5rpx;color:#8d7169;font-size:21rpx}.notice{margin-top:24rpx;padding:20rpx;display:flex;gap:14rpx;border-radius:18rpx;background:#eaf7f2;color:#006c45;font-size:22rpx;line-height:1.5}.notice image{width:36rpx;height:36rpx;flex:0 0 36rpx;background:transparent}.cancel-button{flex:.8}.detail-button{flex:1.2}@keyframes pulse{0%{opacity:0;transform:translateX(-50%) scale(.72)}50%{opacity:1}100%{opacity:0;transform:translateX(-50%) scale(1.12)}}
</style>
