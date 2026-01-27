import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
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
import { AddCommentDto } from './dto/add-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@ApiTags('Blog')
@Controller('blog')
export class BlogController {
  constructor(private readonly blogService: BlogService) {}

  @ApiBearerAuth('token')
  @Post()
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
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
  async getAllBlogs(
    @Query('page') page: number,
    @Query('limit') limit: number,
    @Query('title') title: string,
    @Query('author') author: string,
    @Query('sortBy') sortBy: string,
    @Query('asc') asc: string,
  ) {
    if (
      asc != 'true' &&
      asc != 'false' &&
      asc != undefined &&
      asc != '1' &&
      asc != '0'
    ) {
      throw new BadRequestException('Invalid asc value');
    }

    return new ResponseWrapper(
      'Blogs fetched successfully',
      200,
      await this.blogService.getAllBlogs(
        page,
        limit,
        title,
        author,
        sortBy,
        asc == 'true' || asc == '1',
      ),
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
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
  @ApiOperation({
    summary: 'Get my blogs',
    description: 'Allows a client to get their blogs.',
  })
  @ApiResponse({
    status: 200,
    description: 'Blogs fetched successfully.',
  })
  async getMyBlogs(
    @Req() request: Request,
    @Query('page') page: number,
    @Query('limit') limit: number,
    @Query('title') title: string,
    @Query('sortBy') sortBy: string,
    @Query('asc') asc: string,
  ) {
    const userId = request['user']['id'] || '';

    if (
      asc != 'true' &&
      asc != 'false' &&
      asc != undefined &&
      asc != '1' &&
      asc != '0'
    ) {
      throw new BadRequestException('Invalid asc value');
    }

    return new ResponseWrapper(
      'Blogs fetched successfully',
      200,
      await this.blogService.getMyBlogs(
        userId,
        page,
        limit,
        title,
        sortBy,
        asc == 'true' || asc == '1',
      ),
    );
  }

  @ApiBearerAuth('token')
  @Put(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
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
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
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

  @ApiBearerAuth('token')
  @Post(':id/like')
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
  @ApiOperation({
    summary: 'Like a blog',
    description: 'Allows a client to like a blog.',
  })
  @ApiResponse({
    status: 200,
    description: 'Blog liked successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Blog not found.',
  })
  async like(@Req() request: Request, @Param('id') id: string) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Blog liked successfully',
      200,
      await this.blogService.like(id, userId),
    );
  }

  @ApiBearerAuth('token')
  @Delete(':id/like')
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
  @ApiOperation({
    summary: 'Unlike a blog',
    description: 'Allows a client to unlike a blog.',
  })
  @ApiResponse({
    status: 200,
    description: 'Blog unliked successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Blog not found.',
  })
  async unlike(@Req() request: Request, @Param('id') id: string) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Blog unliked successfully',
      200,
      await this.blogService.unlike(id, userId),
    );
  }

  @ApiBearerAuth('token')
  @Post(':id/comment')
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
  @ApiOperation({
    summary: 'Comment on a blog',
    description: 'Allows a client to comment on a blog.',
  })
  @ApiResponse({
    status: 200,
    description: 'Comment added successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Blog not found.',
  })
  async comment(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() commentDto: AddCommentDto,
  ) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Comment added successfully',
      200,
      await this.blogService.addComment(id, userId, commentDto),
    );
  }

  @ApiBearerAuth('token')
  @Put(':id/comment')
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
  @ApiOperation({
    summary: 'Update a comment',
    description: 'Allows a client to update a comment.',
  })
  @ApiResponse({
    status: 200,
    description: 'Comment updated successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Comment not found.',
  })
  async updateComment(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() commentDto: UpdateCommentDto,
  ) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Comment updated successfully',
      200,
      await this.blogService.updateComment(id, userId, commentDto),
    );
  }

  @ApiBearerAuth('token')
  @Delete(':id/comment')
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
  @ApiOperation({
    summary: 'Delete a comment',
    description: 'Allows a client to delete a comment.',
  })
  @ApiResponse({
    status: 200,
    description: 'Comment deleted successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Comment not found.',
  })
  async deleteComment(@Req() request: Request, @Param('id') id: string) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Comment deleted successfully',
      200,
      await this.blogService.deleteComment(id, userId),
    );
  }

  @ApiBearerAuth('token')
  @Post('/:id/comment/:commentId/like')
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
  @ApiOperation({
    summary: 'Like a comment',
    description: 'Allows a client to like a comment.',
  })
  @ApiResponse({
    status: 200,
    description: 'Comment liked successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Comment not found.',
  })
  async likeComment(
    @Req() request: Request,
    @Param('id') id: string,
    @Param('commentId') commentId: string,
  ) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Comment liked successfully',
      200,
      await this.blogService.likeComment(id, userId, commentId),
    );
  }

  @ApiBearerAuth('token')
  @Delete('/:id/comment/:commentId/like')
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
  @ApiOperation({
    summary: 'Unlike a comment',
    description: 'Allows a client to unlike a comment.',
  })
  @ApiResponse({
    status: 200,
    description: 'Comment unliked successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Comment not found.',
  })
  async unlikeComment(
    @Req() request: Request,
    @Param('id') id: string,
    @Param('commentId') commentId: string,
  ) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Comment unliked successfully',
      200,
      await this.blogService.unlikeComment(id, userId, commentId),
    );
  }

  @ApiBearerAuth('token')
  @Post(':id/view')
  @UseGuards(JwtAuthGuard, new RolesGuard('client-admin'))
  @Roles('client-admin')
  @ApiOperation({
    summary: 'View a blog',
    description: 'Allows a client to view a blog.',
  })
  @ApiResponse({
    status: 200,
    description: 'Blog viewed successfully.',
  })
  @ApiResponse({
    status: 404,
    description: 'Blog not found.',
  })
  async view(@Req() request: Request, @Param('id') id: string) {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Blog viewed successfully',
      200,
      await this.blogService.view(id, userId),
    );
  }
}
