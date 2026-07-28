<template>
	<view class="flow-page detail-page">
		<AppPageHeader title="售后详情" />

		<scroll-view class="flow-scroll" scroll-y :show-scrollbar="false">
			<view class="flow-content">
				<view class="status-hero">
					<view class="status-icon">
						<image src="/static/profile/icons/service.png" mode="aspectFit" />
					</view>
					<text class="status-title">平台处理中</text>
					<text class="status-desc">预计 1 个工作日内完成审核</text>
					<view class="status-number">
						<text>售后单号</text>
						<text>{{ afterSaleNo }}</text>
						<text @tap="copyNumber">复制</text>
					</view>
				</view>

				<view class="flow-card">
					<text class="flow-card-title">处理进度</text>
					<view class="progress-list">
						<view
							v-for="(item, index) in progress"
							:key="item.title"
							class="progress-item"
							:class="{ active: index === 0 }"
						>
							<view class="progress-axis">
								<view class="progress-dot" />
								<view v-if="index < progress.length - 1" class="progress-line" />
							</view>
							<view class="progress-copy">
								<view><text>{{ item.title }}</text><text>{{ item.time }}</text></view>
								<text>{{ item.desc }}</text>
							</view>
						</view>
					</view>
				</view>

				<view class="flow-card refund-card">
					<view class="refund-heading">
						<view>
							<text>申请退款</text>
							<text>退款方式：原支付路径退回</text>
						</view>
						<text>¥{{ application.refundAmount }}</text>
					</view>
					<view class="refund-note">
						<image src="/static/ui-icons/clock.png" mode="aspectFit" />
						<text>审核通过后，实际到账时间以支付渠道处理为准。</text>
					</view>
				</view>

				<view class="flow-card info-card">
					<text class="flow-card-title">申请信息</text>
					<view class="info-row"><text>申请原因</text><text>{{ application.reason }}</text></view>
					<view class="info-row"><text>问题描述</text><text>{{ application.description }}</text></view>
					<view class="info-row"><text>联系电话</text><text>{{ maskPhone(application.contactPhone) }}</text></view>
					<view class="info-row"><text>申请时间</text><text>{{ application.submittedAt }}</text></view>
					<view v-if="application.photos && application.photos.length" class="proof-list">
						<image
							v-for="(photo, index) in application.photos"
							:key="photo"
							:src="photo"
							mode="aspectFill"
							@tap="previewProof(index)"
						/>
					</view>
				</view>

				<view class="flow-card order-card">
					<view class="order-title"><text>关联订单</text><text @tap="openOrder">查看订单 ›</text></view>
					<view class="order-main">
						<image src="/static/orders/icons/package.png" mode="aspectFit" />
						<view>
							<text>帮我送 · 文件资料</text>
							<text>星海广场 → 苏州中心办公楼</text>
						</view>
						<text>¥25.00</text>
					</view>
				</view>

				<view class="service-tip">
					<image src="/static/ui-icons/shield.png" mode="aspectFit" />
					<text>平台不会要求你脱离应用私下退款，请注意识别异常链接和电话。</text>
				</view>
			</view>
		</scroll-view>

		<view class="flow-bottom">
			<button class="flow-secondary withdraw-button" hover-class="flow-pressed" @tap="withdraw">撤销售后</button>
			<button class="flow-primary service-button" hover-class="flow-pressed" @tap="contactService">联系客服</button>
		</view>
	</view>
</template>

<script>
import AppPageHeader from '../../../components/app-page-header/app-page-header.vue'

export default {
	components: { AppPageHeader },
	data() {
		return {
			afterSaleNo: 'AS2026072815080062',
			application: {
				reason: '物品损坏或缺失',
				refundAmount: '25.00',
				description: '文件袋外包装破损，申请平台核实处理。',
				photos: [],
				contactPhone: '13812345678',
				submittedAt: '2026-07-28 15:08'
			},
			progress: [
				{ title: '平台审核中', time: '15:10', desc: '专员正在核实订单和相关凭证' },
				{ title: '售后申请已提交', time: '15:08', desc: '申请信息提交成功，等待平台处理' },
				{ title: '订单配送完成', time: '14:58', desc: '订单已确认完成' }
			]
		}
	},
	onShow() {
		const saved = uni.getStorageSync('after_sale_application')
		if (saved && typeof saved === 'object') this.application = { ...this.application, ...saved }
	},
	methods: {
		maskPhone(phone) {
			const value = String(phone || '')
			return value.length === 11 ? value.slice(0, 3) + '****' + value.slice(7) : value
		},
		copyNumber() {
			uni.setClipboardData({ data: this.afterSaleNo })
		},
		previewProof(index) {
			uni.previewImage({ current: this.application.photos[index], urls: this.application.photos })
		},
		openOrder() {
			uni.navigateTo({ url: '/pages/order/detail/index' })
		},
		contactService() {
			uni.showToast({ title: '正在连接售后客服', icon: 'none' })
		},
		withdraw() {
			uni.showModal({
				title: '撤销售后',
				content: '撤销后如仍在售后时效内，可重新发起申请。确定撤销吗？',
				confirmColor: '#ba1a1a',
				success: (result) => {
					if (!result.confirm) return
					uni.removeStorageSync('after_sale_application')
					uni.setStorageSync('order_active_tab', 'completed')
					uni.switchTab({ url: '/pages/orders/index' })
				}
			})
		}
	}
}
</script>

