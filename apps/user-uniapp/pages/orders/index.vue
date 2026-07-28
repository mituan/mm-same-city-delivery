<template>
	<view class="page">
		<view class="top-safe"></view>
		<view class="header">
			<view class="title-row">
				<view class="back-button" hover-class="button-pressed" @tap="goHome">
					<image class="back-image png-icon" src="/static/orders/icons/back.png" mode="aspectFit" />
				</view>
				<text class="page-title">订单</text>
				<view class="header-placeholder"></view>
			</view>
			<view class="tabs">
				<view
					v-for="tab in tabs"
					:key="tab.value"
					class="tab"
					:class="{ active: activeTab === tab.value }"
					@tap="selectTab(tab.value)"
				>
					<text>{{ tab.label }}</text><view v-if="activeTab === tab.value" class="tab-line"></view>
				</view>
			</view>
		</view>

		<scroll-view
			class="order-scroll"
			scroll-y
			:show-scrollbar="false"
			:refresher-enabled="true"
			:refresher-triggered="refreshing"
			refresher-background="#f9f9ff"
			@refresherrefresh="refreshOrders"
		>
			<view v-if="filteredOrders.length" class="order-list">
				<view
					v-for="order in filteredOrders"
					:key="order.id"
					class="order-card"
					:class="{ muted: order.category === 'completed', faded: order.category === 'cancelled' }"
					@tap="openOrder(order)"
				>
					<view class="card-header">
						<view class="service-info">
							<image class="service-icon png-icon"
								:src="'/static/orders/icons/' + order.icon + '.png'" mode="aspectFit" />
							<text class="service-name">{{ order.service }}</text>
						</view>
						<text class="status-tag" :class="'tag-' + order.tone">{{ order.status }}</text>
					</view>

					<view v-if="order.rider" class="rider-card">
						<view class="avatar">
							<image class="rider-image png-icon" src="/static/orders/icons/rider.png" mode="aspectFit" />
						</view>
						<view class="rider-info"><view><text class="rider-name">{{ order.rider.name }}</text><text class="rider-state">{{ order.rider.state }}</text></view><text class="rider-distance">{{ order.rider.distance }}</text></view>
						<view class="call-button" @tap.stop="callRider">
							<image class="call-image png-icon" src="/static/orders/icons/call.png" mode="aspectFit" />
						</view>
					</view>

					<view class="order-fields">
						<view v-if="order.item" class="field-row"><text class="field-label">物品类型:</text><text class="field-value">{{ order.item }}</text></view>
						<view v-if="order.time" class="field-row"><text class="field-label">完成时间:</text><text class="time-value">{{ order.time }}</text></view>
						<view class="field-row"><text class="field-label">订单金额:</text><text class="amount" :class="{ priceAlert: order.status === '待支付', strike: order.category === 'cancelled' }">¥{{ order.amount }}</text></view>
					</view>

					<view class="card-actions" @tap.stop>
						<button v-for="(action, index) in order.actions" :key="action" class="action-button" :class="{ primary: index === order.actions.length - 1 && order.category !== 'cancelled', filled: action === '立即支付', afterSale: order.category === 'afterSale' }" hover-class="action-pressed" @tap="handleAction(action, order)">{{ action }}</button>
					</view>
				</view>
				<text class="list-end">没有更多订单了</text>
			</view>

			<view v-else class="empty-state">
				<image class="empty-package png-icon" src="/static/orders/icons/empty-package.png" mode="aspectFit" />
				<text class="empty-title">暂无{{ activeTabLabel }}订单</text>
				<text class="empty-description">下单后可在这里查看配送进度</text>
				<button class="empty-button" @tap="goHome">去下单</button>
			</view>
			<view class="scroll-spacer"></view>
		</scroll-view>

		<view class="tabbar">
			<view class="bottom-tab" @tap="goHome">
				<image class="nav-image png-icon" src="/static/tabbar/nav-home.png" mode="aspectFit" /><text>首页</text>
			</view>
			<view class="bottom-tab selected">
				<image class="nav-image png-icon" src="/static/tabbar/nav-orders-active.png" mode="aspectFit" /><text>订单</text>
			</view>
			<view class="bottom-tab" @tap="goProfile">
				<image class="nav-image png-icon" src="/static/tabbar/nav-user.png" mode="aspectFit" /><text>我的</text>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	name: 'OrdersPage',
	data() {
		return {
			activeTab: 'all',
			refreshing: false,
			tabs: [
				{ label: '全部', value: 'all' },
				{ label: '进行中', value: 'processing' },
				{ label: '已完成', value: 'completed' },
				{ label: '已取消', value: 'cancelled' },
				{ label: '售后', value: 'afterSale' }
			],
			orders: [
				{ id: 1, service: '帮我送', status: '待支付', category: 'processing', item: '文件 < 1kg', amount: '19.00', icon: 'package', tone: 'red', actions: ['取消订单', '立即支付'] },
				{ id: 2, service: '帮我送', status: '等待接单', category: 'processing', item: '数码产品', amount: '25.00', icon: 'bike', tone: 'orange', actions: ['取消订单', '查看进度'] },
				{ id: 3, service: '帮我送', status: '配送中', category: 'processing', item: '鲜花', amount: '18.50', icon: 'truck', tone: 'green', rider: { name: '王师傅', state: '已接单', distance: '距目的地 2.5 km' }, actions: ['查看详情', '确认完成'] },
				{ id: 4, service: '帮我取', status: '已完成', category: 'completed', item: '日常用品', time: '2026-07-20 14:30', amount: '22.00', icon: 'check', tone: 'gray', actions: ['评价', '申请售后'] },
				{ id: 5, service: '帮我取', status: '已取消', category: 'cancelled', item: '文件', amount: '15.00', icon: 'cancel', tone: 'gray', actions: ['查看详情'] },
				{ id: 6, service: '帮我送', status: '售后中', category: 'afterSale', amount: '30.00', icon: 'support', tone: 'teal', actions: ['查看进度'] }
			]
		}
	},
	computed: {
		filteredOrders() { return this.activeTab === 'all' ? this.orders : this.orders.filter(order => order.category === this.activeTab) },
		activeTabLabel() { const tab = this.tabs.find(item => item.value === this.activeTab); return this.activeTab === 'all' ? '' : (tab ? tab.label : '') }
	},
	onShow() {
		uni.hideTabBar({ animation: false })
		const targetTab = uni.getStorageSync('order_active_tab')
		if (targetTab && this.tabs.some(tab => tab.value === targetTab)) this.activeTab = targetTab
		if (targetTab) uni.removeStorageSync('order_active_tab')
	},
	methods: {
		selectTab(value) { this.activeTab = value },
		refreshOrders() { this.refreshing = true; setTimeout(() => { this.refreshing = false; uni.showToast({ title: '订单已更新', icon: 'none' }) }, 500) },
		openOrder(order) {
			if (order.status === '待支付') {
				uni.navigateTo({ url: '/pages/payment/index' })
				return
			}
			if (order.status === '等待接单') {
				uni.navigateTo({ url: '/pages/order/waiting/index' })
				return
			}
			if (order.status === '售后中') {
				uni.navigateTo({ url: '/pages/after-sale/detail/index' })
				return
			}
			uni.navigateTo({ url: '/pages/order/detail/index' })
		},
		handleAction(action, order) {
			if (action === '取消订单') {
				uni.navigateTo({ url: '/pages/order/cancel/index?assigned=' + (order.status === '等待接单' ? '0' : '1') })
				return
			}
			if (action === '立即支付') {
				uni.navigateTo({ url: '/pages/payment/index' })
				return
			}
			if (action === '查看进度' && order.status === '等待接单') {
				uni.navigateTo({ url: '/pages/order/waiting/index' })
				return
			}
			if (action === '查看进度' && order.status === '售后中') {
				uni.navigateTo({ url: '/pages/after-sale/detail/index' })
				return
			}
			if (action === '查看详情' || action === '查看进度') {
				uni.navigateTo({ url: '/pages/order/detail/index' })
				return
			}
			if (action === '确认完成') {
				uni.navigateTo({ url: '/pages/order/complete/index' })
				return
			}
			if (action === '申请售后') {
				uni.navigateTo({ url: '/pages/after-sale/apply/index' })
				return
			}
			if (action === '评价') {
				uni.navigateTo({ url: '/pages/order/review/index' })
				return
			}
			if (action === '再来一单') {
				uni.navigateTo({ url: '/pages/order/create-send/index' })
				return
			}
			if (action === '联系骑手') {
				this.callRider()
				return
			}
			uni.showToast({ title: action, icon: 'none' })
		},
		callRider() { uni.showToast({ title: '正在联系骑手', icon: 'none' }) },
		goHome() { uni.switchTab({ url: '/pages/home/index' }) },
		goProfile() { uni.switchTab({ url: '/pages/profile/index' }) }
	}
}
</script>

