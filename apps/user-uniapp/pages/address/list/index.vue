<template>
	<view class="address-page">
		<AppPageHeader title="地址管理" :right-text="addresses.length ? (managing ? '完成' : '管理') : ''"
			@right="managing = !managing" />
		<scroll-view class="address-scroll" scroll-y :show-scrollbar="false" :lower-threshold="150"
			@scrolltolower.stop="onScrollToLower">
			<view v-if="addresses.length" class="address-list">
				<view v-for="address in addresses" :key="address._id" class="address-card"
					hover-class="address-card-pressed">
					<view class="address-badge" :class="tagClass(address.tag)">
						<image :src="tagIcon(address)" mode="aspectFit" />
					</view>

					<view class="address-content">
						<view class="address-heading">
							<text class="address-name">{{ tagLabel(address.tag) }}</text>
							<text v-if="address.is_default" class="default-tag">默认</text>
						</view>
						<text class="address-line">{{ address.place_name }} {{ address.door_no }}</text>
						<view class="contact-line">
							<text>{{ address.contact_name }}</text>
							<text>{{ address.contact_phone_masked }}</text>
						</view>
					</view>

					<view v-if="!managing" class="edit-action" @tap.stop="editAddress(address)">
						<image src="/static/ui-icons/edit.png" mode="aspectFit" />
					</view>
					<view v-else class="delete-action" @tap.stop="deleteAddress(address)">
						<image src="/static/address/delete.png" mode="aspectFit" />
						<text>删除</text>
					</view>
				</view>

				<view class="address-tip">
					<image src="/static/ui-icons/shield.png" mode="aspectFit" />
					<text>地址信息仅用于跑腿服务，平台会按隐私政策妥善保护。</text>
				</view>

				<view v-if="loading || listPage.total > listPage.pageSize" class="pagination-status">
					<text v-if="loading">
						正在加载…
					</text>

					<text v-else-if="finished">
						没有更多地址了
					</text>

					<text v-else>
						上拉加载更多
					</text>
				</view>
			</view>

			<view v-else-if="!initialized && loading" class="initial-loading">
				<text>正在加载地址…</text>
			</view>

			<view v-else-if="initialized" class="empty-address">
				<image src="/static/address/empty-address.png" mode="aspectFit" />
				<text class="empty-title">还没有常用地址</text>
				<text class="empty-desc">添加地址后，下单时可直接选择</text>
				<button class="empty-add" hover-class="flow-pressed" @tap="addAddress">添加第一个地址</button>
			</view>
		</scroll-view>

		<view v-if="addresses.length" class="flow-bottom">
			<button class="flow-primary add-button" hover-class="flow-pressed" @tap="addAddress">
				<image src="/static/address/plus.png" mode="aspectFit" />
				<text>新增地址</text>
			</button>
		</view>
	</view>
</template>

<script>
import AppPageHeader from '../../../components/app-page-header/app-page-header.vue'
import { addressApi } from '../../../api/module/address-api.js';

