import {Router} from "express";
import {AUTH_ROUTES} from "../constants/auth.paths";
import {authMiddleware} from "../../global-middleware/auth.middleware";
import {
    authValidator,
    emailCodeResendingValidator, emailValidation,
    isCreatedUserValidator,
    meValidator, newPasswordValidator,
    registrationValidator
} from "../validations/auth.validator";
import {emailValidator} from "../../users/validations/userValidator";
import {authRefreshMiddleware} from "../../global-middleware/auth_refresh.middleware";
import {inputCheckErrorsMiddleware} from "../../global-middleware/inputCheckErrorsMiddleware";
import {apiRequestMiddleware} from "../../devices/middlewares/devices.middleware";
import {container} from "../../composition-root";
import {AuthController} from "../controllers/auth.controller";


const authController = container.get(AuthController)

export const authRouter = Router({});
authRouter
    .post(AUTH_ROUTES.LOGIN, ...registrationValidator, apiRequestMiddleware, authController.login.bind(authController))
    .post(AUTH_ROUTES.LOGOUT, authRefreshMiddleware, authController.logout.bind(authController))
    .post(AUTH_ROUTES.REFRESH_TOKEN, authRefreshMiddleware, authController.refreshToken.bind(authController))
    .post(AUTH_ROUTES.REGISTRATION_CONFIRMATION, ...emailCodeResendingValidator, apiRequestMiddleware, authController.registrationConfirmation.bind(authController))
    .post(AUTH_ROUTES.REGISTRATION, ...registrationValidator, apiRequestMiddleware, isCreatedUserValidator, authController.registration.bind(authController))
    .post(AUTH_ROUTES.REGISTRATION_EMAIL_RESENDING, apiRequestMiddleware, ...emailValidation, authController.resendRegistrationCode.bind(authController))
    .get(AUTH_ROUTES.ME, authMiddleware, authController.me)


authRouter.post('/password-recovery', emailValidator, inputCheckErrorsMiddleware, apiRequestMiddleware, authController.passwordRecovery.bind(authController))
authRouter.post('/new-password', newPasswordValidator, inputCheckErrorsMiddleware, apiRequestMiddleware, authController.newPassword.bind(authController))