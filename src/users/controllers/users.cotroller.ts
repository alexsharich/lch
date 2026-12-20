import {Request, Response} from "express";
import {inject, injectable} from "inversify";
import {UsersQueryRepository} from "../repositories/users.query.repository";
import {paginationQueriesForUsers, PaginationQueriesUsersType} from "../../helpers/pagination-values";
import {InputUserType} from "../dto/users.input.type";
import {UsersService} from "../services/users.service";
import {HttpStatus} from "../../core/types/http-statuses";

@injectable()
export class UsersController {

    constructor(@inject(UsersQueryRepository) private usersQueryRepository: UsersQueryRepository,
                @inject(UsersService) private usersService: UsersService) {

    }

    async getUsers(req: Request<{}, {}, {}, PaginationQueriesUsersType>, res: Response) {
        const sortFilter = paginationQueriesForUsers(req.query)

        const users = await this.usersQueryRepository.getUsers(sortFilter)
        if (users) {
            res.status(HttpStatus.Ok).send(users)
        }
    }

    async deleteUser(req: Request<{ id: string }>, res: Response) {
        const isDeleted = await this.usersService.deleteUser(req.params.id)
        if (!isDeleted) {
            res.sendStatus(HttpStatus.NotFound)
            return
        }
        res.sendStatus(HttpStatus.NoContent)
    }

    async createUser(req: Request<any, any, InputUserType>, res: Response) {

        const isNewUserCreated = await this.usersService.createUser(req.body)

        if (Array.isArray(isNewUserCreated)) {
            res.status(HttpStatus.BadRequest).json({
                errorsMessages: isNewUserCreated
            })
            return
        }


        const newUser = await this.usersQueryRepository.findUser(isNewUserCreated as string)
        if (newUser) {
            res.status(HttpStatus.Created).json(newUser)
            return
        }
        res.sendStatus(HttpStatus.NotFound)
    }
}