<style scoped>
.page { height: 100vh; overflow: hidden; background: #f9f9ff; color: #121b2e; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; }
.png-icon { display: block; background: transparent; }
.top-safe { height: var(--status-bar-height); min-height: 40rpx; }
.header { height: 202rpx; box-sizing: border-box; background: #f9f9ff; padding: 0 32rpx; }
.title-row { height: 104rpx; display: flex; align-items: center; justify-content: space-between; }
.back-button, .header-placeholder { width: 80rpx; height: 80rpx; display: flex; align-items: center; justify-content: center; }
.back-image { width: 42rpx; height: 42rpx; }
.button-pressed { background: #e9edff; border-radius: 50%; }
.page-title { font-size: 39rpx; font-weight: 800; }
.tabs { height: 98rpx; display: flex; align-items: flex-start; justify-content: space-between; }
.tab { position: relative; min-width: 100rpx; height: 84rpx; display: flex; align-items: center; justify-content: center; color: #634c45; font-size: 30rpx; }
.tab.active { color: #ff643f; font-weight: 700; }
.tab-line { position: absolute; bottom: 0; width: 48rpx; height: 7rpx; border-radius: 7rpx 7rpx 0 0; background: #ff643f; }
.order-scroll { height: calc(100vh - var(--status-bar-height) - 202rpx); }
.order-list { padding: 31rpx 32rpx 0; }
.order-card { padding: 32rpx; margin-bottom: 32rpx; border: 2rpx solid #e2e8fd; border-radius: 16rpx; box-sizing: border-box; background: #fff; box-shadow: 0 8rpx 24rpx rgba(23,32,51,.04); }
.order-card.muted { opacity: .82; }
.order-card.faded { opacity: .65; }
.card-header { height: 81rpx; padding-bottom: 24rpx; box-sizing: border-box; display: flex; align-items: flex-start; justify-content: space-between; border-bottom: 2rpx solid #e6eafe; }
.service-info { height: 50rpx; display: flex; align-items: center; }
.service-icon { width: 40rpx; height: 40rpx; margin-right: 17rpx; flex: 0 0 40rpx; }
.service-name { font-size: 30rpx; font-weight: 800; }
.status-tag { padding: 10rpx 16rpx; border-radius: 8rpx; font-size: 27rpx; font-weight: 700; }
.tag-red { color: #ff633f; background: #fff0ec; }.tag-orange { color: #f5a135; background: #fff6e9; }.tag-green { color: #1da376; background: #eaf7f2; }.tag-gray { color: #66524c; background: #edf0fb; }.tag-teal { color: #00704a; background: #ebf6f1; }
.rider-card { min-height: 128rpx; margin-top: 25rpx; padding: 20rpx 24rpx; box-sizing: border-box; display: flex; align-items: center; background: #f0f3ff; border-radius: 16rpx; }
.avatar { width: 80rpx; height: 80rpx; flex: 0 0 80rpx; border-radius: 50%; background: #dce6ff; display: flex; align-items: center; justify-content: center; }.rider-image { width: 54rpx; height: 54rpx; }
.rider-info { flex: 1; min-width: 0; margin-left: 24rpx; display: flex; flex-direction: column; }.rider-name { font-size: 28rpx; font-weight: 700; }.rider-state { margin-left: 12rpx; color: #66524b; font-size: 23rpx; }.rider-distance { margin-top: 5rpx; color: #66524b; font-size: 23rpx; }
.call-button { width: 64rpx; height: 64rpx; display: flex; align-items: center; justify-content: center; border-radius: 50%; background: #f4e3e8; }.call-image { width: 35rpx; height: 35rpx; }
.order-fields { padding-top: 23rpx; display: flex; flex-direction: column; gap: 20rpx; }
.field-row { min-height: 41rpx; display: flex; align-items: center; justify-content: space-between; }
.field-label { color: #614c46; font-size: 28rpx; }.field-value { font-size: 28rpx; font-weight: 600; }.time-value { color: #66534d; font-size: 22rpx; }.amount { font-size: 35rpx; font-weight: 800; }.priceAlert { color: #bf1d23; }.strike { text-decoration: line-through; }
.card-actions { margin-top: 32rpx; display: flex; justify-content: flex-end; gap: 24rpx; }
.action-button { min-width: 178rpx; height: 75rpx; margin: 0; padding: 0 31rpx; display: flex; align-items: center; justify-content: center; border: 2rpx solid #92766d; border-radius: 45rpx; background: #fff; color: #614d47; font-size: 27rpx; font-weight: 700; line-height: 1; }
.action-button::after { border: 0; }.action-button.primary { border-color: #ff643f; color: #ff643f; }.action-button.filled { border-color: #ff643f; background: #ff643f; color: #5f1807; }.action-button.afterSale { border-color: #00704a; color: #00704a; }.action-pressed { opacity: .72; transform: scale(.97); }
.list-end { display: block; padding: 8rpx 0 28rpx; color: #9b8c87; font-size: 23rpx; text-align: center; }
.empty-state { padding-top: 190rpx; display: flex; align-items: center; flex-direction: column; }.empty-package { width: 104rpx; height: 104rpx; }.empty-title { margin-top: 35rpx; font-size: 34rpx; font-weight: 700; }.empty-description { margin-top: 13rpx; color: #8d7169; font-size: 26rpx; }.empty-button { width: 260rpx; height: 82rpx; margin-top: 36rpx; border-radius: 45rpx; background: #ff643f; color: #fff; font-size: 28rpx; }.empty-button::after { border: 0; }
.scroll-spacer { height: 180rpx; }
.tabbar { position: fixed; left: 0; right: 0; bottom: 0; height: 150rpx; padding-bottom: env(safe-area-inset-bottom); display: flex; justify-content: space-around; z-index: 20; border-radius: 25rpx 25rpx 0 0; background: #fff; box-shadow: 0 -4rpx 15rpx rgba(22,31,55,.05); }
.bottom-tab { width: 33.33%; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 9rpx; color: #5e4b46; font-size: 24rpx; font-weight: 600; }.bottom-tab.selected { color: #ff6845; }
.nav-image { width: 42rpx; height: 42rpx; }
@media (max-width: 375px) { .header, .order-list { padding-left: 24rpx; padding-right: 24rpx; }.tab { min-width: 96rpx; font-size: 28rpx; }.order-card { padding: 28rpx; }.action-button { min-width: 165rpx; }.field-label, .field-value { font-size: 26rpx; } }
</style>
