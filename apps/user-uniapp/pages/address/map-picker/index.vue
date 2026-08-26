<template>
	<view class="flow-page map-picker-page">
		<app-page-header title="选择地点" />
		<view class="search-wrap">
			<view class="search-wrap-tool">
				<image src="/static/ui-icons/search.png" mode="aspectFit" />
				<input v-model="keyword" placeholder="搜索小区、写字楼、学校" confirm-type="search" @confirm="search"
					@focus="searchShow = true" @blur="hideSearchTips" />
				<text v-if="keyword" @tap="keyword = ''; searchShow = false; searchTipList = []">清除</text>
			</view>
			<view class="tip-wrap" v-if="searchShow && searchTipList && searchTipList.length > 0">
				<view class="item" v-for="item in searchTipList" :key="item.poi_id || item.place_name"
					@tap="tipChange(item)">
					<text class="tip-name">{{ item.place_name }}</text>
					<text class="tip-detail">{{ item.city_name }}-{{ item.district_name }}</text>
				</view>
			</view>
		</view>
		<view class="map-surface picker-map">
			<map class="native-map" :latitude="latitude" :longitude="longitude" :scale="16" :show-location="true"
				@regionchange="handleRegionChange" />
			<image class="map-pin" src="/static/home/icons/location.png" mode="aspectFit" />
			<view class="map-locate" hover-class="flow-pressed" @tap="locate">
				<image src="/static/ui-icons/locate.png" mode="aspectFit" />
			</view>
			<view v-if="locationState !== 'success'" class="map-state">
				<text>{{ stateText }}</text>
				<button v-if="locationState === 'denied'" @tap="openSetting">去设置</button>
			</view>
		</view>
		<scroll-view class="place-list" scroll-y :show-scrollbar="false">
			<text class="list-title">附近地点</text>
			<view v-if="places.length">
				<view v-for="place in places" :key="place.poi_id || place.place_name" class="place-row"
					:class="{ selected: selected.place_name === place.place_name }" @tap="selectPlace(place)">
					<image src="/static/profile/icons/location.png" mode="aspectFit" />
					<view><text>{{ place.place_name }}</text><text>{{ place.detail_address }}</text></view>
					<view class="radio">
						<view v-if="selected.place_name === place.place_name"></view>
					</view>
				</view>
			</view>
			<view v-else class="empty-result"><text>未找到相关地点</text><text>请换个关键词或移动地图重新选择</text></view>
		</scroll-view>
		<view class="flow-bottom map-bottom">
			<view class="selected-place">
				<text>{{ selected.place_name || '请选择地点' }}</text><text>{{ selected.detail_address }}</text>
			</view>
			<button class="flow-primary confirm-button" hover-class="flow-pressed" @tap="confirmLocation">确认地点</button>
		</view>
	</view>
</template>

<script>
import AppPageHeader from '../../../components/app-page-header/app-page-header.vue';
import { mapApi } from '../../../api/module/map-api';

