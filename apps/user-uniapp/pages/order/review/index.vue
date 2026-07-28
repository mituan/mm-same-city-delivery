<template>
	<view class="flow-page review-page">
		<AppPageHeader title="订单评价" right-text="暂不评价" @right="skipReview" />

		<scroll-view class="flow-scroll" scroll-y :show-scrollbar="false">
			<view class="flow-content">
				<view class="review-hero">
					<view class="rider-wrap">
						<image src="/static/orders/icons/rider.png" mode="aspectFill" />
						<view class="delivered-check">✓</view>
					</view>
					<text class="rider-name">陈师傅</text>
					<text class="delivery-meta">本次配送已于 14:58 完成</text>
					<text class="review-prompt">骑手服务得怎么样？</text>
					<view class="main-stars">
						<image
							v-for="value in 5"
							:key="value"
							:src="value <= rating ? '/static/review/star-active.png' : '/static/review/star-inactive.png'"
							mode="aspectFit"
							hover-class="star-pressed"
							@tap="setRating(value)"
						/>
					</view>
					<text class="rating-label">{{ ratingLabel }}</text>
				</view>

				<view class="flow-card tag-card">
					<text class="flow-card-title">选择评价标签</text>
					<text class="section-tip">可多选，让骑手更了解你的感受</text>
					<view class="tag-list">
						<view
							v-for="tag in visibleTags"
							:key="tag"
							class="review-tag"
							:class="{ active: selectedTags.includes(tag) }"
							@tap="toggleTag(tag)"
						>
							<text>{{ selectedTags.includes(tag) ? '✓ ' : '' }}{{ tag }}</text>
						</view>
					</view>
				</view>

				<view class="flow-card dimension-card">
					<text class="flow-card-title">分项评分</text>
					<view v-for="item in dimensions" :key="item.key" class="dimension-row">
						<view><text>{{ item.label }}</text><text>{{ item.tip }}</text></view>
						<view class="mini-stars">
							<image
								v-for="value in 5"
								:key="value"
								:src="value <= scores[item.key] ? '/static/review/star-active.png' : '/static/review/star-inactive.png'"
								mode="aspectFit"
								@tap="scores[item.key] = value"
							/>
						</view>
					</view>
				</view>

				<view class="flow-card comment-card">
					<view class="comment-heading">
						<text class="flow-card-title">写下评价</text>
						<text>{{ comment.length }}/200</text>
					</view>
					<textarea
						v-model.trim="comment"
						class="comment-input"
						maxlength="200"
						placeholder="分享本次配送体验，帮助我们持续改进（选填）"
					/>
				</view>

				<view class="flow-card">
					<view class="photo-heading">
						<view>
							<text class="flow-card-title">添加图片</text>
							<text>最多上传 6 张，选填</text>
						</view>
						<text>{{ photos.length }}/6</text>
					</view>
					<view class="photo-grid">
						<view v-for="(photo, index) in photos" :key="photo" class="photo-item">
							<image :src="photo" mode="aspectFill" @tap="previewPhoto(index)" />
							<text @tap.stop="removePhoto(index)">×</text>
						</view>
						<view v-if="photos.length < 6" class="photo-add" hover-class="flow-pressed" @tap="choosePhotos">
							<image src="/static/ui-icons/photo.png" mode="aspectFit" />
							<text>上传图片</text>
						</view>
					</view>
				</view>

				<view class="flow-card anonymous-card">
					<view>
						<text>匿名评价</text>
						<text>开启后骑手无法看到你的头像和昵称</text>
					</view>
					<switch :checked="anonymous" color="#FF6B3D" @change="anonymous = $event.detail.value" />
				</view>

				<view class="order-summary">
					<image src="/static/orders/icons/package.png" mode="aspectFit" />
					<view>
						<text>帮我送 · 文件资料</text>
						<text>星海广场 → 苏州中心办公楼</text>
					</view>
					<text>¥25.00</text>
				</view>
			</view>
		</scroll-view>

		<view class="flow-bottom">
			<button
				class="flow-primary submit-button"
				:class="{ disabled: !rating || submitting }"
				hover-class="flow-pressed"
				@tap="submitReview"
			>
				{{ submitting ? '正在提交…' : '提交评价' }}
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
			rating: 0,
			selectedTags: [],
			comment: '',
			photos: [],
			anonymous: true,
			submitting: false,
			positiveTags: ['送达速度快', '态度友好', '沟通及时', '物品保护好', '着装整洁', '路线熟悉'],
			negativeTags: ['送达较慢', '沟通不顺畅', '物品有破损', '服务态度欠佳', '未按要求配送', '其他问题'],
			dimensions: [
				{ key: 'speed', label: '配送速度', tip: '是否按预计时间送达' },
				{ key: 'service', label: '服务态度', tip: '沟通与服务是否友好' },
				{ key: 'care', label: '物品保护', tip: '物品是否妥善送达' }
			],
			scores: {
				speed: 5,
				service: 5,
				care: 5
			}
		}
	},
	computed: {
		ratingLabel() {
			return ['', '很不满意', '不太满意', '一般', '满意', '非常满意'][this.rating] || '点击星星评分'
		},
		visibleTags() {
			return this.rating && this.rating <= 3 ? this.negativeTags : this.positiveTags
		}
	},
	methods: {
		setRating(value) {
			this.rating = value
			this.selectedTags = []
			this.scores = {
				speed: value,
				service: value,
				care: value
			}
		},
		toggleTag(tag) {
			const index = this.selectedTags.indexOf(tag)
			if (index >= 0) this.selectedTags.splice(index, 1)
			else this.selectedTags.push(tag)
		},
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
		skipReview() {
			uni.setStorageSync('order_active_tab', 'completed')
			uni.switchTab({ url: '/pages/orders/index' })
		},
		submitReview() {
			if (!this.rating) {
				uni.showToast({ title: '请先选择总体评分', icon: 'none' })
				return
			}
			if (this.submitting) return
			this.submitting = true
			uni.setStorageSync('last_order_review', {
				rating: this.rating,
				tags: this.selectedTags,
				scores: this.scores,
				comment: this.comment,
				photos: this.photos,
				anonymous: this.anonymous
			})
			setTimeout(() => {
				this.submitting = false
				uni.showModal({
					title: '评价已提交',
					content: '感谢你的反馈，我们会持续优化配送服务。',
					showCancel: false,
					success: () => {
						uni.setStorageSync('order_active_tab', 'completed')
						uni.switchTab({ url: '/pages/orders/index' })
					}
				})
			}, 450)
		}
	}
}
</script>

