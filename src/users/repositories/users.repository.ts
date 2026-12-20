import {ObjectId} from "mongodb";
import {usersCollection} from "../../db/mongo.db";
import {UserAccountDBType} from "../types/user.types";
import {add} from "date-fns";
import {v4 as uuidv4} from 'uuid'
import {injectable} from "inversify";
import {UserDocument, UserModel} from "../../input-output-types/user-types";

@injectable()
export class UsersRepository {
    async findUserWithEmailOrLogin(loginOrEmail: string) {
        return await UserModel.findOne({$or: [{'accountData.userName': loginOrEmail}, {'accountData.email': loginOrEmail}]})
    }

    async checkUniqUserWithEmailOrLogin(login: string, email: string) {
        return await UserModel.findOne({$or: [{'accountData.userName': login}, {'accountData.email': email}]})
    }

    async createUser(user: UserAccountDBType): Promise<string | null> {
        try {
            const createdUser = await UserModel.insertOne(user)
            await createdUser.save()
            return createdUser._id.toString()
        } catch (e) {
            console.log('Create user error : ', e)
            return null
        }
    }

    async newPassword(id: ObjectId, newPassword: string) {
        const user = await UserModel.findById(id)
        if (!user) {
            return false
        }
        user.accountData.passwordHash = newPassword
        await user.save()
        return true
    }

    async deleteUser(id: string) {
        const result = await UserModel.deleteOne({_id: id})
        return result.deletedCount === 1
    }

    async updateConfirmation(userId: any) {
        const result = await usersCollection.updateOne({_id: userId}, {$set: {'emailConfirmation.isConfirmed': true}})
        return result.modifiedCount === 1
    }

    async addRecoveryCode(userId: ObjectId, code: string) {
        const user = await UserModel.findById(userId)
        if (!user) {
            return false
        }
        user.passwordRecovery = code
        await user.save()
        return true
    }

    async findUserByConfirmationCode(emailConfirmationCode: string) {
        return await usersCollection.findOne({'emailConfirmation.confirmationCode': emailConfirmationCode})
    }

    async updateCode(userId: ObjectId) {
        const newExpirationDate = add(new Date(), {hours: 1})
        const user =await UserModel.findOne( userId )
        if(!user){
            throw new Error('not found')
        }
        user.emailConfirmation.expirationDate = newExpirationDate
        user.emailConfirmation.confirmationCode = uuidv4()
        await user.save()
    }

    async save(user: UserDocument) {
        await user.save()
        return user._id.toString()
    }
}