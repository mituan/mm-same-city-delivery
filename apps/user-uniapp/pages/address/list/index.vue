<template>
	<view class="address-page">
		<AppPageHeader
			title="地址管理"
			:right-text="addresses.length ? (managing ? '完成' : '管理') : ''"
			@right="managing = !managing"
		/>

		<scroll-view class="address-scroll" scroll-y :show-scrollbar="false">
			<view v-if="addresses.length" class="address-list">
				<view
					v-for="address in addresses"
					:key="address.id"
					class="address-card"
					hover-class="address-card-pressed"
					@tap="selectAddress(address)"
				>
					<view class="address-badge" :class="'badge-' + address.tagType">
						<image :src="tagIcon(address)" mode="aspectFit" />
					</view>

					<view class="address-content">
						<view class="address-heading">
							<text class="address-name">{{ address.label }}</text>
							<text v-if="address.isDefault" class="default-tag">默认</text>
						</view>
						<text class="address-line">{{ address.area }} {{ address.detail }}</text>
						<view class="contact-line">
							<text>{{ address.contact }}</text>
							<text>{{ maskPhone(address.phone) }}</text>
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
			</view>

			<view v-else class="empty-address">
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

export default {
	components: { AppPageHeader },
	data() {
		return {
			addresses: [],
			managing: false,
			selectMode: false
		}
	},
	onLoad(query) {
		this.selectMode = query && query.select === '1'
	},
	onShow() {
		this.loadAddresses()
	},
	methods: {
		defaultAddresses() {
			return [
				{
					id: 'home',
					label: '家',
					tagType: 'home',
					contact: '张三',
					phone: '13812345678',
					area: '成都市高新区 天府大道中段500号',
					detail: '东方希望天祥广场 A座 1204',
					isDefault: true
				},
				{
					id: 'work',
					label: '公司',
					tagType: 'work',
					contact: '李四',
					phone: '13987651234',
					area: '成都市高新区 天华二路81号',
					detail: '天府软件园 E区 12栋 8楼',
					isDefault: false
				}
			]
		},
		loadAddresses() {
			const saved = uni.getStorageSync('user_addresses')
			if (Array.isArray(saved)) {
				this.addresses = saved
				return
			}
			this.addresses = this.defaultAddresses()
			uni.setStorageSync('user_addresses', this.addresses)
		},
		tagIcon(address) {
			if (address.tagType === 'work') return '/static/home/icons/address-work.png'
			if (address.tagType === 'home') return '/static/home/icons/address-home.png'
			return '/static/profile/icons/location.png'
		},
		maskPhone(phone) {
			const value = String(phone || '')
			if (value.length !== 11) return value
			return value.slice(0, 3) + '****' + value.slice(7)
		},
		addAddress() {
			uni.navigateTo({ url: '/pages/address/edit/index' })
		},
		editAddress(address) {
			uni.navigateTo({ url: '/pages/address/edit/index?id=' + encodeURIComponent(address.id) })
		},
		selectAddress(address) {
			if (!this.selectMode) {
				this.editAddress(address)
				return
			}
			uni.setStorageSync('selected_address', {
				role: uni.getStorageSync('address_role') || 'delivery',
				name: address.area + ' ' + address.detail,
				detail: address.contact + ' ' + this.maskPhone(address.phone)
			})
			uni.removeStorageSync('address_role')
			uni.navigateBack()
		},
		deleteAddress(address) {
			uni.showModal({
				title: '删除地址',
				content: '确定删除“' + address.label + '”地址吗？',
				confirmColor: '#ba1a1a',
				success: (result) => {
					if (!result.confirm) return
					const next = this.addresses.filter((item) => item.id !== address.id)
					if (address.isDefault && next.length) next[0].isDefault = true
					this.addresses = next
					uni.setStorageSync('user_addresses', next)
					uni.showToast({ title: '地址已删除', icon: 'none' })
				}
			})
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

.empty-address {
	height: calc(100vh - var(--status-bar-height) - 96rpx);
	padding-bottom: 110rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-direction: column;
}

.empty-address > image {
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
