import { authExecutor } from "../core/auth-executor";
import { uniCloudTransport } from "../transports/unicloud-transport"

class AddressApi{
	getMyAddresses(params){
		return authExecutor.execute(()=>{
			return uniCloudTransport.getMyAddresses(params)
		})
	}

	 getAddressDetail(addressId) {
	    return authExecutor.execute(() => {
	      return uniCloudTransport.getAddressDetail(addressId)
	    })
	  }

	  createAddress(data) {
	    return authExecutor.execute(() => {
	      return uniCloudTransport.createAddress(data)
	    })
	  }

	  updateAddress(addressId, data) {
	    return authExecutor.execute(() => {
	      return uniCloudTransport.updateAddress(
	        addressId,
	        data
	      )
	    })
	  }

	  deleteAddress(addressId) {
	    return authExecutor.execute(() => {
	      return uniCloudTransport.deleteAddress(addressId)
	    })
	  }

	  setDefaultAddress(addressId) {
	    return authExecutor.execute(() => {
	      return uniCloudTransport.setDefaultAddress(
	        addressId
	      )
	    })
	  }
}

export const addressApi = new AddressApi();
