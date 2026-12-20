import {authRefreshMiddleware} from "../../global-middleware/auth_refresh.middleware";
import {Router} from "express";
import {DEVICES_PATH, DEVICES_ROUTES} from "../constants/device.paths";
import {container} from "../../composition-root";
import {DeviceController} from "../controllers/deviceController";

const deviceController = container.get(DeviceController)
export const devicesRouter = Router()

devicesRouter.get(DEVICES_ROUTES.ROOT, authRefreshMiddleware, deviceController.getDevice.bind(deviceController))
devicesRouter.delete(DEVICES_PATH, authRefreshMiddleware, deviceController.deleteDevice.bind(deviceController))
devicesRouter.delete(DEVICES_ROUTES.BY_ID, authRefreshMiddleware, deviceController.deleteDeviceById.bind(deviceController))