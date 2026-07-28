<template>
	<view class="flow-page aftersale-page">
		<AppPageHeader title="申请售后" />

		<scroll-view class="flow-scroll" scroll-y :show-scrollbar="false">
			<view class="flow-content">
				<view class="flow-card order-card">
					<view class="order-heading">
						<view class="order-icon">
							<image src="/static/orders/icons/package.png" mode="aspectFit" />
						</view>
						<view class="order-copy">
							<text>帮我送 · 已完成</text>
							<text>订单号 MM2026072814260086</text>
						</view>
						<text class="order-price">¥25.00</text>
					</view>
					<view class="order-route">
						<text>星海广场 A座</text>
						<text>→</text>
						<text>苏州中心办公楼</text>
					</view>
				</view>

				<view class="flow-card">
					<text class="flow-card-title">售后类型</text>
					<view class="type-row">
						<view class="type-icon">
							<image src="/static/profile/icons/service.png" mode="aspectFit" />
						</view>
						<view>
							<text>申请退款</text>
							<text>平台审核通过后按原支付路径退回</text>
						</view>
						<view class="selected-radio"><view /></view>
					</view>
				</view>

				<view class="flow-card">
					<text class="flow-card-title">申请原因</text>
					<view class="reason-list">
						<view
							v-for="reason in reasons"
							:key="reason"
							class="reason-row"
							@tap="selectedReason = reason"
						>
							<text>{{ reason }}</text>
							<view class="reason-radio" :class="{ active: selectedReason === reason }">
								<view v-if="selectedReason === reason" />
							</view>
						</view>
					</view>
				</view>

				<view class="flow-card amount-card">
					<view class="amount-title">
						<text>退款金额</text>
						<text>最多可退 ¥25.00</text>
					</view>
					<view class="amount-input">
						<text>¥</text>
						<input v-model="refundAmount" type="digit" maxlength="6" />
					</view>
					<text class="amount-tip">最终退款金额以平台审核结果为准</text>
				</view>

				<view class="flow-card">
					<view class="description-heading">
						<text class="flow-card-title">问题描述</text>
						<text>{{ description.length }}/200</text>
					</view>
					<textarea
						v-model.trim="description"
						class="description-input"
						maxlength="200"
						placeholder="请详细描述遇到的问题，便于平台快速处理"
					/>
				</view>

				<view class="flow-card">
					<view class="photo-heading">
						<text class="flow-card-title">上传凭证</text>
						<text>{{ photos.length }}/6</text>
					</view>
					<text class="photo-tip">支持物品照片、聊天截图等有效凭证</text>
					<view class="photo-grid">
						<view v-for="(photo, index) in photos" :key="photo" class="photo-item">
							<image :src="photo" mode="aspectFill" @tap="previewPhoto(index)" />
							<text @tap.stop="removePhoto(index)">×</text>
						</view>
						<view v-if="photos.length < 6" class="photo-add" hover-class="flow-pressed" @tap="choosePhotos">
							<image src="/static/ui-icons/photo.png" mode="aspectFit" />
							<text>添加图片</text>
						</view>
					</view>
				</view>

				<view class="flow-card contact-card">
					<text class="flow-card-title">联系电话</text>
					<input v-model.trim="contactPhone" type="number" maxlength="11" placeholder="请输入便于联系的手机号" />
				</view>

				<view class="privacy-tip">
					<image src="/static/ui-icons/shield.png" mode="aspectFit" />
					<text>提交后平台将在服务时间内处理，请保持联系电话畅通。</text>
				</view>
			</view>
		</scroll-view>

		<view class="flow-bottom">
			<button
				class="flow-primary submit-button"
				:class="{ disabled: submitting }"
				hover-class="flow-pressed"
				@tap="submitApplication"
			>
				{{ submitting ? '正在提交…' : '提交售后申请' }}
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
			reasons: ['物品损坏或缺失', '配送严重超时', '未收到物品', '服务态度问题', '其他问题'],
			selectedReason: '',
			refundAmount: '25.00',
			description: '',
			photos: [],
			contactPhone: '13812345678',
			submitting: false
		}
	},
	methods: {
		choosePhotos() {
			uni.chooseImage({
				count: 6 - this.photos.length,
				sizeType: ['compressed'],
				success: (result) => {
					this.photos = this.photos.concat(result.tempFilePaths).slice(0, 6)
				}
			})
		},
		removePhoto(index) {
			this.photos.splice(index, 1)
		},
		previewPhoto(index) {
			uni.previewImage({
				current: this.photos[index],
				urls: this.photos
			})
		},
		submitApplication() {
			if (this.submitting) return
			if (!this.selectedReason) {
				uni.showToast({ title: '请选择申请原因', icon: 'none' })
				return
			}
			const amount = Number(this.refundAmount)
			if (!amount || amount <= 0 || amount > 25) {
				uni.showToast({ title: '请输入正确的退款金额', icon: 'none' })
				return
			}
			if (!/^1\d{10}$/.test(this.contactPhone)) {
				uni.showToast({ title: '请输入正确的联系电话', icon: 'none' })
				return
			}

			this.submitting = true
			uni.setStorageSync('after_sale_application', {
				reason: this.selectedReason,
				refundAmount: amount.toFixed(2),
				description: this.description || '用户未填写补充说明',
				photos: this.photos,
				contactPhone: this.contactPhone,
				submittedAt: '2026-07-28 15:08'
			})
			setTimeout(() => {
				this.submitting = false
				uni.redirectTo({ url: '/pages/after-sale/detail/index' })
			}, 450)
		}
	}
}
</script>