export default {
	components: { AppPageHeader },
	data() {
		return {
			addresses: [],
			managing: false,

			listPage: {
				page: 1,
				pageSize: 5,
				total: 0,
			},
			loading: false, //防止触底事件重复请求
			finished: false, //是否已加载全部数据
			initialized: false //区分“首次加载”和“真正空列表”
		}
	},
	onLoad(query) {
	},
	onShow() {
		this.loadAddresses({
			reset: true
		});

	},
	methods: {
		/**
		 * 标准化存储地址
		 * @param address
		 */
		normalizeStoredAddress(address = {}) {
			const longitude = Number(address.longitude)
			const latitude = Number(address.latitude)
			const tag = String(address.tag || 'OTHER').toUpperCase()

			return {
				_id: String(address._id || ''),
				contact_name: String(address.contact_name || ''),
				contact_phone_masked: String(address.contact_phone_masked || ''),
				city_code: String(address.city_code || ''),
				city_name: String(address.city_name || ''),
				district_code: String(address.district_code || ''),
				district_name: String(address.district_name || ''),
				place_name: String(address.place_name || ''),
				detail_address: String(address.detail_address || ''),
				door_no: String(address.door_no || ''),
				longitude: Number.isFinite(longitude) ? longitude : null,
				latitude: Number.isFinite(latitude) ? latitude : null,
				tag: ['HOME', 'COMPANY', 'SCHOOL', 'OTHER'].includes(tag) ? tag : 'OTHER',
				custom_tag: String(address.custom_tag || ''),
				is_default: address.is_default === true,
				serviceable: address.serviceable,
				validated_at: address.validated_at,
				created_at: address.created_at,
				updated_at: address.updated_at
			}
		},

		async loadAddresses({ reset = false } = {}) {
			console.log('loadAddresses========>',reset)
			// 守卫必须放在 try 外，避免提前 return 后 finally 错误释放 loading 锁。
			if (this.loading) return

			if (!reset && this.finished) return

			if (reset) {
				this.listPage.page = 1
				this.listPage.total = 0
				this.finished = false
			}

			const requestPage = this.listPage.page
			this.loading = true

			try {
				const params = {
					page: requestPage,
					page_size: this.listPage.pageSize
				}
				const addressTemp = await addressApi.getMyAddresses(params)
				console.log('addressTemp=====>', addressTemp)
				if (!addressTemp || addressTemp.errCode !== 0) {
					throw new Error(addressTemp?.errMsg || '地址加载失败')
				}
				const addressList = Array.isArray(addressTemp.addresses) ? addressTemp.addresses : []
				const newAddresses = addressList.map((address) => this.normalizeStoredAddress(address))
				if (reset) {
					// 刷新：替换原列表
					this.addresses = newAddresses
				} else {
					// 偏移分页时列表顺序可能变化，按地址ID去重后再追加。
					const existingIds = new Set(
						this.addresses.map((address) => address._id)
					)
					const uniqueAddresses = newAddresses.filter(
						(address) => !existingIds.has(address._id)
					)
					this.addresses.push(...uniqueAddresses)
				}

				const total = Number(addressTemp.pagination?.total)
				this.listPage.total = Number.isFinite(total) ? total : 0
				this.finished =
					this.addresses.length >= this.listPage.total ||
					newAddresses.length < this.listPage.pageSize

				if (!this.finished) {
					this.listPage.page = requestPage + 1
				}
			} catch (error) {
				console.log('addressTemperror=====》', error)
				uni.showToast({ title: error.errMsg || error.message || '地址加载失败', icon: 'none' })
			} finally {
				this.loading = false
				this.initialized = true
			}
		},
		tagIcon(address) {
			if (address.tag === 'COMPANY') return '/static/home/icons/address-work.png'
			if (address.tag === 'HOME') return '/static/home/icons/address-home.png'
			return '/static/profile/icons/location.png'
		},
		tagLabel(tag) {
			return { HOME: '家', COMPANY: '公司', SCHOOL: '学校', OTHER: '其他' }[tag] || '其他'
		},
		tagClass(tag) {
			return { HOME: 'badge-home', COMPANY: 'badge-work', SCHOOL: 'badge-other', OTHER: 'badge-other' }[tag] || 'badge-other'
		},
		addAddress() {
			uni.navigateTo({ url: '/pages/address/edit/index' })
		},
		editAddress(address) {
			uni.navigateTo({
				url: '/pages/address/edit/index',
				success: (res) => {
					res.eventChannel.emit('addressToEditId', address._id)
				}
			})
		},
		async deleteAddress(address) {
			uni.showModal({
				title: '删除地址',
				content: '确定删除“' + this.tagLabel(address.tag) + '”地址吗？',
				confirmColor: '#ba1a1a',
					success: async (result) => {
						if (!result.confirm) return

						try {
							const deleteResult = await addressApi.deleteAddress(address._id)

						if (!deleteResult || deleteResult.errCode !== 0) {
							throw new Error(deleteResult?.errMsg || '地址删除失败')
						}

						uni.showToast({
							title: deleteResult.errMsg || '地址删除成功',
							icon: 'success'
						})
						await this.loadAddresses({
							reset: true
						})
					} catch (error) {
						uni.showToast({
							title: error.errMsg || error.message || '地址删除失败',
							icon: 'none'
						})
					}
				}
			})
		},
		onScrollToLower() {
			console.log('触底了=====》')
			this.loadAddresses()
		}
	}
}
</script>

