import React from 'react';
import { Pressable, View } from 'react-native';
import { Product } from '../logic/types';
import { defaultPortion, formatGrams, nutrientsFor } from '../logic/nutrition';
import { useTheme } from '../theme/ThemeContext';
import { AppText } from './ui';
import { StarIcon } from './Icons';

// Linha de lista com nome, marca e carboidrato por porção.

export function ProductRow({ product, favorite, onPress, testID }: { product: Product; favorite: boolean; onPress: () => void; testID?: string }) {
  const { c } = useTheme();
  const portion = defaultPortion(product);
  const carbs = nutrientsFor(product.per100g, portion).carbs;
  const carbsText = carbs === null ? 'carboidrato não informado' : `${formatGrams(carbs)} de carboidrato em ${formatGrams(portion)}`;
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}${product.brand ? `, ${product.brand}` : ''}. ${carbsText}.${favorite ? ' Nos favoritos.' : ''}`}
      accessibilityHint="Abre os detalhes do produto"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: 64,
        padding: 14,
        borderRadius: 16,
        backgroundColor: c.surface,
        borderWidth: 1,
        borderColor: c.border,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <AppText bold numberOfLines={2}>{product.name}</AppText>
        {product.brand ? <AppText variant="small" color={c.textMuted}>{product.brand}</AppText> : null}
        <AppText variant="small" color={c.textMuted}>{carbsText}</AppText>
      </View>
      {favorite ? <StarIcon color={c.star} filled size={24} /> : null}
    </Pressable>
  );
}
