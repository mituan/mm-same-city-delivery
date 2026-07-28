<template>
	<view class="flow-page confirm-page">
		<app-page-header title="确认订单" />
		<scroll-view class="flow-scroll" scroll-y :show-scrollbar="false">
			<view class="flow-content">
				<view class="service-banner">
					<image src="/static/home/icons/truck.png" mode="aspectFit" />
					<view><text>帮我送</text><text>同城专人直送 · 预计 45 分钟</text></view>
					<view hover-class="flow-pressed" @tap="editOrder"><image src="/static/ui-icons/edit.png" mode="aspectFit" /></view>
				</view>
				<view class="flow-card">
					<text class="flow-card-title">取送信息</text>
					<view class="route-points">
						<view class="route-row"><view class="route-dot"></view><text class="route-name">天府软件园 E区</text><text class="route-detail">张三 · 138****5678</text></view>
						<view class="route-row"><view class="route-dot"></view><text class="route-name">东方希望天祥广场 A座</text><text class="route-detail">李四 · 139****1234</text></view>
					</view>
				</view>
				<view class="flow-card">
					<text class="flow-card-title">配送信息</text>
					<view class="flow-row"><text class="flow-label">物品</text><text class="flow-value">文件 · 1kg · 1件</text></view>
					<view class="flow-row"><text class="flow-label">取件时间</text><text class="flow-value">立即取件</text></view>
					<view class="flow-row"><text class="flow-label">配送距离</text><text class="flow-value">5.2 km</text></view>
					<view class="flow-row"><text class="flow-label">备注</text><text class="flow-value">文件袋，请勿折叠</text></view>
				</view>
				<view class="flow-card">
					<text class="flow-card-title">费用明细</text>
					<view v-for="item in fees" :key="item.label" class="flow-row"><text class="flow-label">{{ item.label }}</text><text class="flow-value">¥{{ item.value }}</text></view>
					<view class="total-row"><text>应付金额</text><text>¥{{ total }}</text></view>
				</view>
				<view class="flow-card payment-card">
					<text class="flow-card-title">支付方式</text>
					<view
						v-for="method in paymentMethods"
						:key="method.value"
						class="payment-row"
						@tap="selectedPayment = method.value"
					>
						<image :src="method.icon" mode="aspectFit" />
						<view><text>{{ method.label }}</text><text>{{ method.tip }}</text></view>
						<view class="payment-radio" :class="{ active: selectedPayment === method.value }">
							<view v-if="selectedPayment === method.value" />
						</view>
					</view>
					<view class="coupon-row" @tap="showCoupons">
						<text>优惠券</text><text>暂无可用 ›</text>
					</view>
				</view>
				<view class="price-note"><image src="/static/ui-icons/shield.png" mode="aspectFit" /><text>价格已锁定 10 分钟，若地址或配送信息变化将重新计价</text></view>
				<view class="agreement" @tap="agreed = !agreed"><view class="box" :class="{ checked: agreed }">{{ agreed ? '✓' : '' }}</view><text>我已阅读并同意《跑腿服务协议》《隐私政策》</text></view>
			</view>
		</scroll-view>
		<view class="flow-bottom">
			<view class="flow-price"><text>应付</text><text>¥{{ total }}</text></view>
			<button class="flow-primary pay-button" :class="{ disabled: !agreed || submitting }" hover-class="flow-pressed" @tap="confirmPay">{{ submitting ? '提交中…' : '确认并支付' }}</button>
		</view>
	</view>
</template>

<script>
import AppPageHeader from '../../../components/app-page-header/app-page-header.vue'
export default {
	components: { AppPageHeader },
	data() {
		return {
			agreed: false, submitting: false, selectedPayment: 'wechat',
			paymentMethods: [
				{ label: '微信支付', value: 'wechat', icon: '/static/ui-icons/wechat.png', tip: '推荐使用，安全快捷' },
				{ label: '支付宝', value: 'alipay', icon: '/static/ui-icons/alipay.png', tip: 'App / H5 可用' }
			],
			fees: [{ label: '基础配送费', value: '12.00' }, { label: '里程费', value: '4.00' }, { label: '加急费', value: '5.00' }, { label: '小费', value: '2.00' }]
		}
	},
	computed: { total() { return this.fees.reduce((sum, item) => sum + Number(item.value), 0).toFixed(2) } },
	methods: {
		editOrder() { uni.navigateBack() },
		showCoupons() { uni.showToast({ title: '暂无可用优惠券', icon: 'none' }) },
		confirmPay() {
			if (!this.agreed) return uni.showToast({ title: '请先同意服务协议', icon: 'none' })
			if (this.submitting) return
			this.submitting = true
			uni.setStorageSync('preferred_payment_method', this.selectedPayment)
			setTimeout(() => { this.submitting = false; uni.navigateTo({ url: '/pages/payment/index?amount=' + this.total + '&method=' + this.selectedPayment }) }, 450)
		}
	}
}
</script>

<style scoped>
.service-banner{height:132rpx;margin-bottom:24rpx;padding:0 25rpx;display:flex;align-items:center;border-radius:24rpx;background:linear-gradient(135deg,#fff0ec,#fff7ed)}.service-banner>image{width:70rpx;height:70rpx;background:transparent}.service-banner>view:nth-child(2){flex:1;margin-left:18rpx;display:flex;flex-direction:column}.service-banner>view:nth-child(2) text:first-child{font-size:30rpx;font-weight:800}.service-banner>view:nth-child(2) text:last-child{margin-top:6rpx;color:#8d7169;font-size:22rpx}.service-banner>view:last-child{width:60rpx;height:60rpx;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#fff}.service-banner>view:last-child image{width:33rpx;height:33rpx;background:transparent}.total-row{padding-top:24rpx;display:flex;align-items:center;justify-content:space-between;font-size:30rpx;font-weight:800}.total-row text:last-child{color:#ba1a1a;font-size:38rpx}.payment-row{height:110rpx;display:flex;align-items:center;border-bottom:2rpx solid #edf0ff}.payment-row>image{width:54rpx;height:54rpx;background:transparent}.payment-row>view:nth-child(2){min-width:0;flex:1;margin-left:18rpx;display:flex;flex-direction:column}.payment-row>view:nth-child(2) text:first-child{font-size:26rpx;font-weight:700}.payment-row>view:nth-child(2) text:last-child{margin-top:6rpx;color:#8d7169;font-size:20rpx}.payment-radio{width:34rpx;height:34rpx;display:flex;align-items:center;justify-content:center;border:3rpx solid #ccd6f4;border-radius:50%}.payment-radio.active{border-color:#ff6b3d}.payment-radio view{width:19rpx;height:19rpx;border-radius:50%;background:#ff6b3d}.coupon-row{height:86rpx;display:flex;align-items:center;justify-content:space-between;font-size:24rpx}.coupon-row text:last-child{color:#8d7169}.price-note{margin:-5rpx 0 24rpx;padding:20rpx 24rpx;display:flex;align-items:center;gap:14rpx;border-radius:16rpx;background:#eaf7f2;color:#006c45;font-size:22rpx;line-height:1.45}.price-note image{width:36rpx;height:36rpx;flex:0 0 36rpx;background:transparent}.pay-button{flex:1}.disabled{opacity:.45}
</style>
