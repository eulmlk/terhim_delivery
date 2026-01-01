import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { UploadApiResponse } from 'cloudinary';
import * as fs from 'fs/promises';
import cloudinary from './cloud.config';

@Injectable()
export class CloudService {
  // Uploads media to Cloudinary
  async uploadMedia(
    file: string | Buffer,
    publicId?: string,
  ): Promise<UploadApiResponse> {
    try {
      let result: UploadApiResponse;

      if (typeof file === 'string') {
        // File path upload
        result = await cloudinary.uploader.upload(file, {
          public_id: publicId,
        });
        // Remove local file after successful upload
        await fs.unlink(file);
      } else {
        // Buffer upload
        result = await new Promise<UploadApiResponse>((resolve, reject) => {
          cloudinary.uploader
            .upload_stream({ public_id: publicId }, (error, response) => {
              if (error) reject(error);
              resolve(response);
            })
            .end(file);
        });
      }

      return result;
    } catch (error) {
      console.log(error.response);
      throw new InternalServerErrorException(
        `Failed to upload media: ${error.message}`,
      );
    }
  }

  // Retrieves the URL of a media file from Cloudinary
  async getMediaUrl(publicId: string): Promise<string> {
    try {
      return cloudinary.url(publicId, {
        fetch_format: 'auto',
        quality: 'auto',
      });
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to fetch media URL: ${error.message}`,
      );
    }
  }

  // Updates the URL of a media file in Cloudinary with specified transformations
  async updateMedia(
    publicId: string,
    transformations: Record<string, unknown>,
  ): Promise<string> {
    try {
      return cloudinary.url(publicId, transformations);
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to update media: ${error.message}`,
      );
    }
  }

  // Deletes a media file from Cloudinary
  async deleteMedia(publicId: string): Promise<{ result: string }> {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return result;
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to delete media: ${error.message}`,
      );
    }
  }
}
