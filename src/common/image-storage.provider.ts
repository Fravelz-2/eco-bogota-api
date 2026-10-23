import type { Provider } from '@nestjs/common';
import { IMAGE_STORAGE } from './image-storage.interface';
import { LocalImageStorageService } from './local-image-storage.service';
import { S3ImageStorageService } from './s3-image-storage.service';

export function imageStorageProvider(): Provider {
  const driver = process.env.IMAGE_STORAGE_DRIVER ?? 'local';

  if (driver === 's3') {
    return {
      provide: IMAGE_STORAGE,
      useClass: S3ImageStorageService,
    };
  }

  return {
    provide: IMAGE_STORAGE,
    useExisting: LocalImageStorageService,
  };
}
