import { Nutrients, Product } from './types';
import { parseServingUnits, per100FromServing } from './nutrition';

// Busca produtos na base aberta Open Food Facts.
// Documentação: https://openfoodfacts.github.io/openfoodfacts-server/api/

const FIELDS = [
  'code',
  'product_name_pt',
  'product_name',
  'generic_name_pt',
  'brands',
  'nutriments',
  'serving_size',
  'serving_quantity',
  'ingredients_text_pt',
  'ingredients_text',
  'labels',
  'labels_tags',
].join(',');

export const OFF_BASE_URL = 'https://world.openfoodfacts.org/api/v2/product/';

export type LookupResult =
  | { status: 'found'; product: Product }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : Number(String(v).replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function readNutrients(n: Record<string, unknown>, suffix: '_100g' | '_serving'): Nutrients {
  return {
    carbs: num(n[`carbohydrates${suffix}`]),
    sugars: num(n[`sugars${suffix}`]),
    addedSugars: num(n[`added-sugars${suffix}`]),
    fiber: num(n[`fiber${suffix}`]),
    protein: num(n[`proteins${suffix}`]),
  };
}

const hasAny = (n: Nutrients) => Object.values(n).some((v) => v !== null);

/** Só dígitos, entre 8 e 14 (EAN-8, UPC, EAN-13, GTIN-14). */
export function isValidBarcode(code: string): boolean {
  return /^\d{8,14}$/.test(code.trim());
}

/** Converte a resposta da API no nosso formato. Exportada para testes. */
export function parseOffResponse(json: any, barcode: string, now = new Date()): LookupResult {
  if (!json || json.status !== 1 || !json.product) return { status: 'not-found' };
  const p = json.product;
  const nutr: Record<string, unknown> = p.nutriments ?? {};
  const servingGrams = num(p.serving_quantity);

  let per100g = readNutrients(nutr, '_100g');
  if (!hasAny(per100g) && servingGrams) {
    const perServing = readNutrients(nutr, '_serving');
    if (hasAny(perServing)) per100g = per100FromServing(perServing, servingGrams);
  }

  const name =
    (p.product_name_pt || p.product_name || p.generic_name_pt || '').toString().trim() || 'Produto sem nome';
  const labels: string[] = [
    ...(typeof p.labels === 'string' ? p.labels.split(',') : []),
    ...(Array.isArray(p.labels_tags) ? p.labels_tags : []),
  ]
    .map((s: string) => s.trim())
    .filter(Boolean);

  const units = parseServingUnits(p.serving_size ? String(p.serving_size) : null);

  return {
    status: 'found',
    product: {
      id: barcode,
      barcode,
      name,
      brand: p.brands ? String(p.brands).split(',')[0].trim() : null,
      per100g,
      servingGrams: servingGrams && servingGrams > 0 ? servingGrams : null,
      servingLabel: p.serving_size ? String(p.serving_size) : null,
      servingUnits: units?.count ?? null,
      unitName: units?.name ?? null,
      photoUri: null,
      edited: false,
      ingredientsText: (p.ingredients_text_pt || p.ingredients_text || null) as string | null,
      labels,
      source: 'openfoodfacts',
      price: null,
      savedAt: now.toISOString(),
    },
  };
}

/** No navegador, um cabeçalho próprio faria o pedido ser bloqueado (CORS); por isso só no celular. */
export const LOOKUP_TIMEOUT_MS = 15_000;

export async function lookupBarcode(
  barcode: string,
  fetchImpl: typeof fetch = fetch,
  isWeb = typeof document !== 'undefined',
  timeoutMs = LOOKUP_TIMEOUT_MS
): Promise<LookupResult> {
  const code = barcode.trim();
  if (!isValidBarcode(code)) return { status: 'error', message: 'Código inválido. Ele deve ter de 8 a 14 números.' };
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      controller?.abort();
      reject(new Error('timeout'));
    }, timeoutMs);
  });
  try {
    const url = `${OFF_BASE_URL}${code}.json?fields=${FIELDS}`;
    const init: RequestInit = { signal: controller?.signal };
    if (!isWeb) init.headers = { 'User-Agent': 'RotuloClaro/1.0 (app educativo)' };
    const res = await Promise.race([fetchImpl(url, init), timeout]);
    if (res.status === 404) return { status: 'not-found' };
    if (!res.ok) return { status: 'error', message: 'A base de produtos não respondeu. Tente de novo daqui a pouco.' };
    return parseOffResponse(await res.json(), code);
  } catch {
    if (timedOut) return { status: 'error', message: 'A busca está demorando muito. Você pode guardar o código e consultar depois.' };
    return { status: 'error', message: 'Sem conexão com a internet. Você pode guardar o código e consultar depois.' };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Consulta vários códigos guardados, um de cada vez (para não sobrecarregar a base).
 * Para no primeiro erro de conexão: sem internet, não adianta tentar os outros.
 */
export async function lookupMany(
  codes: string[],
  onResult: (code: string, result: LookupResult) => void,
  lookup: (code: string) => Promise<LookupResult> = (c) => lookupBarcode(c)
): Promise<'done' | 'stopped'> {
  for (const code of codes) {
    const r = await lookup(code);
    onResult(code, r);
    if (r.status === 'error') return 'stopped';
  }
  return 'done';
}
