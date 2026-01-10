import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DiscountService } from './discount.service';
import { Roles } from 'src/jwt/role.decorator';
import { RolesGuard } from 'src/jwt/role.guard';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { ApiOperation } from '@nestjs/swagger';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';
import { CreateDiscountDto } from './dto/create-discount.dto';
import { MenuIdsDto } from './dto/menu-ids.dto';
import { UpdateDiscountDto } from './dto/update-discount.dto';

@Controller('discount')
@ApiTags('Discount')
export class DiscountController {
  constructor(private readonly discountService: DiscountService) {}

  @ApiBearerAuth('token')
  @Post()
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Create a new discount',
    description: 'Allows admin to create a new discount.',
  })
  @ApiResponse({
    status: 201,
    description: 'Discount created successfully',
    schema: {
      example: {
        message: 'Discount created',
        statusCode: 201,
        data: { Discount: 'object' },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Non-admin users are forbidden',
    schema: { example: { message: 'Forbidden', statusCode: 403 } },
  })
  async createDiscount(
    @Req() request: Request,
    @Body() createDiscountDto: CreateDiscountDto,
  ) {
    const userId = request['user']['id'] || '';

    return new ResponseWrapper(
      'Discount created',
      201,
      await this.discountService.createDiscount(userId, createDiscountDto),
    );
  }

  @ApiBearerAuth('token')
  @Get()
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Get all discounts',
    description: 'Allows admin to get all discounts.',
  })
  @ApiResponse({
    status: 200,
    description: 'Discounts retrieved',
    schema: {
      example: {
        message: 'Discounts retrieved',
        statusCode: 200,
        data: [{ Discount: 'object' }],
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Non-admin users are forbidden',
    schema: { example: { message: 'Forbidden', statusCode: 403 } },
  })
  async getAllDiscounts() {
    return new ResponseWrapper(
      'Discounts retrieved',
      200,
      await this.discountService.getAllDiscounts(),
    );
  }

  @ApiBearerAuth('token')
  @Get('active')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Get active discounts',
    description: 'Allows admin to get all active discounts.',
  })
  @ApiResponse({
    status: 200,
    description: 'Active discounts retrieved',
    schema: {
      example: {
        message: 'Active discounts retrieved',
        statusCode: 200,
        data: [{ Discount: 'object' }],
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Non-admin users are forbidden',
    schema: { example: { message: 'Forbidden', statusCode: 403 } },
  })
  async getActiveDiscounts() {
    return new ResponseWrapper(
      'Active discounts retrieved',
      200,
      await this.discountService.getActiveDiscounts(),
    );
  }

  @ApiBearerAuth('token')
  @Get('one/:id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Get one discount',
    description: 'Allows admin to get one discount.',
  })
  @ApiResponse({
    status: 200,
    description: 'Discount retrieved',
    schema: {
      example: {
        message: 'Discount retrieved',
        statusCode: 200,
        data: { Discount: 'object' },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Non-admin users are forbidden',
    schema: { example: { message: 'Forbidden', statusCode: 403 } },
  })
  async getOneDiscount(@Req() request: Request) {
    const discountId = request['params']['id'] || '';

    return new ResponseWrapper(
      'Discount retrieved',
      200,
      await this.discountService.getDiscountById(discountId),
    );
  }

  @ApiBearerAuth('token')
  @Post(':id/menu')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Add discount to menu',
    description: 'Allows admin to add a discount to a menu.',
  })
  @ApiResponse({
    status: 201,
    description: 'Discount added to menus',
    schema: {
      example: {
        message: 'Discount added to menus',
        statusCode: 201,
        data: { Discount: 'object' },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Non-admin users are forbidden',
    schema: { example: { message: 'Forbidden', statusCode: 403 } },
  })
  async addDiscountToMenu(
    @Req() request: Request,
    @Body() addDiscountToMenuDto: MenuIdsDto,
    @Param('id') discountId: string,
  ) {
    return new ResponseWrapper(
      'Discount added to menus',
      201,
      await this.discountService.addDiscountToMenu(
        discountId,
        addDiscountToMenuDto,
      ),
    );
  }

  @ApiBearerAuth('token')
  @Get(':id/menu')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Get menus with discount',
    description: 'Allows admin to get all menus with a discount applied.',
  })
  @ApiResponse({
    status: 200,
    description: 'Menus with discount retrieved',
    schema: {
      example: {
        message: 'Menus with discount retrieved',
        statusCode: 200,
        data: [{ Menu: 'object' }],
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Non-admin users are forbidden',
    schema: { example: { message: 'Forbidden', statusCode: 403 } },
  })
  async getMenusWithDiscount(@Param('id') discountId: string) {
    return new ResponseWrapper(
      'Menus with discount retrieved',
      200,
      await this.discountService.getMenusWithDiscount(discountId),
    );
  }

  @ApiBearerAuth('token')
  @Put(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Update discount',
    description: 'Allows admin to update a discount.',
  })
  @ApiResponse({
    status: 200,
    description: 'Discount updated',
    schema: {
      example: {
        message: 'Discount updated',
        statusCode: 200,
        data: { Discount: 'object' },
      },
    },
  })
  async updateDiscount(
    @Param('id') discountId: string,
    @Body() updateDiscountDto: UpdateDiscountDto,
  ) {
    return new ResponseWrapper(
      'Discount updated',
      200,
      await this.discountService.updateDiscount(discountId, updateDiscountDto),
    );
  }

  @ApiBearerAuth('token')
  @Delete(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Delete discount',
    description: 'Allows admin to delete a discount.',
  })
  @ApiResponse({
    status: 200,
    description: 'Discount deleted',
    schema: {
      example: {
        message: 'Discount deleted',
        statusCode: 200,
        data: { Discount: 'object' },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Non-admin users are forbidden',
    schema: { example: { message: 'Forbidden', statusCode: 403 } },
  })
  async deleteDiscount(@Param('id') discountId: string) {
    return new ResponseWrapper(
      'Discount deleted',
      200,
      await this.discountService.deleteDiscount(discountId),
    );
  }

  @ApiBearerAuth('token')
  @Delete(':id/menu/:menuId')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Remove discount from menu',
    description: 'Allows admin to remove a discount from a menu.',
  })
  @ApiResponse({
    status: 200,
    description: 'Discount removed from menu',
    schema: {
      example: {
        message: 'Discount removed from menu',
        statusCode: 200,
        data: { Discount: 'object' },
      },
    },
  })
  @ApiResponse({
    status: 403,
    description: 'Non-admin users are forbidden',
    schema: { example: { message: 'Forbidden', statusCode: 403 } },
  })
  async removeDiscountFromMenu(
    @Param('id') discountId: string,
    @Body() menuIds: MenuIdsDto,
  ) {
    return new ResponseWrapper(
      'Discount removed from menu',
      200,
      await this.discountService.removeDiscountsFromMenu(discountId, menuIds),
    );
  }
}
