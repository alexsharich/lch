import {inputCheckErrorsMiddleware} from "../../global-middleware/inputCheckErrorsMiddleware";
import {adminMiddleware} from "../../global-middleware/admin.middleware";
import {Request, Response, NextFunction} from "express";
import {body, param} from "express-validator";
import {HttpStatus} from "../../core/types/http-statuses";
import {LikeStatus} from "../../input-output-types/comment-types";
import {container} from "../../composition-root";
import {BlogsRepository} from "../../blogs/repositories/blogs.repository";
import {PostsRepository} from "../repositories/posts.repository";


const blogsRepository = container.get(BlogsRepository)
const postsRepository = container.get(PostsRepository)

const validStatuses: LikeStatus[] = ['None', 'Like', 'Dislike'] as const;

export const titleValidator = body('title').isString().withMessage('not string')
    .trim().isLength({min: 1, max: 30}).withMessage('more then 30 or 0')
export const shortDescriptionValidator = body('shortDescription').isString().withMessage('not string')
    .trim().isLength({min: 1, max: 100}).withMessage('more then 100 or 0')
export const contentValidator = body('content').isString().withMessage('not string')
    .trim().isLength({min: 1, max: 1000}).withMessage('more then 1000 or 0')
export const blogIdValidator = body('blogId').isString().withMessage('not string')
    .trim().custom(async (blogId: string) => {
        const blog = await blogsRepository.findBlog(blogId)
        if (!blog) {
            throw new Error('blog not found !')
        }
        return true
    }).withMessage('no blog')

export const blogIdInParamsValidator = param('id').isString().withMessage('not string')
    .trim().custom(async (blogId: string) => {
        const blog = await blogsRepository.findBlog(blogId)
        if (!blog) {
            throw new Error('blog not found !')
        }
        return true
    }).withMessage('no blog')

export const contentForCommentValidator = body('content').isString().withMessage('not string')
    .trim().isLength({min: 20, max: 300}).withMessage('more then 300 or min 20')

export const findPostValidator = async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    const post = await postsRepository.findPost(req.params.id)
    if (!post) {

        res
            .sendStatus(HttpStatus.NotFound)
            .json({})
        return
    }

    next()
}

export const likeStatusValidator = body('likeStatus').isIn(validStatuses).isString().withMessage('incorrect status')
export const postValidator = [
    adminMiddleware,

    titleValidator,
    shortDescriptionValidator,
    contentValidator,
    blogIdValidator,

    inputCheckErrorsMiddleware
]
export const checklikeValidator = [
    likeStatusValidator,
    inputCheckErrorsMiddleware
]
export const postForBlogValidator = [
    adminMiddleware,

    titleValidator,
    shortDescriptionValidator,
    contentValidator,
    blogIdInParamsValidator,

    inputCheckErrorsMiddleware,
]
export const commentContentValidator = [
    contentForCommentValidator,

    inputCheckErrorsMiddleware,
]