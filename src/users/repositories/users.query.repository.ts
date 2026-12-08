import {SortMongoType} from "../../blogs/repositories/blogs.repository";
import {ObjectId, WithId} from "mongodb";
import {UserAccountDBType} from "../types/user.types";
import {PaginationQueriesUsersType} from "../../helpers/pagination-values";
import {OutputUserType} from "../../input-output-types/user-types";
import {usersCollection} from "../../db/mongo.db";
import {injectable} from "inversify";

const mapToOutputUser = (user: WithId<UserAccountDBType>): OutputUserType => {
    return {
        id: user._id.toString(),
        login: user.accountData.userName,
        email: user.accountData.email,
        createdAt: user.accountData.createdAt
    }
}

interface UserFilter {
    $or?: Array<{ [key: string]: any }>
}

@injectable()
export class UsersQueryRepository {
    async allUsers(query: PaginationQueriesUsersType) {
        try {
            const pageNumber = query.pageNumber
            const pageSize = query.pageSize
            const sortBy = query.sortBy
            const sortDirection = query.sortDirection === 'asc' ? 1 : -1
            const searchLoginTerm = query.searchLoginTerm
            const searchEmailTerm = query.searchEmailTerm

            let filter: UserFilter = {}

            if (searchLoginTerm || searchEmailTerm) {
                filter = {
                    $or: []
                };

                if (searchLoginTerm) {
                    filter.$or?.push({login: {$regex: searchLoginTerm, $options: 'i'}});
                }
                if (searchEmailTerm) {
                    filter.$or?.push({email: {$regex: searchEmailTerm, $options: 'i'}});
                }
            }

            const sortFilter: SortMongoType = {[sortBy]: sortDirection} as SortMongoType

            const users = await usersCollection.find(filter)
                .sort(sortFilter)
                .skip((pageNumber - 1) * pageSize)
                .limit(pageSize)
                .toArray()
            const totalCount = await usersCollection.countDocuments(filter)
            return {
                pagesCount: Math.ceil(totalCount / query.pageSize),
                page: query.pageNumber,
                pageSize: query.pageSize,
                totalCount: totalCount,
                items: users.map((user: WithId<UserAccountDBType>) => mapToOutputUser(user))
            }
        } catch (e) {
            console.log('blogs query repo / get blogs : ', e)
            throw new Error('Blogs not found')
        }
    }

    async findUser(id: string): Promise<OutputUserType | null> {
        try {
            const userId = new ObjectId(id)
            const user = await usersCollection.findOne({_id: userId})
            if (user) return mapToOutputUser(user)
            return null
        } catch (e) {
            console.log('User repository, find user / find user ', e)
            return null
        }
    }

    async findUserByRecoveryCode(passwordRecovery: string) {
        return await usersCollection.findOne({passwordRecovery})
    }
}