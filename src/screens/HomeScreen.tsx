import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../state/AppState';
import { AppText, Button, Card, Field, Screen, Tip } from '../components/ui';
import { ProductRow } from '../components/ProductRow';
import { ScanIcon } from '../components/Icons';
import { BarcodeHelp } from '../components/BarcodeHelp';
import { PendingCard } from '../components/PendingCard';
import { warmScanner } from '../platform/warmScanner';
import { useTheme } from '../theme/ThemeContext';
import { RootNav } from '../navigation/types';
import { isValidBarcode } from '../logic/openFoodFacts';

export function HomeScreen() {
  const nav = useNavigation<RootNav>();
  const { data } = useAppState();
  const { c } = useTheme();
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  // Na versão web, já começa a carregar o leitor de código de barras.
  useEffect(() => warmScanner(), []);

  const openCode = () => {
    const clean = code.replace(/\D/g, '');
    if (!isValidBarcode(clean)) {
      setCodeError(
        clean.length === 0
          ? 'Digite os números que ficam embaixo das barrinhas.'
          : `Você digitou ${clean.length} número${clean.length === 1 ? '' : 's'}. O código costuma ter 13. Confira se não faltou nenhum.`
      );
      setShowHelp(true);
      return;
    }
    setCodeError(null);
    setCode('');
    nav.navigate('Product', { barcode: clean });
  };

  const recents = data.recentIds.map((id) => data.products[id]).filter(Boolean);

  return (
    <Screen testID="home-screen">
      <AppText variant="title">Olá, {data.userName}!</AppText>
      <Tip id="home" text="Aponte a câmera para o código de barras e eu mostro quanto daquele alimento vira açúcar." />
      <Card tone="mint">
        <Button
          title="Ler código de barras"
          onPress={() => nav.navigate('Scanner')}
          hint="Abre a câmera para ler o código de barras da embalagem"
          testID="home-scan"
          icon={<ScanIcon color={c.onPrimary} />}
        />
        <Field
          label="Ou digite o código"
          value={code}
          onChangeText={(t) => {
            setCode(t);
            setCodeError(null);
          }}
          keyboardType="number-pad"
          placeholder="Ex.: 7891234567895"
          hint="Os números embaixo das barrinhas"
          testID="home-code"
          onSubmitEditing={openCode}
        />
        {codeError ? (
          <AppText color={c.warning} accessibilityLiveRegion="polite" accessibilityRole="alert">
            {codeError}
          </AppText>
        ) : null}
        <Button title="Buscar" variant="secondary" onPress={openCode} testID="home-search" />
        <Button
          title={showHelp ? 'Esconder a ajuda' : 'Onde encontro o código?'}
          variant="ghost"
          onPress={() => setShowHelp((v) => !v)}
          hint="Mostra onde fica o número do código de barras na embalagem"
          testID="home-code-help"
        />
        {showHelp ? <BarcodeHelp /> : null}
        <Button title="Produto sem código? Digitar a tabela" variant="ghost" onPress={() => nav.navigate('ManualEntry', {})} testID="home-manual" />
      </Card>

      <PendingCard />

      <AppText variant="heading">Últimos consultados</AppText>
      {recents.length === 0 ? (
        <AppText color={c.textMuted}>Os produtos que você consultar aparecem aqui.</AppText>
      ) : (
        <View style={{ gap: 10 }}>
          {recents.map((p) => (
            <ProductRow
              key={p.id}
              product={p}
              favorite={data.favorites.includes(p.id)}
              onPress={() => nav.navigate('Product', { id: p.id })}
              testID={`recent-${p.id}`}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
