import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { RolesGuard } from 'src/jwt/role.guard';
import { Roles } from 'src/jwt/role.decorator';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';
import { RateUserDto } from './dto/rate-user.dto';
import { UpdateRatingDto } from './dto/update-rate-user.dto';

@Controller('ratings')
export class RatingsController {
  constructor(private readonly ratingService: RatingsService) {}

  @ApiBearerAuth('token')
  @Post('rate')
  @UseGuards(JwtAuthGuard, new RolesGuard('any'))
  @Roles('any')
  @ApiOperation({
    summary: 'Rate a driver',
    description: 'Allows a client to rate a driver.',
  })
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'Driver rated successfully.',
    schema: {
      example: {
        message: 'Driver rated successfully',
        statusCode: 200,
        data: {
          rating: 4,
          comment: 'Good driver',
        },
      },
    },
  })
  async rateDriver(
    @Req() request: Request,
    @Body() rateDriverDto: RateUserDto,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Driver rated successfully',
      200,
      await this.ratingService.rateDriver(userId, rateDriverDto),
    );
  }

  @ApiBearerAuth('token')
  @Get('')
  @UseGuards(JwtAuthGuard, new RolesGuard('any'))
  @Roles('any')
  @ApiOperation({
    summary: 'Get all ratings',
    description: 'Allows a client to get all ratings.',
  })
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'Ratings fetched successfully.',
    schema: {
      example: {
        message: 'Ratings fetched successfully',
        statusCode: 200,
        data: {
          ratings: [
            {
              rating: 4,
              comment: 'Good driver',
            },
            {
              rating: 3,
              comment: 'Average driver',
            },
          ],
        },
      },
    },
  })
  async getRatings(@Req() request: Request): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Ratings fetched successfully',
      200,
      await this.ratingService.getRatings(userId),
    );
  }

  @ApiBearerAuth('token')
  @Get(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('any'))
  @Roles('any')
  @ApiOperation({
    summary: 'Get a rating',
    description: 'Allows a client to get a rating.',
  })
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'Rating fetched successfully.',
    schema: {
      example: {
        message: 'Rating fetched successfully',
        statusCode: 200,
        data: {
          rating: 4,
          comment: 'Good driver',
        },
      },
    },
  })
  async getRating(
    @Req() request: Request,
    @Param('id') id: string,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Rating fetched successfully',
      200,
      await this.ratingService.getRating(userId, id),
    );
  }

  @ApiBearerAuth('token')
  @Put(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('any'))
  @Roles('any')
  @ApiOperation({
    summary: 'Update a rating',
    description: 'Allows a client to update a rating.',
  })
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'Rating updated successfully.',
    schema: {
      example: {
        message: 'Rating updated successfully',
        statusCode: 200,
        data: {
          rating: 4,
          comment: 'Good driver',
        },
      },
    },
  })
  async updateRating(
    @Req() request: Request,
    @Param('id') id: string,
    @Body() rateDriverDto: UpdateRatingDto,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Rating updated successfully',
      200,
      await this.ratingService.updateRating(userId, id, rateDriverDto),
    );
  }

  @ApiBearerAuth('token')
  @Delete(':id')
  @UseGuards(JwtAuthGuard, new RolesGuard('any'))
  @Roles('any')
  @ApiOperation({
    summary: 'Delete a rating',
    description: 'Allows a client to delete a rating.',
  })
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'Rating deleted successfully.',
    schema: {
      example: {
        message: 'Rating deleted successfully',
        statusCode: 200,
        data: {
          rating: 4,
          comment: 'Good driver',
        },
      },
    },
  })
  async deleteRating(
    @Req() request: Request,
    @Param('id') id: string,
  ): Promise<ResponseWrapper<any>> {
    const userId = request['user']['id'] || '';
    return new ResponseWrapper(
      'Rating deleted successfully',
      200,
      await this.ratingService.deleteRating(userId, id),
    );
  }
}
