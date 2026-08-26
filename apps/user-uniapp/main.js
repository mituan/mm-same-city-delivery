import App from './App'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
// import { authExecutor } from '@/api/core/auth-executor.js'
// import { uniCloudTransport } from '@/api/transports/unicloud-transport.js'
// Vue.prototype.$authExecutor = authExecutor;
// Vue.prototype.$uniCloudTransport = uniCloudTransport;
Vue.config.productionTip = false
App.mpType = 'app'
const app = new Vue({
	...App
})
app.$mount()
// #endif

// #ifdef VUE3
import {
	createSSRApp
} from 'vue'
// import { authExecutor } from '@/api/core/auth-executor.js'
export function createApp() {
	const app = createSSRApp(App)
	// app.config.globalProperties.$authExecutor = authExecutor
	return {
		app
	}
}
// #endif
