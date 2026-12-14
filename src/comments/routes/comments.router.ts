import {Router} from "express";
import {COMMENTS_ROUTES} from "../constants/comments.paths";
import {CommentsController} from "../controllers/comments.controller";
import {container} from "../../composition-root";


const commentsController = container.get(CommentsController)
export const commentsRouter = Router({})

commentsRouter
    .get(COMMENTS_ROUTES.BY_ID, commentsController.getComment.bind(commentsController))
    .put(COMMENTS_ROUTES.BY_COMMENT_ID, commentsController.updateComment.bind(commentsController))
    .delete(COMMENTS_ROUTES.BY_COMMENT_ID, commentsController.deleteComment.bind(commentsController))