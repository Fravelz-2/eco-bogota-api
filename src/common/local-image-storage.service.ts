import { BadRequestException, Injectable } from '@nestjs/common';
import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { randomUUID } from 'crypto';
import type { ImageStorage } from './image-storage.interface';

const MAX_BYTES = 2_000_000;

@Injectable()
export class LocalImageStorageService implements ImageStorage {
  private readonly uploadsDir = join(process.cwd(), 'uploads');

  async saveBase64(base64: string, prefix: string): Promise<string> {
    const match = base64.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
    const raw = match ? match[2] : base64;
    const ext = match ? (match[1].split('/')[1] ?? 'jpg') : 'jpg';

    let buffer: Buffer;
    try {
      buffer = Buffer.from(raw, 'base64');
    } catch {
      throw new BadRequestException('Invalid image data');
    }

    if (buffer.length > MAX_BYTES) {
      throw new BadRequestException('Image too large (max 2MB)');
    }

    await mkdir(this.uploadsDir, { recursive: true });
    const filename = `${prefix}-${randomUUID()}.${ext}`;
    await writeFile(join(this.uploadsDir, filename), buffer);
    return `/uploads/${filename}`;
  }
}
