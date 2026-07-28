<template>
  <view class="live-map-page">
    <map
      class="live-map"
      :latitude="mapCenter.latitude"
      :longitude="mapCenter.longitude"
      :markers="markers"
      :polyline="polyline"
      :scale="14"
      :show-location="true"
    />

    <view class="header-layer">
      <AppPageHeader title="配送地图" transparent />
    </view>

    <view class="update-pill">
      <view class="pulse-dot" />
      <text>骑手位置实时更新中</text>
    </view>

    <view class="locate-button" @tap="moveToCurrent">
      <image src="/static/ui-icons/locate.png" mode="aspectFit" />
    </view>

    <view class="delivery-sheet">
      <view class="sheet-handle" />
      <view class="delivery-summary">
        <view>
          <text class="summary-eyebrow">预计送达</text>
          <view class="summary-time">
            <text>18</text>
            <text>分钟</text>
          </view>
        </view>
        <view class="distance-block">
          <text>距收件地址</text>
          <text>2.4 km</text>
        </view>
      </view>

      <view class="progress-track">
        <view class="progress-value" />
        <view class="progress-dot dot-start">取</view>
        <view class="progress-dot dot-rider">
          <image src="/static/home/icons/truck.png" mode="aspectFit" />
        </view>
        <view class="progress-dot dot-end">收</view>
      </view>

      <view class="progress-labels">
        <text>已取件</text>
        <text>配送中</text>
        <text>待送达</text>
      </view>

      <view class="rider-row">
        <image class="rider-avatar" src="/static/orders/icons/rider.png" mode="aspectFill" />
        <view class="rider-copy">
          <view>
            <text class="rider-name">陈师傅</text>
            <text class="rider-score">★ 4.9</text>
          </view>
          <text class="rider-desc">金牌骑手 · 苏A·8D26X</text>
        </view>
        <view class="round-action" @tap="contactRider">
          <image src="/static/orders/icons/call.png" mode="aspectFit" />
        </view>
      </view>

      <view class="address-brief">
        <view class="brief-dot" />
        <view class="brief-copy">
          <text>送达地址</text>
          <text>苏州中心办公楼 18F</text>
        </view>
        <text class="brief-distance">2.4 km</text>
      </view>

      <view class="sheet-actions">
        <button class="flow-button flow-button-secondary" @tap="contactRider">联系骑手</button>
        <button class="flow-button flow-button-primary" @tap="openDetail">订单详情</button>
      </view>
    </view>
  </view>
</template>

<script>
import AppPageHeader from '../../../components/app-page-header/app-page-header.vue'

export default {
  components: {
    AppPageHeader
  },
  data() {
    return {
      mapCenter: {
        latitude: 31.3104,
        longitude: 120.6184
      },
      markers: [
        {
          id: 1,
          latitude: 31.3212,
          longitude: 120.6028,
          iconPath: '/static/home/icons/location.png',
          width: 30,
          height: 36
        },
        {
          id: 2,
          latitude: 31.3008,
          longitude: 120.6317,
          iconPath: '/static/home/icons/location.png',
          width: 30,
          height: 36,
          callout: {
            content: '苏州中心办公楼',
            display: 'ALWAYS',
            borderRadius: 12,
            padding: 7,
            color: '#202a30',
            bgColor: '#ffffff'
          }
        },
        {
          id: 3,
          latitude: 31.3104,
          longitude: 120.6184,
          iconPath: '/static/home/icons/truck.png',
          width: 44,
          height: 44,
          callout: {
            content: '陈师傅 · 配送中',
            display: 'ALWAYS',
            borderRadius: 14,
            padding: 8,
            color: '#159b67',
            bgColor: '#ffffff'
          }
        }
      ],
      polyline: [
        {
          points: [
            { latitude: 31.3212, longitude: 120.6028 },
            { latitude: 31.3181, longitude: 120.6096 },
            { latitude: 31.3104, longitude: 120.6184 },
            { latitude: 31.3053, longitude: 120.6246 },
            { latitude: 31.3008, longitude: 120.6317 }
          ],
          color: '#31c887',
          width: 8,
          arrowLine: true,
          borderColor: '#ffffff',
          borderWidth: 2
        }
      ]
    }
  },
  methods: {
    moveToCurrent() {
      uni.getLocation({
        type: 'gcj02',
        success: (location) => {
          this.mapCenter = {
            latitude: location.latitude,
            longitude: location.longitude
          }
        },
        fail: () => {
          uni.showToast({
            title: '请开启定位权限',
            icon: 'none'
          })
        }
      })
    },
    contactRider() {
      const phoneNumber = uni.getStorageSync('rider_private_phone')
      if (!phoneNumber) {
        uni.showToast({
          title: '骑手隐私号码待接口返回',
          icon: 'none'
        })
        return
      }
      uni.makePhoneCall({ phoneNumber })
    },
    openDetail() {
      uni.navigateBack({
        fail: () => {
          uni.redirectTo({
            url: '/pages/order/detail/index'
          })
        }
      })
    }
  }
}
</script>

<style scoped>
.live-map-page {
  position: relative;
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: #dce7e2;
}

