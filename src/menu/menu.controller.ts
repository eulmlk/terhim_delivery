import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Put,
  Delete,
  Req,
  UseGuards,
  Query,
} from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { Roles } from 'src/jwt/role.decorator';
import { RolesGuard } from 'src/jwt/role.guard';
import {
  ApiResponse,
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';
import { MenuService } from './menu.service';

@ApiTags('Menus')
@Controller('menus')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @ApiBearerAuth('token')
  @Get()
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Get a list of all menus in all restautants.',
    description:
      'Allows a client to get a list of all menus in all restautants..',
  })
  async getAllMenus(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<ResponseWrapper<any>> {
    const menus = await this.menuService.getAllMenus(page, limit);
    return new ResponseWrapper('Menus fetched successfully', 200, menus);
  }

  @ApiBearerAuth('token')
  @Get(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Get menu by ID',
    description:
      'Retrieve a specific menu by its ID for the authenticated client.',
  })
  @ApiResponse({ status: 200, description: 'Menu fetched successfully.' })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
    schema: {
      example: {
        message: 'Invalid or expired token.',
        error: 'Unauthorized',
        statusCode: 401,
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Menu not found.' })
  async getOrderById(@Param('id') id: string): Promise<ResponseWrapper<any>> {
    const menu = await this.menuService.getMenuById(id);
    return new ResponseWrapper('Menu fetched successfully', 200, menu);
  }

  @ApiBearerAuth('token')
  @Post('favourates/:id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Add a menu item as favourate',
    description:
      'Allows clients to add specific menus to their favorates collection.',
  })
  async addFavourate(
    @Req() request: Request,
    @Param('id') id: string,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    await this.menuService.addFavourate(id, userId);
    return new ResponseWrapper('Menu added to favourates successfully', 201);
  }

  @ApiBearerAuth('token')
  @Delete('favourates/:id')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Remove a menu item from favorates',
    description:
      'Allows clients to remove specific menu items from their favorates collection.',
  })
  async removeFavourate(
    @Req() request: Request,
    @Param('id') id: string,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    await this.menuService.removeFavourate(id, userId);
    return new ResponseWrapper(
      'Menu removed from favourates successfully',
      200,
    );
  }

  @ApiBearerAuth('token')
  @Get('my/favourates')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @ApiOperation({
    summary: 'Get a list of favorate menu items',
    description:
      'Allows clients to get a list of menu items that they added their favorates collection.',
  })
  async getFavourates(@Req() request: Request): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    const favorates = await this.menuService.getFavourates(userId);
    return new ResponseWrapper(
      'Favourate menus fetched successfully',
      200,
      favorates,
    );
  }
}
