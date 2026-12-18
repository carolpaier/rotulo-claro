import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../state/AppState';
import { AppText, Button, Card, MascotSays, Screen, Tip } from '../components/ui';
import { ProductRow } from '../components/ProductRow';
import { useTheme } from '../theme/ThemeContext';
import { RootNav, RootProps } from '../navigation/types';
import { compareProducts } from '../logic/compare';
import { defaultPortion, formatGrams, formatTeaspoons, nutrientsFor } from '../logic/nutrition';
import { Product } from '../logic/types';

export function CompareScreen() {
  const nav = useNavigation<RootNav>();
  const { data, dispatch } = useAppState();
  const { c } = useTheme();
  const [a, b] = data.compare.map((id) => (id ? data.products[id] : undefined));
  const result = a && b ? compareProducts(a, b) : null;

  const slot = (p: Product | undefined, i: 0 | 1) => (
    <Card>
      <AppText variant="heading">Produto {i + 1}</AppText>
      {p ? (
        <>
          <ProductRow product={p} favorite={data.favorites.includes(p.id)} onPress={() => nav.navigate('Product', { id: p.id })} testID={`compare-slot-${i}`} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Button title="Trocar" variant="secondary" onPress={() => nav.navigate('PickProduct', { slot: i })} testID={`compare-change-${i}`} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="Tirar" variant="ghost" label={`Tirar o produto ${i + 1} da comparação`} onPress={() => dispatch({ type: 'setCompareSlot', slot: i, id: null })} />
            </View>
          </View>
        </>
      ) : (
        <Button title="Escolher produto" variant="secondary" onPress={() => nav.navigate('PickProduct', { slot: i })} testID={`compare-pick-${i}`} />
      )}
    </Card>
  );

  return (
    <Screen testID="compare-screen">
      <Tip id="compare" mood="thinking" text="Coloque dois produtos e o preço de cada um. Eu digo se a versão mais cara muda alguma coisa no açúcar." />
      {slot(a, 0)}
      {slot(b, 1)}
      {a && b && result ? (
        <>
          <Card tone="mint">
            <AppText variant="heading">Resultado</AppText>
            <AppText>{result.carbs}</AppText>
            {result.price ? <AppText>{result.price}</AppText> : <AppText color={c.textMuted}>Coloque o preço nos dois produtos para comparar o custo.</AppText>}
            {result.verdict ? <AppText bold testID="compare-verdict">{result.verdict}</AppText> : null}
          </Card>
          <Card>
            <AppText variant="heading">Na porção de cada um</AppText>
            {[a, b].map((p) => {
              const g = defaultPortion(p);
              const n = nutrientsFor(p.per100g, g);
              return (
                <View key={p.id} style={{ gap: 2 }} accessible>
                  <AppText bold>{p.name}</AppText>
                  <AppText>
                    {formatGrams(g)}: {formatGrams(n.carbs)} de carboidrato
                    {n.carbs !== null ? ` (≈ ${formatTeaspoons(n.carbs)} de açúcar)` : ''}, {formatGrams(n.fiber)} de fibra
                  </AppText>
                </View>
              );
            })}
          </Card>
        </>
      ) : (
        <MascotSays mood="thinking">Escolha os dois produtos para ver a comparação.</MascotSays>
      )}
    </Screen>
  );
}

export function PickProductScreen({ route, navigation }: RootProps<'PickProduct'>) {
  const { data, dispatch } = useAppState();
  const ids = Array.from(new Set([...data.favorites, ...data.recentIds])).filter((id) => data.products[id]);
  return (
    <Screen testID="pick-screen">
      {ids.length === 0 ? (
        <MascotSays mood="thinking">Consulte alguns produtos primeiro. Eles aparecem aqui para escolher.</MascotSays>
      ) : (
        <View style={{ gap: 10 }}>
          {ids.map((id) => (
            <ProductRow
              key={id}
              product={data.products[id]}
              favorite={data.favorites.includes(id)}
              onPress={() => {
                dispatch({ type: 'setCompareSlot', slot: route.params.slot, id });
                navigation.goBack();
              }}
              testID={`pick-${id}`}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
