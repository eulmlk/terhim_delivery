import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  HttpStatus,
  Query,
  UseGuards,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse as SwaggerApiResponse,
  ApiConsumes,
} from '@nestjs/swagger';
import { RestaurantService } from './restaurant.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { ApiResponse } from 'src/common/response.wrapper';
import { Restaurant } from 'src/domain/restaurant.entity';
import { RolesGuard } from 'src/jwt/role.guard';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { Roles } from 'src/jwt/role.decorator';
import { Menu } from 'src/domain/menu.entity';
import { CreateMenuDto } from './dto/create-menu.dto';
import { UpdateMenuDto } from './dto/update-menu.dto';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Restaurants')
@Controller('restaurants')
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @ApiBearerAuth('token')
  @Get()
  @ApiOperation({
    summary: 'Retrieve all restaurants',
    description: 'Fetch a paginated list of all restaurants.',
  })
  @SwaggerApiResponse({
    status: 200,
    description: 'Restaurants retrieved successfully.',
    schema: {
      example: {
        message: 'Restaurants retrieved successfully',
        statusCode: 200,
        data: [
          {
            id: 'a1b2c3d4-e5f6-7890-1234-56789abcdef0',
            name: 'Best Restaurant',
            description: 'Serves the best dishes.',
            location: 'New York, USA',
            createdAt: '2024-12-19T12:34:56.789Z',
            updatedAt: '2024-12-19T12:34:56.789Z',
          },
        ],
      },
    },
  })
  async getAllRestaurants(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<ApiResponse<Restaurant[]>> {
    const data = await this.restaurantService.getAllRestaurants(page, limit);
    return new ApiResponse(
      'Restaurants retrieved successfully',
      HttpStatus.OK,
      data,
    );
  }

  @ApiBearerAuth('token')
  @Get(':id')
  @ApiOperation({
    summary: 'Retrieve a restaurant by ID',
    description: 'Fetch details of a specific restaurant by its ID.',
  })
  @SwaggerApiResponse({
    status: 200,
    description: 'Restaurant retrieved successfully.',
    schema: {
      example: {
        message: 'Restaurant retrieved successfully',
        statusCode: 200,
        data: {
          id: 'a1b2c3d4-e5f6-7890-1234-56789abcdef0',
          name: 'Best Restaurant',
          description: 'Serves the best dishes.',
          location: 'New York, USA',
          createdAt: '2024-12-19T12:34:56.789Z',
          updatedAt: '2024-12-19T12:34:56.789Z',
        },
      },
    },
  })
  @SwaggerApiResponse({
    status: 404,
    description: 'Restaurant not found.',
    schema: {
      example: {
        message: 'Restaurant not found',
        statusCode: 404,
        data: null,
      },
    },
  })
  async getRestaurant(
    @Param('id') id: string,
  ): Promise<ApiResponse<Restaurant>> {
    const data = await this.restaurantService.getRestaurant(id);
    if (!data) {
      return new ApiResponse(
        'Restaurant not found',
        HttpStatus.NOT_FOUND,
        null,
      );
    }
    return new ApiResponse(
      'Restaurant retrieved successfully',
      HttpStatus.OK,
      data,
    );
  }

  @ApiBearerAuth('token')
  @Post()
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Create a new restaurant',
    description: 'Allows an admin to create a new restaurant.',
  })
  @SwaggerApiResponse({
    status: 201,
    description: 'Restaurant created successfully.',
    schema: {
      example: {
        message: 'Restaurant created successfully',
        statusCode: 201,
        data: {
          id: 'a1b2c3d4-e5f6-7890-1234-56789abcdef0',
          name: 'New Restaurant',
          description: 'Exciting new dishes.',
          location: 'Los Angeles, USA',
          createdAt: '2024-12-19T12:34:56.789Z',
          updatedAt: '2024-12-19T12:34:56.789Z',
        },
      },
    },
  })
  async addRestaurant(
    @Body() createRestaurantDto: CreateRestaurantDto,
  ): Promise<ApiResponse<Restaurant>> {
    const data =
      await this.restaurantService.addRestaurant(createRestaurantDto);
    return new ApiResponse(
      'Restaurant created successfully',
      HttpStatus.CREATED,
      data,
    );
  }

  @ApiBearerAuth('token')
  @Put(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Update a restaurant',
    description: 'Allows an admin to update restaurant details.',
  })
  @SwaggerApiResponse({
    status: 200,
    description: 'Restaurant updated successfully.',
    schema: {
      example: {
        message: 'Restaurant updated successfully',
        statusCode: 200,
        data: {
          id: 'a1b2c3d4-e5f6-7890-1234-56789abcdef0',
          name: 'Updated Restaurant',
          description: 'Refreshed menu and decor.',
          location: 'Miami, USA',
          createdAt: '2024-12-19T12:34:56.789Z',
          updatedAt: '2024-12-19T12:34:56.789Z',
        },
      },
    },
  })
  @SwaggerApiResponse({
    status: 404,
    description: 'Restaurant not found.',
    schema: {
      example: {
        message: 'Restaurant not found',
        statusCode: 404,
        data: null,
      },
    },
  })
  async updateRestaurant(
    @Param('id') id: string,
    @Body() updateRestaurantDto: UpdateRestaurantDto,
  ): Promise<ApiResponse<Restaurant>> {
    const data = await this.restaurantService.updateRestaurant(
      id,
      updateRestaurantDto,
    );
    if (!data) {
      return new ApiResponse(
        'Restaurant not found',
        HttpStatus.NOT_FOUND,
        null,
      );
    }
    return new ApiResponse(
      'Restaurant updated successfully',
      HttpStatus.OK,
      data,
    );
  }

  @ApiBearerAuth('token')
  @Delete(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Delete a restaurant',
    description: 'Allows an admin to delete a restaurant by its ID.',
  })
  @SwaggerApiResponse({
    status: 204,
    description: 'Restaurant deleted successfully.',
    schema: {
      example: {
        message: 'Restaurant deleted successfully',
        statusCode: 204,
        data: null,
      },
    },
  })
  async deleteRestaurant(@Param('id') id: string): Promise<ApiResponse<null>> {
    await this.restaurantService.deleteRestaurant(id);
    return new ApiResponse(
      'Restaurant deleted successfully',
      HttpStatus.NO_CONTENT,
      null,
    );
  }

  @ApiBearerAuth('token')
  @Get('/:id/menus')
  @ApiOperation({
    summary: 'Retrieve all menus of a restaurant',
    description: 'Fetch all menus associated with a specific restaurant.',
  })
  @SwaggerApiResponse({
    status: 200,
    description: 'Menus retrieved successfully.',
    schema: {
      example: {
        message: 'Menus retrieved successfully',
        statusCode: 200,
        data: [
          {
            id: 'm1n2o3p4-q5r6-7890-1234-56789stuvwxy',
            name: 'Lunch Specials',
            description: 'Affordable and tasty.',
            price: '15.00',
          },
        ],
      },
    },
  })
  async getAllMenusByRestaurant(
    @Param('id') restaurantId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<ApiResponse<Menu[]>> {
    const data = await this.restaurantService.getMenusByRestaurant(
      restaurantId,
      page,
      limit,
    );
    return new ApiResponse('Menus retrieved successfully', HttpStatus.OK, data);
  }

  @ApiBearerAuth('token')
  @Get('/:id/menus/:menuId')
  @ApiOperation({
    summary: 'Retrieve a menu by ID',
    description: 'Fetch details of a specific menu by its ID in a restaurant.',
  })
  @SwaggerApiResponse({
    status: 200,
    description: 'Menu retrieved successfully.',
    schema: {
      example: {
        message: 'Menu retrieved successfully',
        statusCode: 200,
        data: {
          id: 'm1n2o3p4-q5r6-7890-1234-56789stuvwxy',
          name: 'Lunch Specials',
          description: 'Affordable and tasty.',
          price: '15.00',
        },
      },
    },
  })
  async getMenuById(
    @Param('id') restaurantId: string,
    @Param('menuId') menuId: string,
  ): Promise<ApiResponse<Menu>> {
    const data = await this.restaurantService.getMenu(restaurantId, menuId);
    return new ApiResponse('Menu retrieved successfully', HttpStatus.OK, data);
  }

  @ApiBearerAuth('token')
  @Post('/:id/menus')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Add a new menu to a restaurant',
    description: 'Allows an admin to add a menu to a specific restaurant.',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  @SwaggerApiResponse({
    status: 201,
    description: 'Menu added successfully.',
    schema: {
      example: {
        message: 'Menu added successfully',
        statusCode: 201,
        data: {
          id: 'm1n2o3p4-q5r6-7890-1234-56789stuvwxy',
          name: 'Dinner Specials',
          description: 'Sumptuous delights.',
          price: '25.00',
        },
      },
    },
  })
  async addMenu(
    @Param('id') restaurantId: string,
    @UploadedFile() image: Express.Multer.File,
    @Body() createMenuDto: CreateMenuDto,
  ): Promise<ApiResponse<Menu>> {
    const data = await this.restaurantService.addMenu(
      restaurantId,
      createMenuDto,
      image,
    );
    return new ApiResponse('Menu added successfully', HttpStatus.CREATED, data);
  }

  @ApiBearerAuth('token')
  @Put('/:id/menus/:menuId')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Update a menu',
    description: 'Allows an admin to update a menu in a specific restaurant.',
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  @SwaggerApiResponse({
    status: 200,
    description: 'Menu updated successfully.',
    schema: {
      example: {
        message: 'Menu updated successfully',
        statusCode: 200,
        data: {
          id: 'm1n2o3p4-q5r6-7890-1234-56789stuvwxy',
          name: 'Updated Lunch Specials',
          description: 'Revised offerings.',
          price: '17.50',
        },
      },
    },
  })
  async updateMenu(
    @Param('id') restaurantId: string,
    @Param('menuId') menuId: string,
    @UploadedFile() image: Express.Multer.File,
    @Body() updateMenuDto: UpdateMenuDto,
  ): Promise<ApiResponse<Menu>> {
    const data = await this.restaurantService.updateMenu(
      restaurantId,
      menuId,
      updateMenuDto,
      image,
    );
    return new ApiResponse('Menu updated successfully', HttpStatus.OK, data);
  }

  @ApiBearerAuth('token')
  @Delete('/:id/menus/:menuId')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Delete a menu',
    description: 'Allows an admin to delete a menu in a specific restaurant.',
  })
  @SwaggerApiResponse({
    status: 204,
    description: 'Menu deleted successfully.',
    schema: {
      example: {
        message: 'Menu deleted successfully',
        statusCode: 204,
        data: null,
      },
    },
  })
  async deleteMenu(
    @Param('id') restaurantId: string,
    @Param('menuId') menuId: string,
  ): Promise<ApiResponse<null>> {
    await this.restaurantService.deleteMenu(restaurantId, menuId);
    return new ApiResponse(
      'Menu deleted successfully',
      HttpStatus.NO_CONTENT,
      null,
    );
  }
}