<style scoped>
.status-hero{margin-bottom:24rpx;padding:38rpx 30rpx 30rpx;display:flex;align-items:center;flex-direction:column;border-radius:28rpx;color:#fff;background:linear-gradient(145deg,#7069d8,#4e61c7);box-shadow:0 18rpx 40rpx rgba(64,77,175,.2)}.status-icon{width:94rpx;height:94rpx;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(255,255,255,.18)}.status-icon image{width:54rpx;height:54rpx;filter:brightness(0) invert(1);background:transparent}.status-title{margin-top:19rpx;font-size:36rpx;font-weight:800}.status-desc{margin-top:8rpx;font-size:23rpx;opacity:.85}.status-number{width:100%;margin-top:28rpx;padding-top:22rpx;display:flex;align-items:center;border-top:2rpx solid rgba(255,255,255,.18);font-size:21rpx}.status-number text:nth-child(2){flex:1;margin-left:14rpx}.status-number text:last-child{padding:7rpx 14rpx;border-radius:20rpx;background:rgba(255,255,255,.16)}.progress-list{margin-top:-4rpx}.progress-item{display:flex}.progress-axis{width:38rpx;display:flex;align-items:center;flex-direction:column}.progress-dot{width:18rpx;height:18rpx;margin-top:7rpx;border:5rpx solid #d7def5;border-radius:50%;box-sizing:border-box;background:#fff}.progress-line{width:3rpx;min-height:82rpx;flex:1;margin:5rpx 0;background:#e1e8ff}.progress-item.active .progress-dot{width:21rpx;height:21rpx;border-color:#ff6b3d;box-shadow:0 0 0 7rpx #fff0ec}.progress-copy{min-width:0;flex:1;padding:0 0 31rpx 13rpx}.progress-copy>view{display:flex;align-items:center;justify-content:space-between}.progress-copy>view text:first-child{font-size:26rpx;font-weight:700}.progress-item.active .progress-copy>view text:first-child{color:#ae3203}.progress-copy>view text:last-child{color:#9b8c87;font-size:21rpx}.progress-copy>text{display:block;margin-top:8rpx;color:#8d7169;font-size:22rpx}.refund-heading{display:flex;align-items:center;justify-content:space-between}.refund-heading>view{display:flex;flex-direction:column}.refund-heading>view text:first-child{font-size:29rpx;font-weight:800}.refund-heading>view text:last-child{margin-top:8rpx;color:#8d7169;font-size:21rpx}.refund-heading>text{color:#ba1a1a;font-size:39rpx;font-weight:800}.refund-note{margin-top:23rpx;padding:17rpx 20rpx;display:flex;gap:12rpx;border-radius:15rpx;color:#725a23;background:#fff8e5;font-size:21rpx;line-height:1.5}.refund-note image{width:32rpx;height:32rpx;flex:0 0 32rpx;background:transparent}.info-row{padding:16rpx 0;display:flex;align-items:flex-start;justify-content:space-between;font-size:24rpx}.info-row>text:first-child{width:150rpx;flex:0 0 150rpx;color:#8d7169}.info-row>text:last-child{max-width:470rpx;color:#29343a;text-align:right;line-height:1.5}.proof-list{margin-top:15rpx;display:flex;flex-wrap:wrap;gap:13rpx}.proof-list image{width:145rpx;height:145rpx;border-radius:15rpx}.order-title{display:flex;align-items:center;justify-content:space-between}.order-title text:first-child{font-size:30rpx;font-weight:800}.order-title text:last-child{color:#ff643f;font-size:23rpx}.order-main{margin-top:24rpx;padding-top:22rpx;display:flex;align-items:center;border-top:2rpx solid #edf0ff}.order-main>image{width:62rpx;height:62rpx;background:transparent}.order-main>view{min-width:0;flex:1;margin-left:18rpx;display:flex;flex-direction:column}.order-main>view text:first-child{font-size:25rpx;font-weight:700}.order-main>view text:last-child{margin-top:7rpx;overflow:hidden;color:#8d7169;font-size:21rpx;white-space:nowrap;text-overflow:ellipsis}.order-main>text{margin-left:15rpx;font-size:26rpx;font-weight:800}.service-tip{padding:20rpx 24rpx;display:flex;gap:14rpx;border-radius:18rpx;color:#006c45;background:#eaf7f2;font-size:22rpx;line-height:1.5}.service-tip image{width:34rpx;height:34rpx;flex:0 0 34rpx;background:transparent}.withdraw-button{flex:.8}.service-button{flex:1.2}
</style>
