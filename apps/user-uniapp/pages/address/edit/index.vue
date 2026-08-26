<template>
	<view class="edit-page">
		<AppPageHeader :title="editing ? '编辑地址' : '新增地址'" />
		<scroll-view class="edit-scroll" scroll-y :show-scrollbar="false">
			<view class="form-content">
				<view class="form-card">
					<view class="form-row" :class="{ error: errors.contact_name }">
						<text class="form-label">联系人</text>
						<input v-model.trim="form.contact_name" maxlength="30" placeholder="请输入联系人姓名" />
					</view>

					<view class="form-row" :class="{ error: errors.contact_phone }">
						<text class="form-label">手机号</text>
						<input v-model.trim="form.contact_phone" type="number" maxlength="11" placeholder="请输入联系人手机号" />
					</view>

					<view class="form-row map-row" :class="{ error: errors.place_name }" @tap="chooseLocation">
						<text class="form-label">所在地区</text>
						<view class="location-value">
							<text :class="{ placeholder: !form.place_name }">{{ form.place_name || '点击地图选择' }}</text>
							<image src="/static/profile/icons/chevron.png" mode="aspectFit" />
						</view>
					</view>

					<view class="detail-row" :class="{ error: errors.door_no }">
						<text class="form-label">详细地址</text>
						<textarea v-model.trim="form.door_no" maxlength="80" placeholder="请输入楼栋、门牌号等详细信息" />
						<text class="counter">{{ form.door_no.length }}/80</text>
					</view>
				</view>

				<view class="form-card tag-card">
					<text class="section-title">地址标签</text>
					<view class="tag-list">
						<view v-for="tag in tags" :key="tag.value" class="tag-item"
							:class="{ active: form.tag === tag.value }" @tap="setTag(tag)">
							<image :src="tag.icon" mode="aspectFit" />
							<text>{{ tag.label }}</text>
						</view>
					</view>
				</view>

				<view class="form-card default-card">
					<view>
						<text>设为默认地址</text>
						<text>下单时优先使用该地址</text>
					</view>
					<switch :checked="form.is_default" color="#FF6B3D"
						@change="form.is_default = $event.detail.value" />
				</view>

				<view class="privacy-note">
					<image src="/static/ui-icons/shield.png" mode="aspectFit" />
					<text>联系人和手机号仅用于配送联系，不会展示给无关人员。</text>
				</view>

				<!-- <button v-if="editing" class="delete-address" hover-class="flow-pressed" @tap="deleteCurrent">
					删除该地址
				</button> -->
				<view class="form-spacer" />
			</view>
		</scroll-view>

		<view class="flow-bottom">
			<button class="flow-primary save-button" :class="{ disabled: saving }" hover-class="flow-pressed"
				@tap="saveAddress">
				{{ saving ? '保存中…' : '保存地址' }}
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
			editing: false,
			addressId: '',
			saving: false,
			errors: {},
			form: {
				contact_name: '',
				contact_phone: '',
				city_code: '',
				city_name: '',
				district_code: '',
				district_name: '',
				place_name: '',
				detail_address: '',
				door_no: '',
				longitude: null,
				latitude: null,
				tag: 'HOME',
				custom_tag: '',
				is_default: false
			},
			tags: [
				{ label: '家', value: 'HOME', icon: '/static/home/icons/address-home.png' },
				{ label: '公司', value: 'COMPANY', icon: '/static/home/icons/address-work.png' },
				{ label: '其他', value: 'OTHER', icon: '/static/profile/icons/location.png' }
			]
		}
	},
	onLoad() {
		this.editing = false;

		//拿去上一个页面的参数
		const eventChannel = this.getOpenerEventChannel()
		eventChannel.on('addressToEditId', (_id) => {
			this.loadAddressDetail(_id);
		})
	},
	methods: {
		/**
		 * 获取 某id 的详细地址表单 - 用于编辑
		 * @param _id 点击的编辑表单_id
		 */
		async loadAddressDetail(_id) {
			try {
				// const addressTemp = await addressCo.getAddressDetail(_id)
				const addressTemp = await addressApi.getAddressDetail(_id)
				if (!addressTemp || addressTemp.errCode !== 0) {
					throw new Error(addressTemp?.errMsg || '地址详情加载失败')
				}

				const addressResult = addressTemp.address
				this.editing = true
				this.addressId = addressResult._id
				this.form = {
					...this.form,
					contact_name: addressResult.contact_name,
					contact_phone: addressResult.contact_phone || '',
					city_code: addressResult.city_code,
					city_name: addressResult.city_name,
					district_code: addressResult.district_code,
					district_name: addressResult.district_name,
					place_name: addressResult.place_name,
					detail_address: addressResult.detail_address,
					door_no: addressResult.door_no,
					longitude: addressResult.longitude,
					latitude: addressResult.latitude,
					tag: addressResult.tag,
					custom_tag: addressResult.custom_tag || '',
					is_default: addressResult.is_default
				}
			} catch (error) {
				uni.showToast({
					title: error.errMsg || error.message || '地址详情加载失败',
					icon: 'none'
				})
			}
		},
		setTag(tag) {
			this.form.tag = tag.value
		},
		/*
		 * 选择所在地区 - 地图页
		 */
		chooseLocation() {
			uni.setStorageSync('address_role', 'address_form')
			uni.navigateTo({
				url: '/pages/address/map-picker/index',
				events: {
					selected_address: (address) => {
						this.form = { ...this.form, ...address };
					}
				}
			})

		},
		/**
		 * 表单字段校验
		 */
		validate() {
			const phoneValid = /^1\d{10}$/.test(this.form.contact_phone)
			const locationValid = Boolean(
				this.form.city_code &&
				this.form.city_name &&
				this.form.place_name &&
				this.form.detail_address &&
				Number.isFinite(this.form.latitude) &&
				Number.isFinite(this.form.longitude)
			)
			this.errors = {
				contact_name: !this.form.contact_name,
				contact_phone: !phoneValid,
				place_name: !locationValid,
				door_no: !this.form.door_no
			}
			if (!this.form.contact_name) return '请输入联系人姓名'
			if (!phoneValid) return '请输入正确的手机号'
			if (!locationValid) return '地址信息不完整，请重新选择'
			if (!this.form.door_no) return '请输入详细地址'
			return ''
		},
		/**
		 * 保存地址
		 */
		async saveAddress() {
			if (this.saving) return
			const errorMessage = this.validate()
			if (errorMessage) {
				uni.showToast({ title: errorMessage, icon: 'none' })
				return
			}
			try {
				this.saving = true
				const addressList = {
					...this.form
				}

				let address = null
				if (this.editing) {
					// address = await addressCo.updateAddress(this.addressId, addressList)
					address = await addressApi.updateAddress(this.addressId, addressList)
				} else {
					// address = await addressCo.createAddress(addressList)
					address = await addressApi.createAddress(addressList)
				}
				if (!address || address.errCode !== 0) {
					throw new Error(address?.errMsg || '未保存成功')
				}

				uni.showToast({ title: address.errMsg || '地址已保存', icon: 'success' })
				setTimeout(() => uni.navigateBack(), 350)
			} catch (error) {
				uni.showToast({
					title: error.errMsg || error.message || '地址保存失败',
					icon: 'none'
				})
			} finally {
				this.saving = false
			}
		},
		// deleteCurrent() {
		// 	uni.showModal({
		// 		title: '删除地址',
		// 		content: '删除后无法恢复，确定继续吗？',
		// 		confirmColor: '#ba1a1a',
		// 		success: (result) => {
		// 			if (!result.confirm) return
		// 			const addresses = Array.isArray(stored)
		// 				? stored.filter((item) => String(item._id) !== String(this.addressId))
		// 				: []
		// 			if (this.form.is_default && addresses.length) addresses[0].is_default = true
		// 			uni.showToast({ title: '地址已删除', icon: 'none' })
		// 			setTimeout(() => uni.navigateBack(), 300)
		// 		}
		// 	})
		// }
	}
}
</script>

