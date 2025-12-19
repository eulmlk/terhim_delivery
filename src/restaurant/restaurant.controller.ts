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
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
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

@ApiTags('Restaurants')
@Controller('restaurants')
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @ApiBearerAuth('token')
  @Get()
  async getAllRestaurants(
    @Query('page') page: number = 1, // Default page is 1
    @Query('limit') limit: number = 10, // Default limit is 10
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
  async getAllMenusByRestaurant(
    @Param('id') restaurantId: string,
    @Query('page') page: number = 1, // Default page is 1
    @Query('limit') limit: number = 10, // Default limit is 10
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
  async getMenu(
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
  async addMenu(
    @Param('id') id: string,
    @Body() createMenuDto: CreateMenuDto,
  ): Promise<ApiResponse<Menu>> {
    const data = await this.restaurantService.addMenu(id, createMenuDto);
    return new ApiResponse(
      'Menu created successfully',
      HttpStatus.CREATED,
      data,
    );
  }

  @ApiBearerAuth('token')
  @Put('/:id/menus/:menuId')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  async updateMenu(
    @Param('id') restaurantId: string,
    @Param('menuId') menuId: string,
    @Body() updateMenuDto: UpdateMenuDto,
  ): Promise<ApiResponse<Menu>> {
    const data = await this.restaurantService.updateMenu(
      restaurantId,
      menuId,
      updateMenuDto,
    );
    return new ApiResponse('Menu updated successfully', HttpStatus.OK, data);
  }

  @ApiBearerAuth('token')
  @Delete('/:id/menus/:menuId')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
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
