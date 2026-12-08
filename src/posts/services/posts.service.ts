import {PostDBType, PostType} from "../types/post.types";
import {PostsRepository} from "../repositories/posts.repository";
import {InputPostType} from "../dto/posts.input.dto";
import {BlogsRepository} from "../../blogs/repositories/blogs.repository";
import {injectable} from "inversify";

@injectable()
export class PostsService  {
    constructor(@inject(PostsRepository) private postsRepository: PostsRepository,
                @inject(BlogsRepository) private blogsRepository: BlogsRepository) {

    }
    async createPost(body: InputPostType): Promise<string | null> {
        const existBlog = await this.blogsRepository.findBlog(body.blogId)
        if (existBlog) {
            const newPost: PostType = {
                title: body.title,
                shortDescription: body.shortDescription,
                content: body.content,
                blogId: body.blogId,
                blogName: existBlog.name,
                createdAt: (new Date().toISOString())
            }
            return await this.postsRepository.createPost(newPost)
        } else {
            return null
        }
    }
    async deletePost(id: string): Promise<boolean> {
        return await this.postsRepository.deletePost(id)
    }
    async updatePost({params, body}: { params: string, body: InputPostType }): Promise<boolean | null> {
        return await this.postsRepository.updatePost({params, body})
    }
    async findPost(id: string): Promise<PostDBType | null> {
        return this.postsRepository.findPost(id)
    }
}