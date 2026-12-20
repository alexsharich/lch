import {Router} from "express";
import {BLOGS_ROUTES} from "../constants/blogs.paths";

import {blogValidators, findBlogValidator} from "../validations/blog.input-dto.validation";
import {adminMiddleware} from "../../global-middleware/admin.middleware";
import {postForBlogValidator} from "../../posts/validations/postValidator";
import {BlogsController} from "../controllers/blogs.controllers";
import {container} from "../../composition-root";

const blogsController = container.get(BlogsController)
export const blogsRouter = Router({})

blogsRouter
    .get(BLOGS_ROUTES.ROOT, blogsController.getBlog.bind(blogsController))
    .post(BLOGS_ROUTES.ROOT, ...blogValidators, blogsController.createBlog.bind(blogsController))
    .get(BLOGS_ROUTES.BY_ID, blogsController.findBlog.bind(blogsController))
    .get(BLOGS_ROUTES.POSTS_BY_ID, blogsController.getPostsForSelectedBlog.bind(blogsController))
    .post(BLOGS_ROUTES.POST_BY_ID, findBlogValidator, ...postForBlogValidator, blogsController.createPostForSelectedBlog.bind(blogsController))
    .put(BLOGS_ROUTES.BY_ID, findBlogValidator, ...blogValidators, blogsController.updateBlog.bind(blogsController))
    .delete(BLOGS_ROUTES.BY_ID, adminMiddleware, blogsController.deleteBlog.bind(blogsController))