<style scoped>
.address-page {
	height: 100vh;
	overflow: hidden;
	color: #121b2e;
	background: #f9f9ff;
	font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

.address-scroll {
	height: calc(100vh - var(--status-bar-height) - 96rpx);
	box-sizing: border-box;
}

.address-list {
	padding: 24rpx 32rpx 180rpx;
}

.address-card {
	position: relative;
	min-height: 225rpx;
	margin-bottom: 24rpx;
	padding: 34rpx 96rpx 32rpx 32rpx;
	box-sizing: border-box;
	display: flex;
	align-items: flex-start;
	border: 2rpx solid #e1e8ff;
	border-radius: 25rpx;
	background: #ffffff;
	box-shadow: 0 12rpx 32rpx rgba(23, 32, 51, 0.05);
}

.address-card-pressed {
	transform: scale(0.986);
	background: #f6f7ff;
}

.address-badge {
	width: 78rpx;
	height: 78rpx;
	flex: 0 0 78rpx;
	margin-top: 4rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 23rpx;
	background: #fff0ec;
}

.address-badge.badge-work {
	background: #e9edff;
}

.address-badge.badge-other {
	background: #eaf7f2;
}

.address-badge image {
	width: 48rpx;
	height: 48rpx;
	background: transparent;
}

.address-content {
	min-width: 0;
	flex: 1;
	margin-left: 24rpx;
}

.address-heading {
	height: 44rpx;
	display: flex;
	align-items: center;
}

.address-name {
	font-size: 31rpx;
	font-weight: 800;
}

.default-tag {
	margin-left: 14rpx;
	padding: 5rpx 12rpx;
	border-radius: 8rpx;
	color: #ae3203;
	background: #fff0ec;
	font-size: 20rpx;
	font-weight: 700;
}

.address-line {
	display: block;
	margin-top: 15rpx;
	color: #2a3448;
	font-size: 27rpx;
	font-weight: 600;
	line-height: 1.55;
}

.contact-line {
	margin-top: 13rpx;
	display: flex;
	gap: 18rpx;
	color: #7e6963;
	font-size: 23rpx;
}

.edit-action,
.delete-action {
	position: absolute;
	top: 50%;
	right: 26rpx;
	transform: translateY(-50%);
	display: flex;
	align-items: center;
	justify-content: center;
}

.edit-action {
	width: 64rpx;
	height: 64rpx;
	border-radius: 50%;
	background: #f1f3ff;
}

.edit-action image {
	width: 32rpx;
	height: 32rpx;
	background: transparent;
}

.delete-action {
	flex-direction: column;
	color: #9b6f65;
	font-size: 20rpx;
}

.delete-action image {
	width: 38rpx;
	height: 38rpx;
	margin-bottom: 5rpx;
	background: transparent;
}

.address-tip {
	margin: 10rpx 8rpx 0;
	padding: 21rpx 24rpx;
	display: flex;
	align-items: flex-start;
	gap: 14rpx;
	border-radius: 18rpx;
	color: #006c45;
	background: #eaf7f2;
	font-size: 22rpx;
	line-height: 1.5;
}

.address-tip image {
	width: 34rpx;
	height: 34rpx;
	flex: 0 0 34rpx;
	background: transparent;
}

.initial-loading {
	min-height: calc(100vh - var(--status-bar-height) - 96rpx);
	padding-bottom: 110rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #8a7771;
	font-size: 27rpx;
}

.pagination-status {
	height: 96rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #9a8780;
	font-size: 25rpx;
	line-height: 1;
}

.pagination-status text {
	display: block;
}

.empty-address {
	height: calc(100vh - var(--status-bar-height) - 96rpx);
	padding-bottom: 110rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-direction: column;
}

.empty-address>image {
	width: 300rpx;
	height: 300rpx;
	background: transparent;
}

.empty-title {
	margin-top: 34rpx;
	font-size: 34rpx;
	font-weight: 800;
}

.empty-desc {
	margin-top: 13rpx;
	color: #8d7169;
	font-size: 25rpx;
}

.empty-add {
	width: 310rpx;
	height: 86rpx;
	margin-top: 42rpx;
	border: 0;
	border-radius: 46rpx;
	color: #ffffff;
	background: #ff6b3d;
	font-size: 27rpx;
	font-weight: 800;
	display: flex;
	align-items: center;
	justify-content: center;
}

.empty-add::after {
	border: 0;
}

.add-button {
	width: 100%;
	gap: 13rpx;
}

.add-button image {
	width: 34rpx;
	height: 34rpx;
	background: transparent;
}
</style>
