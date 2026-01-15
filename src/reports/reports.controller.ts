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
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<ResponseWrapper<any>> {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const report = await this.reportsService.getUserActions(type, start, end);

    return new ResponseWrapper(
      'User actions report fetched successfully',
      200,
      report,
    );
  }

  @ApiBearerAuth('token')
  @Get('/earnings')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Get earnings made on the specified date range',
    description: 'Fetchs the total earnings for the specified date range.',
  })
  @ApiResponse({
    status: 200,
    description: 'Earnings fetched successfully.',
  })
  async getTodayEarnings(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<ResponseWrapper<any>> {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const report = await this.reportsService.getEarnings(start, end);

    return new ResponseWrapper('Earnings fetched successfully', 200, report);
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
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<ResponseWrapper<any>> {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const report = await this.reportsService.getOrderReport(
      delivered === 1,
      start,
      end,
    );

    return new ResponseWrapper(
      "Today's total orders fetched successfully",
      200,
      report,
    );
  }

  @ApiBearerAuth('token')
  @Get('/driver-performance/:driverId')
  @UseGuards(JwtAuthGuard, new RolesGuard('admin'))
  @Roles('admin')
  @ApiOperation({
    summary: 'Get driver performance',
    description: 'Fetch the performance of a driver.',
  })
  @ApiResponse({
    status: 200,
    description: 'Driver performance fetched successfully.',
  })
  async getDriverPerformance(
    @Param('driverId') driverId: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<ResponseWrapper<any>> {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const report = await this.reportsService.getDriverPerformance(
      driverId,
      start,
      end,
    );

    return new ResponseWrapper(
      'Driver performance fetched successfully',
      200,
      report,
    );
  }
}
