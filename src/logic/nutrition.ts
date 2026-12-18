import { Nutrients, Product } from './types';

/** Aproximação usada em educação nutricional: 1 colher de chá de açúcar ≈ 4 g. */
export const GRAMS_PER_TEASPOON = 4;

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Converte gramas de carboidrato em colheres de chá de açúcar, arredondando para meia colher. */
export function toTeaspoons(grams: number): number {
  if (!Number.isFinite(grams) || grams <= 0) return 0;
  return Math.round((grams / GRAMS_PER_TEASPOON) * 2) / 2;
}

export function formatTeaspoons(grams: number): string {
  const t = toTeaspoons(grams);
  if (t === 0) return 'menos de meia colher de chá';
  const n = Number.isInteger(t) ? String(t) : String(t).replace('.', ',');
  return t === 1 ? '1 colher de chá' : `${n} colheres de chá`;
}

export function formatGrams(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return 'não informado';
  return `${String(round1(n)).replace('.', ',')} g`;
}

/** Valores para uma quantidade qualquer, a partir dos valores por 100 g. */
export function nutrientsFor(per100g: Nutrients, grams: number): Nutrients {
  const f = (v: number | null) => (v === null ? null : round1((v * grams) / 100));
  return {
    carbs: f(per100g.carbs),
    sugars: f(per100g.sugars),
    addedSugars: f(per100g.addedSugars),
    fiber: f(per100g.fiber),
    protein: f(per100g.protein),
  };
}

/** Converte valores de uma porção para valores por 100 g. */
export function per100FromServing(perServing: Nutrients, servingGrams: number): Nutrients {
  if (!(servingGrams > 0)) throw new Error('Porção precisa ser maior que zero');
  const f = (v: number | null) => (v === null ? null : round1((v * 100) / servingGrams));
  return {
    carbs: f(perServing.carbs),
    sugars: f(perServing.sugars),
    addedSugars: f(perServing.addedSugars),
    fiber: f(perServing.fiber),
    protein: f(perServing.protein),
  };
}

/** Porção padrão para mostrar: a da embalagem, ou 100 g se ela não informa. */
export function defaultPortion(p: Product): number {
  return p.servingGrams && p.servingGrams > 0 ? p.servingGrams : 100;
}

/** Aceita "12,5" ou "12.5"; devolve null para vazio ou inválido. */
export function parseNumber(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (t === '') return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** Frase curta para leitura em voz alta. */
export function spokenSummary(p: Product, grams: number): string {
  const n = nutrientsFor(p.per100g, grams);
  const parts = [`${p.name}.`, `Em ${String(round1(grams)).replace('.', ',')} gramas`];
  if (n.carbs !== null) {
    parts.push(
      `tem ${formatGrams(n.carbs)} de carboidrato, que o corpo transforma em glicose. Isso equivale a mais ou menos ${formatTeaspoons(n.carbs)} de açúcar.`
    );
  } else {
    parts.push('o rótulo não informa o carboidrato.');
  }
  if (n.fiber !== null) parts.push(`Fibras: ${formatGrams(n.fiber)}.`);
  return parts.join(' ').replace(/ g\b/g, ' gramas');
}

/** Plural simples em português para nomes de unidade (bala → balas, pão → pães). */
export function pluralize(word: string): string {
  const w = word.trim();
  if (!w) return w;
  const lower = w.toLowerCase();
  const irregular: Record<string, string> = { pão: 'pães', mão: 'mãos', grão: 'grãos', limão: 'limões', melão: 'melões' };
  if (irregular[lower]) return irregular[lower];
  if (lower.endsWith('ão')) return w.slice(0, -2) + 'ões';
  if (/[aeiouáéíóúâêô]$/.test(lower)) return w + 's';
  if (/[rzs]$/.test(lower)) return w + 'es';
  if (lower.endsWith('l')) return w.slice(0, -1) + 'is';
  if (lower.endsWith('m')) return w.slice(0, -1) + 'ns';
  return w + 's';
}

export function unitsText(count: number, unitName: string): string {
  const n = String(round1(count)).replace('.', ',');
  return `${n} ${count === 1 ? unitName : pluralize(unitName)}`;
}

const NOT_UNITS = /^(g|gr|grs|gramas?|ml|mililitros?|kg|l|litros?|kcal|kj|cal|mg|porç(ão|ões)|por[cç]ao)$/i;
const WORD_NUMBERS: Record<string, number> = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, três: 3, quatro: 4, cinco: 5, seis: 6 };

/**
 * Tenta achar as unidades no texto da porção do rótulo.
 * "20 g (4 unidades)" → {count: 4, name: "unidade"}; "1 fatia (25 g)" → {count: 1, name: "fatia"}.
 */
export function parseServingUnits(label: string | null | undefined): { count: number; name: string } | null {
  if (!label) return null;
  const re = /(\d+(?:[.,]\d+)?|um|uma|dois|duas|tr[eê]s|quatro|cinco|seis)\s+([a-zà-ú]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(label))) {
    const raw = m[1].toLowerCase();
    const count = WORD_NUMBERS[raw] ?? Number(raw.replace(',', '.'));
    const word = m[2].toLowerCase();
    if (!Number.isFinite(count) || count <= 0 || NOT_UNITS.test(word)) continue;
    return { count, name: singularize(word) };
  }
  return null;
}

function singularize(word: string): string {
  if (word.endsWith('ões') || word.endsWith('ães')) return word.slice(0, -3) + 'ão';
  if (word.endsWith('eis')) return word.slice(0, -3) + 'el';
  if (word.endsWith('res') || word.endsWith('zes')) return word.slice(0, -2);
  if (word.endsWith('s')) return word.slice(0, -1);
  return word;
}

/** Peso de uma unidade (ex.: 1 bala = 5 g), se a porção informa unidades. */
export function gramsPerUnit(p: Product): number | null {
  if (!p.servingGrams || !p.servingUnits || p.servingUnits <= 0) return null;
  return p.servingGrams / p.servingUnits;
}
