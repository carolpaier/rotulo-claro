import { contrast, dark, light, Palette } from '../src/theme/colors';

// Garante contraste mínimo de 4,5:1 (WCAG AA) nos dois temas.
const pairs = (p: Palette): [string, string, string][] => [
  ['texto/fundo', p.text, p.background],
  ['texto/superfície', p.text, p.surface],
  ['texto/menta', p.text, p.surfaceAlt],
  ['texto/rosa', p.text, p.accentSoft],
  ['texto secundário/fundo', p.textMuted, p.background],
  ['texto secundário/superfície', p.textMuted, p.surface],
  ['texto secundário/menta', p.textMuted, p.surfaceAlt],
  ['botão', p.onPrimary, p.primary],
  ['botão secundário/superfície', p.secondary, p.surface],
  ['botão secundário/fundo', p.secondary, p.background],
  ['alerta', p.warning, p.warningSoft],
  ['alerta/superfície', p.warning, p.surface],
  ['estrela/superfície', p.star, p.surface],
  ['aba inativa', p.tabInactive, p.surface],
];

describe.each([
  ['claro', light],
  ['escuro', dark],
])('tema %s', (_name, palette) => {
  test.each(pairs(palette))('%s tem contraste AA', (_label, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