export default {
	components: {
		AppPageHeader
	},
	data() {
		return {
			latitude: null,
			longitude: null,
			cityName: null,
			keyword: '',
			searching: false, //用于搜索获取腾讯地址判断
			searchShow: false, //用于触发提示弹框
			locationState: 'success', //[‘success’，‘denied’（定位失败），‘failed’（位置权限）]
			searchTipList: [],
			searchTimer: null,
			blurTimer: null,
			programmaticCenter: null,
			reverseRequestId: 0,
			selected: {}, //当前选择地点
			places: []
		}
	},
	computed: {
		stateText() {
			return {
				locating: '正在获取当前位置…',
				denied: '定位权限未开启',
				failed: '定位失败，请手动搜索',
				out: '当前位置超出服务范围'
			}[this.locationState] || ''
		}
	},
	onShow() {
		this.locate();
	},
	methods: {
		getCityCode(adcode) {
			const code = String(adcode || '')
			return /^\d{6}$/.test(code) ? code.slice(0, 4) + '00' : ''
		},
		/**
		 * 地图数据格式集
		 */
		normalizeMapPlace(item = {}) {
			const districtCode = String(item.adcode || item.district_code || '')
			const latitude = Number(item.location?.lat ?? item.latitude)
			const longitude = Number(item.location?.lng ?? item.longitude)
			return {
				poi_id: item.id || item.poi_id || '',
				city_code: item.city_code || this.getCityCode(districtCode),
				city_name: item.city || item.city_name || '',
				district_code: districtCode,
				district_name: item.district || item.district_name || '',
				place_name: item.title || item.place_name || '',
				detail_address: item.address || item.detail_address || '',
				latitude: Number.isFinite(latitude) ? latitude : null,
				longitude: Number.isFinite(longitude) ? longitude : null
			}
		},
		/**
		 * 获取当前位置
		 */
		locate() {
			this.locationState = 'locating'
			uni.getLocation({
				// 必须使用 gcj02，才能直接用于微信 map 组件
				type: 'gcj02',
				isHighAccuracy: true,
				highAccuracyExpireTime: 5000,

				success: (result) => {
					this.programmaticCenter = {
						latitude: Number(result.latitude),
						longitude: Number(result.longitude)
					}
					this.latitude = result.latitude
					this.longitude = result.longitude
					this.locationState = 'success'
					this.location2address(this.latitude, this.longitude)
				},

				fail: (error) => {
					console.error('自动定位失败：', error)
					const message = String(error.errMsg || '')

					this.locationState =
						message.includes('auth') ||
							message.includes('authorize') ||
							message.includes('permission') ?
							'denied' :
							'failed'

					uni.showToast({
						title: this.locationState === 'denied' ?
							'请开启位置权限' : '当前位置获取失败',
						icon: 'none'
					})
				}
			})
		},
		/**
		 * 手动开启位置权限
		 */
		openSetting() {
			uni.openSetting({
				success: () => this.locate()
			})
		},
		/**
		 * 搜索小区、写字楼、学校
		 */
		search() {
			const value = this.keyword.trim();
			if (!value) {
				this.searchTipList = []
				return
			}

			clearTimeout(this.searchTimer)
			this.searchTimer = setTimeout(() => {
				if (!this.searching) {
					this.searchTipPlaces();
					this.searchShow = true
				}
			}, 400)
		},
		hideSearchTips() {
			clearTimeout(this.blurTimer)
			this.blurTimer = setTimeout(() => {
				this.searchShow = false
			}, 150)
		},
		/**
		 * 调用腾讯地图，关键词输入提示，返回匹配名称的地址信息集合
		 */
		async searchTipPlaces() {
			try {
				this.searching = true
				const params = {
					keyword: this.keyword.trim(),
					city: this.cityName || '杭州市',
					citylimit: true,
					page_size: 5
				}
				if (Number.isFinite(this.latitude) && Number.isFinite(this.longitude)) {
					params.location = {
						lat: Number(this.latitude),
						lng: Number(this.longitude)
					}
				}
				// const filterMapRes = await mapCo.inputtips(params)

				const filterMapRes = await mapApi.searchPlaces(params);
				const filterMapList = filterMapRes?.result?.result?.data || []
				this.searchTipList = filterMapList.map((item) => this.normalizeMapPlace(item))
			} catch (error) {
				uni.showToast({
					title: error.errMsg || error.message || '地点搜索失败',
					icon: 'none'
				})
			} finally {
				this.searching = false
			}
		},

		/**
		 * 关键词联动地点
		 * @param {Object} place 地点详情
		 */
		tipChange(place) {
			clearTimeout(this.blurTimer)
			this.searchShow = false;
			this.selectPlace(place)
		},
		selectPlace(place) {
			if (!Number.isFinite(place.latitude) || !Number.isFinite(place.longitude)) {
				return uni.showToast({
					title: '该地点没有有效坐标',
					icon: 'none'
				})
			}
			this.selected = {
				...place
			}
			// 用户主动选择 POI 后，使尚未返回的逆解析请求失效，避免覆盖选择结果
			this.reverseRequestId += 1
			this.programmaticCenter = {
				latitude: place.latitude,
				longitude: place.longitude
			}
			this.latitude = place.latitude
			this.longitude = place.longitude
			this.cityName = place.city_name || this.cityName
		},
		handleRegionChange(event) {
			if (event.type === 'end' && event.detail.centerLocation) {
				const coordinate = event.detail.centerLocation
				const target = this.programmaticCenter
				this.programmaticCenter = null
				const isProgrammaticMove = target &&
					Math.abs(Number(coordinate.latitude) - target.latitude) < 0.00005 &&
					Math.abs(Number(coordinate.longitude) - target.longitude) < 0.00005
				if (!isProgrammaticMove) {
					this.location2address(coordinate.latitude, coordinate.longitude)
				}
			}
		},
		/**
		 * 坐标转详细地址，并查询附近地点
		 */
		async location2address(latitude, longitude) {
			const requestId = ++this.reverseRequestId
			try {
				latitude = Number(latitude)
				longitude = Number(longitude)
				if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return
				const Coordinate = {
					location: latitude + ',' + longitude,
					get_poi: 1 //周边
				}
				// const response = await mapCo.location2address(Coordinate);
				const response = await mapApi.reverseGeocode(Coordinate)

				if (requestId !== this.reverseRequestId) return
				const result = response?.result?.result
				if (!result) throw new Error('未获取到地址信息')
				console.log('详细地址respons====>',response)
				const formattedAddresses = result.formatted_addresses || {}
				const formattedAddress = typeof formattedAddresses === 'string' ?
					formattedAddresses :
					formattedAddresses.recommend || formattedAddresses.rough || result.address || ''
				const city = result.city || ''
				const district = result.district || ''
				const adcode = result.adcode || ''
				const streetAddress = [result.street, result.street_number].filter(Boolean).join('')
				const currentAddress = this.normalizeMapPlace({
					city,
					district,
					adcode,
					title: streetAddress || formattedAddress,
					address: formattedAddress,
					latitude,
					longitude
				})
				this.selected = currentAddress
				this.cityName = this.selected.city_name || this.cityName
				const nearbyPlaces = (result.pois || []).map((item) => this.normalizeMapPlace({
					...item,
					city,
					district,
					adcode
				}))
				this.places = [currentAddress, ...nearbyPlaces].filter((item, index, list) =>
					item.place_name && index === list.findIndex((candidate) =>
						candidate.place_name === item.place_name &&
						candidate.latitude === item.latitude &&
						candidate.longitude === item.longitude
					)
				)
			} catch (error) {
				if (requestId !== this.reverseRequestId) return
				uni.showToast({ title: error.errMsg || error.message || '获取地址失败', icon: 'none' })
			}
		},
		confirmLocation() {
			const locationComplete = this.selected.city_code &&
				this.selected.city_name &&
				this.selected.place_name &&
				this.selected.detail_address &&
				Number.isFinite(this.selected.latitude) &&
				Number.isFinite(this.selected.longitude)
			if (!locationComplete) {
				return uni.showToast({
					title: '地址信息不完整，请重新选择',
					icon: 'none'
				})
			}
			const role = uni.getStorageSync('address_role') || 'delivery'
			const eventChannel = this.getOpenerEventChannel()
			eventChannel.emit('selected_address', {
				city_code: this.selected.city_code,
				city_name: this.selected.city_name,
				district_code: this.selected.district_code,
				district_name: this.selected.district_name,
				place_name: this.selected.place_name,
				detail_address: this.selected.detail_address,
				longitude: this.selected.longitude,
				latitude: this.selected.latitude
			})
			uni.navigateBack({
				delta: 1
			})
		}
	}
}
</script>

