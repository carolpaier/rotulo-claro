import React, { useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppState } from '../state/AppState';
import { useTheme } from '../theme/ThemeContext';
import { RootNav } from '../navigation/types';
import { lookupMany } from '../logic/openFoodFacts';
import { AppText, Button, Card } from './ui';

// Códigos guardados no mercado para consultar depois, todos de uma vez.

export function PendingCard() {
  const { data, dispatch } = useAppState();
  const { c } = useTheme();
  const nav = useNavigation<RootNav>();
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const waiting = data.pending.filter((p) => p.status === 'waiting');
  const notFound = data.pending.filter((p) => p.status === 'not-found');
  if (data.pending.length === 0) return null;

  const runAll = async () => {
    setRunning(true);
    let done = 0;
    let found = 0;
    const total = waiting.length;
    setProgress(`Consultando 0 de ${total}…`);
    const result = await lookupMany(
      waiting.map((p) => p.code),
      (code, r) => {
        done++;
        if (r.status === 'found') {
          found++;
          dispatch({ type: 'viewProduct', product: r.product });
        } else if (r.status === 'not-found') {
          dispatch({ type: 'markPendingNotFound', code });
        }
        setProgress(`Consultando ${done} de ${total}…`);
      }
    );
    setRunning(false);
    setProgress(
      result === 'stopped'
        ? done - 1 === 0
          ? 'A conexão falhou. Os códigos continuam guardados: tente de novo quando a internet estiver melhor.'
          : `Consultei ${done - 1} de ${total} antes de a conexão falhar. Os que faltam continuam guardados: tente de novo quando a internet estiver melhor.`
        : `Pronto! ${found} de ${total} encontrados. Eles estão em “Últimos consultados”.`
    );
  };

  return (
    <Card tone="pink">
      <AppText variant="heading">Para consultar depois</AppText>
      {waiting.length > 0 ? (
        <>
          <AppText>
            {waiting.length === 1 ? '1 código guardado.' : `${waiting.length} códigos guardados.`}
          </AppText>
          <Button
            title={running ? 'Consultando…' : 'Consultar agora'}
            onPress={runAll}
            disabled={running}
            hint="Busca todos os códigos guardados, um de cada vez"
            testID="pending-run"
          />
        </>
      ) : null}
      {progress ? (
        <AppText color={c.textMuted} accessibilityLiveRegion="polite" testID="pending-progress">
          {progress}
        </AppText>
      ) : null}
      {notFound.length > 0 ? (
        <View style={{ gap: 8 }}>
          <AppText bold>Não encontrados na base ({notFound.length})</AppText>
          <AppText variant="small" color={c.textMuted}>
            Digite a tabela da embalagem para estes, ou tire da lista.
          </AppText>
          {notFound.map((p) => (
            <View key={p.code} style={{ gap: 6, borderTopWidth: 1, borderTopColor: c.border, paddingTop: 8 }}>
              <AppText>{p.code}</AppText>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Button title="Digitar a tabela" variant="secondary" label={`Digitar a tabela do código ${p.code}`} onPress={() => nav.navigate('ManualEntry', { barcode: p.code })} testID={`pending-manual-${p.code}`} />
                </View>
                <View style={{ flex: 1 }}>
                  <Button title="Tirar" variant="ghost" label={`Tirar o código ${p.code} da lista`} onPress={() => dispatch({ type: 'removePending', code: p.code })} testID={`pending-remove-${p.code}`} />
                </View>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  );
}
