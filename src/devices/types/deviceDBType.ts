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