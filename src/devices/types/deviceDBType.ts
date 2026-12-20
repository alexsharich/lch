import {HydratedDocument, model, Model, Schema} from "mongoose";

export class Device {
    ip: string
    deviceName: string
    createdAt: string
    userId: string
    expAt: string

    constructor(ip: string,
                deviceName: string,
                createdAt: string,
                userId: string,
                expAt: string) {
        this.ip = ip
        this.deviceName = deviceName
        this.userId = userId
        this.createdAt = createdAt
        this.expAt = expAt
    }
}
export class ApiRequest {
    IP: string
    URL: string

    constructor(IP: string, URL: string, public date: string) {
        this.IP = IP
        this.URL = URL
    }
}

export interface Device {
    ip: string
    deviceName: string
    createdAt: string
    userId: string
    expAt: string
}

export type DeviceModelType = Model<Device>
export type DeviceDocument = HydratedDocument<Device>

const DeviceSchema = new Schema<Device>({
    ip: {type: String, required: true},
    deviceName: {type: String, required: true},
    createdAt: {type: String, required: true},
    userId: {type: String, required: true},
    expAt: {type: String, required: true}
})

export const DeviceModel = model<Device, DeviceModelType>('devices', DeviceSchema)