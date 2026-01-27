import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBlogDto } from './dto/create-blog.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Blog } from 'src/domain/blog.entity';
import { In, Like, Repository } from 'typeorm';
import { User } from 'src/domain/user.entity';
import { CloudService } from 'src/cloud/cloud.service';
import { validate as isValidUUID } from 'uuid';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { BlogLike } from 'src/domain/blog-like.entity';
import { BlogComment } from 'src/domain/blog-comment.entity';
import { BlogView } from 'src/domain/blog-view.entity';
import { AddCommentDto } from './dto/add-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { CommentLike } from 'src/domain/comment-like.entity';
import { Admin } from 'src/domain/admin.entity';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(Blog)
    private readonly blogRepository: Repository<Blog>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Admin)
    private readonly adminRepository: Repository<Admin>,
    @InjectRepository(BlogLike)
    private readonly blogLikeRepository: Repository<BlogLike>,
    @InjectRepository(BlogComment)
    private readonly blogCommentRepository: Repository<BlogComment>,
    @InjectRepository(BlogView)
    private readonly blogViewRepository: Repository<BlogView>,
    @InjectRepository(CommentLike)
    private readonly commentLikeRepository: Repository<CommentLike>,
    private readonly cloudService: CloudService,
  ) {}

  async getAuthorById(id: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid user id.');
    }

    const author = await this.userRepository.findOne({
      where: { id },
    });

    if (!author) {
      const admin = await this.adminRepository.findOne({
        where: { id },
      });

      if (!admin) {
        throw new NotFoundException('User not found.');
      }

      admin['role'] = 'admin';
      return admin;
    }

    return author;
  }

  async getBlogJSON(blog: Blog) {
    const userId = blog.userId;

    const author = await this.getAuthorById(userId);

    const result = {
      ...blog,
    };

    delete result.userId;
    result['user'] = author;

    return result;
  }

  async getLikeJSON(like: BlogLike) {
    const userId = like.userId;

    const author = await this.getAuthorById(userId);

    const result = {
      ...like,
    };

    delete result.userId;
    result['user'] = author;

    return result;
  }

  async getCommentJSON(comment: BlogComment) {
    const userId = comment.userId;

    const author = await this.getAuthorById(userId);

    const result = {
      ...comment,
    };

    delete result.userId;
    result['user'] = author;

    return result;
  }

  async getViewJSON(view: BlogView) {
    const userId = view.userId;

    const author = await this.getAuthorById(userId);

    const result = {
      ...view,
    };

    delete result.userId;
    result['user'] = author;

    return result;
  }

  async getCommentLikeJSON(like: CommentLike) {
    const userId = like.userId;

    const author = await this.getAuthorById(userId);

    const result = {
      ...like,
    };

    delete result.userId;
    result['user'] = author;

    return result;
  }

  async create(
    createBlogDto: CreateBlogDto,
    blogImage: Express.Multer.File,
    userId: string,
  ): Promise<any> {
    const user = await this.getAuthorById(userId);

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    let imageUrl: string | null = null;
    if (blogImage) {
      const blog = this.blogRepository.create({
        userId: user.id,
        title: createBlogDto.title,
        content: createBlogDto.content,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const savedBlog = await this.blogRepository.save(blog);

      const uploadResult = await this.cloudService.uploadMedia(
        blogImage.buffer, // Use the buffer instead of the path
        `blog_images/${savedBlog.id}`,
      );

      imageUrl = uploadResult.secure_url;

      savedBlog.imageUrl = imageUrl;
      return await this.getBlogJSON(await this.blogRepository.save(savedBlog));
    } else {
      const blog = this.blogRepository.create({
        userId: user.id,
        title: createBlogDto.title,
        content: createBlogDto.content,
        imageUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return await this.getBlogJSON(await this.blogRepository.save(blog));
    }
  }

  async getBlogById(id: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid blog id.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found.');
    }

    return await this.getBlogJSON(blog);
  }

  async getAllBlogs(
    page: number,
    limit: number,
    title: string,
    author: string,
    sortBy: string = 'date',
    asc: boolean,
  ) {
    // Validate page and limit
    if (Number.isNaN(page)) {
      throw new BadRequestException('Invalid page number.');
    }

    if (Number.isNaN(limit)) {
      throw new BadRequestException('Invalid limit number.');
    }

    if (page < 1) {
      throw new BadRequestException('Page number must be greater than 0.');
    }

    if (limit < 1) {
      throw new BadRequestException('Limit number must be greater than 0.');
    }

    // Validate sortBy
    if (sortBy !== 'popularity' && sortBy !== 'date') {
      throw new BadRequestException(
        "Invalid sortBy value. Must be 'popularity' or 'date'.",
      );
    }

    // Determine the sorting field
    const orderByField = sortBy === 'popularity' ? 'popularity' : 'createdAt';

    const users = await this.userRepository.find({
      where: [
        { firstName: Like(`%${author}%`) },
        { lastName: Like(`%${author}%`) },
      ],
    });

    const userIds = users.map((user) => user.id);

    // Build the query options
    const queryOptions: any = {
      relations: ['likes', 'comments', 'views'],
      where: userIds.length > 0 ? { userId: In(userIds) } : { userId: null },
      order: {
        [orderByField]: asc ? 'ASC' : 'DESC',
      },
      skip: (page - 1) * limit,
      take: limit,
    };

    // Add title filter if provided
    if (title) {
      queryOptions.where.title = Like(`%${title}%`);
    }

    const blogs = await this.blogRepository.find(queryOptions);

    // Process blogs
    const result = [];
    for (const blog of blogs) {
      result.push(await this.getBlogJSON(blog));
    }

    return result;
  }

  async getMyBlogs(
    userId: string,
    page: number,
    limit: number,
    title: string,
    sortBy: string = 'date',
    asc: boolean,
  ) {
    // Validate page and limit
    if (Number.isNaN(page)) {
      throw new BadRequestException('Invalid page number.');
    }

    if (Number.isNaN(limit)) {
      throw new BadRequestException('Invalid limit number.');
    }

    if (page < 1) {
      throw new BadRequestException('Page number must be greater than 0.');
    }

    if (limit < 1) {
      throw new BadRequestException('Limit number must be greater than 0.');
    }

    // Validate sortBy
    if (sortBy !== 'popularity' && sortBy !== 'date') {
      throw new BadRequestException(
        "Invalid sortBy value. Must be 'popularity' or 'date'.",
      );
    }

    // Determine the sorting field
    const orderByField = sortBy === 'popularity' ? 'popularity' : 'createdAt';

    // Build the query options
    const queryOptions: any = {
      relations: ['likes', 'comments', 'views'],
      where: { userId }, // Filter blogs by userId
      order: {
        [orderByField]: asc ? 'ASC' : 'DESC',
      },
      skip: (page - 1) * limit,
      take: limit,
    };

    // Add title filter if provided
    if (title) {
      queryOptions.where.title = Like(`%${title}%`);
    }

    // Fetch blogs
    const blogs = await this.blogRepository.find(queryOptions);

    // Process blogs
    const result = [];
    for (const blog of blogs) {
      result.push(await this.getBlogJSON(blog));
    }

    return result;
  }

  async update(
    id: string,
    blogDto: UpdateBlogDto,
    blogImage: Express.Multer.File,
    userId: string,
  ) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid blog id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found.');
    }

    if (blog.userId !== userId) {
      throw new BadRequestException('User is not the owner of this blog.');
    }

    let imageUrl: string | null = null;

    if (blogImage) {
      const uploadResult = await this.cloudService.uploadMedia(
        blogImage.buffer, // Use the buffer instead of the path
        `blog_images/${blog.id}`,
      );

      imageUrl = uploadResult.secure_url;
    }

    blog.title = blogDto.title || blog.title;
    blog.content = blogDto.content || blog.content;
    blog.imageUrl = imageUrl || blog.imageUrl;
    blog.updatedAt = new Date();

    return await this.getBlogJSON(await this.blogRepository.save(blog));
  }

  async delete(id: string, userId: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid blog id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found.');
    }

    const author = await this.getAuthorById(userId);

    if (blog.userId !== author.id && author['role'] == 'client') {
      throw new BadRequestException('User is not the owner of this blog.');
    }

    return await this.blogRepository.delete({ id, userId });
  }

  async like(id: string, userId: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid blog id.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id },
      relations: ['likes'],
    });

    if (!blog) {
      throw new NotFoundException('Blog not found.');
    }

    const user = await this.getAuthorById(userId);

    if (blog.likes.some((blogLike) => blogLike.userId === userId)) {
      return blog.likes.filter((blogLike) => blogLike.userId !== userId);
    }

    const newLike = this.blogLikeRepository.create({
      blog,
      userId: user.id,
      likedAt: new Date(),
    });

    const result = await this.blogLikeRepository.save(newLike);

    const newBlog = await this.blogRepository.findOne({
      where: { id },
      relations: ['likes'],
    });

    newBlog.likesCount = newBlog.likes.length;
    newBlog.popularity =
      newBlog.likesCount + newBlog.commentsCount + newBlog.viewsCount;

    await this.blogRepository.save(newBlog);

    return await this.getLikeJSON(
      await this.blogLikeRepository.findOne({
        where: { id: result.id },
        relations: ['blog'],
      }),
    );
  }

  async unlike(id: string, userId: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid blog id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id },
      relations: ['likes'],
    });

    if (!blog) {
      throw new NotFoundException('Blog not found.');
    }

    const user = await this.getAuthorById(userId);

    const like = blog.likes.find((blogLike) => blogLike.userId === user.id);
    if (!like) {
      throw new NotFoundException('Like not found.');
    }

    const res = await this.blogLikeRepository.delete(like.id);

    const newBlog = await this.blogRepository.findOne({
      where: { id },
      relations: ['likes'],
    });

    newBlog.likesCount = newBlog.likes.length;
    newBlog.popularity =
      newBlog.likesCount + newBlog.commentsCount + newBlog.viewsCount;

    await this.blogRepository.save(newBlog);

    return res;
  }

  async addComment(id: string, userId: string, commentDto: AddCommentDto) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid blog id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found.');
    }

    const user = await this.getAuthorById(userId);

    let parentComment: BlogComment | null = null;

    if (commentDto.replyId) {
      if (!isValidUUID(commentDto.replyId)) {
        throw new BadRequestException('Invalid reply id.');
      }

      parentComment = await this.blogCommentRepository.findOne({
        where: { id: commentDto.replyId },
      });

      if (!parentComment) {
        throw new NotFoundException('Parent comment not found.');
      }
    }

    const comment = this.blogCommentRepository.create({
      blog,
      userId: user.id,
      content: commentDto.content,
      parent: parentComment,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await this.blogCommentRepository.save(comment);

    const newBlog = await this.blogRepository.findOne({
      where: { id },
      relations: ['comments'],
    });

    newBlog.commentsCount = newBlog.comments.length;
    newBlog.popularity =
      newBlog.likesCount + newBlog.commentsCount + newBlog.viewsCount;

    await this.blogRepository.save(newBlog);

    return await this.getCommentJSON(
      await this.blogCommentRepository.findOne({
        where: { id: comment.id },
        relations: ['blog'],
      }),
    );
  }

  async updateComment(
    id: string,
    userId: string,
    commentDto: UpdateCommentDto,
  ) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid comment id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const comment = await this.blogCommentRepository.findOne({
      where: { id },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found.');
    }

    if (comment.userId !== userId) {
      throw new BadRequestException('User is not the owner of this comment.');
    }

    comment.content = commentDto.content || comment.content;
    comment.updatedAt = new Date();

    return await this.blogCommentRepository.save(comment);
  }

  async deleteComment(id: string, userId: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid comment id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const comment = await this.blogCommentRepository.findOne({
      where: { id },
      relations: ['blog'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found.');
    }

    if (comment.userId !== userId) {
      throw new BadRequestException('User is not the owner of this comment.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id: comment.blog.id },
    });

    const res = await this.blogCommentRepository.delete({ id, userId });

    const newBlog = await this.blogRepository.findOne({
      where: { id: blog.id },
      relations: ['comments'],
    });

    newBlog.commentsCount = newBlog.comments.length;
    newBlog.popularity =
      newBlog.likesCount + newBlog.commentsCount + newBlog.viewsCount;

    await this.blogRepository.save(newBlog);

    return res;
  }

  async likeComment(id: string, userId: string, commentId: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid blog id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    if (!isValidUUID(commentId)) {
      throw new BadRequestException('Invalid comment id.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const comment = await this.blogCommentRepository.findOne({
      where: { id },
      relations: ['likes'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found.');
    }

    if (comment.likes.some((commentLike) => commentLike.userId === userId)) {
      return comment.likes.filter(
        (commentLike) => commentLike.userId !== userId,
      );
    }

    const newLike = this.commentLikeRepository.create({
      comment,
      userId: user.id,
      likedAt: new Date(),
    });

    return await this.commentLikeRepository.save(newLike);
  }

  async unlikeComment(id: string, userId: string, commentId: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid blog id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    if (!isValidUUID(commentId)) {
      throw new BadRequestException('Invalid comment id.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id },
    });

    if (!blog) {
      throw new NotFoundException('Blog not found.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const comment = await this.blogCommentRepository.findOne({
      where: { id: commentId },
      relations: ['likes'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found.');
    }

    const like = comment.likes.find(
      (commentLike) => commentLike.userId === userId,
    );
    if (!like) {
      throw new NotFoundException('Like not found.');
    }

    return await this.commentLikeRepository.delete(like.id);
  }

  async view(id: string, userId: string) {
    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid blog id.');
    }

    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const blog = await this.blogRepository.findOne({
      where: { id },
      relations: ['views'],
    });

    if (!blog) {
      throw new NotFoundException('Blog not found.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    if (blog.views.some((blogView) => blogView.userId === userId)) {
      return blog.views.filter((blogView) => blogView.userId !== userId);
    }

    const newView = this.blogViewRepository.create({
      blog,
      userId: user.id,
      viewedAt: new Date(),
    });

    await this.blogViewRepository.save(newView);

    const newBlog = await this.blogRepository.findOne({
      where: { id },
      relations: ['views'],
    });

    newBlog.viewsCount = newBlog.views.length;
    newBlog.popularity =
      newBlog.likesCount + newBlog.commentsCount + newBlog.viewsCount;

    await this.blogRepository.save(newBlog);

    return await this.getViewJSON(
      await this.blogViewRepository.findOne({
        where: { id: newView.id },
        relations: ['blog'],
      }),
    );
  }
}
