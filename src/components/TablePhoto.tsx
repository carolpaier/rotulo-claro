import React, { useState } from 'react';
import { Image, Modal, Platform, Pressable, View } from 'react-native';
import { notify } from '../platform/dialogs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { pickTablePhoto, PhotoSource } from '../storage/photos';
import { AppText, Button } from './ui';

// Miniatura da foto da tabela; toque para ver em tela cheia.

export function PhotoThumb({ uri, label = 'Foto da tabela nutricional' }: { uri: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="imagebutton"
        accessibilityLabel={`${label}. Toque para ampliar.`}
        testID="photo-thumb"
      >
        <Image source={{ uri }} style={{ width: '100%', height: 220, borderRadius: 14 }} resizeMode="cover" />
      </Pressable>
      <Modal visible={open} animationType="fade" onRequestClose={() => setOpen(false)} transparent={false}>
        <View style={{ flex: 1, backgroundColor: '#000', paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16, paddingHorizontal: 16, gap: 12 }}>
          <Image source={{ uri }} style={{ flex: 1 }} resizeMode="contain" accessibilityLabel={label} />
          <Button title="Fechar" onPress={() => setOpen(false)} testID="photo-close" />
        </View>
      </Modal>
    </>
  );
}

/** Campo do formulário: tirar, escolher ou remover a foto da tabela. */
export function PhotoField({ uri, productId, onChange }: { uri: string | null; productId: string; onChange: (uri: string | null) => void }) {
  const { c } = useTheme();
  const pick = async (source: PhotoSource) => {
    const r = await pickTablePhoto(source, productId);
    if (r.ok) onChange(r.uri);
    else if (r.reason === 'permission')
      notify('Permissão necessária', source === 'camera' ? 'Libere a câmera nos Ajustes do celular.' : 'Libere o acesso às fotos nos Ajustes do celular.');
    else if (r.reason === 'error') notify('Não deu certo', 'Não consegui guardar a foto. Tente de novo.');
  };
  if (Platform.OS === 'web') return null; // na versão web, por enquanto sem foto (o navegador tem pouco espaço para guardar imagens)
  return (
    <View style={{ gap: 10 }}>
      <AppText bold>Foto da tabela (opcional)</AppText>
      <AppText variant="small" color={c.textMuted}>
        Fica guardada neste celular para você conferir depois.
      </AppText>
      {uri ? <PhotoThumb uri={uri} /> : null}
      <Button title={uri ? 'Tirar outra foto' : 'Tirar foto da tabela'} variant="secondary" onPress={() => pick('camera')} testID="photo-camera" />
      <Button title="Escolher da galeria" variant="secondary" onPress={() => pick('library')} testID="photo-library" />
      {uri ? <Button title="Remover foto" variant="danger" onPress={() => onChange(null)} testID="photo-remove" /> : null}
    </View>
  );
}
