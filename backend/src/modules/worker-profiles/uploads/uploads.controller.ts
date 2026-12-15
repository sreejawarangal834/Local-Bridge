import {
  Body,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { env } from '../../../env';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

const UPLOAD_ROOT = path.resolve(process.cwd(), env.nodeEnv === 'production' ? 'uploads' : 'uploads-dev');
const UPLOAD_URL_PREFIX = '/uploads';

@ApiTags('workers')
@ApiBearerAuth()
@Controller('api/workers/profile/me')
export class UploadsController {
  @Post('image')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a profile photo or portfolio image (dev local storage fallback)' })
  async uploadImage(@UploadedFile() file?: Express.Multer.File) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Attach an image file in the "file" field.');
    }
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      throw new BadRequestException('Only JPEG, PNG, or WebP images are allowed.');
    }
    if (file.size > MAX_BYTES) {
      throw new BadRequestException('Image must be 5 MB or smaller.');
    }

    const ext = file.mimetype === 'image/png' ? '.png' : file.mimetype === 'image/webp' ? '.webp' : '.jpg';
    const name = `${crypto.randomUUID()}${ext}`;
    const dir = env.nodeEnv === 'production' ? UPLOAD_ROOT : path.join(UPLOAD_ROOT, 'dev');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name), file.buffer);

    return {
      success: true,
      data: {
        url: `${UPLOAD_URL_PREFIX}/${env.nodeEnv === 'production' ? '' : 'dev/'}${name}`,
        storage: 'local-dev',
        note:
          'Stored on the local development filesystem. Configure CLOUDINARY_* variables to switch to cloud storage.',
      },
    };
  }
}
