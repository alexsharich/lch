import {PostType} from "../types/post.types";
import {ObjectId} from "mongodb";
import {injectable} from "inversify";
import {PostDocument, PostModel} from "../../input-output-types/post-types";

@injectable()
export class PostsRepository {


    async deletePost(id: string) {
        const postId = new ObjectId(id)
        const result = await PostModel.deleteOne(postId)
        if (result.deletedCount === 1) return true
        return false
    }

    async createPost(newPost: PostType): Promise<string> {
        const createdPost = await PostModel.insertOne(newPost)
        await createdPost.save()
        return createdPost._id.toHexString()
    }

    async updatePost({params, body}: any): Promise<any> {
        const postId = new ObjectId(params)
        const post = await PostModel.findOne(postId)
        if (!post) {
            return false
        }

        post.title = body.title
        post.content = body.content
        post.shortDescription = body.shortDescription
        post.blogId = body.blogId
        await post.save()

        await PostModel.findById(postId).exec()
    }
    async save(post:PostDocument){
        await post.save()
        return post._id.toString()
    }
}