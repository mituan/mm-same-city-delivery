<template>
  <view class="flow-page detail-page">
    <AppPageHeader title="订单详情" />

    <scroll-view class="detail-scroll" scroll-y>
      <view class="status-card">
        <view>
          <text class="status-title">配送中</text>
          <text class="status-desc">骑手正在为你加急配送</text>
        </view>
        <view class="eta">
          <text class="eta-number">18</text>
          <text class="eta-unit">分钟</text>
        </view>
      </view>

      <view class="map-preview" @tap="openDeliveryMap">
        <map
          class="map-view"
          :latitude="mapCenter.latitude"
          :longitude="mapCenter.longitude"
          :markers="markers"
          :polyline="polyline"
          :scale="13"
          :show-location="true"
        />
        <view class="map-update">
          <image src="/static/ui-icons/locate.png" mode="aspectFit" />
          <text>位置更新于 1 分钟前</text>
        </view>
        <view class="map-link">
          <text>查看配送地图</text>
          <text class="chevron">›</text>
        </view>
      </view>

      <view class="flow-card rider-card">
        <image class="rider-avatar" src="/static/orders/icons/rider.png" mode="aspectFill" />
        <view class="rider-main">
          <view class="rider-title-row">
            <text class="rider-name">陈师傅</text>
            <text class="rider-badge">已实名认证</text>
          </view>
          <text class="rider-meta">金牌骑手 · 已完成 3,286 单</text>
          <view class="rider-score">
            <text>★ 4.9</text>
            <text>苏A·8D26X</text>
          </view>
        </view>
        <view class="call-button" @tap.stop="contactRider">
          <image src="/static/orders/icons/call.png" mode="aspectFit" />
        </view>
      </view>

      <view class="flow-card">
        <view class="flow-card-title">配送路线</view>
        <view class="route-line">
          <view class="route-rail">
            <text class="route-dot start">取</text>
            <view class="route-stem" />
            <text class="route-dot end">收</text>
          </view>
          <view class="route-copy">
            <view class="route-block">
              <text class="route-label">取件地址</text>
              <text class="route-address">星海广场 A 座</text>
              <text class="route-contact">王先生 138****2210</text>
            </view>
            <view class="route-divider" />
            <view class="route-block">
              <text class="route-label">收件地址</text>
              <text class="route-address">苏州中心办公楼 18F</text>
              <text class="route-contact">李女士 186****9072</text>
            </view>
          </view>
        </view>
      </view>

      <view class="flow-card info-card">
        <view class="flow-card-title">物品信息</view>
        <view class="info-row">
          <text>物品类型</text>
          <text>文件资料</text>
        </view>
        <view class="info-row">
          <text>物品重量</text>
          <text>2 kg</text>
        </view>
        <view class="info-row">
          <text>配送要求</text>
          <text>加急配送 · 当面交付</text>
        </view>
        <view class="info-row">
          <text>备注</text>
          <text>到达前请电话联系</text>
        </view>
      </view>

      <view class="flow-card info-card">
        <view class="flow-card-title">费用明细</view>
        <view class="info-row">
          <text>基础配送费</text>
          <text>¥16.00</text>
        </view>
        <view class="info-row">
          <text>加急服务费</text>
          <text>¥6.00</text>
        </view>
        <view class="info-row">
          <text>小费</text>
          <text>¥3.00</text>
        </view>
        <view class="info-total">
          <text>实付</text>
          <text>¥25.00</text>
        </view>
      </view>

      <view class="flow-card info-card">
        <view class="flow-card-title">订单信息</view>
        <view class="info-row">
          <text>订单编号</text>
          <view class="copy-value" @tap="copyOrderNo">
            <text>{{ orderNo }}</text>
            <text class="copy-action">复制</text>
          </view>
        </view>
        <view class="info-row">
          <text>下单时间</text>
          <text>2026-07-28 14:26</text>
        </view>
        <view class="info-row">
          <text>支付方式</text>
          <text>微信支付</text>
        </view>
      </view>

      <view class="flow-card">
        <view class="flow-card-title">配送进度</view>
        <view class="timeline">
          <view
            v-for="(item, index) in timeline"
            :key="item.title"
            class="timeline-item"
            :class="{ active: index === 0 }"
          >
            <view class="timeline-axis">
              <view class="timeline-dot" />
              <view v-if="index < timeline.length - 1" class="timeline-line" />
            </view>
            <view class="timeline-content">
              <view class="timeline-heading">
                <text>{{ item.title }}</text>
                <text>{{ item.time }}</text>
              </view>
              <text class="timeline-desc">{{ item.desc }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="bottom-placeholder" />
    </scroll-view>

    <view class="flow-bottom">
      <button class="flow-button flow-button-secondary" @tap="contactRider">联系骑手</button>
      <button class="flow-button flow-button-primary" @tap="openComplete">确认完成</button>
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
      orderNo: 'MM2026072814260086',
      mapCenter: {
        latitude: 31.3114,
        longitude: 120.6172
      },
      markers: [
        {
          id: 1,
          latitude: 31.3212,
          longitude: 120.6028,
          iconPath: '/static/home/icons/location.png',
          width: 30,
          height: 36,
          callout: {
            content: '取件点',
            display: 'ALWAYS',
            borderRadius: 12,
            padding: 6,
            color: '#1f2937',
            bgColor: '#ffffff'
          }
        },
        {
          id: 2,
          latitude: 31.3008,
          longitude: 120.6317,
          iconPath: '/static/home/icons/location.png',
          width: 30,
          height: 36,
          callout: {
            content: '收件点',
            display: 'ALWAYS',
            borderRadius: 12,
            padding: 6,
            color: '#1f2937',
            bgColor: '#ffffff'
          }
        },
        {
          id: 3,
          latitude: 31.3104,
          longitude: 120.6184,
          iconPath: '/static/home/icons/truck.png',
          width: 38,
          height: 38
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
          color: '#36c88a',
          width: 7,
          dottedLine: false,
          arrowLine: true
        }
      ],
      timeline: [
        { title: '骑手配送中', time: '14:42', desc: '骑手已取件，正前往收件地址' },
        { title: '骑手已取件', time: '14:38', desc: '物品已核验并完成取件' },
        { title: '骑手已接单', time: '14:31', desc: '陈师傅已接单并前往取件' },
        { title: '订单已支付', time: '14:26', desc: '支付成功，正在匹配附近骑手' }
      ]
    }
  },
  methods: {
    openDeliveryMap() {
      uni.navigateTo({
        url: '/pages/order/delivery-map/index'
      })
    },
    openComplete() {
      uni.navigateTo({
        url: '/pages/order/complete/index'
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
    copyOrderNo() {
      uni.setClipboardData({
        data: this.orderNo
      })
    }
  }
}
</script>

<style scoped>
.detail-page {
  background: #f5f7f8;
}

.detail-scroll {
  height: calc(100vh - 184rpx);
  box-sizing: border-box;
}

.status-card {
  margin: 24rpx;
  padding: 34rpx 32rpx;
  border-radius: 30rpx;
  color: #ffffff;
  background: linear-gradient(135deg, #32ca89 0%, #20b67a 100%);
  box-shadow: 0 18rpx 40rpx rgba(37, 193, 130, 0.24);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.status-title,
.status-desc,
.eta-number,
.eta-unit {
  display: block;
}

.status-title {
  font-size: 42rpx;
  font-weight: 700;
  line-height: 1.25;
}

.status-desc {
  margin-top: 12rpx;
  font-size: 25rpx;
  opacity: 0.88;
}

.eta {
  min-width: 134rpx;
  text-align: center;
}

.eta-number {
  font-size: 60rpx;
  font-weight: 800;
  line-height: 1;
}

.eta-unit {
  margin-top: 8rpx;
  font-size: 23rpx;
  opacity: 0.9;
}

.map-preview {
  position: relative;
  height: 370rpx;
  margin: 0 24rpx 24rpx;
  overflow: hidden;
  border-radius: 30rpx;
  background: #dfe9e4;
}

.map-view {
  width: 100%;
  height: 100%;
}

.map-update,
.map-link {
  position: absolute;
  z-index: 3;
  display: flex;
  align-items: center;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 8rpx 24rpx rgba(31, 41, 55, 0.12);
}

.map-update {
  top: 22rpx;
  left: 22rpx;
  padding: 11rpx 18rpx;
  font-size: 21rpx;
  color: #667085;
}

.map-update image {
  width: 28rpx;
  height: 28rpx;
  margin-right: 8rpx;
}

.map-link {
  right: 22rpx;
  bottom: 22rpx;
  padding: 14rpx 20rpx;
  font-size: 24rpx;
  color: #1aa86f;
  font-weight: 600;
}

.chevron {
  margin-left: 10rpx;
  font-size: 32rpx;
  line-height: 24rpx;
}

.rider-card {
  display: flex;
  align-items: center;
}

.rider-avatar {
  width: 94rpx;
  height: 94rpx;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #e9f6ef;
}

.rider-main {
  min-width: 0;
  flex: 1;
  margin-left: 22rpx;
}

.rider-title-row,
.rider-score {
  display: flex;
  align-items: center;
}

.rider-name {
  font-size: 30rpx;
  color: #182229;
  font-weight: 700;
}

.rider-badge {
  margin-left: 12rpx;
  padding: 5rpx 10rpx;
  border-radius: 8rpx;
  font-size: 19rpx;
  color: #159b67;
  background: #e7f8f0;
}

.rider-meta {
  display: block;
  margin-top: 9rpx;
  font-size: 22rpx;
  color: #89939a;
}

.rider-score {
  gap: 24rpx;
  margin-top: 9rpx;
  font-size: 21rpx;
  color: #5f6b73;
}

.rider-score text:first-child {
  color: #f4a62a;
}

.call-button {
  width: 76rpx;
  height: 76rpx;
  margin-left: 14rpx;
  border-radius: 50%;
  background: #e9f9f2;
  display: flex;
  align-items: center;
  justify-content: center;
}

.call-button image {
  width: 38rpx;
  height: 38rpx;
}

.flow-card-title {
  margin-bottom: 26rpx;
}

.route-line {
  display: flex;
}

.route-rail {
  width: 58rpx;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.route-dot {
  width: 42rpx;
  height: 42rpx;
  border-radius: 50%;
  color: #ffffff;
  font-size: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.route-dot.start {
  background: #31c887;
}

.route-dot.end {
  background: #ff7849;
}

.route-stem {
  width: 3rpx;
  height: 93rpx;
  margin: 8rpx 0;
  background: repeating-linear-gradient(to bottom, #cad5d0 0, #cad5d0 8rpx, transparent 8rpx, transparent 16rpx);
}

.route-copy {
  min-width: 0;
  flex: 1;
}

.route-block {
  min-height: 93rpx;
}

.route-label,
.route-address,
.route-contact {
  display: block;
}

.route-label {
  font-size: 21rpx;
  color: #98a1a6;
}

.route-address {
  margin-top: 7rpx;
  font-size: 29rpx;
  color: #202a30;
  font-weight: 600;
}

.route-contact {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #7c878e;
}

.route-divider {
  height: 1rpx;
  margin: 10rpx 0 21rpx;
  background: #edf0f1;
}

.info-card {
  padding-top: 30rpx;
}

.info-row,
.info-total {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.info-row {
  padding: 16rpx 0;
  font-size: 25rpx;
  color: #808b92;
}

.info-row > text:last-child,
.copy-value {
  max-width: 66%;
  color: #29343a;
  text-align: right;
}

.copy-value {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.copy-action {
  margin-left: 13rpx;
  color: #1db577;
}

.info-total {
  margin-top: 12rpx;
  padding-top: 24rpx;
  border-top: 1rpx solid #edf0f1;
  color: #1d272d;
  font-size: 27rpx;
  font-weight: 700;
}

.info-total text:last-child {
  color: #ff6942;
  font-size: 35rpx;
}

.timeline-item {
  position: static;
  display: flex;
  padding-bottom: 0;
}

.detail-page .timeline {
  padding-left: 0;
}

.detail-page .timeline::before {
  display: none;
}

.timeline-axis {
  width: 36rpx;
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.timeline-dot {
  position: relative;
  top: auto;
  left: auto;
  width: 16rpx;
  height: 16rpx;
  margin-top: 7rpx;
  border: 5rpx solid #d8dfdc;
  border-radius: 50%;
  box-sizing: border-box;
  background: #ffffff;
}

.timeline-line {
  width: 2rpx;
  min-height: 78rpx;
  flex: 1;
  margin: 5rpx 0;
  background: #e4e9e7;
}

.detail-page .timeline-item.active .timeline-dot {
  width: 20rpx;
  height: 20rpx;
  border: 5rpx solid #28c182;
  box-shadow: 0 0 0 7rpx #e5f8f0;
}

.timeline-content {
  min-width: 0;
  flex: 1;
  padding: 0 0 30rpx 13rpx;
}

.timeline-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #68737a;
  font-size: 25rpx;
}

.timeline-item.active .timeline-heading text:first-child {
  color: #1ba96f;
  font-weight: 700;
}

.timeline-heading text:last-child {
  font-size: 21rpx;
  color: #a2aaae;
}

.timeline-desc {
  display: block;
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #a0a8ac;
}

.bottom-placeholder {
  height: 32rpx;
}

.flow-bottom {
  gap: 20rpx;
}

.flow-button {
  margin: 0;
}

.flow-button-secondary {
  flex: 0 0 220rpx;
}

.flow-button-primary {
  flex: 1;
}
</style>
