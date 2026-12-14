import {blogsCollection, devicesCollection, postsCollection, usersCollection} from "../../db/mongo.db";
import {commentsCollection} from "../../db/collections";
import {HttpStatus} from "../../core/types/http-statuses";
import {paginationQueries, PaginationQueriesType} from "../../helpers/pagination-values";
import {Request,Response} from "express";
import {injectable} from "inversify";
import {PostsQueryRepository} from "../repositories/posts.query.repository";
import {InputCommentType} from "../../input-output-types/comment-types";
import {InputPostType} from "../dto/posts.input.dto";

@injectable()
export class PostsController {
    constructor(@inject(PostsQueryRepository) private postsQueryRepository: PostsQueryRepository, @inject(UsersQueryRepository) private usersQueryRepository: UsersQueryRepository, @inject(PostsService) private postsService: PostsService, @inject(CommentsQueryRepository) private commentsQueryRepository: CommentsQueryRepository, @inject(CommentsService) private commentsService: CommentsService) {

    }

    async createCommentForPost(req: Request<{
        id: string
    }, any, InputCommentType>, res: any) {
        const userId = req.userId
        const isPostExist = await this.postsQueryRepository.findPost(req.params.id)
        if (!isPostExist) {
            res.sendStatus(HttpStatus.NotFound)
            return
        }
        if (userId) {
            const user = await this.usersQueryRepository.findUser(userId)
            if (user !== null) {
                const createdComment = await this.commentsService.createComment({
                    userId: userId,
                    userLogin: user.login,
                    postId: req.params.id,
                    comment: req.body.content
                })
                if (createdComment) {
                    res.status(HttpStatus.Created).send(createdComment)
                    return
                }
            }
        }
    }

    async createPost(req: Request<any, any, InputPostType>, res: any) {
        const newPostCreated = await this.postsService.createPost(req.body)

        if (!newPostCreated) {
            res.sendStatus(HttpStatus.NotFound)
            return
        }
        const newPost = await this.postsQueryRepository.findPost(newPostCreated)
        res.status(HttpStatus.Created).json(newPost)
    }

    async deletePost(req: Request<{ id: string }>, res: Response) {
        const isDeletedPost = await this.postsService.deletePost(req.params.id)
        if (!isDeletedPost) {
            res.sendStatus(HttpStatus.NotFound)
            return
        }
        res.sendStatus(HttpStatus.NoContent)
    }

    async findPost(req: Request<{ id: string }>, res: Response) {
        const foundPost = await this.postsQueryRepository.findPost(req.params.id)
        if (!foundPost) {
            res.sendStatus(HttpStatus.NotFound)
            return;
        }
        res.status(HttpStatus.Ok).json(foundPost)
    }


    async getPost(req: Request<{}, {}, {}, PaginationQueriesType>, res: Response) {
        const sortFilter = paginationQueries(req.query)
        const posts = await this.postsQueryRepository.getAllPosts(sortFilter)
        if (posts) {
            res.status(HttpStatus.Ok).json(posts)
        }
    }

    async updatePost(req: Request<{ id: string }, any, InputPostType>, res: any) {
        const isPostUpdated = await this.postsService.updatePost({params: req.params.id, body: req.body})
        if (!isPostUpdated) {
            res.sendStatus(HttpStatus.NotFound)
            return
        }
        res.status(HttpStatus.NoContent).send(isPostUpdated)
    }

    async clearData(req: Request, res: Response) {
        await postsCollection.deleteMany({})
        await blogsCollection.deleteMany({})
        await usersCollection.drop()
        await commentsCollection.drop()
        await devicesCollection.drop()
        res.sendStatus(HttpStatus.NoContent)
    }
}