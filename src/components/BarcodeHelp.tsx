import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';
import { AppText, Card } from './ui';
import { Mascot } from './Mascot';

// Mostra onde fica o número do código de barras na embalagem.

const BARS = [3, 1, 1, 2, 1, 3, 2, 1, 1, 1, 3, 1, 2, 2, 1, 1, 3, 1, 1, 2, 1, 1, 2, 3, 1, 1, 1, 2, 1, 3, 2, 1, 1, 1, 2, 1];

function BarcodeDrawing() {
  const { c } = useTheme();
  let x = 24;
  const bars: React.ReactElement[] = [];
  BARS.forEach((w, i) => {
    if (i % 2 === 0) bars.push(<Rect key={i} x={x} y={18} width={w * 2.4} height={70} fill="#2E2538" />);
    x += w * 2.4 + 1.2;
  });
  return (
    <Svg width="100%" height={170} viewBox="0 0 260 170" accessible={false}>
      {/* etiqueta branca, como na embalagem */}
      <Rect x={10} y={8} width={240} height={120} rx={8} fill="#FFFFFF" stroke={c.border} strokeWidth={2} />
      {bars}
      <SvgText x={130} y={112} fontSize={20} fontWeight="700" fill="#2E2538" textAnchor="middle" letterSpacing={1.5}>
        7 891234 567895
      </SvgText>
      {/* destaque nos números */}
      <Rect x={22} y={92} width={216} height={28} rx={8} fill="none" stroke={c.warning} strokeWidth={3} />
      <Path d="M130 124 L130 150 M122 142 L130 152 L138 142" stroke={c.warning} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 130 138)" />
      <SvgText x={130} y={166} fontSize={14} fontWeight="700" fill={c.warning} textAnchor="middle">
        Digite estes números
      </SvgText>
    </Svg>
  );
}

export function BarcodeHelp() {
  const { c } = useTheme();
  return (
    <Card tone="surface" style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Mascot size={56} mood="wink" />
        <AppText variant="heading" style={{ flex: 1 }}>Onde fica o código?</AppText>
      </View>
      <BarcodeDrawing />
      <View
        accessible
        accessibilityLabel="O código fica embaixo das barrinhas pretas, geralmente no verso ou na lateral da embalagem. São os números escritos logo abaixo das barras. Nos produtos do Brasil costumam ser 13 números, começando com 789 ou 790. Digite todos, sem espaços."
        style={{ gap: 6 }}
      >
        <AppText>1. Procure as barrinhas pretas, geralmente no verso ou na lateral da embalagem.</AppText>
        <AppText>2. Os números ficam logo embaixo das barras.</AppText>
        <AppText>3. Nos produtos do Brasil costumam ser <AppText bold>13 números</AppText>, começando com <AppText bold>789</AppText> ou <AppText bold>790</AppText>.</AppText>
        <AppText>4. Digite todos. Os espaços não precisam.</AppText>
      </View>
      <AppText variant="small" color={c.textMuted}>
        Não é o código do preço da etiqueta do mercado, nem a data de validade.
      </AppText>
    </Card>
  );
}
