import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateBlogDto } from './dto/create-blog.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Blog } from 'src/domain/blog.entity';
import { Repository } from 'typeorm';
import { User } from 'src/domain/user.entity';
import { CloudService } from 'src/cloud/cloud.service';
import { validate as isValidUUID } from 'uuid';

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(Blog)
    private readonly blogRepository: Repository<Blog>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly cloudService: CloudService,
  ) {}

  async create(
    createBlogDto: CreateBlogDto,
    blogImage: Express.Multer.File,
    userId: string,
  ): Promise<Blog> {
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user id.');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    let imageUrl: string | null = null;

    if (blogImage) {
      const blog = this.blogRepository.create({
        user,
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
      return await this.blogRepository.save(savedBlog);
    } else {
      const blog = this.blogRepository.create({
        user,
        title: createBlogDto.title,
        content: createBlogDto.content,
        imageUrl,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return await this.blogRepository.save(blog);
    }
  }

  delete(id: string, userId: any): any {
    throw new Error('Method not implemented.');
  }

  update(
    id: string,
    createBlogDto: CreateBlogDto,
    blogImage: Express.Multer.File,
    userId: any,
  ): any {
    throw new Error('Method not implemented.');
  }

  getMyBlogs(userId: any): any {
    throw new Error('Method not implemented.');
  }

  getAllBlogs(): any {
    throw new Error('Method not implemented.');
  }

  getBlogById(id: string): any {
    throw new Error('Method not implemented.');
  }
}
