import { Injectable, NotFoundException } from '@nestjs/common';
import { UpdateProfileDto } from './dto/update-profile';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/domain/user.entity';
import { Repository } from 'typeorm';
import { CloudService } from 'src/cloud/cloud.service';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private readonly cloudService: CloudService,
  ) {}

  async updateUserProfile(
    userId: string,
    updateProfileDto: UpdateProfileDto,
    profilePicture: Express.Multer.File,
  ) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    let profilePictureUrl: string | null = null;

    if (profilePicture) {
      const uploadResult = await this.cloudService.uploadMedia(
        profilePicture.buffer, // Use the buffer instead of the path
        `profile_pictures/${userId}`,
      );

      profilePictureUrl = uploadResult.secure_url;
      console.log('profilePictureUrl', profilePictureUrl);
    }

    // Update user data
    Object.assign(user, updateProfileDto);
    if (profilePictureUrl) {
      user.profilePicture = profilePictureUrl;
    }

    return await this.userRepository.save(user);
  }

  getUserProfile(userId: any) {
    const user = this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    return user;
  }
}
