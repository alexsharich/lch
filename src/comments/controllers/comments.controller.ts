import {Request, Response} from "express";
import {injectable, inject} from "inversify";
import {CommentsService} from "../services/comments.service";
import {HttpStatus} from "../../core/types/http-statuses";
import {InputCommentType} from "../../input-output-types/comment-types";
import {CommentsQueryRepository} from "../repositories/comments.query.repository";

@injectable()
export class CommentsController {
    constructor(@inject(CommentsService) private commentsService: CommentsService,
                @inject(CommentsQueryRepository) private commentsQueryRepository: CommentsQueryRepository) {

    }

    async deleteComment(req: Request<{ commentId: string }>, res: Response) {
        const userId = req.userId!
        const commentId = req.params.commentId

        const isDeletedComment = await this.commentsService.deleteComment(userId, commentId)
        if (isDeletedComment === "not found") {
            res.sendStatus(HttpStatus.NotFound)
            return
        }
        if (isDeletedComment === 'forbidden') {
            res.sendStatus(HttpStatus.Forbidden)
            return
        }
        res.sendStatus(HttpStatus.NoContent)
    }

    async getComment(req: Request<{ id: string }>, res: any) {
        const comment = await this.commentsQueryRepository.findComment(req.params.id)
        if (!comment) {
            res.sendStatus(HttpStatus.NotFound)
            return
        }
        res.status(HttpStatus.Ok).send(comment)
    }

    async updateComment(req: Request<{ commentId: string }, {}, InputCommentType>, res: any) {
        const userId = req.userId!
        const commentId = req.params.commentId
        const content = req.body.content


        const isCommentUpdated = await this.commentsService.updateComment(userId, commentId, content)
        if (isCommentUpdated === "not found") {
            res.sendStatus(HttpStatus.NotFound)
            return
        }
        if (isCommentUpdated === 'forbidden') {
            res.sendStatus(HttpStatus.Forbidden)
            return
        }
        res.sendStatus(HttpStatus.NoContent)
    }
}