/**
 * 统一调用云对象
 */
//用户管理业务
const userCo = uniCloud.importObject('user-co', {
	customUI: true
})

//地址管理业务
const addressCo = uniCloud.importObject("address-co", {
	customUI: true,
});

//调用地图服务，进行地点搜索、逆地址解析 - 第三方 uni-map-co
const mapCo = uniCloud.importObject("uni-map-co", {
	customUI: true,
});



class UniCloudTransport {
	// 用户接口
	getMyProfile() {
		return userCo.getMyProfile()
	}
	updateMyProfile(params) {
		return userCo.updateMyProfile(params)
	}

	// 地址接口
	getMyAddresses(params) {
		return addressCo.getMyAddresses(params);
	}

	getAddressDetail(id) {
		return addressCo.getAddressDetail(id);
	}

	createAddress(data) {
		return addressCo.createAddress(data);
	}

	updateAddress(id, data) {
		return addressCo.updateAddress(id, data);
	}

	deleteAddress(id) {
		return addressCo.deleteAddress(id);
	}

	setDefaultAddress(id){
		return addressCo.setDefaultAddress(id);
	}

	// 地图接口
	/**
	 * 输入提示查询地址
	 * @param {Object} params
	 */
	searchMapPlaces(params) {
		return mapCo.inputtips(params);
	}
	/**
	 * 经纬度坐标转地址
	 * @param {Object} params
	 */
	reverseGeocode(params) {
		return mapCo.location2address(params);
	}
}

export const uniCloudTransport = new UniCloudTransport();
