import {Router} from "express";
import {POSTS_ROUTES} from "../constants/posts.paths";
import {commentContentValidator, postValidator} from "../validations/postValidator";
import {adminMiddleware} from "../../global-middleware/admin.middleware";
import {authMiddleware} from "../../global-middleware/auth.middleware";
import {PostsController} from "../controllers/posts.controller";
import {container} from "../../composition-root";

const postsController = container.get(PostsController)
export const postsRouter = Router({})

postsRouter
    .get(POSTS_ROUTES.ROOT, postsController.getPost.bind(postsController))
    .post(POSTS_ROUTES.ROOT, ...postValidator, postsController.createPost.bind(postsController))
    .get(POSTS_ROUTES.BY_ID, postsController.findPost)
    .put(POSTS_ROUTES.BY_ID, adminMiddleware, postsController.updatePost.bind(postsController))
    .delete(POSTS_ROUTES.BY_ID, adminMiddleware, postsController.deletePost.bind(postsController))
    .get(POSTS_ROUTES.POSTS_FOR_COMMENT, postsController.createCommentForPost.bind(postsController))
    .post(POSTS_ROUTES.POSTS_FOR_COMMENT, authMiddleware, ...commentContentValidator, postsController.createCommentForPost.bind(postsController))