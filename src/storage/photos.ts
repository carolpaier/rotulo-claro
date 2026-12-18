import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';

// Fotos da tabela nutricional, guardadas na pasta do app no celular.

const dir = () => new Directory(Paths.document, 'fotos-tabela');

export type PhotoSource = 'camera' | 'library';

export type PhotoResult = { ok: true; uri: string } | { ok: false; reason: 'canceled' | 'permission' | 'error' };

export async function pickTablePhoto(source: PhotoSource, productId: string): Promise<PhotoResult> {
  try {
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return { ok: false, reason: 'permission' };
    } else {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) return { ok: false, reason: 'permission' };
    }
    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7, allowsEditing: true };
    const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (result.canceled || !result.assets?.[0]) return { ok: false, reason: 'canceled' };

    const folder = dir();
    if (!folder.exists) folder.create({ intermediates: true, idempotent: true });
    const safeId = productId.replace(/[^a-zA-Z0-9-]/g, '_');
    const dest = new File(folder, `${safeId}-${Date.now()}.jpg`);
    await new File(result.assets[0].uri).copy(dest);
    return { ok: true, uri: dest.uri };
  } catch {
    return { ok: false, reason: 'error' };
  }
}

export function deletePhoto(uri: string | null | undefined) {
  if (!uri) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // Se não conseguir apagar, não atrapalha o uso do app.
  }
}