<style scoped>
.search-wrap {
	height: 88rpx;
	margin: 8rpx 32rpx 20rpx;
	padding: 0 24rpx;
	border-radius: 45rpx;
	background: #fff;
	box-shadow: 0 8rpx 24rpx rgba(23, 32, 51, .07)
}

.search-wrap-tool {
	height: 100%;
	display: flex;
	align-items: center;
	gap: 16rpx;
}

.search-wrap-tool image {
	width: 38rpx;
	height: 38rpx;
	background: transparent
}

.search-wrap-tool input {
	flex: 1;
	font-size: 26rpx
}

.search-wrap-tool text {
	color: #ff6b3d;
	font-size: 23rpx
}

.tip-wrap {
	height: 300rpx;
	margin-top: 20rpx;
	position: relative;
	z-index: 100000000;
	background: #fff;
	overflow-y: auto;
}

.tip-wrap .item {
	height: 60rpx;
	margin: 10rpx 20rpx;
	font-size: 30rpx;
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 20rpx;
}

.tip-detail {
	color: orange;
	max-width: 50%;
	height: inherit;
	font-size: 24rpx;
	display: flex;
	align-items: center;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.picker-map {
	height: 600rpx
}

.map-state {
	position: absolute;
	left: 50%;
	top: 30rpx;
	transform: translateX(-50%);
	padding: 16rpx 25rpx;
	border-radius: 35rpx;
	background: rgba(18, 27, 46, .82);
	color: #fff;
	font-size: 23rpx;
	white-space: nowrap
}

.map-state button {
	display: inline-flex;
	height: 48rpx;
	margin-left: 15rpx;
	align-items: center;
	background: #ff6b3d;
	color: #fff;
	font-size: 21rpx
}

.place-list {
	height: calc(100vh - var(--status-bar-height) - 914rpx);
	padding: 25rpx 32rpx 180rpx;
	box-sizing: border-box;
	background: #fff;
	border-radius: 28rpx 28rpx 0 0;
	transform: translateY(-22rpx)
}

.list-title {
	display: block;
	margin-bottom: 12rpx;
	font-size: 29rpx;
	font-weight: 800
}

.place-row {
	min-height: 115rpx;
	display: flex;
	align-items: center;
	border-bottom: 2rpx solid #edf0ff
}

.place-row>image {
	width: 43rpx;
	height: 43rpx;
	margin-right: 20rpx;
	background: transparent
}

.place-row>view:nth-child(2) {
	flex: 1;
	display: flex;
	flex-direction: column
}

.place-row>view:nth-child(2) text:first-child {
	font-size: 27rpx;
	font-weight: 700
}

.place-row>view:nth-child(2) text:last-child {
	margin-top: 8rpx;
	color: #8d7169;
	font-size: 22rpx
}

.radio {
	width: 32rpx;
	height: 32rpx;
	border: 3rpx solid #d1daf4;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center
}

.radio view {
	width: 18rpx;
	height: 18rpx;
	border-radius: 50%;
	background: #ff6b3d
}

.empty-result {
	padding-top: 60rpx;
	display: flex;
	align-items: center;
	flex-direction: column
}

.empty-result text:first-child {
	font-size: 28rpx;
	font-weight: 700
}

.empty-result text:last-child {
	margin-top: 12rpx;
	color: #8d7169;
	font-size: 23rpx
}

.map-bottom {
	flex-direction: column;
	align-items: stretch
}

.selected-place {
	display: flex;
	flex-direction: column
}

.selected-place text:first-child {
	font-size: 27rpx;
	font-weight: 700
}

.selected-place text:last-child {
	margin-top: 5rpx;
	color: #8d7169;
	font-size: 21rpx
}

.confirm-button {
	width: 100%
}
</style>
