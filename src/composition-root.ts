import {Container} from "inversify";
import "reflect-metadata"
import {UsersQueryRepository} from "./users/repositories/users.query.repository";
import {UsersRepository} from "./users/repositories/users.repository";
import {UsersService} from "./users/services/users.service";
import {BlogsQueryRepository} from "./blogs/repositories/blogs.query.repository";
import {BlogsRepository} from "./blogs/repositories/blogs.repository";
import {BlogsController} from "./blogs/controllers/blogs.controllers";
import {BlogsService} from "./blogs/services/blogs.service";
import {PostsService} from "./posts/services/posts.service";
import {PostsRepository} from "./posts/repositories/posts.repository";
import {PostsQueryRepository} from "./posts/repositories/posts.query.repository";
import {JwtService} from "./application/jwtService";
import {EmailManager} from "./managers/email.manager";
import {AuthService} from "./auth/services/auth.service";
import {AuthController} from "./auth/controllers/auth.controller";
import {DevicesService} from "./devices/services/device.service";
import {DevicesRepository} from "./devices/repositories/devices.repositories";
import {QueryDevicesRepository} from "./devices/repositories/devices.query.repositories";
import {DeviceController} from "./devices/controllers/deviceController";
import {PostsController} from "./posts/controllers/posts.controller";
import {UsersController} from "./users/controllers/users.cotroller";
import {CommentsController} from "./comments/controllers/comments.controller";
import {CommentsQueryRepository} from "./comments/repositories/comments.query.repository";
import {CommentsRepository} from "./comments/repositories/comments.repository";
import {CommentsService} from "./comments/services/comments.service";
import {BusinessService} from "./domain/business.service";

export const container = new Container()
container.bind(JwtService).to(JwtService)
container.bind(EmailManager).to(EmailManager)
container.bind(BusinessService).to(BusinessService)

container.bind(AuthService).to(AuthService)
container.bind(AuthController).to(AuthController)

container.bind(DevicesService).to(DevicesService)
container.bind(DeviceController).to(DeviceController)
container.bind(DevicesRepository).to(DevicesRepository)
container.bind(QueryDevicesRepository).to(QueryDevicesRepository)

container.bind(CommentsController).to(CommentsController)
container.bind(CommentsService).to(CommentsService)
container.bind(CommentsRepository).to(CommentsRepository)
container.bind(CommentsQueryRepository).to(CommentsQueryRepository)

container.bind(PostsQueryRepository).to(PostsQueryRepository)
container.bind(PostsController).to(PostsController)
container.bind(PostsRepository).to(PostsRepository)
container.bind(PostsService).to(PostsService)

container.bind(BlogsService).to(BlogsService)
container.bind(BlogsController).to(BlogsController)
container.bind(BlogsRepository).to(BlogsRepository)
container.bind(BlogsQueryRepository).to(BlogsQueryRepository)


container.bind(UsersService).to(UsersService)
container.bind(UsersController).to(UsersController)
container.bind(UsersRepository).to(UsersRepository)
container.bind(UsersQueryRepository).to(UsersQueryRepository)