<style scoped>
.order-heading{display:flex;align-items:center}.order-icon{width:78rpx;height:78rpx;flex:0 0 78rpx;display:flex;align-items:center;justify-content:center;border-radius:20rpx;background:#fff0ec}.order-icon image{width:48rpx;height:48rpx;background:transparent}.order-copy{min-width:0;flex:1;margin-left:20rpx;display:flex;flex-direction:column}.order-copy text:first-child{font-size:28rpx;font-weight:800}.order-copy text:last-child{margin-top:7rpx;color:#8d7169;font-size:21rpx}.order-price{margin-left:18rpx;font-size:29rpx;font-weight:800}.order-route{margin-top:24rpx;padding-top:22rpx;display:flex;align-items:center;gap:12rpx;border-top:2rpx solid #edf0ff;color:#66514b;font-size:23rpx}.order-route text:first-child,.order-route text:last-child{min-width:0;flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.order-route text:last-child{text-align:right}.type-row{display:flex;align-items:center}.type-icon{width:70rpx;height:70rpx;display:flex;align-items:center;justify-content:center;border-radius:20rpx;background:#e9edff}.type-icon image{width:42rpx;height:42rpx;background:transparent}.type-row>view:nth-child(2){min-width:0;flex:1;margin-left:20rpx;display:flex;flex-direction:column}.type-row>view:nth-child(2) text:first-child{font-size:27rpx;font-weight:700}.type-row>view:nth-child(2) text:last-child{margin-top:7rpx;color:#8d7169;font-size:21rpx}.selected-radio,.reason-radio{display:flex;align-items:center;justify-content:center;border:3rpx solid #ff6b3d;border-radius:50%}.selected-radio{width:36rpx;height:36rpx}.selected-radio view,.reason-radio view{border-radius:50%;background:#ff6b3d}.selected-radio view{width:21rpx;height:21rpx}.reason-list{margin-top:-10rpx}.reason-row{height:94rpx;display:flex;align-items:center;justify-content:space-between;border-bottom:2rpx solid #edf0ff;font-size:26rpx}.reason-row:last-child{border-bottom:0}.reason-radio{width:34rpx;height:34rpx;border-color:#ccd6f4}.reason-radio.active{border-color:#ff6b3d}.reason-radio view{width:19rpx;height:19rpx}.amount-title,.description-heading,.photo-heading{display:flex;align-items:center;justify-content:space-between}.amount-title text:first-child{font-size:30rpx;font-weight:800}.amount-title text:last-child,.description-heading>text:last-child,.photo-heading>text:last-child{color:#8d7169;font-size:21rpx}.amount-input{height:96rpx;margin-top:20rpx;padding:0 24rpx;display:flex;align-items:center;border-radius:18rpx;background:#f1f3ff}.amount-input>text{font-size:38rpx;font-weight:800}.amount-input input{height:90rpx;margin-left:12rpx;flex:1;font-size:40rpx;font-weight:800}.amount-tip{display:block;margin-top:13rpx;color:#8d7169;font-size:21rpx}.description-heading .flow-card-title,.photo-heading .flow-card-title{margin-bottom:0}.description-input{width:100%;height:190rpx;margin-top:22rpx;padding:22rpx;box-sizing:border-box;border-radius:18rpx;background:#f1f3ff;font-size:25rpx;line-height:1.55}.photo-tip{display:block;margin-top:9rpx;color:#8d7169;font-size:21rpx}.photo-grid{margin-top:22rpx;display:flex;flex-wrap:wrap;gap:16rpx}.photo-item,.photo-add{position:relative;width:148rpx;height:148rpx;border-radius:16rpx;overflow:hidden}.photo-item>image{width:100%;height:100%}.photo-item>text{position:absolute;top:6rpx;right:6rpx;width:38rpx;height:38rpx;display:flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;background:rgba(18,27,46,.72);font-size:28rpx}.photo-add{display:flex;align-items:center;justify-content:center;flex-direction:column;border:3rpx dashed #ccd6f4;box-sizing:border-box;color:#8d7169;font-size:21rpx}.photo-add image{width:48rpx;height:48rpx;background:transparent}.photo-add text{margin-top:8rpx}.contact-card input{height:84rpx;padding:0 22rpx;border-radius:17rpx;background:#f1f3ff;font-size:26rpx}.privacy-tip{padding:20rpx 24rpx;display:flex;gap:14rpx;border-radius:18rpx;color:#006c45;background:#eaf7f2;font-size:22rpx;line-height:1.5}.privacy-tip image{width:34rpx;height:34rpx;flex:0 0 34rpx;background:transparent}.submit-button{width:100%}.disabled{opacity:.55}
</style>
