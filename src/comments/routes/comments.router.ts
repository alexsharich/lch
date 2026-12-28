import {Router} from "express";
import {COMMENTS_ROUTES} from "../constants/comments.paths";
import {CommentsController} from "../controllers/comments.controller";
import {container} from "../../composition-root";
import {authMiddleware} from "../../global-middleware/auth.middleware";
import {checklikeValidator} from "../../posts/validations/postValidator";
import {userIdentificationMiddleware} from "../../posts/validations/userIdentificationMiddleware";


const commentsController = container.get(CommentsController)
export const commentsRouter = Router({})

commentsRouter
    .get(COMMENTS_ROUTES.BY_ID, userIdentificationMiddleware, commentsController.getComment.bind(commentsController))
    .put(COMMENTS_ROUTES.BY_COMMENT_ID, authMiddleware, commentsController.updateComment.bind(commentsController))
    .delete(COMMENTS_ROUTES.BY_COMMENT_ID, authMiddleware, commentsController.deleteComment.bind(commentsController))
    .put(COMMENTS_ROUTES.COMMENT_ID_LIKE_STATUS, authMiddleware, ...checklikeValidator, commentsController.updateCommentLikeStatus.bind(commentsController))