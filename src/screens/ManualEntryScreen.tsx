import React, { useLayoutEffect, useMemo, useState } from 'react';
import { useAppState } from '../state/AppState';
import { AppText, Button, Card, Field, MascotSays, Screen } from '../components/ui';
import { PhotoField } from '../components/TablePhoto';
import { useTheme } from '../theme/ThemeContext';
import { RootProps } from '../navigation/types';
import { nutrientsFor, parseNumber, per100FromServing, pluralize, round1 } from '../logic/nutrition';
import { Product } from '../logic/types';
import { newId } from '../logic/ids';
import { deletePhoto } from '../storage/photos';

// Formulário da tabela: cria um produto novo ou corrige/completa um existente.

const fmt = (n: number | null | undefined) => (n === null || n === undefined ? '' : String(round1(n)).replace('.', ','));

export function ManualEntryScreen({ route, navigation }: RootProps<'ManualEntry'>) {
  const { data, dispatch } = useAppState();
  const { c } = useTheme();
  const existing = route.params?.id ? data.products[route.params.id] : undefined;
  const barcode = existing?.barcode ?? route.params?.barcode ?? null;
  const [productId] = useState(() => existing?.id ?? barcode ?? newId('manual'));

  useLayoutEffect(() => {
    navigation.setOptions({ title: existing ? 'Corrigir produto' : 'Digitar a tabela' });
  }, [existing, navigation]);

  const initial = useMemo(() => {
    if (!existing) return { name: '', brand: '', portion: '', units: '', unitName: '', carbs: '', sugars: '', added: '', fiber: '', protein: '', ingredients: '', price: '' };
    const portion = existing.servingGrams ?? 100;
    const n = nutrientsFor(existing.per100g, portion);
    return {
      name: existing.name === 'Produto sem nome' ? '' : existing.name,
      brand: existing.brand ?? '',
      portion: fmt(portion),
      units: fmt(existing.servingUnits),
      unitName: existing.unitName ?? '',
      carbs: fmt(n.carbs),
      sugars: fmt(n.sugars),
      added: fmt(n.addedSugars),
      fiber: fmt(n.fiber),
      protein: fmt(n.protein),
      ingredients: existing.ingredientsText ?? '',
      price: existing.price !== null ? existing.price.toFixed(2).replace('.', ',') : '',
    };
  }, [existing]);

  const [f, setF] = useState(initial);
  const [photoUri, setPhotoUri] = useState<string | null>(existing?.photoUri ?? null);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (t: string) => setF((s) => ({ ...s, [k]: t }));

  const units = parseNumber(f.units);
  const portionNum = parseNumber(f.portion);
  const unitPreview =
    units && units > 0 && portionNum && f.unitName.trim()
      ? `1 ${f.unitName.trim()} ≈ ${fmt(portionNum / units)} g`
      : null;

  const save = () => {
    const portion = parseNumber(f.portion);
    const carbs = parseNumber(f.carbs);
    if (!f.name.trim()) return setError('Coloque o nome do produto.');
    if (!portion || portion <= 0) return setError('Coloque o tamanho da porção, em gramas ou ml.');
    if (carbs === null) return setError('Coloque os carboidratos da porção. É o número mais importante.');
    if (units !== null && units > 0 && !f.unitName.trim()) return setError('Diga o que é cada unidade, por exemplo: bala, biscoito, fatia.');

    if (existing?.photoUri && existing.photoUri !== photoUri) deletePhoto(existing.photoUri);

    const product: Product = {
      id: productId,
      barcode,
      name: f.name.trim(),
      brand: f.brand.trim() || null,
      per100g: per100FromServing(
        { carbs, sugars: parseNumber(f.sugars), addedSugars: parseNumber(f.added), fiber: parseNumber(f.fiber), protein: parseNumber(f.protein) },
        portion
      ),
      servingGrams: portion,
      servingLabel: units && f.unitName.trim() ? `${fmt(portion)} g (${fmt(units)} ${units === 1 ? f.unitName.trim() : pluralize(f.unitName.trim())})` : `${fmt(portion)} g`,
      servingUnits: units && units > 0 ? units : null,
      unitName: units && units > 0 ? f.unitName.trim().toLowerCase() : null,
      photoUri,
      edited: !!existing,
      ingredientsText: f.ingredients.trim() || null,
      labels: existing?.labels ?? [],
      source: existing?.source ?? 'manual',
      price: parseNumber(f.price),
      savedAt: new Date().toISOString(),
    };
    if (existing) {
      dispatch({ type: 'updateProduct', product });
      navigation.goBack();
    } else {
      dispatch({ type: 'viewProduct', product });
      navigation.replace('Product', { id: product.id });
    }
  };

  return (
    <Screen testID="manual-screen">
      <MascotSays mood="thinking">
        {existing
          ? 'Corrija o que estiver errado. Use a coluna da porção da tabela “Informação nutricional” da embalagem.'
          : 'Copie os números da tabela “Informação nutricional” da embalagem, na coluna da porção.'}
      </MascotSays>
      <Card>
        <Field label="Nome do produto" value={f.name} onChangeText={set('name')} placeholder="Ex.: Bala de goma morango" testID="manual-name" />
        <Field label="Marca" hint="Opcional" value={f.brand} onChangeText={set('brand')} testID="manual-brand" />
      </Card>

      <Card>
        <AppText variant="heading">Porção</AppText>
        <Field label="Porção (g ou ml)" hint="Aparece no topo da tabela, ex.: “Porção de 20 g (4 unidades)”" value={f.portion} onChangeText={set('portion')} keyboardType="decimal-pad" testID="manual-portion" />
        <Field label="Quantas unidades tem na porção?" hint="Opcional. Ex.: 4" value={f.units} onChangeText={set('units')} keyboardType="decimal-pad" testID="manual-units" />
        <Field label="O que é cada unidade?" hint="Ex.: bala, biscoito, fatia, colher" value={f.unitName} onChangeText={set('unitName')} testID="manual-unit-name" />
        {unitPreview ? (
          <AppText color={c.textMuted} accessibilityLiveRegion="polite" testID="manual-unit-preview">
            {unitPreview}
          </AppText>
        ) : null}
      </Card>

      <Card>
        <AppText variant="heading">Na porção</AppText>
        <Field label="Carboidratos (g)" value={f.carbs} onChangeText={set('carbs')} keyboardType="decimal-pad" testID="manual-carbs" />
        <Field label="Açúcares totais (g)" hint="Opcional" value={f.sugars} onChangeText={set('sugars')} keyboardType="decimal-pad" testID="manual-sugars" />
        <Field label="Açúcares adicionados (g)" hint="Opcional" value={f.added} onChangeText={set('added')} keyboardType="decimal-pad" testID="manual-added" />
        <Field label="Fibras (g)" hint="Opcional" value={f.fiber} onChangeText={set('fiber')} keyboardType="decimal-pad" testID="manual-fiber" />
        <Field label="Proteínas (g)" hint="Opcional" value={f.protein} onChangeText={set('protein')} keyboardType="decimal-pad" testID="manual-protein" />
      </Card>

      <Card>
        <PhotoField uri={photoUri} productId={productId} onChange={setPhotoUri} />
      </Card>

      <Card>
        <Field label="Ingredientes" hint="Opcional. Ajuda a achar açúcares escondidos." value={f.ingredients} onChangeText={set('ingredients')} multiline testID="manual-ingredients" />
        <Field label="Preço (R$)" hint="Opcional" value={f.price} onChangeText={set('price')} keyboardType="decimal-pad" testID="manual-price" />
      </Card>

      {error ? (
        <AppText color={c.warning} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
      <Button title={existing ? 'Salvar correções' : 'Ver o resultado'} onPress={save} testID="manual-save" />
    </Screen>
  );
}
