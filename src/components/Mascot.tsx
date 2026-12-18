import React from 'react';
import Svg, { Circle, Ellipse, Path, G } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';

// Cubinho: o mascote do Rótulo Claro, um cubo de açúcar fofo.
// É decorativo: o texto ao lado dele é que carrega a informação.

export type Mood = 'happy' | 'thinking' | 'surprised' | 'wink';

export function Mascot({ size = 96, mood = 'happy' }: { size?: number; mood?: Mood }) {
  const { c } = useTheme();
  const line = c.cubeLine;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" accessible={false} importantForAccessibility="no-hide-descendants">
      {/* sombra */}
      <Ellipse cx="60" cy="110" rx="34" ry="6" fill={line} opacity={0.15} />
      {/* lateral direita */}
      <Path d="M86 38 L104 26 L104 82 L86 98 Z" fill={c.cubeSide} stroke={line} strokeWidth={3} strokeLinejoin="round" />
      {/* topo */}
      <Path d="M20 38 L40 24 L104 26 L86 38 Z" fill={c.cubeTop} stroke={line} strokeWidth={3} strokeLinejoin="round" />
      {/* frente arredondada */}
      <Path
        d="M28 38 H78 Q86 38 86 46 V90 Q86 98 78 98 H28 Q20 98 20 90 V46 Q20 38 28 38 Z"
        fill={c.cubeFront}
        stroke={line}
        strokeWidth={3}
      />
      {/* grãozinhos de açúcar */}
      <G fill={line} opacity={0.18}>
        <Circle cx="32" cy="50" r="1.6" />
        <Circle cx="74" cy="52" r="1.6" />
        <Circle cx="30" cy="86" r="1.6" />
        <Circle cx="76" cy="88" r="1.6" />
        <Circle cx="60" cy="32" r="1.4" />
        <Circle cx="95" cy="55" r="1.4" />
      </G>
      {/* bochechas */}
      <Ellipse cx="34" cy="76" rx="7" ry="4.5" fill={c.blush} opacity={0.8} />
      <Ellipse cx="72" cy="76" rx="7" ry="4.5" fill={c.blush} opacity={0.8} />
      {/* olhos */}
      {mood === 'wink' ? (
        <>
          <Circle cx="40" cy="64" r="5" fill={line} />
          <Circle cx="41.8" cy="62.2" r="1.6" fill="#fff" />
          <Path d="M61 64 Q66 60 71 64" stroke={line} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <Circle cx="40" cy="64" r={mood === 'surprised' ? 6 : 5} fill={line} />
          <Circle cx="66" cy="64" r={mood === 'surprised' ? 6 : 5} fill={line} />
          <Circle cx="41.8" cy="62.2" r="1.6" fill="#fff" />
          <Circle cx="67.8" cy="62.2" r="1.6" fill="#fff" />
        </>
      )}
      {/* boca */}
      {mood === 'surprised' ? (
        <Ellipse cx="53" cy="80" rx="4" ry="5" fill={line} />
      ) : mood === 'thinking' ? (
        <Path d="M48 80 Q54 83 60 79" stroke={line} strokeWidth={3} fill="none" strokeLinecap="round" />
      ) : (
        <Path d="M46 78 Q53 86 60 78" stroke={line} strokeWidth={3} fill="none" strokeLinecap="round" />
      )}
      {/* bracinho acenando */}
      {mood !== 'thinking' && (
        <Path d="M20 70 Q8 64 10 52" stroke={line} strokeWidth={3} fill="none" strokeLinecap="round" />
      )}
      {mood === 'thinking' && <Path d="M86 80 Q98 86 94 98" stroke={line} strokeWidth={3} fill="none" strokeLinecap="round" />}
    </Svg>
  );
}
