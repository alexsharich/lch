import {UsersRepository} from "../../users/repositories/users.repository";
import bcrypt from "bcrypt";
import {ObjectId} from "mongodb";
import {v4 as uuidv4} from 'uuid'
import {add} from "date-fns/add";
import {EmailManager,} from "../../managers/email.manager";
import {UsersQueryRepository} from "../../users/repositories/users.query.repository";
import {emailAdapter} from "../adapters/email.adapter";
import {emailExamples} from "../../helpers/emailExamples";
import {inject, injectable} from "inversify";
import {InputLoginType} from "../controllers/auth.controller";

@injectable()
export class AuthService {
    constructor(@inject(UsersRepository) private usersRepository: UsersRepository,
                @inject(EmailManager) private emailManager: EmailManager,
                @inject(UsersQueryRepository) private usersQueryRepository: UsersQueryRepository
    ) {
    }

    async loginOrEmail({loginOrEmail, password}: InputLoginType): Promise<string | null> {
        const user = await this.usersRepository.findUserWithEmailOrLogin(loginOrEmail)
        if (user) {
            const match = await bcrypt.compare(password, user.accountData.passwordHash);
            if (match) {
                console.log('Login successful!');
                return String(user._id)
            }
        }
        console.log('User not found.');
        return null
    }

    async resendingEmail(email: string) {
        const user = await this.usersRepository.findUserWithEmailOrLogin(email)
        if (!user || user.emailConfirmation.isConfirmed) {
            return null
        }
        await this.usersRepository.updateCode(user._id)
        const updatedUser = await this.usersRepository.findUserWithEmailOrLogin(email)
        await this.emailManager.resendEmail(updatedUser!.accountData.email, 'Resending email', ' Resending message', updatedUser?.emailConfirmation.confirmationCode)
        return true
    }

    async confirmEmail(code: string) {
        let user = await this.usersRepository.findUserByConfirmationCode(code)
        if (!user) return false
        if (user.emailConfirmation.isConfirmed) return false
        if (user.emailConfirmation.confirmationCode !== code) return false
        if (user.emailConfirmation.expirationDate < new Date()) return false
        let result = await this.usersRepository.updateConfirmation(user._id)
        return result
    }

    async createUser(login: string, email: string, password: string) {
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt)
        const now = new Date()
        const user = {
            _id: new ObjectId(),
            accountData: {
                userName: login,
                email,
                passwordHash,
                createdAt: new Date()
            },
            emailConfirmation: {
                confirmationCode: uuidv4(),
                expirationDate: add(now, {
                    hours: 1,
                }),
                isConfirmed: false
            }
        }
        const createResult = await this.usersRepository.createUser(user)

        try {
            await this.emailManager.sendEmailConfirmationMessage(user.accountData.email, user.emailConfirmation.confirmationCode)
        } catch (error) {
            console.error(error)
            return null
        }
        return createResult
    }

    async addTokenToBlackList(oldRefreshToken: string) {
        return await this.usersRepository.tokenToBlackList(oldRefreshToken)
    }

    async checkTokenInBlackList(refreshToken: string) {
        return await this.usersRepository.checkTokenInBlackList(refreshToken)
    }

    async newPassword(newPassword: string, recoveryCode: string) {

        const user = await this.usersQueryRepository.findUserByRecoveryCode(recoveryCode)
        if (!user) {
            return false
        }
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(newPassword, salt)
        return await this.usersRepository.newPassword(user._id, passwordHash)
    }

    async recoveryCode(userId: ObjectId, email: string) {
        const codeRecovrey = uuidv4()
        await this.usersRepository.addRecoveryCode(userId, codeRecovrey)
        await emailAdapter.sendEmail(email, 'recovery', 'recovery text message', emailExamples.passwordRecoveryEmail(codeRecovrey))
    }
}