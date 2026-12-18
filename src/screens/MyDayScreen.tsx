import React from 'react';
import { View } from 'react-native';
import { confirmAction } from '../platform/dialogs';
import { useAppState } from '../state/AppState';
import { AppText, Button, Card, MascotSays, Screen, Tip } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import { entriesOfDay, formatTime, previousDays, totalOf } from '../logic/diary';
import { formatGrams, formatTeaspoons } from '../logic/nutrition';

export function MyDayScreen() {
  const { data, dispatch } = useAppState();
  const { c } = useTheme();
  const now = new Date();
  const today = entriesOfDay(data.diary, now);
  const total = totalOf(today);
  const prev = previousDays(data.diary, now);

  const remove = async (id: string, name: string) => {
    if (await confirmAction('Tirar do Meu dia?', name, 'Tirar', true)) dispatch({ type: 'removeDiary', id });
  };

  return (
    <Screen testID="myday-screen">
      <Tip id="myday" text="Tudo o que você marcar com “Comi isso” aparece aqui. A meta de carboidrato do dia quem define é o seu médico." />
      <Card tone="mint">
        <AppText variant="small" color={c.textMuted}>Hoje</AppText>
        <AppText variant="big" testID="myday-total">{formatGrams(total.carbs)}</AppText>
        <AppText>de carboidrato, ≈ {formatTeaspoons(total.carbs)} de açúcar no corpo</AppText>
        {total.unknown > 0 ? (
          <AppText variant="small" color={c.textMuted}>
            {total.unknown === 1 ? '1 item' : `${total.unknown} itens`} sem carboidrato informado não entra{total.unknown === 1 ? '' : 'm'} na conta.
          </AppText>
        ) : null}
      </Card>

      {today.length === 0 ? (
        <MascotSays mood="thinking">Nada anotado hoje. Abra um produto e toque em “Comi isso”.</MascotSays>
      ) : (
        <View style={{ gap: 10 }}>
          {today.map((e) => (
            <View
              key={e.id}
              style={{ backgroundColor: c.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: c.border, gap: 2 }}
              testID={`diary-${e.id}`}
            >
              <View accessible style={{ gap: 2 }}>
                <AppText variant="small" color={c.textMuted}>{formatTime(e.at)}</AppText>
                <AppText bold>{e.productName}</AppText>
                <AppText>
                  {formatGrams(e.grams)} · {e.carbs === null ? 'carboidrato não informado' : `${formatGrams(e.carbs)} de carboidrato`}
                </AppText>
              </View>
              <Button title="Tirar" variant="ghost" label={`Tirar ${e.productName} do Meu dia`} onPress={() => remove(e.id, e.productName)} testID={`diary-remove-${e.id}`} />
            </View>
          ))}
        </View>
      )}

      {prev.length > 0 ? (
        <Card>
          <AppText variant="heading">Dias anteriores</AppText>
          {prev.map((d) => (
            <View key={d.key} accessible style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8, paddingVertical: 6 }}>
              <AppText style={{ flex: 1 }}>{d.label}</AppText>
              <AppText bold>{formatGrams(d.total.carbs)}</AppText>
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
