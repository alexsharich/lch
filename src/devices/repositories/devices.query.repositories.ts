import {injectable} from "inversify";
import {DeviceModel} from "../types/deviceDBType";

@injectable()
export class QueryDevicesRepository  {
    async getDevices(userId: string) {
        const result = await DeviceModel.find({userId}).lean()
        return result.map((res) => ({
            ip: res.ip,
            title: res.deviceName,
            lastActiveDate: res.createdAt,
            deviceId: res._id.toString()
        }))
    }
}