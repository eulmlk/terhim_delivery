import {
  Body,
  Controller,
  Get,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdateProfileDto } from './dto/update-profile';
import { JwtAuthGuard } from 'src/jwt/jwt.guard';
import { RolesGuard } from 'src/jwt/role.guard';
import { Roles } from 'src/jwt/role.decorator';
import { ApiResponse as ResponseWrapper } from 'src/common/response.wrapper';

@ApiTags('User Profile')
@Controller('profiles')
export class ProfileController {
  constructor(private readonly userService: ProfileService) {}

  @ApiOperation({ summary: 'Update user profile' })
  @ApiBearerAuth('token')
  @Put('')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  @UseInterceptors(FileInterceptor('profilePicture'))
  @ApiConsumes('multipart/form-data')
  async updateProfile(
    @Req() request: Request,
    @UploadedFile() profilePicture: Express.Multer.File,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const userId = request['user']['id'] || '';
    // Pass data to the UserService for profile update
    const updatedUser = await this.userService.updateUserProfile(
      userId,
      updateProfileDto,
      profilePicture,
    );

    return new ResponseWrapper(
      'Profile updated successfully',
      200,
      updatedUser,
    );
  }

  @ApiOperation({ summary: 'Get user profile' })
  @ApiBearerAuth('token')
  @Get('')
  @UseGuards(JwtAuthGuard, new RolesGuard('client'))
  @Roles('client')
  async getProfile(@Req() request: Request) {
    const userId = request['user']['id'] || '';
    const user = await this.userService.getUserProfile(userId);
    return new ResponseWrapper('Profile retrieved successfully', 200, user);
  }
}
