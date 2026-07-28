<template>
	<view class="flow-page cancel-page">
		<AppPageHeader title="取消订单" />

		<scroll-view class="flow-scroll" scroll-y :show-scrollbar="false">
			<view class="flow-content">
				<view class="cancel-hero">
					<view class="hero-icon">
						<image src="/static/orders/icons/cancel.png" mode="aspectFit" />
					</view>
					<view>
						<text>取消前请确认</text>
						<text>{{ riderAssigned ? '骑手已接单，取消可能产生服务费用' : '当前尚未接单，可免费取消' }}</text>
					</view>
				</view>

				<view class="flow-card order-card">
					<view class="order-heading">
						<text>帮我送</text>
						<text>{{ riderAssigned ? '等待取件' : '等待接单' }}</text>
					</view>
					<view class="route-points">
						<view class="route-row"><view class="route-dot" /><text class="route-name">星海广场 A座</text><text class="route-detail">王先生 138****2210</text></view>
						<view class="route-row"><view class="route-dot" /><text class="route-name">苏州中心办公楼 18F</text><text class="route-detail">李女士 186****9072</text></view>
					</view>
				</view>

				<view class="flow-card">
					<text class="flow-card-title">请选择取消原因</text>
					<view class="reason-list">
						<view v-for="reason in reasons" :key="reason" class="reason-row" @tap="selectedReason = reason">
							<text>{{ reason }}</text>
							<view class="reason-radio" :class="{ active: selectedReason === reason }">
								<view v-if="selectedReason === reason" />
							</view>
						</view>
					</view>
					<textarea
						v-if="selectedReason === '其他原因'"
						v-model.trim="remark"
						class="remark"
						maxlength="100"
						placeholder="请补充取消原因"
					/>
				</view>

				<view class="flow-card refund-card">
					<text class="flow-card-title">退款明细</text>
					<view class="refund-row"><text>订单实付</text><text>¥25.00</text></view>
					<view class="refund-row"><text>取消服务费</text><text>{{ riderAssigned ? '-¥3.00' : '¥0.00' }}</text></view>
					<view class="refund-total"><text>预计退款</text><text>¥{{ refundAmount }}</text></view>
					<view class="refund-path">
						<image src="/static/ui-icons/wechat.png" mode="aspectFit" />
						<view><text>原支付路径退回</text><text>实际到账时间以支付渠道处理为准</text></view>
					</view>
				</view>

				<view class="agreement" @tap="agreed = !agreed">
					<view class="box" :class="{ checked: agreed }">{{ agreed ? '✓' : '' }}</view>
					<text>我已了解取消规则及预计退款信息，最终结果以服务端计算为准。</text>
				</view>
			</view>
		</scroll-view>

		<view class="flow-bottom">
			<button class="flow-secondary keep-button" hover-class="flow-pressed" @tap="goBack">暂不取消</button>
			<button class="flow-primary cancel-button" :class="{ disabled: submitting }" hover-class="flow-pressed" @tap="confirmCancel">
				{{ submitting ? '处理中…' : '确认取消' }}
			</button>
		</view>
	</view>
</template>

<script>
import AppPageHeader from '../../../components/app-page-header/app-page-header.vue'

export default {
	components: { AppPageHeader },
	data() {
		return {
			riderAssigned: false,
			reasons: ['计划有变，不需要配送了', '地址或联系方式填写错误', '重复下单', '等待时间过长', '其他原因'],
			selectedReason: '',
			remark: '',
			agreed: false,
			submitting: false
		}
	},
	computed: {
		refundAmount() {
			return this.riderAssigned ? '22.00' : '25.00'
		}
	},
	onLoad(query) {
		this.riderAssigned = query && query.assigned === '1'
	},
	methods: {
		goBack() {
			uni.navigateBack()
		},
		confirmCancel() {
			if (this.submitting) return
			if (!this.selectedReason) {
				uni.showToast({ title: '请选择取消原因', icon: 'none' })
				return
			}
			if (this.selectedReason === '其他原因' && !this.remark) {
				uni.showToast({ title: '请补充取消原因', icon: 'none' })
				return
			}
			if (!this.agreed) {
				uni.showToast({ title: '请先确认取消规则', icon: 'none' })
				return
			}

			this.submitting = true
			uni.setStorageSync('last_cancel_result', {
				reason: this.selectedReason,
				remark: this.remark,
				refundAmount: this.refundAmount
			})
			setTimeout(() => {
				this.submitting = false
				uni.showModal({
					title: '取消申请已提交',
					content: '预计退款 ¥' + this.refundAmount + '，退款进度可在订单详情中查看。',
					showCancel: false,
					success: () => {
						uni.setStorageSync('order_active_tab', 'cancelled')
						uni.switchTab({ url: '/pages/orders/index' })
					}
				})
			}, 500)
		}
	}
}
</script>

<style scoped>
.cancel-hero{margin-bottom:24rpx;padding:30rpx;display:flex;align-items:center;border-radius:25rpx;color:#7a3f18;background:linear-gradient(135deg,#fff0df,#fff8ed);border:2rpx solid #f5d3ad}.hero-icon{width:82rpx;height:82rpx;flex:0 0 82rpx;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#fff}.hero-icon image{width:49rpx;height:49rpx;background:transparent}.cancel-hero>view:last-child{margin-left:20rpx;display:flex;flex-direction:column}.cancel-hero>view:last-child text:first-child{font-size:30rpx;font-weight:800}.cancel-hero>view:last-child text:last-child{margin-top:8rpx;font-size:22rpx}.order-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:10rpx}.order-heading text:first-child{font-size:30rpx;font-weight:800}.order-heading text:last-child{padding:8rpx 16rpx;border-radius:25rpx;color:#d97706;background:#fff6e9;font-size:22rpx;font-weight:700}.reason-list{margin-top:-8rpx}.reason-row{height:92rpx;display:flex;align-items:center;justify-content:space-between;border-bottom:2rpx solid #edf0ff;font-size:25rpx}.reason-row:last-child{border-bottom:0}.reason-radio{width:34rpx;height:34rpx;display:flex;align-items:center;justify-content:center;border:3rpx solid #ccd6f4;border-radius:50%}.reason-radio.active{border-color:#ff6b3d}.reason-radio view{width:19rpx;height:19rpx;border-radius:50%;background:#ff6b3d}.remark{width:100%;height:135rpx;margin-top:20rpx;padding:20rpx;box-sizing:border-box;border-radius:16rpx;background:#f1f3ff;font-size:24rpx}.refund-row,.refund-total{display:flex;align-items:center;justify-content:space-between}.refund-row{padding:14rpx 0;color:#66514b;font-size:24rpx}.refund-row text:last-child{color:#29343a}.refund-total{margin-top:12rpx;padding-top:23rpx;border-top:2rpx solid #edf0ff;font-size:28rpx;font-weight:800}.refund-total text:last-child{color:#ba1a1a;font-size:38rpx}.refund-path{margin-top:24rpx;padding:20rpx;display:flex;align-items:center;border-radius:17rpx;background:#f1f3ff}.refund-path image{width:49rpx;height:49rpx;background:transparent}.refund-path view{margin-left:16rpx;display:flex;flex-direction:column}.refund-path view text:first-child{font-size:24rpx;font-weight:700}.refund-path view text:last-child{margin-top:6rpx;color:#8d7169;font-size:20rpx}.keep-button{flex:.85}.cancel-button{flex:1.15;background:#ba1a1a}.disabled{opacity:.55}
</style>
