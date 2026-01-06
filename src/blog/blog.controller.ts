import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { BlogService } from './blog.service';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { RolesGuard } from 'src/jwt/role.guard';
import { Roles } from 'src/jwt/role.decorator';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';
import { CreateBlogDto } from './dto/create-blog.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Blog')
@Controller('blog')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @ApiBearerAuth('token')
  @Post()
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @UseInterceptors(FileInterceptor('blogImage'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Create a new blog',
    description: 'Allows a client to create a new blog.',
  })
  @ApiResponse({
    status: 201,
    description: 'Blog created successfully.',
    schema: {
      example: {
        message: 'Blog created successfully',
        statusCode: 201,
      },
    },
  })
  async create(
    @Req() request: Request,
    @Body() createBlogDto: CreateBlogDto,
    @UploadedFile() blogImage: Express.Multer.File,
  ) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Blog created successfully',
      201,
      await this.blogService.create(createBlogDto, blogImage, userId),
    );
  }

  @ApiBearerAuth('token')
  @Get('')
  @UseGuards(JwtAuthGuard, new RolesGuard('any'))
  @Roles('any')
  @ApiOperation({
    summary: 'Get all blogs',
    description: 'Allows a client to get all blogs.',
  })
  @ApiResponse({
    status: 200,
    description: 'Blogs fetched successfully.',
  })
  async getAllBlogs() {
    return new ResponseWrapper(
      'Blogs fetched successfully',
      200,
      await this.blogService.getAllBlogs(),
    );
  }

  @ApiBearerAuth('token')
  @Get('one/:id')
  @UseGuards(JwtAuthGuard, new RolesGuard('any'))
  @Roles('any')
  @ApiOperation({
    summary: 'Get a blog by id',
    description: 'Allows a client to get a blog by its id.',
  })
  @ApiResponse({
    status: 200,
    description: 'Blog fetched successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Blog not found.',
  })
  async getBlogById(@Param('id') id: string) {
    return new ResponseWrapper(
      'Blog fetched successfully',
      200,
      await this.blogService.getBlogById(id),
    );
  }

  @ApiBearerAuth('token')
  @Get('my')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Get my blogs',
    description: 'Allows a client to get their blogs.',
  })
  @ApiResponse({
    status: 200,
    description: 'Blogs fetched successfully.',
  })
  async getMyBlogs(@Req() request: Request) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Blogs fetched successfully',
      200,
      await this.blogService.getMyBlogs(userId),
    );
  }

  @ApiBearerAuth('token')
  @Put(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @UseInterceptors(FileInterceptor('blogImage'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Update a blog',
    description: 'Allows a client to update a blog.',
  })
  @ApiResponse({
    status: 200,
    description: 'Blog updated successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Blog not found.',
  })
  async update(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() createBlogDto: CreateBlogDto,
    @UploadedFile() blogImage: Express.Multer.File,
  ) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Blog updated successfully',
      200,
      await this.blogService.update(id, createBlogDto, blogImage, userId),
    );
  }

  @ApiBearerAuth('token')
  @Delete(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Delete a blog',
    description: 'Allows a client to delete a blog.',
  })
  @ApiResponse({
    status: 200,
    description: 'Blog deleted successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Blog not found.',
  })
  async delete(@Req() request: Request, @Param('id') id: string) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Blog deleted successfully',
      200,
      await this.blogService.delete(id, userId),
    );
  }
}
