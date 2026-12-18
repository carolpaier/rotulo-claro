import React from 'react';
import { View } from 'react-native';
import { AppText, Card, Screen } from '../components/ui';
import { useTheme } from '../theme/ThemeContext';
import privacy from '../content/privacy.json';

// Política de privacidade. O mesmo texto gera a página web privacidade.html (scripts/pwa.js).

type Section = { heading: string; paragraphs?: string[]; items?: string[] };

export function PrivacyScreen() {
  const { c } = useTheme();
  return (
    <Screen testID="privacy-screen">
      <AppText variant="title">{privacy.title}</AppText>
      <AppText variant="small" color={c.textMuted}>Atualizada em {privacy.updated}</AppText>
      <AppText>{privacy.intro}</AppText>
      {(privacy.sections as Section[]).map((s) => (
        <Card key={s.heading}>
          <AppText variant="heading">{s.heading}</AppText>
          {s.paragraphs?.map((p) => <AppText key={p}>{p}</AppText>)}
          {s.items ? (
            <View accessibilityRole="list" style={{ gap: 6 }}>
              {s.items.map((it) => (
                <View key={it} style={{ flexDirection: 'row', gap: 8 }}>
                  <AppText accessibilityElementsHidden importantForAccessibility="no">•</AppText>
                  <AppText style={{ flex: 1 }}>{it}</AppText>
                </View>
              ))}
            </View>
          ) : null}
        </Card>
      ))}
    </Screen>
  );
}
