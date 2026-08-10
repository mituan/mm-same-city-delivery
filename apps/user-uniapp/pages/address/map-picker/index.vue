<template>
	<view class="flow-page map-picker-page">
		<app-page-header title="选择地点" />
		<view class="search-wrap">
			<image src="/static/ui-icons/search.png" mode="aspectFit" />
			<input v-model="keyword" placeholder="搜索小区、写字楼、学校" confirm-type="search" @confirm="search" />
			<text v-if="keyword" @tap="keyword = ''">清除</text>
		</view>
		<view class="map-surface picker-map">
			<map class="native-map" :latitude="latitude" :longitude="longitude" :scale="16"
				:show-location="true" @regionchange="handleRegionChange" />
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
				<view v-for="place in places" :key="place.name" class="place-row"
					:class="{ selected: selected.name === place.name }" @tap="selected = place">
					<image src="/static/profile/icons/location.png" mode="aspectFit" />
					<view><text>{{ place.name }}</text><text>{{ place.detail }}</text></view>
					<view class="radio"><view v-if="selected.name === place.name"></view></view>
				</view>
			</view>
			<view v-else class="empty-result"><text>未找到相关地点</text><text>请换个关键词或移动地图重新选择</text></view>
		</scroll-view>
		<view class="flow-bottom map-bottom">
			<view class="selected-place"><text>{{ selected.name || '请选择地点' }}</text><text>{{ selected.detail }}</text></view>
			<button class="flow-primary confirm-button" hover-class="flow-pressed" @tap="confirmLocation">确认地点</button>
		</view>
	</view>
</template>

<script>
import AppPageHeader from '../../../components/app-page-header/app-page-header.vue'
export default {
	components: { AppPageHeader },
	data() {
		return {
			latitude: 30.552, longitude: 104.067, keyword: '', locationState: 'success',
			selected: { name: '天府软件园 E区', detail: '四川省成都市武侯区天华二路81号' },
			places: [
				{ name: '天府软件园 E区', detail: '天华二路81号 · 距中心 20m' },
				{ name: '东方希望天祥广场', detail: '天府大道中段500号 · 距中心 180m' },
				{ name: '成都银泰城', detail: '益州大道中段1999号 · 距中心 420m' }
			]
		}
	},
	computed: {
		stateText() {
			return { locating: '正在获取当前位置…', denied: '定位权限未开启', failed: '定位失败，请手动搜索', out: '当前位置超出服务范围' }[this.locationState] || ''
		}
	},
	methods: {
		locate() {
			this.locationState = 'locating'
			uni.getLocation({
				type: 'gcj02',
				success: result => { this.latitude = result.latitude; this.longitude = result.longitude; this.locationState = 'success' },
				fail: error => { this.locationState = String(error.errMsg).includes('auth') ? 'denied' : 'failed' }
			})
		},
		openSetting() { uni.openSetting({ success: () => this.locate() }) },
		search() {
			const value = this.keyword.trim()
			this.places = value ? [{ name: value, detail: '成都市高新区 · 搜索结果' }] : []
			if (this.places.length) this.selected = this.places[0]
		},
		handleRegionChange(event) {
			console.log('event====》',event)
			if (event.type === 'end') this.selected = { name: '地图中心位置', detail: '成都市高新区 · 请确认详细地址' }
		},
		confirmLocation() {
			if (!this.selected.name) return uni.showToast({ title: '请选择地点', icon: 'none' })
			const role = uni.getStorageSync('address_role') || 'delivery'
			uni.setStorageSync('selected_address', { role, name: this.selected.name, detail: this.selected.detail })
			uni.removeStorageSync('address_role')
			uni.navigateBack()
		}
	}
}
</script>

<style scoped>
.search-wrap{height:88rpx;margin:8rpx 32rpx 20rpx;padding:0 24rpx;display:flex;align-items:center;gap:16rpx;border-radius:45rpx;background:#fff;box-shadow:0 8rpx 24rpx rgba(23,32,51,.07)}.search-wrap image{width:38rpx;height:38rpx;background:transparent}.search-wrap input{flex:1;font-size:26rpx}.search-wrap text{color:#ff6b3d;font-size:23rpx}.picker-map{height:600rpx}.map-state{position:absolute;left:50%;top:30rpx;transform:translateX(-50%);padding:16rpx 25rpx;border-radius:35rpx;background:rgba(18,27,46,.82);color:#fff;font-size:23rpx;white-space:nowrap}.map-state button{display:inline-flex;height:48rpx;margin-left:15rpx;align-items:center;background:#ff6b3d;color:#fff;font-size:21rpx}.place-list{height:calc(100vh - var(--status-bar-height) - 914rpx);padding:25rpx 32rpx 180rpx;box-sizing:border-box;background:#fff;border-radius:28rpx 28rpx 0 0;transform:translateY(-22rpx)}.list-title{display:block;margin-bottom:12rpx;font-size:29rpx;font-weight:800}.place-row{min-height:115rpx;display:flex;align-items:center;border-bottom:2rpx solid #edf0ff}.place-row>image{width:43rpx;height:43rpx;margin-right:20rpx;background:transparent}.place-row>view:nth-child(2){flex:1;display:flex;flex-direction:column}.place-row>view:nth-child(2) text:first-child{font-size:27rpx;font-weight:700}.place-row>view:nth-child(2) text:last-child{margin-top:8rpx;color:#8d7169;font-size:22rpx}.radio{width:32rpx;height:32rpx;border:3rpx solid #d1daf4;border-radius:50%;display:flex;align-items:center;justify-content:center}.radio view{width:18rpx;height:18rpx;border-radius:50%;background:#ff6b3d}.empty-result{padding-top:60rpx;display:flex;align-items:center;flex-direction:column}.empty-result text:first-child{font-size:28rpx;font-weight:700}.empty-result text:last-child{margin-top:12rpx;color:#8d7169;font-size:23rpx}.map-bottom{flex-direction:column;align-items:stretch}.selected-place{display:flex;flex-direction:column}.selected-place text:first-child{font-size:27rpx;font-weight:700}.selected-place text:last-child{margin-top:5rpx;color:#8d7169;font-size:21rpx}.confirm-button{width:100%}
</style>
