import React, { useState } from 'react';
import { View } from 'react-native';
import { useAppState } from '../state/AppState';
import { AppText, Button, Card, Screen, SwitchRow } from '../components/ui';
import { Mascot, Mood } from '../components/Mascot';
import { useTheme } from '../theme/ThemeContext';
import { RootProps } from '../navigation/types';

// Apresentação guiada: o Cubinho explica cada parte do app.

const STEPS: { title: string; text: string; mood: Mood }[] = [
  {
    title: 'Oi, eu sou o Cubinho!',
    text: 'Eu sou um cubo de açúcar. Vou te ajudar a descobrir onde eu me escondo nos alimentos, até nos que não parecem doces.',
    mood: 'wink',
  },
  {
    title: 'Início: ler o rótulo',
    text: 'Aponte a câmera para o código de barras da embalagem. Eu mostro quanto daquele alimento vira açúcar no corpo, em colheres de chá.',
    mood: 'happy',
  },
  {
    title: 'Quase tudo vira açúcar',
    text: 'Pão, arroz, biscoito e fruta também viram açúcar na digestão. Por isso eu olho o carboidrato, não só a palavra "açúcar".',
    mood: 'surprised',
  },
  {
    title: 'Favoritos',
    text: 'Gostou de um produto e compra sempre? Toque na estrela para salvar. O que você só consultou no mercado sai sozinho do histórico.',
    mood: 'happy',
  },
  {
    title: 'Comparar',
    text: 'Coloque dois produtos lado a lado, com o preço. Eu digo se pagar mais pela versão "saudável" muda alguma coisa.',
    mood: 'thinking',
  },
  {
    title: 'Meu dia',
    text: 'Toque em "Comi isso" e eu anoto. No fim do dia você vê tudo o que comeu e o total de carboidrato.',
    mood: 'happy',
  },
  {
    title: 'Mais',
    text: 'Lá estão as explicações das frases da embalagem, o tamanho da letra, o tema escuro e a cópia de segurança dos seus dados.',
    mood: 'wink',
  },
];

export function TourScreen({ navigation }: RootProps<'Tour'>) {
  const { data, dispatch } = useAppState();
  const { c } = useTheme();
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;
  const close = () => (navigation.canGoBack() ? navigation.goBack() : navigation.replace('Tabs'));

  return (
    <Screen testID="tour-screen">
      <AppText variant="small" color={c.textMuted} center accessibilityLiveRegion="polite">
        Passo {i + 1} de {STEPS.length}
      </AppText>
      <View style={{ alignItems: 'center' }}>
        <Mascot size={160} mood={step.mood} />
      </View>
      <Card tone="pink">
        <AppText variant="title">{step.title}</AppText>
        <AppText>{step.text}</AppText>
      </Card>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {i > 0 ? (
          <View style={{ flex: 1 }}>
            <Button title="Voltar" variant="secondary" onPress={() => setI(i - 1)} testID="tour-back" />
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <Button title={last ? 'Começar' : 'Próximo'} onPress={last ? close : () => setI(i + 1)} testID="tour-next" />
        </View>
      </View>
      {!last ? <Button title="Pular apresentação" variant="ghost" onPress={close} testID="tour-skip" /> : null}
      <SwitchRow
        label="Não mostrar mais ao abrir o app"
        value={!data.showTourOnOpen}
        onValueChange={(v) => dispatch({ type: 'setShowTour', value: !v })}
        testID="tour-dont-show"
      />
      <AppText variant="small" color={c.textMuted}>
        Para ver de novo: Mais › Ver apresentação.
      </AppText>
    </Screen>
  );
}
