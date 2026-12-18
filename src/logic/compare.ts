import { Product } from './types';
import { formatGrams, round1 } from './nutrition';

export interface ComparisonResult {
  /** Frase principal sobre carboidrato. */
  carbs: string;
  /** Frase sobre preço, se os dois preços foram informados. */
  price: string | null;
  /** Conclusão juntando as duas. */
  verdict: string | null;
}

const brl = (n: number) => `R$ ${n.toFixed(2).replace('.', ',')}`;

/** Diferença pequena demais para importar: menos de 2 g ou menos de 15% a cada 100 g. */
export function isSimilar(a: number, b: number): boolean {
  const diff = Math.abs(a - b);
  const base = Math.max(a, b);
  return diff < 2 || (base > 0 && diff / base < 0.15);
}

export function compareProducts(a: Product, b: Product): ComparisonResult {
  const ca = a.per100g.carbs;
  const cb = b.per100g.carbs;

  if (ca === null || cb === null) {
    return {
      carbs: 'Não dá para comparar o carboidrato: um dos rótulos não informa.',
      price: priceSentence(a, b),
      verdict: null,
    };
  }

  const similar = isSimilar(ca, cb);
  const lower = ca <= cb ? a : b;
  const diff = round1(Math.abs(ca - cb));
  const carbs = similar
    ? `Os dois têm quase a mesma quantidade de carboidrato (${formatGrams(ca)} e ${formatGrams(cb)} a cada 100 g).`
    : `“${lower.name}” tem ${formatGrams(diff)} a menos de carboidrato a cada 100 g.`;

  const price = priceSentence(a, b);
  let verdict: string | null = null;
  if (a.price !== null && b.price !== null && a.price !== b.price) {
    const expensive = a.price > b.price ? a : b;
    if (similar) {
      verdict = `Pagar mais por “${expensive.name}” quase não muda o carboidrato.`;
    } else if (expensive.id === lower.id) {
      verdict = `“${expensive.name}” custa mais, mas tem menos carboidrato.`;
    } else {
      verdict = `“${expensive.name}” custa mais e ainda tem mais carboidrato.`;
    }
  }
  return { carbs, price, verdict };
}

function priceSentence(a: Product, b: Product): string | null {
  if (a.price === null || b.price === null) return null;
  if (a.price === b.price) return 'Os dois custam o mesmo.';
  const expensive = a.price > b.price ? a : b;
  return `“${expensive.name}” custa ${brl(Math.abs(a.price - b.price))} a mais.`;
}
