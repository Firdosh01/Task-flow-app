import type { ImagePickerAsset } from 'expo-image-picker';
import { Platform } from 'react-native';

import { ApiError } from './errors';

export type UploadImage = Pick<ImagePickerAsset, 'uri' | 'fileName' | 'mimeType' | 'fileSize'>;

const MAX_BYTES = 5 * 1024 * 1024;

/** Multipart body with the single `image` field the API expects. */
export async function imageForm(image: UploadImage) {
  const type = image.mimeType ?? 'image/jpeg';
  const name = image.fileName ?? `upload.${type.split('/')[1] ?? 'jpg'}`;
  const tooLarge = () => new ApiError('Image must be 5 MB or smaller.', 'PAYLOAD_TOO_LARGE', 413);
  if ((image.fileSize ?? 0) > MAX_BYTES) throw tooLarge();

  const form = new FormData();
  if (Platform.OS === 'web') {
    const blob = await (await fetch(image.uri)).blob();
    if (blob.size > MAX_BYTES) throw tooLarge();
    form.append('image', blob, name);
  } else {
    // React Native's FormData reads the file from its URI.
    form.append('image', { uri: image.uri, name, type } as unknown as Blob);
  }
  return form;
}

export const uploadConfig = { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 60_000 };
