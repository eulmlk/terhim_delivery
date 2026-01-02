import { BadRequestException, Injectable } from '@nestjs/common';
import { RateUserDto } from './dto/rate-user.dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/domain/user.entity';
import { UserRating } from 'src/domain/user-rating.entity';
import { validate as isValidUUID } from 'uuid';
import { UpdateRatingDto } from './dto/update-rate-user.dto';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(UserRating)
    private readonly ratingRepository: Repository<UserRating>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async rateDriver(
    userId: string,
    rateDriverDto: RateUserDto,
  ): Promise<UserRating> {
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const rater = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!rater) {
      throw new BadRequestException('User not found');
    }

    if (!isValidUUID(rateDriverDto.rateeId)) {
      throw new BadRequestException('Invalid ratee ID');
    }

    const ratee = await this.userRepository.findOne({
      where: { id: rateDriverDto.rateeId },
    });

    if (!ratee) {
      throw new BadRequestException('Ratee not found');
    }

    if (rater.role === 'admin') {
      throw new BadRequestException('Admins cannot rate users');
    }

    if (rater.role === ratee.role) {
      if (rater.role === 'client') {
        throw new BadRequestException('Clients can only rate drivers');
      }

      throw new BadRequestException('Drivers can only rate clients');
    }

    const rating = this.ratingRepository.create({
      rater: rater,
      ratee: ratee,
      rating: rateDriverDto.rating,
      comment: rateDriverDto.comment,
      createdAt: new Date(),
    });

    return await this.ratingRepository.save(rating);
  }

  async getRatings(userId: string): Promise<UserRating[]> {
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return this.ratingRepository.find({
      where: {
        rater: {
          id: userId,
        },
      },
      relations: ['rater', 'ratee'],
    });
  }

  async getRating(userId: string, id: string): Promise<UserRating> {
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid rating ID');
    }

    const user = this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return this.ratingRepository.findOne({
      where: {
        rater: {
          id: userId,
        },
        id: id,
      },
      relations: ['rater', 'ratee'],
    });
  }

  async updateRating(
    userId: string,
    id: string,
    rateDriverDto: UpdateRatingDto,
  ) {
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid rating ID');
    }

    const user = this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const rating = await this.ratingRepository.findOne({
      where: {
        rater: {
          id: userId,
        },
        id: id,
      },
      relations: ['rater', 'ratee'],
    });

    if (!rating) {
      throw new BadRequestException('Rating not found');
    }

    if (rateDriverDto.rating) {
      rating.rating = rateDriverDto.rating;
    }

    if (rateDriverDto.comment) {
      rating.comment = rateDriverDto.comment;
    }

    return await this.ratingRepository.save(rating);
  }

  async deleteRating(userId: string, id: string): Promise<void> {
    if (!isValidUUID(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    if (!isValidUUID(id)) {
      throw new BadRequestException('Invalid rating ID');
    }

    const user = this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const rating = await this.ratingRepository.findOne({
      where: {
        rater: {
          id: userId,
        },
        id: id,
      },
    });

    if (!rating) {
      throw new BadRequestException('Rating not found');
    }

    await this.ratingRepository.delete({ id: id });
  }
}