.live-map {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.header-layer {
  position: absolute;
  z-index: 8;
  top: 0;
  right: 0;
  left: 0;
}

.update-pill {
  position: absolute;
  z-index: 7;
  top: 178rpx;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  white-space: nowrap;
  padding: 14rpx 22rpx;
  border-radius: 999rpx;
  font-size: 22rpx;
  color: #4d5a61;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 8rpx 28rpx rgba(36, 50, 44, 0.13);
}

.pulse-dot {
  width: 15rpx;
  height: 15rpx;
  margin-right: 11rpx;
  border-radius: 50%;
  background: #28c181;
  box-shadow: 0 0 0 8rpx rgba(40, 193, 129, 0.14);
  animation: location-pulse 1.8s ease-in-out infinite;
}

@keyframes location-pulse {
  0%,
  100% {
    transform: scale(0.86);
  }

  50% {
    transform: scale(1.08);
  }
}

.locate-button {
  position: absolute;
  z-index: 7;
  right: 28rpx;
  bottom: 630rpx;
  width: 78rpx;
  height: 78rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.97);
  box-shadow: 0 8rpx 28rpx rgba(36, 50, 44, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
}

.locate-button image {
  width: 40rpx;
  height: 40rpx;
}

.delivery-sheet {
  position: absolute;
  z-index: 9;
  right: 0;
  bottom: 0;
  left: 0;
  min-height: 570rpx;
  padding: 16rpx 30rpx calc(28rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
  border-radius: 38rpx 38rpx 0 0;
  background: #ffffff;
  box-shadow: 0 -16rpx 46rpx rgba(31, 42, 37, 0.12);
}

.sheet-handle {
  width: 78rpx;
  height: 8rpx;
  margin: 0 auto 26rpx;
  border-radius: 999rpx;
  background: #dfe4e2;
}

.delivery-summary {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.summary-eyebrow {
  display: block;
  margin-bottom: 6rpx;
  font-size: 23rpx;
  color: #849097;
}

.summary-time {
  display: flex;
  align-items: baseline;
}

.summary-time text:first-child {
  font-size: 52rpx;
  line-height: 1;
  color: #202a30;
  font-weight: 800;
}

.summary-time text:last-child {
  margin-left: 8rpx;
  font-size: 25rpx;
  color: #47545b;
}

.distance-block {
  padding-bottom: 5rpx;
  text-align: right;
}

.distance-block text {
  display: block;
  font-size: 21rpx;
  color: #98a1a6;
}

.distance-block text:last-child {
  margin-top: 5rpx;
  font-size: 26rpx;
  color: #263138;
  font-weight: 600;
}

.progress-track {
  position: relative;
  height: 42rpx;
  margin: 32rpx 16rpx 8rpx;
}

.progress-track::before,
.progress-value {
  position: absolute;
  top: 18rpx;
  left: 0;
  height: 7rpx;
  border-radius: 999rpx;
}

.progress-track::before {
  right: 0;
  content: '';
  background: #e7ece9;
}

.progress-value {
  z-index: 1;
  width: 58%;
  background: #31c887;
}

.progress-dot {
  position: absolute;
  z-index: 2;
  top: 0;
  width: 42rpx;
  height: 42rpx;
  border-radius: 50%;
  color: #ffffff;
  font-size: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dot-start {
  left: -2rpx;
  background: #31c887;
}

.dot-rider {
  left: calc(58% - 23rpx);
  width: 48rpx;
  height: 48rpx;
  top: -3rpx;
  background: #ffffff;
  box-shadow: 0 5rpx 16rpx rgba(30, 118, 81, 0.2);
}

.dot-rider image {
  width: 38rpx;
  height: 38rpx;
}

.dot-end {
  right: -2rpx;
  background: #ff7849;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  margin: 0 4rpx 25rpx;
  font-size: 20rpx;
  color: #95a0a5;
}

.progress-labels text:nth-child(2) {
  color: #21ae74;
  font-weight: 600;
}

.rider-row {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
  border-top: 1rpx solid #eef1f0;
  border-bottom: 1rpx solid #eef1f0;
}

.rider-avatar {
  width: 78rpx;
  height: 78rpx;
  border-radius: 50%;
  background: #e9f6ef;
}

.rider-copy {
  min-width: 0;
  flex: 1;
  margin-left: 18rpx;
}

.rider-name {
  font-size: 27rpx;
  color: #202a30;
  font-weight: 700;
}

.rider-score {
  margin-left: 14rpx;
  font-size: 22rpx;
  color: #f2a42b;
}

.rider-desc {
  display: block;
  margin-top: 8rpx;
  font-size: 21rpx;
  color: #8c969b;
}

.round-action {
  width: 68rpx;
  height: 68rpx;
  border-radius: 50%;
  background: #e9f9f2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.round-action image {
  width: 34rpx;
  height: 34rpx;
}

.address-brief {
  display: flex;
  align-items: center;
  padding: 22rpx 0;
}

.brief-dot {
  width: 18rpx;
  height: 18rpx;
  margin: 0 19rpx 0 8rpx;
  border: 6rpx solid #ffd8cb;
  border-radius: 50%;
  box-sizing: border-box;
  background: #ff7048;
}

.brief-copy {
  min-width: 0;
  flex: 1;
}

.brief-copy text {
  display: block;
}

.brief-copy text:first-child {
  font-size: 20rpx;
  color: #9aa3a8;
}

.brief-copy text:last-child {
  margin-top: 5rpx;
  overflow: hidden;
  font-size: 25rpx;
  color: #29343a;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.brief-distance {
  margin-left: 16rpx;
  font-size: 21rpx;
  color: #8d979c;
}

.sheet-actions {
  display: flex;
  gap: 18rpx;
}

.sheet-actions .flow-button {
  height: 82rpx;
  margin: 0;
  font-size: 27rpx;
}

.sheet-actions .flow-button-secondary {
  flex: 0 0 210rpx;
}

.sheet-actions .flow-button-primary {
  flex: 1;
}
</style>
