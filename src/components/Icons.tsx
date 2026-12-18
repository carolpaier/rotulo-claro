import React from 'react';
import Svg, { Path, Rect, Circle } from 'react-native-svg';

// Ícones simples, desenhados à mão. Todos decorativos (o texto ao lado descreve a ação).

type P = { color: string; size?: number; filled?: boolean };
const common = (size: number) => ({ width: size, height: size, viewBox: '0 0 24 24', accessible: false as const });

export const ScanIcon = ({ color, size = 26 }: P) => (
  <Svg {...common(size)}>
    <Path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" />
    <Path d="M8 8v8M11 8v8M14 8v8M17 8v8" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

export const StarIcon = ({ color, size = 26, filled }: P) => (
  <Svg {...common(size)}>
    <Path
      d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
      fill={filled ? color : 'none'}
    />
  </Svg>
);

export const CompareIcon = ({ color, size = 26 }: P) => (
  <Svg {...common(size)}>
    <Rect x="3" y="5" width="7" height="14" rx="2" stroke={color} strokeWidth={2} fill="none" />
    <Rect x="14" y="9" width="7" height="10" rx="2" stroke={color} strokeWidth={2} fill="none" />
  </Svg>
);

export const DayIcon = ({ color, size = 26 }: P) => (
  <Svg {...common(size)}>
    <Rect x="4" y="5" width="16" height="15" rx="3" stroke={color} strokeWidth={2} fill="none" />
    <Path d="M4 10h16M9 3v4M15 3v4" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const MoreIcon = ({ color, size = 26 }: P) => (
  <Svg {...common(size)}>
    <Circle cx="5" cy="12" r="2" fill={color} />
    <Circle cx="12" cy="12" r="2" fill={color} />
    <Circle cx="19" cy="12" r="2" fill={color} />
  </Svg>
);

export const HomeIcon = ({ color, size = 26 }: P) => (
  <Svg {...common(size)}>
    <Path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" />
  </Svg>
);

export const SpeakerIcon = ({ color, size = 24 }: P) => (
  <Svg {...common(size)}>
    <Path d="M4 10v4h4l5 4V6L8 10z" stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" />
    <Path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" />
  </Svg>
);
