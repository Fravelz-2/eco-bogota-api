import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
  PutObjectCommand,
  S3Client,
  type S3ClientConfig,
} from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import type { ImageStorage } from './image-storage.interface';

const MAX_BYTES = 2_000_000;

@Injectable()
export class S3ImageStorageService implements ImageStorage {
  private readonly logger = new Logger(S3ImageStorageService.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicBaseUrl: string;

  constructor() {
    const bucket = process.env.S3_BUCKET;
    const publicBaseUrl = process.env.S3_PUBLIC_URL_BASE;
    if (!bucket || !publicBaseUrl) {
      throw new Error(
        'S3 image storage requires S3_BUCKET and S3_PUBLIC_URL_BASE',
      );
    }

    this.bucket = bucket;
    this.publicBaseUrl = publicBaseUrl.replace(/\/$/, '');

    const config: S3ClientConfig = {
      region: process.env.S3_REGION ?? 'auto',
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? '',
      },
    };

    const endpoint = process.env.S3_ENDPOINT;
    if (endpoint) {
      config.endpoint = endpoint;
      config.forcePathStyle = true;
    }

    this.client = new S3Client(config);
  }

  async saveBase64(base64: string, prefix: string): Promise<string> {
    const match = base64.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
    const raw = match ? match[2] : base64;
    const contentType = match ? match[1] : 'image/jpeg';
    const ext = contentType.split('/')[1] ?? 'jpg';

    let buffer: Buffer;
    try {
      buffer = Buffer.from(raw, 'base64');
    } catch {
      throw new BadRequestException('Invalid image data');
    }

    if (buffer.length > MAX_BYTES) {
      throw new BadRequestException('Image too large (max 2MB)');
    }

    const key = `uploads/${prefix}-${randomUUID()}.${ext}`;
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: buffer,
        ContentType: contentType,
      }),
    );

    const url = `${this.publicBaseUrl}/${key}`;
    this.logger.debug(`Stored image at ${url}`);
    return url;
  }
}
