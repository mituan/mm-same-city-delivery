import { authExecutor } from "../core/auth-executor"
import { authSession } from "../core/auth-session"
import { uniCloudTransport } from "../transports/unicloud-transport"
class UserApi{
	//获取我的个人资料
	async getMyProfile(){
		const result = await authExecutor.execute(()=>{
			return uniCloudTransport.getMyProfile()
		})
		if(result?.profile){
			authSession.saveProfile(result.profile)
		}
		return result
	}

	async updateMyProfile(params){
		const result = await authExecutor.execute(()=>{
			return uniCloudTransport.updateMyProfile(params)
		})
		if (result?.profile) {
		  authSession.saveProfile(result.profile)
		}
		return result
	}
}

export const userApi = new UserApi();
