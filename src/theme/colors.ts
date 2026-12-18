// Paletas do Rótulo Claro.
// Pastéis nas superfícies; textos e botões em tons fortes para manter contraste
// de pelo menos 4,5:1 (WCAG AA). Teste: npm test (theme.test.ts).

export interface Palette {
  dark: boolean;
  background: string;
  surface: string;
  surfaceAlt: string; // cartões em menta
  accentSoft: string; // fundo rosa suave
  text: string;
  textMuted: string;
  primary: string; // botão principal
  onPrimary: string;
  secondary: string; // botão secundário (contorno e texto)
  border: string;
  warning: string; // texto de alerta (ingredientes que viram açúcar)
  warningSoft: string;
  star: string;
  tabInactive: string;
  // Mascote
  cubeTop: string;
  cubeFront: string;
  cubeSide: string;
  cubeLine: string;
  blush: string;
}

export const light: Palette = {
  dark: false,
  background: '#FFF8F2',
  surface: '#FFFFFF',
  surfaceAlt: '#E3F5EE',
  accentSoft: '#FFE6EE',
  text: '#2E2538',
  textMuted: '#5C5368',
  primary: '#1E6F63',
  onPrimary: '#FFFFFF',
  secondary: '#1E6F63',
  border: '#E6DCE8',
  warning: '#A33A22',
  warningSoft: '#FFEDE6',
  star: '#9A5A00',
  tabInactive: '#6A6175',
  cubeTop: '#FFFFFF',
  cubeFront: '#FBF4FF',
  cubeSide: '#EADFF5',
  cubeLine: '#6E5A86',
  blush: '#FF9DB8',
};

export const dark: Palette = {
  dark: true,
  background: '#18151F',
  surface: '#24202D',
  surfaceAlt: '#1D3330',
  accentSoft: '#3A2431',
  text: '#F4EFF8',
  textMuted: '#C9C0D4',
  primary: '#7FDCC9',
  onPrimary: '#10231F',
  secondary: '#7FDCC9',
  border: '#3B3547',
  warning: '#FFAE96',
  warningSoft: '#3A2522',
  star: '#FFC857',
  tabInactive: '#B3AABF',
  cubeTop: '#FFFFFF',
  cubeFront: '#F3ECFA',
  cubeSide: '#D9CCE8',
  cubeLine: '#4A3A5E',
  blush: '#FF9DB8',
};

/** Contraste WCAG entre duas cores hex. */
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