<style scoped>
.edit-page {
	height: 100vh;
	overflow: hidden;
	color: #121b2e;
	background: #f9f9ff;
	font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

.edit-scroll {
	height: calc(100vh - var(--status-bar-height) - 96rpx);
	box-sizing: border-box;
}

.form-content {
	padding: 24rpx 32rpx 180rpx;
}

.form-card {
	margin-bottom: 24rpx;
	padding: 0 30rpx;
	overflow: hidden;
	border: 2rpx solid #e1e8ff;
	border-radius: 24rpx;
	background: #ffffff;
	box-shadow: 0 12rpx 32rpx rgba(23, 32, 51, 0.05);
}

.form-row {
	min-height: 112rpx;
	display: flex;
	align-items: center;
	border-bottom: 2rpx solid #edf0ff;
}

.form-label {
	width: 160rpx;
	flex: 0 0 160rpx;
	color: #59413a;
	font-size: 27rpx;
	font-weight: 700;
}

.form-row input {
	min-width: 0;
	flex: 1;
	color: #121b2e;
	font-size: 27rpx;
	text-align: right;
}

.location-value {
	min-width: 0;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: flex-end;
}

.location-value text {
	max-width: 390rpx;
	overflow: hidden;
	font-size: 26rpx;
	text-align: right;
	white-space: nowrap;
	text-overflow: ellipsis;
}

.location-value .placeholder {
	color: #9b8c87;
}

.location-value image {
	width: 24rpx;
	height: 24rpx;
	margin-left: 15rpx;
	background: transparent;
}

.detail-row {
	position: relative;
	min-height: 210rpx;
	padding: 30rpx 0;
	box-sizing: border-box;
	display: flex;
	align-items: flex-start;
}

.detail-row textarea {
	width: auto;
	min-width: 0;
	height: 130rpx;
	flex: 1;
	color: #121b2e;
	font-size: 26rpx;
	line-height: 1.6;
}

.counter {
	position: absolute;
	right: 0;
	bottom: 18rpx;
	color: #a49691;
	font-size: 20rpx;
}

.error {
	box-shadow: inset 5rpx 0 0 #e14b4b;
}

.tag-card {
	padding: 30rpx;
}

.section-title {
	display: block;
	margin-bottom: 24rpx;
	font-size: 29rpx;
	font-weight: 800;
}

.tag-list {
	display: flex;
	gap: 18rpx;
}

.tag-item {
	height: 82rpx;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10rpx;
	border: 2rpx solid #e1e8ff;
	border-radius: 19rpx;
	color: #66514b;
	background: #f9f9ff;
	font-size: 25rpx;
}

.tag-item.active {
	border-color: #ff6b3d;
	color: #ae3203;
	background: #fff0ec;
	font-weight: 700;
}

.tag-item image {
	width: 34rpx;
	height: 34rpx;
	background: transparent;
}

.default-card {
	min-height: 130rpx;
	padding: 0 30rpx;
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.default-card>view {
	display: flex;
	flex-direction: column;
}

.default-card>view text:first-child {
	font-size: 28rpx;
	font-weight: 700;
}

.default-card>view text:last-child {
	margin-top: 8rpx;
	color: #8d7169;
	font-size: 22rpx;
}

.privacy-note {
	padding: 20rpx 24rpx;
	display: flex;
	align-items: flex-start;
	gap: 14rpx;
	border-radius: 18rpx;
	color: #006c45;
	background: #eaf7f2;
	font-size: 22rpx;
	line-height: 1.5;
}

.privacy-note image {
	width: 34rpx;
	height: 34rpx;
	flex: 0 0 34rpx;
	background: transparent;
}

/* .delete-address {
	height: 88rpx;
	margin-top: 30rpx;
	border: 2rpx solid #edc8c4;
	border-radius: 46rpx;
	color: #ba1a1a;
	background: #ffffff;
	font-size: 27rpx;
	font-weight: 700;
}

.delete-address::after {
	border: 0;
} */

.form-spacer {
	height: 20rpx;
}

.save-button {
	width: 100%;
}

.save-button.disabled {
	opacity: 0.55;
}
</style>
