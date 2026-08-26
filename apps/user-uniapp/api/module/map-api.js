import { authExecutor } from "../core/auth-executor";
import { uniCloudTransport } from "../transports/unicloud-transport"

class MapAPi{
	/**
	 * 输入提示查询地址
	 * @param {Object} params
	 */
	searchPlaces(params){
		return authExecutor.execute(()=>{
			return uniCloudTransport.searchMapPlaces(params)
		})
	}
	/**
	 * 经纬度坐标转地址
	 * @param {Object} params
	 */
	reverseGeocode(params){
		return authExecutor.execute(()=>{
			return uniCloudTransport.reverseGeocode(params);
		},
		//允许未登录用户使用
		// {
		// 	requiresAuth: false,
		// 	retryOnAuthExpired: false
		//   }
		  )
	}
}

export const mapApi = new MapAPi();
