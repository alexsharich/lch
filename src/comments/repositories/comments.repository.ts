import {ObjectId} from "mongodb";
import {CommentType} from "../types/comments.type";
import {injectable} from "inversify";
import {CommentDocument, CommentModel, LikeStatus} from "../../input-output-types/comment-types";
import {LikeModel} from "../../input-output-types/like-comment-type";

@injectable()
export class CommentsRepository {
    async findById(id: string) {
        try {
            const commentId = new ObjectId(id)
            const comment = await CommentModel.findById(id)
            if (comment) {
                return comment
            }
            throw new Error('Comment doesnt exist ... ')
        } catch (error) {
            return null
        }
    }

    async deleteComment(id: string) {
        try {
            const commentId = new ObjectId(id)
            const result = await CommentModel.deleteOne({_id: commentId})
            if (result.deletedCount === 1) return true
            return false
        } catch (e) {
            return false
        }
    }

    async deleteAllComments() {
        try {
            await CommentModel.deleteMany({})
        } catch (e) {
            throw new Error('Delete... Something wrong')
        }
    }

    async createComment(newComment: CommentType): Promise<any> {
        try {
            const createdComment = await CommentModel.insertOne(newComment)
            console.log('CREATED COMMENT : ', createdComment)
            return createdComment._id.toHexString()
        } catch (error) {
            console.log('Create blog error : ', error)
            return null
        }
    }

    async updateComment(commentId: string, content: string): Promise<any> {
        try {
            const id = new ObjectId(commentId)
            const comment = await CommentModel.findById(commentId)
            if(!comment){
                return null
            }
            comment.content = content
            await comment.save()
            await CommentModel.findById(comment._id)
        } catch (e) {
            return null
        }
    }
    async updateLikeStatus(status: LikeStatus, commentId: string, userId: string) {
        const comment = await CommentModel.findById(commentId).exec()
        if (!comment) {
            return false
        }

        const like = await LikeModel.findOne({commentId, userId}).exec()
        const userLikeStatus = comment.likeInfo
        console.log("likeeeeeeeeeeeeeee: ", like, status)
        console.log('USERID ::::: ', userId)
        if (!like) {
            if (status === 'None') {
                return
            }
            const newLike = new LikeModel({commentId, userId, myStatus: status})
            if (status === 'Like') {
                userLikeStatus.likeCount++
            }
            if (status === 'Dislike') {
                userLikeStatus.dislikeCount++
            }
            await newLike.save()
            await comment.save()
            return true
        }

        if (status === "Like") {
            if (like?.myStatus === "Dislike") {
                userLikeStatus.dislikeCount--
                userLikeStatus.likeCount++
            }
        }
        if (status === "Dislike") {

            if (like?.myStatus === "Like") {
                userLikeStatus.likeCount--
                userLikeStatus.dislikeCount++
            }
        }
        if (status === "None") {
            if (like?.myStatus === "Like") {
                userLikeStatus.likeCount--
            }
            if (like?.myStatus === "Dislike") {
                userLikeStatus.dislikeCount--
            }
        }


        like.myStatus = status
        await like.save()
        await comment.save()
        return true
    }

    async save(comment: CommentDocument) {
        await comment.save()
        return comment._id.toString()
    }
}