<template>
	<view class="flow-page payment-page">
		<app-page-header title="订单支付" />
		<scroll-view class="flow-scroll" scroll-y :show-scrollbar="false">
			<view class="flow-content">
				<view class="amount-card">
					<text>支付金额</text><text>¥{{ amount }}</text>
					<view class="countdown"><image src="/static/ui-icons/clock.png" mode="aspectFit" /><text>请在 {{ countdownText }} 内完成支付</text></view>
				</view>
				<view class="flow-card order-summary">
					<text class="flow-card-title">订单摘要</text>
					<view class="flow-row"><text class="flow-label">服务类型</text><text class="flow-value">帮我送</text></view>
					<view class="flow-row"><text class="flow-label">订单编号</text><text class="flow-value">SD202607280001</text></view>
					<view class="flow-row"><text class="flow-label">配送路线</text><text class="flow-value route-value">天府软件园 → 天祥广场</text></view>
				</view>
				<text class="section-title">选择支付方式</text>
				<view class="payment-methods">
					<view v-for="method in methods" :key="method.value" class="method-row" @tap="selected = method.value">
						<image :src="method.icon" mode="aspectFit" />
						<view><text>{{ method.label }}</text><text>{{ method.tip }}</text></view>
						<view class="method-radio"><view v-if="selected === method.value"></view></view>
					</view>
				</view>
				<view class="safe-tip"><image src="/static/ui-icons/shield.png" mode="aspectFit" /><text>支付过程由平台加密保护，支付结果以服务端查询为准</text></view>
			</view>
		</scroll-view>
		<view class="flow-bottom">
			<button class="flow-primary full-button" :class="{ disabled: paying }" hover-class="flow-pressed" @tap="pay">{{ paying ? '正在确认支付…' : '确认支付 ¥' + amount }}</button>
		</view>
	</view>
</template>

<script>
import AppPageHeader from '../../components/app-page-header/app-page-header.vue'
export default {
	components: { AppPageHeader },
	data() {
		return {
			amount: '23.00', selected: 'wechat', paying: false, remaining: 600, timer: null,
			methods: [
				{ label: '微信支付', value: 'wechat', icon: '/static/ui-icons/wechat.png', tip: '推荐使用，安全快捷' },
				{ label: '支付宝', value: 'alipay', icon: '/static/ui-icons/alipay.png', tip: 'App / H5 可用' }
			]
		}
	},
	computed: {
		countdownText() { const minute = String(Math.floor(this.remaining / 60)).padStart(2, '0'); const second = String(this.remaining % 60).padStart(2, '0'); return minute + ':' + second }
	},
	onLoad(query) {
		if (query.amount) this.amount = query.amount
		if (query.method && this.methods.some(method => method.value === query.method)) this.selected = query.method
	},
	onShow() { if (!this.timer) this.timer = setInterval(() => { if (this.remaining > 0) this.remaining -= 1 }, 1000) },
	onHide() { clearInterval(this.timer); this.timer = null },
	onUnload() { clearInterval(this.timer) },
	methods: {
		pay() {
			if (this.paying) return
			if (this.remaining <= 0) return uni.showToast({ title: '订单已超时，请重新下单', icon: 'none' })
			this.paying = true
			setTimeout(() => { this.paying = false; uni.showToast({ title: '支付成功', icon: 'success' }); setTimeout(() => uni.redirectTo({ url: '/pages/order/waiting/index' }), 350) }, 800)
		}
	}
}
</script>

<style scoped>
.amount-card{height:260rpx;margin-bottom:24rpx;display:flex;align-items:center;justify-content:center;flex-direction:column;border-radius:28rpx;background:linear-gradient(145deg,#ff6b3d,#ff9475);color:#fff;box-shadow:0 18rpx 40rpx rgba(174,50,3,.18)}.amount-card>text:first-child{font-size:25rpx}.amount-card>text:nth-child(2){margin-top:10rpx;font-size:68rpx;font-weight:800}.countdown{margin-top:20rpx;padding:10rpx 20rpx;display:flex;align-items:center;gap:9rpx;border-radius:30rpx;background:rgba(255,255,255,.2);font-size:22rpx}.countdown image{width:28rpx;height:28rpx;filter:brightness(0) invert(1);background:transparent}.route-value{max-width:390rpx;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.section-title{display:block;margin:34rpx 0 18rpx;font-size:30rpx;font-weight:800}.payment-methods{padding:0 30rpx;border-radius:24rpx;background:#fff;box-shadow:0 12rpx 32rpx rgba(23,32,51,.05)}.method-row{height:130rpx;display:flex;align-items:center;border-bottom:2rpx solid #edf0ff}.method-row:last-child{border-bottom:0}.method-row>image{width:62rpx;height:62rpx;margin-right:22rpx;background:transparent}.method-row>view:nth-child(2){flex:1;display:flex;flex-direction:column}.method-row>view:nth-child(2) text:first-child{font-size:28rpx;font-weight:700}.method-row>view:nth-child(2) text:last-child{margin-top:7rpx;color:#8d7169;font-size:22rpx}.method-radio{width:36rpx;height:36rpx;display:flex;align-items:center;justify-content:center;border:3rpx solid #d1daf4;border-radius:50%}.method-radio view{width:21rpx;height:21rpx;border-radius:50%;background:#ff6b3d}.safe-tip{margin-top:26rpx;display:flex;align-items:center;justify-content:center;gap:10rpx;color:#006c45;font-size:22rpx}.safe-tip image{width:32rpx;height:32rpx;background:transparent}.full-button{width:100%}.disabled{opacity:.6}
</style>
