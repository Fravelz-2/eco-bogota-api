import { Global, Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { IMAGE_STORAGE } from './image-storage.interface';
import { imageStorageProvider } from './image-storage.provider';
import { LocalImageStorageService } from './local-image-storage.service';
import { S3ImageStorageService } from './s3-image-storage.service';
import { UsageQuotaService } from './usage-quota.service';

@Global()
@Module({
  providers: [
    LocalImageStorageService,
    EmailService,
    UsageQuotaService,
    ...(process.env.IMAGE_STORAGE_DRIVER === 's3'
      ? [S3ImageStorageService]
      : []),
    imageStorageProvider(),
  ],
  exports: [
    LocalImageStorageService,
    ...(process.env.IMAGE_STORAGE_DRIVER === 's3'
      ? [S3ImageStorageService]
      : []),
    EmailService,
    UsageQuotaService,
    IMAGE_STORAGE,
  ],
})
export class CommonModule {}
