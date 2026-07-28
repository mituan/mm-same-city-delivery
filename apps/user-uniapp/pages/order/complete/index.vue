<template>
	<view class="flow-page complete-page">
		<AppPageHeader title="确认完成" />

		<scroll-view class="flow-scroll" scroll-y :show-scrollbar="false">
			<view class="flow-content">
				<view class="complete-hero">
					<view class="check-circle">
						<image src="/static/orders/icons/check.png" mode="aspectFit" />
					</view>
					<text class="hero-title">物品已送达</text>
					<text class="hero-desc">请确认物品已经收到且状态完好</text>
				</view>

				<view class="flow-card rider-card">
					<image class="rider-avatar" src="/static/orders/icons/rider.png" mode="aspectFill" />
					<view class="rider-copy">
						<text>陈师傅已完成配送</text>
						<text>送达时间 2026-07-28 14:58</text>
					</view>
					<view class="delivered-tag">已送达</view>
				</view>

				<view class="flow-card">
					<text class="flow-card-title">完成前请确认</text>
					<view class="check-list">
						<view v-for="item in checks" :key="item.key" class="check-row" @tap="toggleCheck(item.key)">
							<view class="check-box" :class="{ active: selectedChecks.includes(item.key) }">
								<text v-if="selectedChecks.includes(item.key)">✓</text>
							</view>
							<view><text>{{ item.title }}</text><text>{{ item.desc }}</text></view>
						</view>
					</view>
				</view>

				<view class="flow-card order-card">
					<text class="flow-card-title">本次配送</text>
					<view class="route-points">
						<view class="route-row"><view class="route-dot" /><text class="route-name">星海广场 A座</text><text class="route-detail">取件地址</text></view>
						<view class="route-row"><view class="route-dot" /><text class="route-name">苏州中心办公楼 18F</text><text class="route-detail">收件地址</text></view>
					</view>
					<view class="order-total"><text>订单实付</text><text>¥25.00</text></view>
				</view>

				<view class="after-tip">
					<image src="/static/ui-icons/shield.png" mode="aspectFit" />
					<view>
						<text>售后保障</text>
						<text>确认完成后，如发现配送问题，仍可在订单售后时效内提交凭证申请处理。</text>
					</view>
				</view>

				<text class="confirm-notice">确认完成后订单状态将更新为“已完成”</text>
			</view>
		</scroll-view>

		<view class="flow-bottom">
			<button class="flow-secondary issue-button" hover-class="flow-pressed" @tap="reportIssue">物品有问题</button>
			<button class="flow-primary complete-button" :class="{ disabled: !allChecked || submitting }" hover-class="flow-pressed" @tap="confirmComplete">
				{{ submitting ? '确认中…' : '确认完成' }}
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
			checks: [
				{ key: 'received', title: '已收到物品', desc: '收件人确认物品已经送达' },
				{ key: 'intact', title: '外观状态完好', desc: '包装无明显破损或污染' },
				{ key: 'quantity', title: '数量核对无误', desc: '物品数量与订单信息一致' }
			],
			selectedChecks: [],
			submitting: false
		}
	},
	computed: {
		allChecked() {
			return this.selectedChecks.length === this.checks.length
		}
	},
	methods: {
		toggleCheck(key) {
			const index = this.selectedChecks.indexOf(key)
			if (index >= 0) this.selectedChecks.splice(index, 1)
			else this.selectedChecks.push(key)
		},
		reportIssue() {
			uni.navigateTo({ url: '/pages/after-sale/apply/index' })
		},
		confirmComplete() {
			if (!this.allChecked || this.submitting) {
				if (!this.allChecked) uni.showToast({ title: '请先完成全部确认项', icon: 'none' })
				return
			}
			uni.showModal({
				title: '确认订单已完成？',
				content: '请确保物品已经收到且核对无误。',
				confirmText: '确认完成',
				success: (result) => {
					if (!result.confirm) return
					this.submitting = true
					uni.setStorageSync('last_completed_order', 'MM2026072814260086')
					setTimeout(() => {
						this.submitting = false
						uni.redirectTo({ url: '/pages/order/review/index' })
					}, 450)
				}
			})
		}
	}
}
</script>

<style scoped>
.complete-hero{height:315rpx;margin-bottom:24rpx;display:flex;align-items:center;justify-content:center;flex-direction:column;border-radius:28rpx;background:linear-gradient(145deg,#e8f8f1,#f7fffb);border:2rpx solid #caeadc}.check-circle{width:122rpx;height:122rpx;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#fff;box-shadow:0 14rpx 32rpx rgba(0,108,69,.12)}.check-circle image{width:72rpx;height:72rpx;background:transparent}.hero-title{margin-top:21rpx;color:#006c45;font-size:37rpx;font-weight:800}.hero-desc{margin-top:9rpx;color:#53756a;font-size:23rpx}.rider-card{display:flex;align-items:center}.rider-avatar{width:82rpx;height:82rpx;border-radius:50%;background:#e9edff}.rider-copy{min-width:0;flex:1;margin-left:19rpx;display:flex;flex-direction:column}.rider-copy text:first-child{font-size:27rpx;font-weight:700}.rider-copy text:last-child{margin-top:8rpx;color:#8d7169;font-size:21rpx}.delivered-tag{padding:8rpx 15rpx;border-radius:25rpx;color:#00865d;background:#e9f7f1;font-size:21rpx;font-weight:700}.check-list{margin-top:-5rpx}.check-row{min-height:112rpx;display:flex;align-items:center;border-bottom:2rpx solid #edf0ff}.check-row:last-child{border-bottom:0}.check-box{width:38rpx;height:38rpx;flex:0 0 38rpx;display:flex;align-items:center;justify-content:center;border:3rpx solid #ccd6f4;border-radius:10rpx;color:#fff;font-size:24rpx}.check-box.active{border-color:#22a06b;background:#22a06b}.check-row>view:last-child{margin-left:19rpx;display:flex;flex-direction:column}.check-row>view:last-child text:first-child{font-size:26rpx;font-weight:700}.check-row>view:last-child text:last-child{margin-top:7rpx;color:#8d7169;font-size:21rpx}.order-total{margin-top:15rpx;padding-top:22rpx;display:flex;align-items:center;justify-content:space-between;border-top:2rpx solid #edf0ff;font-size:25rpx}.order-total text:last-child{font-size:31rpx;font-weight:800}.after-tip{padding:23rpx 24rpx;display:flex;gap:15rpx;border-radius:19rpx;color:#006c45;background:#eaf7f2}.after-tip>image{width:38rpx;height:38rpx;flex:0 0 38rpx;background:transparent}.after-tip>view{display:flex;flex-direction:column}.after-tip>view text:first-child{font-size:25rpx;font-weight:700}.after-tip>view text:last-child{margin-top:7rpx;font-size:21rpx;line-height:1.5}.confirm-notice{display:block;margin-top:23rpx;color:#9b8c87;font-size:21rpx;text-align:center}.issue-button{flex:.85}.complete-button{flex:1.15;background:#22a06b}.disabled{opacity:.45}
</style>