<style scoped>
.review-hero{margin-bottom:24rpx;padding:35rpx 30rpx 32rpx;display:flex;align-items:center;flex-direction:column;border-radius:29rpx;background:linear-gradient(150deg,#fff8e8,#fff0ec);border:2rpx solid #f5dfc5}.rider-wrap{position:relative;width:112rpx;height:112rpx}.rider-wrap>image{width:100%;height:100%;border:5rpx solid #fff;border-radius:50%;box-sizing:border-box;background:#e9edff;box-shadow:0 12rpx 28rpx rgba(23,32,51,.12)}.delivered-check{position:absolute;right:-4rpx;bottom:0;width:37rpx;height:37rpx;display:flex;align-items:center;justify-content:center;border:4rpx solid #fff;border-radius:50%;box-sizing:border-box;color:#fff;background:#22a06b;font-size:20rpx;font-weight:800}.rider-name{margin-top:16rpx;font-size:30rpx;font-weight:800}.delivery-meta{margin-top:7rpx;color:#8d7169;font-size:21rpx}.review-prompt{margin-top:25rpx;font-size:26rpx;font-weight:700}.main-stars{margin-top:17rpx;display:flex;gap:14rpx}.main-stars image{width:64rpx;height:64rpx;background:transparent}.star-pressed{transform:scale(.86)}.rating-label{min-height:33rpx;margin-top:13rpx;color:#c87100;font-size:24rpx;font-weight:700}.section-tip{display:block;margin-top:-13rpx;color:#8d7169;font-size:21rpx}.tag-list{margin-top:22rpx;display:flex;flex-wrap:wrap;gap:15rpx}.review-tag{padding:14rpx 20rpx;border:2rpx solid #e1e8ff;border-radius:35rpx;color:#66514b;background:#f9f9ff;font-size:23rpx}.review-tag.active{border-color:#ff6b3d;color:#ae3203;background:#fff0ec;font-weight:700}.dimension-row{min-height:105rpx;display:flex;align-items:center;justify-content:space-between;border-bottom:2rpx solid #edf0ff}.dimension-row:last-child{border-bottom:0}.dimension-row>view:first-child{display:flex;flex-direction:column}.dimension-row>view:first-child text:first-child{font-size:25rpx;font-weight:700}.dimension-row>view:first-child text:last-child{margin-top:6rpx;color:#8d7169;font-size:20rpx}.mini-stars{display:flex;gap:7rpx}.mini-stars image{width:38rpx;height:38rpx;background:transparent}.comment-heading{display:flex;align-items:center;justify-content:space-between}.comment-heading .flow-card-title{margin-bottom:0}.comment-heading>text:last-child{color:#8d7169;font-size:21rpx}.comment-input{width:100%;height:185rpx;margin-top:22rpx;padding:22rpx;box-sizing:border-box;border-radius:18rpx;background:#f1f3ff;font-size:24rpx;line-height:1.55}.photo-heading{display:flex;align-items:flex-start;justify-content:space-between}.photo-heading>view{display:flex;flex-direction:column}.photo-heading .flow-card-title{margin-bottom:0}.photo-heading>view>text:last-child,.photo-heading>text{margin-top:7rpx;color:#8d7169;font-size:21rpx}.photo-grid{margin-top:22rpx;display:flex;flex-wrap:wrap;gap:16rpx}.photo-item,.photo-add{position:relative;width:148rpx;height:148rpx;overflow:hidden;border-radius:16rpx}.photo-item>image{width:100%;height:100%}.photo-item>text{position:absolute;top:6rpx;right:6rpx;width:38rpx;height:38rpx;display:flex;align-items:center;justify-content:center;border-radius:50%;color:#fff;background:rgba(18,27,46,.72);font-size:28rpx}.photo-add{display:flex;align-items:center;justify-content:center;flex-direction:column;border:3rpx dashed #ccd6f4;box-sizing:border-box;color:#8d7169;font-size:21rpx}.photo-add image{width:48rpx;height:48rpx;background:transparent}.photo-add text{margin-top:8rpx}.anonymous-card{min-height:125rpx;display:flex;align-items:center;justify-content:space-between}.anonymous-card>view{display:flex;flex-direction:column}.anonymous-card>view text:first-child{font-size:27rpx;font-weight:700}.anonymous-card>view text:last-child{margin-top:8rpx;color:#8d7169;font-size:21rpx}.order-summary{padding:24rpx;display:flex;align-items:center;border-radius:21rpx;background:#eef1fb}.order-summary>image{width:55rpx;height:55rpx;background:transparent}.order-summary>view{min-width:0;flex:1;margin-left:16rpx;display:flex;flex-direction:column}.order-summary>view text:first-child{font-size:24rpx;font-weight:700}.order-summary>view text:last-child{margin-top:6rpx;overflow:hidden;color:#8d7169;font-size:20rpx;white-space:nowrap;text-overflow:ellipsis}.order-summary>text{margin-left:13rpx;font-size:25rpx;font-weight:800}.submit-button{width:100%}.disabled{opacity:.45}
</style>
