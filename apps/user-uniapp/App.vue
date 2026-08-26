<script>
	import {
	  authExecutor
	} from '@/api/core/auth-executor.js'

	import {
	  handleAuthFailure
	} from '@/api/core/auth-failure-handler.js'

	export default {
		onLaunch: function() {
			authExecutor.setAuthFailureHandler(
				handleAuthFailure
			)
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	@import "./styles/flow.css";
	/*每个页面公共css */
</style>
