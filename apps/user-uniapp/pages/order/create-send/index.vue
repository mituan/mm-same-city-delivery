<template>
	<view class="flow-page send-page">
		<app-page-header title="帮我送" />
		<scroll-view class="flow-scroll" scroll-y :show-scrollbar="false">
			<view class="flow-content">
				<view class="flow-card address-card">
					<view class="route-points">
						<view class="route-row" @tap="chooseAddress('pickup')">
							<view class="route-dot"></view>
							<text class="route-name">{{ pickup.place_name || '填写取件地址' }}</text>
							<text class="route-detail">{{ addressSummary(pickup) || '请选择取件地点、联系人和电话' }}</text>
						</view>
						<view class="route-row" @tap="chooseAddress('delivery')">
							<view class="route-dot"></view>
							<text class="route-name">{{ delivery.place_name || '填写收件地址' }}</text>
							<text class="route-detail">{{ addressSummary(delivery) || '请选择收件地点、联系人和电话' }}</text>
						</view>
					</view>
					<view class="swap-button" hover-class="flow-pressed" @tap="swapAddress">
						<image src="/static/ui-icons/swap.png" mode="aspectFit" />
					</view>
				</view>

				<view class="flow-card">
					<text class="flow-card-title">物品信息</text>
					<text class="field-title">物品类型</text>
					<view class="flow-chip-list">
						<view v-for="item in itemTypes" :key="item" class="flow-chip"
							:class="{ active: itemType === item }" @tap="itemType = item">{{ item }}</view>
					</view>
					<view class="control-row">
						<view><text class="field-title">重量</text><text class="flow-muted">超过 5kg 将重新计价</text></view>
						<view class="stepper">
							<view @tap="adjustWeight(-1)">−</view><text>{{ weight }} kg</text><view @tap="adjustWeight(1)">＋</view>
						</view>
					</view>
					<view class="control-row">
						<view><text class="field-title">数量</text><text class="flow-muted">请填写实际件数</text></view>
						<view class="stepper">
							<view @tap="adjustCount(-1)">−</view><text>{{ count }} 件</text><view @tap="adjustCount(1)">＋</view>
						</view>
					</view>
					<view class="photo-upload" hover-class="flow-pressed" @tap="choosePhoto">
						<image src="/static/ui-icons/photo.png" mode="aspectFit" />
						<text>添加物品照片</text><text>选填，便于骑手识别</text>
					</view>
				</view>

				<view class="flow-card">
					<text class="flow-card-title">配送信息</text>
					<view class="flow-row" @tap="selectTime">
						<view class="row-with-icon"><image src="/static/ui-icons/clock.png" mode="aspectFit" /><text class="flow-label">取件时间</text></view>
						<text class="flow-value">{{ pickupTime }} ›</text>
					</view>
					<view class="flow-row urgent-row">
						<view class="row-with-icon"><image src="/static/ui-icons/urgent.png" mode="aspectFit" /><view><text class="flow-value left">加急配送</text><text class="flow-muted">预计提前 15 分钟送达，+¥5</text></view></view>
						<switch :checked="urgent" color="#FF6B3D" @change="urgent = $event.detail.value" />
					</view>
					<text class="field-title tip-title">给骑手加小费</text>
					<view class="flow-chip-list">
						<view v-for="value in tips" :key="value" class="flow-chip"
							:class="{ active: tip === value }" @tap="tip = value">{{ value ? '¥' + value : '不加' }}</view>
					</view>
					<textarea v-model="remark" class="remark" maxlength="100"
						placeholder="备注物品特征、取件要求等（选填）" />
				</view>
			</view>
		</scroll-view>
		<view class="flow-bottom">
			<view class="flow-price"><text>预估费用</text><text>¥{{ estimatedPrice }}</text></view>
			<button class="flow-primary submit-button" hover-class="flow-pressed" @tap="submitOrder">下一步</button>
		</view>
	</view>
</template>

