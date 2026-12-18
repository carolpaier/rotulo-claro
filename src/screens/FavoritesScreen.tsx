import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../state/AppState';
import { AppText, MascotSays, Screen, Tip } from '../components/ui';
import { ProductRow } from '../components/ProductRow';
import { RootNav } from '../navigation/types';

export function FavoritesScreen() {
  const nav = useNavigation<RootNav>();
  const { data } = useAppState();
  const favs = data.favorites.map((id) => data.products[id]).filter(Boolean);
  return (
    <Screen testID="favorites-screen">
      <Tip id="favorites" text="Aqui ficam os produtos que você compra sempre. As informações deles abrem mesmo sem internet." />
      {favs.length === 0 ? (
        <MascotSays mood="thinking">Nenhum favorito ainda. Abra um produto e toque em “Salvar nos favoritos”.</MascotSays>
      ) : (
        <View style={{ gap: 10 }}>
          <AppText variant="heading">{favs.length === 1 ? '1 produto' : `${favs.length} produtos`}</AppText>
          {favs.map((p) => (
            <ProductRow key={p.id} product={p} favorite onPress={() => nav.navigate('Product', { id: p.id })} testID={`fav-${p.id}`} />
          ))}
        </View>
      )}
    </Screen>
  );
}
