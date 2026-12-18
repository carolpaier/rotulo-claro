import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { notify } from '../platform/dialogs';
import { speak, stopSpeaking } from '../platform/speak';
import { useAppState } from '../state/AppState';
import { AppText, Button, Card, Field, MascotSays, Screen, Tip } from '../components/ui';
import { Mascot } from '../components/Mascot';
import { SpeakerIcon, StarIcon, CompareIcon } from '../components/Icons';
import { PhotoThumb } from '../components/TablePhoto';
import { useTheme } from '../theme/ThemeContext';
import { RootProps } from '../navigation/types';
import { lookupBarcode } from '../logic/openFoodFacts';
import { newId } from '../logic/ids';
import { analyzeIngredients } from '../logic/ingredients';
import { detectClaims } from '../logic/claims';
import { defaultPortion, formatGrams, formatTeaspoons, gramsPerUnit, nutrientsFor, parseNumber, round1, spokenSummary, unitsText } from '../logic/nutrition';

type LoadState = { kind: 'loading' } | { kind: 'ready'; id: string } | { kind: 'not-found'; barcode: string } | { kind: 'error'; message: string; barcode: string };

export function ProductScreen({ route, navigation }: RootProps<'Product'>) {
  const { data, dispatch } = useAppState();
  const { c } = useTheme();
  const { barcode, id } = route.params;
  const initialId = id ?? (barcode && data.products[barcode] ? barcode : null);
  const [state, setState] = useState<LoadState>(initialId ? { kind: 'ready', id: initialId } : { kind: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (state.kind !== 'loading') return;
    const t = setTimeout(() => setSlow(true), 5000);
    return () => clearTimeout(t);
  }, [state.kind, attempt]);

  const saveForLater = (code: string) => {
    dispatch({ type: 'addPending', code, at: new Date().toISOString() });
    notify('Guardado!', 'O código ficou em “Para consultar depois”, na tela inicial.');
    navigation.goBack();
  };

  useEffect(() => {
    if (state.kind !== 'loading' || !barcode) return;
    let alive = true;
    lookupBarcode(barcode).then((r) => {
      if (!alive) return;
      if (r.status === 'found') {
        dispatch({ type: 'viewProduct', product: r.product });
        setState({ kind: 'ready', id: r.product.id });
      } else if (r.status === 'not-found') setState({ kind: 'not-found', barcode });
      else setState({ kind: 'error', message: r.message, barcode });
    });
    return () => {
      alive = false;
    };
  }, [barcode, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  // Abrir um produto já salvo também o coloca no topo do histórico.
  useEffect(() => {
    if (initialId && data.products[initialId]) dispatch({ type: 'viewProduct', product: data.products[initialId] });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => stopSpeaking(), []);

  if (state.kind === 'loading') {
    return (
      <Screen testID="product-loading">
        <View style={{ alignItems: 'center', gap: 12, marginTop: 40 }}>
          <Mascot size={120} mood="thinking" />
          <ActivityIndicator size="large" color={c.primary} />
          <AppText accessibilityLiveRegion="polite">Procurando o produto…</AppText>
        </View>
        {slow && barcode ? (
          <Card tone="pink">
            <AppText accessibilityLiveRegion="polite">Está demorando. Você pode guardar o código e consultar depois, com mais calma.</AppText>
            <Button title="Guardar para consultar depois" onPress={() => saveForLater(barcode)} testID="product-save-later" />
          </Card>
        ) : null}
      </Screen>
    );
  }

  if (state.kind === 'not-found' || state.kind === 'error') {
    const notFound = state.kind === 'not-found';
    return (
      <Screen testID={notFound ? 'product-not-found' : 'product-error'}>
        <MascotSays mood="surprised">
          {notFound
            ? 'Ainda não conheço este produto. Você pode digitar os números da tabela nutricional da embalagem, que eu faço as contas.'
            : state.message}
        </MascotSays>
        <Button title="Digitar a tabela da embalagem" onPress={() => navigation.replace('ManualEntry', { barcode: state.barcode })} testID="product-manual" />
        {!notFound ? (
          <Button title="Guardar para consultar depois" onPress={() => saveForLater(state.barcode)} testID="product-error-save-later" />
        ) : null}
        {!notFound ? (
          <Button
            title="Tentar de novo"
            variant="secondary"
            onPress={() => {
              setState({ kind: 'loading' });
              setSlow(false);
              setAttempt((a) => a + 1);
            }}
            testID="product-retry"
          />
        ) : null}
        <Button title="Voltar" variant="ghost" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }

  const product = data.products[state.id];
  if (!product) {
    return (
      <Screen>
        <AppText>Este produto foi removido.</AppText>
        <Button title="Voltar" onPress={() => navigation.goBack()} />
      </Screen>
    );
  }
  return (
    <ProductDetails
      key={product.savedAt}
      productId={product.id}
      onCompare={() => navigation.popTo('Tabs', { screen: 'Comparar' })}
      onEdit={() => navigation.navigate('ManualEntry', { id: product.id })}
    />
  );
}

function ProductDetails({ productId, onCompare, onEdit }: { productId: string; onCompare: () => void; onEdit: () => void }) {
  const { data, dispatch } = useAppState();
  const { c } = useTheme();
  const product = data.products[productId];
  const isFav = data.favorites.includes(productId);
  const [portionText, setPortionText] = useState(String(defaultPortion(product)).replace('.', ','));
  const [priceText, setPriceText] = useState(product.price !== null ? product.price.toFixed(2).replace('.', ',') : '');
  const grams = parseNumber(portionText) ?? 0;
  const perUnit = gramsPerUnit(product);
  const unitName = product.unitName;
  const unitCount = perUnit ? grams / perUnit : null;
  const unitHint = perUnit && unitName && unitCount && Math.abs(unitCount - Math.round(unitCount * 2) / 2) < 0.05
    ? unitsText(Math.round(unitCount * 2) / 2, unitName)
    : null;
  const missingTable = product.per100g.carbs === null;
  const n = nutrientsFor(product.per100g, grams);
  const findings = useMemo(() => analyzeIngredients(product.ingredientsText), [product.ingredientsText]);
  const claims = useMemo(() => detectClaims([product.name, product.ingredientsText, ...product.labels]), [product]);

  const savePrice = (t: string) => {
    setPriceText(t);
    dispatch({ type: 'setPrice', id: productId, price: parseNumber(t) });
  };

  const ate = () => {
    if (grams <= 0) {
      notify('Quanto você comeu?', 'Informe a quantidade em gramas antes de anotar.');
      return;
    }
    dispatch({
      type: 'addDiary',
      entry: {
        id: newId(),
        productId,
        productName: product.name,
        grams,
        carbs: n.carbs,
        sugars: n.sugars,
        at: new Date().toISOString(),
      },
    });
    notify('Anotado!', `${product.name} (${formatGrams(grams)}) foi para o Meu dia.`);
  };

  const unit = /\d\s*ml\b/i.test(product.servingLabel ?? '') ? 'ml' : 'g';

  return (
    <Screen testID="product-screen">
      <View style={{ gap: 4 }}>
        <AppText variant="title">{product.name}</AppText>
        {product.brand ? <AppText color={c.textMuted}>{product.brand}</AppText> : null}
      </View>
      <Button title="Corrigir nome ou tabela" variant="ghost" onPress={onEdit} hint="Abre o formulário para corrigir ou completar os dados" testID="product-edit" />

      {missingTable ? (
        <Card tone="warning">
          <MascotSays mood="surprised">Este produto veio sem a tabela nutricional. Copie os números da embalagem e eu faço as contas.</MascotSays>
          <Button title="Completar a tabela" onPress={onEdit} testID="product-complete" />
        </Card>
      ) : null}

      <Tip id="product" mood="wink" text="Carboidrato é o que o corpo transforma em açúcar. Eu converto em colheres de chá para ficar fácil de imaginar." />

      <Card tone="surface">
        <Field
          label={`Quanto você vai comer? (${unit})`}
          hint={product.servingLabel ? `Porção da embalagem: ${product.servingLabel}` : 'A embalagem não informa a porção. Começamos com 100.'}
          value={portionText}
          onChangeText={setPortionText}
          keyboardType="decimal-pad"
          testID="product-portion"
        />
        {perUnit && unitName ? (
          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {[1, 2].map((u) => (
                <View key={u} style={{ flex: 1 }}>
                  <Button
                    title={unitsText(u, unitName)}
                    variant="secondary"
                    onPress={() => setPortionText(String(round1(perUnit * u)).replace('.', ','))}
                    testID={`portion-unit-${u}`}
                  />
                </View>
              ))}
            </View>
            <Button
              title={`1 porção (${unitsText(product.servingUnits!, unitName)})`}
              variant="secondary"
              onPress={() => setPortionText(String(round1(product.servingGrams!)).replace('.', ','))}
              testID="portion-1"
            />
          </View>
        ) : product.servingGrams ? (
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[0.5, 1, 2].map((m) => (
              <View key={m} style={{ flex: 1 }}>
                <Button
                  title={m === 0.5 ? '½ porção' : `${m} porç${m === 1 ? 'ão' : 'ões'}`}
                  variant="secondary"
                  onPress={() => setPortionText(String(round1(product.servingGrams! * m)).replace('.', ','))}
                  testID={`portion-${m}`}
                />
              </View>
            ))}
          </View>
        ) : null}
        {unitHint ? (
          <AppText color={c.textMuted} accessibilityLiveRegion="polite" testID="portion-units">
            {formatGrams(grams)} = {unitHint}
          </AppText>
        ) : null}
      </Card>

      <Card tone="mint" style={{ alignItems: 'center' }}>
        <View accessible accessibilityLabel={n.carbs === null ? 'O rótulo não informa o carboidrato.' : `${formatGrams(n.carbs)} de carboidrato. Vira mais ou menos ${formatTeaspoons(n.carbs)} de açúcar no corpo.`} style={{ alignItems: 'center', gap: 4 }}>
          {n.carbs === null ? (
            <AppText variant="heading" center>O rótulo não informa o carboidrato</AppText>
          ) : (
            <>
              <AppText variant="small" color={c.textMuted} center>Carboidrato {unitHint ? `em ${unitHint}` : 'nesta quantidade'}</AppText>
              <AppText variant="big" center testID="product-carbs">{formatGrams(n.carbs)}</AppText>
              <AppText variant="heading" center>≈ {formatTeaspoons(n.carbs)} de açúcar</AppText>
              <AppText variant="small" color={c.textMuted} center>no corpo, depois da digestão</AppText>
            </>
          )}
        </View>
        <Mascot size={70} mood={n.carbs !== null && n.carbs >= 20 ? 'surprised' : 'happy'} />
      </Card>

      <Button title="Comi isso" onPress={ate} hint="Anota esta quantidade no Meu dia" testID="product-ate" />

      <Button
        title={isFav ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
        variant="secondary"
        icon={<StarIcon color={c.star} filled={isFav} />}
        onPress={() => dispatch({ type: 'toggleFavorite', id: productId })}
        testID="product-favorite"
      />
      <Button
        title="Ouvir"
        variant="secondary"
        icon={<SpeakerIcon color={c.secondary} />}
        hint="Lê em voz alta o resumo do produto"
        onPress={() => speak(spokenSummary(product, grams))}
        testID="product-speak"
      />
      {Platform.OS === 'web' ? (
        <AppText variant="small" color={c.textMuted} center>
          Sem som? Confira se o iPhone não está no modo silencioso e se o volume está alto.
        </AppText>
      ) : null}
      <Card>
        <AppText variant="heading">Na tabela</AppText>
        <Row label="Açúcares" value={formatGrams(n.sugars)} />
        {n.addedSugars !== null ? <Row label="Açúcares adicionados" value={formatGrams(n.addedSugars)} /> : null}
        <Row label="Fibras" value={formatGrams(n.fiber)} />
        <Row label="Proteínas" value={formatGrams(n.protein)} />
        <AppText variant="small" color={c.textMuted}>
          Fibras ajudam a glicose a subir mais devagar.
        </AppText>
      </Card>

      {findings.sugars.length > 0 || findings.starches.length > 0 ? (
        <Card tone="warning">
          <AppText variant="heading" color={c.warning}>O que vira açúcar nos ingredientes</AppText>
          {findings.sugars.length > 0 ? (
            <AppText>
              <AppText bold>Açúcares com outros nomes: </AppText>
              {findings.sugars.join(', ')}.
            </AppText>
          ) : null}
          {findings.starches.length > 0 ? (
            <AppText>
              <AppText bold>Farinhas e amidos (viram glicose): </AppText>
              {findings.starches.join(', ')}.
            </AppText>
          ) : null}
        </Card>
      ) : product.ingredientsText ? null : (
        <AppText color={c.textMuted}>A lista de ingredientes não está cadastrada.</AppText>
      )}

      {claims.length > 0 ? (
        <Card tone="pink">
          <AppText variant="heading">O que a embalagem diz</AppText>
          {claims.map((cl) => (
            <View key={cl.id} style={{ gap: 2 }}>
              <AppText bold>“{cl.title}”</AppText>
              <AppText>{cl.meaning}</AppText>
              <AppText color={c.textMuted}>{cl.forGlucose}</AppText>
            </View>
          ))}
        </Card>
      ) : null}

      {product.photoUri ? (
        <Card>
          <AppText variant="heading">Foto da tabela</AppText>
          <PhotoThumb uri={product.photoUri} />
        </Card>
      ) : null}

      <Card>
        <Field
          label="Quanto custou? (opcional)"
          hint="Serve para comparar com outro produto"
          value={priceText}
          onChangeText={savePrice}
          keyboardType="decimal-pad"
          placeholder="R$"
          testID="product-price"
        />
      </Card>
      <Button
        title="Comparar com outro"
        variant="secondary"
        icon={<CompareIcon color={c.secondary} />}
        onPress={() => {
          dispatch({ type: 'addToCompare', id: productId });
          onCompare();
        }}
        testID="product-compare"
      />
      <AppText variant="small" color={c.textMuted}>
        {product.edited || product.source === 'manual'
          ? 'Dados digitados ou corrigidos por você.'
          : 'Dados da base aberta Open Food Facts, preenchida por voluntários. Confira com a embalagem.'}
      </AppText>
    </Screen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const { c } = useTheme();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10, borderBottomWidth: 1, borderBottomColor: c.border, paddingVertical: 6 }}>
      <AppText>{label}</AppText>
      <AppText bold>{value}</AppText>
    </View>
  );
}
