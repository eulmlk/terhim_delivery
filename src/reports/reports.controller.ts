import { Controller, Get, UseGuards, Req, Param, Query } from '@nestjs/common';
import { Request } from 'express';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { Roles } from 'src/jwt/role.decorator';
import { RolesGuard } from 'src/jwt/role.guard';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiResponse,
} from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @ApiBearerAuth('token')
  @Get('/user-actions')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Get user actions',
    description: 'Fetch report of orders made by users.',
  })
  @ApiResponse({
    status: 200,
    description: 'User actions report fetched successfully.',
  })
  async getUserActions(
    @Query('type') type: string = 'client',
  ): Promise<ResponseWrapper<any>> {
    const report = await this.reportsService.getUserActions(type);
    return new ResponseWrapper(
      'User actions report fetched successfully',
      200,
      report,
    );
  }

  @ApiBearerAuth('token')
  @Get('/earnings/today')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: "Get today's earnings",
    description: 'Fetch the total earnings for today.',
  })
  @ApiResponse({
    status: 200,
    description: "Today's earnings fetched successfully.",
  })
  async getTodayEarnings(): Promise<ResponseWrapper<any>> {
    const report = await this.reportsService.getTodayEarnings();
    return new ResponseWrapper(
      "Today's earnings fetched successfully",
      200,
      report,
    );
  }

  @ApiBearerAuth('token')
  @Get('/orders/today')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: "Get today's total orders",
    description: 'Fetch the total number of orders made today.',
  })
  @ApiResponse({
    status: 200,
    description: "Today's total orders fetched successfully.",
  })
  async getTodayOrders(
    @Query('delivered') delivered: number = 0,
  ): Promise<ResponseWrapper<any>> {
    const report = await this.reportsService.getTodayOrders(delivered === 1);

    return new ResponseWrapper(
      "Today's total orders fetched successfully",
      200,
      report,
    );
  }
}
