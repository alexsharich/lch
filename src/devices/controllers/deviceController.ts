import {HttpStatus} from "../../core/types/http-statuses";
import {DevicesService} from "../services/device.service";
import {inject, injectable} from "inversify";
import {Request,Response} from "express";

@injectable()
export class DeviceController {
    constructor(@inject(DevicesService) private devicesService: DevicesService) {

    }

    async getDevice(req: Request, res: Response) {
        const userId = req.userId!
        const devices = await this.devicesService.getDevices(userId)
        res.status(HttpStatus.Ok).send(devices)
    }

    async deleteDeviceById(req: Request<{ deviceId: string }>, res: Response) {
        const userId = req.userId
        const deviceId = req.params.deviceId
        if (!userId || !deviceId) {
            res.sendStatus(HttpStatus.Unauthorized)
            return
        }
        const result = await this.devicesService.deleteDeviceById(deviceId, userId)
        res.sendStatus(result)
    }

    async deleteDevice(req: Request, res: Response) {
        const userId = req.userId!
        const deviceId = req.deviceId!
        const result = await this.devicesService.deleteDevices(deviceId, userId)
        if (!result) {
            res.sendStatus(HttpStatus.Unauthorized)
            return
        }
        res.sendStatus(HttpStatus.NoContent)
    }
}