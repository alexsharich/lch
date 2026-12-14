import {Router} from "express";
import {USERS_ROUTES} from "../constants/users.paths";
import {adminMiddleware} from "../../global-middleware/admin.middleware";
import {userValidator} from "../validations/userValidator";
import {UsersController} from "../controllers/users.cotroller";
import {container} from "../../composition-root";

const usersController = container.get(UsersController)
export const usersRouter = Router({})
usersRouter
    .get(USERS_ROUTES.ROOT, usersController.getUsers.bind(usersController))
    .post(USERS_ROUTES.ROOT, adminMiddleware, ...userValidator, usersController.createUser.bind(usersController))
    .delete(USERS_ROUTES.BY_ID, adminMiddleware, usersController.deleteUser.bind(usersController))