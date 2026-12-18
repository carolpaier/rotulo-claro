// Tipos centrais do Rótulo Claro.

/** Valores nutricionais em gramas. `null` = o rótulo não informa. */
export interface Nutrients {
  carbs: number | null;
  sugars: number | null;
  addedSugars: number | null;
  fiber: number | null;
  protein: number | null;
}

export type ProductSource = 'openfoodfacts' | 'manual';

export interface Product {
  /** Código de barras quando existe; senão um id gerado ("manual-..."). */
  id: string;
  barcode: string | null;
  name: string;
  brand: string | null;
  /** Valores a cada 100 g (ou 100 ml). Base para todas as contas. */
  per100g: Nutrients;
  /** Porção indicada na embalagem, em gramas (ou ml). */
  servingGrams: number | null;
  /** Texto da porção como aparece no rótulo, ex.: "1 fatia (25 g)". */
  servingLabel: string | null;
  /** Quantas unidades tem na porção, ex.: 4 (balas). */
  servingUnits: number | null;
  /** Nome da unidade no singular, ex.: "bala". */
  unitName: string | null;
  /** Foto da tabela nutricional guardada no celular. */
  photoUri: string | null;
  /** A pessoa corrigiu ou completou os dados. */
  edited: boolean;
  ingredientsText: string | null;
  /** Frases e selos da embalagem (ex.: "sem adição de açúcares"). */
  labels: string[];
  source: ProductSource;
  /** Preço pago, informado pela pessoa (opcional). */
  price: number | null;
  savedAt: string;
}

export interface DiaryEntry {
  id: string;
  productId: string;
  productName: string;
  grams: number;
  carbs: number | null;
  sugars: number | null;
  /** Data e hora ISO. */
  at: string;
}

/** Código guardado para consultar depois (ex.: internet lenta no mercado). */
export interface PendingScan {
  code: string;
  at: string;
  /** 'not-found' = a base não conhece; a pessoa pode digitar a tabela. */
  status: 'waiting' | 'not-found';
}

export type ThemeMode = 'system' | 'light' | 'dark';

export interface Settings {
  themeMode: ThemeMode;
  /** Índice em FONT_SCALES. */
  fontLevel: number;
}

export interface AppData {
  userName: string | null;
  products: Record<string, Product>;
  /** Ids dos produtos na ordem em que foram vistos (mais recente primeiro). */
  recentIds: string[];
  /** Produtos que a pessoa salvou para acesso rápido. */
  favorites: string[];
  compare: [string | null, string | null];
  diary: DiaryEntry[];
  settings: Settings;
  /** Mostrar a apresentação guiada ao abrir o app. */
  showTourOnOpen: boolean;
  /** Dicas de tela que a pessoa marcou como "não mostrar mais". */
  dismissedTips: string[];
  /** Códigos guardados para consultar depois, em lote. */
  pending: PendingScan[];
}

/** Quantos produtos não favoritos ficam no histórico. */
export const MAX_RECENT = 15;

export const FONT_SCALES = [0.9, 1, 1.15, 1.3, 1.5] as const;
export const DEFAULT_FONT_LEVEL = 1;

export const emptyNutrients = (): Nutrients => ({
  carbs: null,
  sugars: null,
  addedSugars: null,
  fiber: null,
  protein: null,
});

export const initialData = (): AppData => ({
  userName: null,
  products: {},
  recentIds: [],
  favorites: [],
  compare: [null, null],
  diary: [],
  settings: { themeMode: 'system', fontLevel: DEFAULT_FONT_LEVEL },
  showTourOnOpen: true,
  dismissedTips: [],
  pending: [],
});
