import * as ImagePicker from 'expo-image-picker';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB backend limit
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export type ImagePickResult =
  | { ok: true; uri: string }
  | { ok: false; canceled?: boolean; error?: string };

function validateAsset(asset: ImagePicker.ImagePickerAsset): ImagePickResult {
  if (
    asset.mimeType &&
    !ALLOWED_MIME_TYPES.has(asset.mimeType.toLowerCase())
  ) {
    return {
      ok: false,
      error: 'Only JPEG, PNG, and WebP images are supported',
    };
  }
  if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      error: 'Image size must be 5 MB or less',
    };
  }
  return { ok: true, uri: asset.uri };
}

export async function pickImageFromLibrary(): Promise<ImagePickResult> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    return {
      ok: false,
      error: 'Photo library permission is required to select an image',
    };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    quality: 0.8,
  });

  if (result.canceled || !result.assets?.[0]) {
    return { ok: false, canceled: true };
  }

  return validateAsset(result.assets[0]);
}

export async function takePhotoWithCamera(): Promise<ImagePickResult> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    return {
      ok: false,
      error: 'Camera permission is required to take a photo',
    };
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    quality: 0.8,
  });

  if (result.canceled || !result.assets?.[0]) {
    return { ok: false, canceled: true };
  }

  return validateAsset(result.assets[0]);
}
