import {InputBlogType} from "../dto/blogs.input.dto";
import {BlogType} from "../types/blog.types";
import {BlogsRepository} from "../repositories/blogs.repository";
import {InputPostForBlogType} from "../../input-output-types/post-types";
import {PostType} from "../../posts/types/post.types";
import {PostsRepository} from "../../posts/repositories/posts.repository";
import {injectable, inject} from "inversify";
import {BlogsQueryRepository} from "../repositories/blogs.query.repository";

@injectable()
export class BlogsService {
    constructor(@inject(BlogsRepository) private blogsRepository: BlogsRepository,
                @inject(BlogsQueryRepository) private blogsQueryRepository: BlogsQueryRepository,
                @inject(PostsRepository) private postsRepository: PostsRepository,
    ) {

    }

    async createBlog(body: InputBlogType): Promise<string | null> {
        const newBlog: BlogType = {
            name: body.name,
            description: body.description,
            websiteUrl: body.websiteUrl,
            isMembership: false,
            createdAt: (new Date().toISOString())
        }
        return await this.blogsRepository.createBlog(newBlog)
    }


    async deleteBlog(blogId: string): Promise<boolean> {
        return await this.blogsRepository.deleteBlog(blogId)
    }


    async updateBlog({params, body}: { params: string, body: InputBlogType }): Promise<boolean | null> {
        return await this.blogsRepository.updateBlog({params, body})
    }


    async createPostForSelectedBlog({blogId, body}: {
        blogId: string,
        body: InputPostForBlogType
    }): Promise<string | null> {
        const blogExist = await this.blogsQueryRepository.findBlog(blogId)
        if (!blogExist) {
            return null
        }
        const newPost: PostType = {
            title: body.title,
            blogId: blogId,
            shortDescription: body.shortDescription,
            content: body.content,
            blogName: blogExist.name,
            createdAt: (new Date().toISOString())
        }
        return await this.postsRepository.createPost(newPost)
    }
}