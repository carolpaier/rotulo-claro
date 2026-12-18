import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, Screen } from '../components/ui';
import { Mascot } from '../components/Mascot';
import { RootProps } from '../navigation/types';
import { isValidBarcode } from '../logic/openFoodFacts';

export function ScannerScreen({ navigation }: RootProps<'Scanner'>) {
  const [permission, requestPermission] = useCameraPermissions();
  const scanned = useRef(false);
  const insets = useSafeAreaInsets();

  if (!permission) return <Screen><AppText>Abrindo a câmera…</AppText></Screen>;

  if (!permission.granted) {
    return (
      <Screen testID="scanner-permission">
        <View style={{ alignItems: 'center' }}>
          <Mascot size={120} mood="thinking" />
        </View>
        <AppText variant="title">Preciso da câmera</AppText>
        <AppText>A câmera é usada só para ler o código de barras. Nenhuma foto é guardada.</AppText>
        {permission.canAskAgain ? (
          <Button title="Permitir câmera" onPress={requestPermission} testID="scanner-allow" />
        ) : (
          <AppText>A permissão foi negada. Libere a câmera nas configurações do celular, ou digite o código na tela inicial.</AppText>
        )}
        <Button title="Voltar" variant="secondary" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }} testID="scanner-screen">
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={({ data }) => {
          const code = String(data).replace(/\D/g, '');
          if (scanned.current || !isValidBarcode(code)) return;
          scanned.current = true;
          navigation.replace('Product', { barcode: code });
        }}
        accessibilityLabel="Câmera lendo o código de barras"
      />
      <View style={[styles.overlay, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]} pointerEvents="box-none">
        <View style={styles.bubble}>
          <AppText color="#FFFFFF" center bold>
            Aponte para as barrinhas do código. A leitura é automática.
          </AppText>
        </View>
        <View style={styles.frame} accessible={false} />
        <View style={{ width: '100%' }}>
          <Button title="Cancelar" variant="primary" onPress={() => navigation.goBack()} testID="scanner-cancel" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20 },
  bubble: { backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 16, padding: 14 },
  frame: { width: '85%', height: 160, borderWidth: 4, borderColor: '#FFFFFF', borderRadius: 20 },
});