<script>
import AppPageHeader from '../../../components/app-page-header/app-page-header.vue'
export default {
	components: { AppPageHeader },
	data() {
		return {
			pickup: { place_name: '天府软件园 E区', contact_name: '张三', contact_phone_masked: '138****5678' },
			delivery: {},
			itemTypes: ['文件', '数码产品', '鲜花', '衣物', '其他'],
			itemType: '文件', weight: 1, count: 1, urgent: false, tip: 0,
			tips: [0, 2, 5, 10], pickupTime: '立即取件', remark: '', addressRole: ''
		}
	},
	computed: {
		estimatedPrice() { return (12 + Math.max(0, this.weight - 1) * 2 + (this.urgent ? 5 : 0) + this.tip).toFixed(2) }
	},
	onShow() {
		const selected = uni.getStorageSync('selected_address')
		if (selected && selected.role) {
			const { role, ...address } = selected
			this[role] = address
			uni.removeStorageSync('selected_address')
		}
	},
	methods: {
		addressSummary(address) {
			return [address.detail_address, address.door_no, address.contact_name, address.contact_phone_masked]
				.filter(Boolean)
				.join(' ')
		},
		chooseAddress(role) { uni.setStorageSync('address_role', role); uni.navigateTo({ url: '/pages/address/map-picker/index' }) },
		swapAddress() { const value = this.pickup; this.pickup = this.delivery; this.delivery = value },
		adjustWeight(value) { this.weight = Math.min(20, Math.max(1, this.weight + value)) },
		adjustCount(value) { this.count = Math.min(20, Math.max(1, this.count + value)) },
		choosePhoto() { uni.chooseImage({ count: 3, success: () => uni.showToast({ title: '照片已添加', icon: 'none' }) }) },
		selectTime() { this.pickupTime = this.pickupTime === '立即取件' ? '今天 18:30' : '立即取件' },
		submitOrder() {
			if (!this.pickup.place_name || !this.delivery.place_name) return uni.showToast({ title: '请先填写取送地址', icon: 'none' })
			uni.setStorageSync('draft_order_price', this.estimatedPrice)
			uni.navigateTo({ url: '/pages/order/confirm/index' })
		}
	}
}
</script>

<style scoped>
.address-card{position:relative;padding-right:94rpx}.swap-button{position:absolute;right:27rpx;top:86rpx;width:58rpx;height:58rpx;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#fff0ec}.swap-button image{width:34rpx;height:34rpx;background:transparent}
.field-title{display:block;margin:10rpx 0 18rpx;font-size:27rpx;font-weight:700}.control-row{min-height:120rpx;display:flex;align-items:center;justify-content:space-between;border-bottom:2rpx solid #edf0ff}.control-row>view:first-child{display:flex;flex-direction:column}.stepper{display:flex;align-items:center;gap:22rpx}.stepper view{width:58rpx;height:58rpx;display:flex;align-items:center;justify-content:center;border-radius:50%;background:#f1f3ff;color:#ff6b3d;font-size:35rpx}.stepper text{min-width:70rpx;font-size:27rpx;font-weight:700;text-align:center}.photo-upload{height:140rpx;margin-top:25rpx;display:flex;align-items:center;justify-content:center;flex-direction:column;border:3rpx dashed #d9e2fc;border-radius:18rpx;color:#59413a}.photo-upload image{width:46rpx;height:46rpx;background:transparent}.photo-upload text:nth-child(2){margin-top:8rpx;font-size:25rpx;font-weight:700}.photo-upload text:last-child{margin-top:4rpx;color:#8d7169;font-size:21rpx}.row-with-icon{display:flex;align-items:center;gap:18rpx}.row-with-icon image{width:42rpx;height:42rpx;background:transparent}.urgent-row{min-height:108rpx}.row-with-icon>view{display:flex;flex-direction:column}.left{text-align:left}.tip-title{margin-top:25rpx}.remark{width:100%;height:130rpx;margin-top:25rpx;padding:22rpx;box-sizing:border-box;border-radius:16rpx;background:#f1f3ff;font-size:25rpx}.submit-button{flex:1}
</style>
