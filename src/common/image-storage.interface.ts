export interface ImageStorage {
  saveBase64(base64: string, prefix: string): Promise<string>;
}

export const IMAGE_STORAGE = Symbol('IMAGE_STORAGE');
