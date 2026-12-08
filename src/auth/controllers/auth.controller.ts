import {Request, Response} from "express";
import {AuthService} from "../services/auth.service";
import {HttpStatus} from "../../core/types/http-statuses";
import {ObjectId} from "mongodb";
import {UAParser} from "ua-parser-js";
import {daysToMs} from "../../managers/daysToMs";
import {injectable, inject} from "inversify";
import "reflect-metadata"
import {JwtService} from "../../application/jwtService";
import {DevicesService} from "../../devices/services/device.service";
import {UsersQueryRepository} from "../../users/repositories/users.query.repository";
import {UsersRepository} from "../../users/repositories/users.repository";


export type InputLoginType = {
    loginOrEmail: string,
    password: string
}

@injectable()
export class AuthController {
    constructor(@inject(AuthService) private readonly authService: AuthService,
                @inject(JwtService) private readonly jwtService: JwtService,
                @inject(DevicesService) private readonly devicesService: DevicesService,
                @inject(UsersQueryRepository) private usersQueryRepository: UsersQueryRepository,
                @inject(UsersRepository) private usersRepository: UsersRepository) {

    }

    async login(req: Request<{}, {}, InputLoginType>, res: Response) {
        const userId = await this.authService.loginOrEmail(req.body)
        if (!userId) {
            res.sendStatus(HttpStatus.Unauthorized)
            return
        }
        const _id = new ObjectId()
        const {accessToken, refreshToken} = this.jwtService.createToken(userId)
        const decodedRefreshToken = this.jwtService.decodeToken(refreshToken)
        const ip = req.ip || '1'
        const {browser, device} = UAParser(req.headers['user-agent'])
        const deviceName = device.model || '' + browser.name || ''

        try {
            await this.devicesService.saveDevice(_id, ip, deviceName, new Date(decodedRefreshToken?.iat! * 1000).toISOString(), String(decodedRefreshToken?.userId), new Date(decodedRefreshToken?.exp! * 1000).toISOString())
        } catch (error) {
            throw new Error('Error')
        }
        res.cookie('refreshToken', refreshToken, {
            maxAge: (daysToMs(3)),
            httpOnly: true,
            secure: true
        })
        res.status(HttpStatus.Ok).json({accessToken})
        return
    }

    async logout(req: Request, res: Response) {
        const oldRefreshToken = req.cookies.refreshToken

        const isAddToBlackList = await this.authService.addTokenToBlackList(oldRefreshToken)
        if (!isAddToBlackList) {
            res.status(HttpStatus.NotFound)
            return
        }
        res.clearCookie('refreshToken')
        res.status(HttpStatus.NoContent).send()
    }

    async me(req: Request, res: Response) {
        const userId = req.userId;

        if (!userId) {
            res.sendStatus(HttpStatus.Unauthorized);
            return;
        }

        try {
            const user = await this.usersQueryRepository.findUser(userId);

            if (!user) {
                res.sendStatus(HttpStatus.Unauthorized);
                return;
            }

            res.status(HttpStatus.Ok).send({
                email: user.email,
                login: user.login,
                userId: user.id
            });

        } catch (error) {
            console.error("Me handler error:", error);
            res.sendStatus(HttpStatus.InternalServerError);
        }
    }

    async newPassword(req: Request<{}, {}, {
        newPassword: string,
        recoveryCode: string
    }>, res: Response) {
        const result = await this.authService.newPassword(req.body.newPassword, req.body.recoveryCode)
        if (!result) {
            res.status(HttpStatus.BadRequest).send({
                errorsMessages:
                    [{
                        message: "Recovery code incorrect", field: "recoveryCode",
                    },],
            })
            return
        }
        res.sendStatus(HttpStatus.NoContent)
    }

    async passwordRecovery(req: Request<{}, {}, { email: string }, {}>, res: Response) {
        const user = await this.usersRepository.findUserWithEmailOrLogin(req.body.email)
        if (user) {
            await this.authService.recoveryCode(user._id, req.body.email)
        }
        res.sendStatus(HttpStatus.NoContent)
    }

    async refreshToken(req: Request, res: Response) {
        const oldRefreshToken = req.cookies.refreshToken
        const userId = req.userId
        if (!userId) {
            res.sendStatus(HttpStatus.Unauthorized)
            return
        }

        await this.authService.addTokenToBlackList(oldRefreshToken)
        const {accessToken, refreshToken} = this.jwtService.createToken(userId)
        res.cookie('refreshToken', refreshToken, {
            maxAge: (daysToMs(3)),
            httpOnly: true,
            secure: true
        })
        res.status(HttpStatus.Ok).json({accessToken})
    }

    async registrationConfirmation(req: Request, res: Response) {
        const result = await this.authService.confirmEmail(req.body.code)
        if (!result) {
            res.status(HttpStatus.BadRequest).send({
                "errorsMessages": [
                    {
                        "message": "invalid code",
                        "field": "code"
                    }
                ]
            })
            return
        } else {
            res.status(HttpStatus.NoContent).send()
        }
    }

    async registration(req: Request, res: Response) {
        const user = await this.authService.createUser(req.body.login, req.body.email, req.body.password)
        if (user) {
            res.status(HttpStatus.NoContent).send()
        } else {
            res.status(HttpStatus.BadRequest).send({errorsMessages: [{message: "Email error", field: "email"}]})
        }
    }

    async registrationEmailResending(req: Request, res: Response) {
        const user = await this.authService.resendingEmail(req.body.email)
        if (!user) {
            res.status(HttpStatus.BadRequest).send({errorsMessages: [{message: '123123', field: "email"}]})
            return
        }
        res.status(HttpStatus.NoContent).send()
    }
}