import { analyzeIngredients } from '../src/logic/ingredients';
import { detectClaims } from '../src/logic/claims';
import { formatTeaspoons, gramsPerUnit, nutrientsFor, parseNumber, parseServingUnits, per100FromServing, pluralize, toTeaspoons, spokenSummary, unitsText } from '../src/logic/nutrition';
import { isValidBarcode, lookupBarcode, lookupMany, parseOffResponse } from '../src/logic/openFoodFacts';
import { compareProducts, isSimilar } from '../src/logic/compare';
import { createBackup, parseBackup } from '../src/logic/backup';
import { entriesOfDay, previousDays, totalOf } from '../src/logic/diary';
import { prune, reducer } from '../src/logic/reducer';
import { mergeData } from '../src/logic/merge';
import { initialData, MAX_RECENT, Product } from '../src/logic/types';

const product = (id: string, carbs: number | null, price: number | null = null, extra: Partial<Product> = {}): Product => ({
  id,
  barcode: id,
  name: `Produto ${id}`,
  brand: null,
  per100g: { carbs, sugars: null, addedSugars: null, fiber: null, protein: null },
  servingGrams: 50,
  servingLabel: null,
  servingUnits: null,
  unitName: null,
  photoUri: null,
  edited: false,
  ingredientsText: null,
  labels: [],
  source: 'openfoodfacts',
  price,
  savedAt: '2026-12-14T12:00:00.000Z',
  ...extra,
});

describe('colheres de açúcar', () => {
  test('4 g = 1 colher, arredonda para meia colher', () => {
    expect(toTeaspoons(4)).toBe(1);
    expect(toTeaspoons(10)).toBe(2.5);
    expect(toTeaspoons(11)).toBe(3);
    expect(toTeaspoons(0)).toBe(0);
    expect(toTeaspoons(-3)).toBe(0);
  });
  test('texto em português', () => {
    expect(formatTeaspoons(4)).toBe('1 colher de chá');
    expect(formatTeaspoons(10)).toBe('2,5 colheres de chá');
    expect(formatTeaspoons(0.5)).toBe('menos de meia colher de chá');
  });
});

describe('contas de porção', () => {
  test('valores para uma quantidade', () => {
    const n = nutrientsFor({ carbs: 50, sugars: 10, addedSugars: null, fiber: 6, protein: 8 }, 30);
    expect(n).toEqual({ carbs: 15, sugars: 3, addedSugars: null, fiber: 1.8, protein: 2.4 });
  });
  test('converte porção para 100 g', () => {
    expect(per100FromServing({ carbs: 12, sugars: null, addedSugars: null, fiber: null, protein: 15 }, 200).carbs).toBe(6);
    expect(() => per100FromServing({ carbs: 1, sugars: null, addedSugars: null, fiber: null, protein: null }, 0)).toThrow();
  });
  test('lê números com vírgula', () => {
    expect(parseNumber('12,5')).toBe(12.5);
    expect(parseNumber(' 3 ')).toBe(3);
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('-2')).toBeNull();
  });
  test('resumo falado', () => {
    const s = spokenSummary(product('1', 50), 30);
    expect(s).toContain('15 gramas de carboidrato');
    expect(s).toContain('4 colheres de chá');
  });
});

describe('ingredientes que viram açúcar', () => {
  test('encontra açúcares com outros nomes e não conta duas vezes', () => {
    const r = analyzeIngredients('Leite desnatado, açúcar mascavo, maltodextrina, xarope de glicose, aroma, mel');
    expect(r.sugars).toEqual(['xarope de glicose', 'açúcar mascavo', 'maltodextrina', 'mel']);
  });
  test('encontra amidos', () => {
    const r = analyzeIngredients('Farinha de trigo integral, farinha de trigo enriquecida, amido de milho, sal');
    expect(r.starches).toEqual(['farinha de trigo integral', 'farinha de trigo', 'amido de milho']);
  });
  test('ignora frases de alegação e palavras parecidas', () => {
    const r = analyzeIngredients('Bebida sem adição de açúcar. Ingredientes: água, melancia, caramelo, mel');
    expect(r.sugars).toEqual(['mel']);
  });
  test('vazio', () => {
    expect(analyzeIngredients(null)).toEqual({ sugars: [], starches: [] });
  });
});

describe('frases da embalagem', () => {
  const ids = (t: string[]) => detectClaims(t).map((c) => c.id);
  test('sem adição x zero', () => {
    expect(ids(['Bebida proteica sem adição de açúcar'])).toEqual(['sem-adicao']);
    expect(ids(['Chocolate zero açúcar'])).toEqual(['zero']);
    expect(ids(['en:no-added-sugar'])).toEqual(['sem-adicao']);
  });
  test('integral, orgânico, diet, light', () => {
    expect(ids(['Pão de forma integral'])).toEqual(['integral']);
    expect(ids(['Açúcar orgânico cristal'])).toEqual(['organico']);
    expect(ids(['Gelatina diet'])).toEqual(['diet']);
    expect(ids(['Requeijão light'])).toEqual(['light']);
  });
  test('não detecta nada em texto comum', () => {
    expect(ids(['Biscoito de polvilho'])).toEqual([]);
  });
});

describe('Open Food Facts', () => {
  test('valida código de barras', () => {
    expect(isValidBarcode('7891000100103')).toBe(true);
    expect(isValidBarcode('12345')).toBe(false);
    expect(isValidBarcode('78910001001a3')).toBe(false);
  });
  test('converte a resposta', () => {
    const r = parseOffResponse(
      {
        status: 1,
        product: {
          product_name_pt: 'Bebida Láctea Proteica',
          brands: 'Marca X, Outra',
          serving_quantity: '250',
          serving_size: '250 ml',
          nutriments: { carbohydrates_100g: 4.4, sugars_100g: 4, proteins_100g: 6 },
          labels_tags: ['en:no-added-sugar'],
          ingredients_text_pt: 'leite, lactose, proteína do leite',
        },
      },
      '7890000000000',
      new Date('2026-12-14T12:00:00Z')
    );
    expect(r.status).toBe('found');
    if (r.status !== 'found') return;
    expect(r.product.name).toBe('Bebida Láctea Proteica');
    expect(r.product.brand).toBe('Marca X');
    expect(r.product.servingGrams).toBe(250);
    expect(r.product.per100g.carbs).toBe(4.4);
    expect(r.product.per100g.fiber).toBeNull();
  });
  test('usa valores da porção quando não há por 100 g', () => {
    const r = parseOffResponse(
      { status: 1, product: { product_name: 'X', serving_quantity: 50, nutriments: { carbohydrates_serving: 25 } } },
      '7890000000000'
    );
    expect(r.status === 'found' && r.product.per100g.carbs).toBe(50);
  });
  test('produto não encontrado', () => {
    expect(parseOffResponse({ status: 0 }, '1')).toEqual({ status: 'not-found' });
  });
  test('sem internet vira mensagem amigável', async () => {
    const failing = (() => Promise.reject(new Error('offline'))) as unknown as typeof fetch;
    const r = await lookupBarcode('7891000100103', failing);
    expect(r.status).toBe('error');
  });
  test('404 é não encontrado', async () => {
    const notFound = (() => Promise.resolve({ status: 404, ok: false })) as unknown as typeof fetch;
    expect(await lookupBarcode('7891000100103', notFound)).toEqual({ status: 'not-found' });
  });
});

describe('comparação', () => {
  test('diferença pequena conta como parecido', () => {
    expect(isSimilar(45, 43.5)).toBe(true);
    expect(isSimilar(50, 30)).toBe(false);
  });
  test('pão comum x integral com preço', () => {
    const r = compareProducts(product('a', 49, 8), product('b', 46, 14));
    expect(r.carbs).toContain('quase a mesma');
    expect(r.price).toContain('R$ 6,00 a mais');
    expect(r.verdict).toContain('quase não muda');
  });
  test('mais caro e com mais carboidrato', () => {
    const r = compareProducts(product('a', 20, 5), product('b', 40, 9));
    expect(r.carbs).toContain('“Produto a” tem 20 g a menos');
    expect(r.verdict).toContain('“Produto b” custa mais e ainda tem mais carboidrato');
  });
  test('sem carboidrato informado', () => {
    expect(compareProducts(product('a', null), product('b', 10)).verdict).toBeNull();
  });
});

describe('diário', () => {
  const entry = (id: string, at: Date, carbs: number | null) => ({ id, productId: 'p', productName: 'p', grams: 30, carbs, sugars: null, at: at.toISOString() });
  test('total do dia e itens sem informação', () => {
    const today = new Date(2026, 11, 14, 10);
    const list = [entry('1', today, 10), entry('2', new Date(2026, 11, 14, 20), null), entry('3', new Date(2026, 11, 13, 9), 5)];
    const day = entriesOfDay(list, today);
    expect(day.map((e) => e.id)).toEqual(['1', '2']);
    expect(totalOf(day)).toEqual({ carbs: 10, unknown: 1 });
    const prev = previousDays(list, today);
    expect(prev[0].label).toBe('Ontem');
    expect(prev[0].total.carbs).toBe(5);
  });
});

describe('dados e favoritos', () => {
  test('histórico guarda no máximo MAX_RECENT não favoritos, e favoritos ficam', () => {
    let s = initialData();
    s = reducer(s, { type: 'viewProduct', product: product('fav', 10) });
    s = reducer(s, { type: 'toggleFavorite', id: 'fav' });
    for (let i = 0; i < MAX_RECENT + 5; i++) s = reducer(s, { type: 'viewProduct', product: product(`p${i}`, 10) });
    expect(s.recentIds.filter((id) => id !== 'fav')).toHaveLength(MAX_RECENT);
    expect(s.products.fav).toBeDefined();
    expect(s.products.p0).toBeUndefined();
  });
  test('desfavoritar fora do histórico remove o produto', () => {
    let s = initialData();
    s = reducer(s, { type: 'viewProduct', product: product('x', 10) });
    s = reducer(s, { type: 'toggleFavorite', id: 'x' });
    s = reducer(s, { type: 'removeRecent', id: 'x' });
    expect(s.products.x).toBeDefined();
    s = reducer(s, { type: 'toggleFavorite', id: 'x' });
    expect(s.products.x).toBeUndefined();
  });
  test('ver de novo mantém o preço informado', () => {
    let s = initialData();
    s = reducer(s, { type: 'viewProduct', product: product('x', 10) });
    s = reducer(s, { type: 'setPrice', id: 'x', price: 9.9 });
    s = reducer(s, { type: 'viewProduct', product: product('x', 12) });
    expect(s.products.x.price).toBe(9.9);
    expect(s.products.x.per100g.carbs).toBe(12);
  });
  test('comparar preenche a vaga livre e depois troca a mais antiga', () => {
    let s = initialData();
    for (const id of ['a', 'b', 'c']) s = reducer(s, { type: 'viewProduct', product: product(id, 1) });
    s = reducer(s, { type: 'addToCompare', id: 'a' });
    s = reducer(s, { type: 'addToCompare', id: 'b' });
    expect(s.compare).toEqual(['a', 'b']);
    s = reducer(s, { type: 'addToCompare', id: 'c' });
    expect(s.compare).toEqual(['b', 'c']);
  });
  test('prune não perde produto em comparação', () => {
    const s = prune({ ...initialData(), products: { a: product('a', 1) }, compare: ['a', null] });
    expect(s.products.a).toBeDefined();
  });
  test('dicas e apresentação', () => {
    let s = initialData();
    s = reducer(s, { type: 'dismissTip', tip: 'home' });
    s = reducer(s, { type: 'dismissTip', tip: 'home' });
    expect(s.dismissedTips).toEqual(['home']);
    s = reducer(s, { type: 'resetTips' });
    expect(s.dismissedTips).toEqual([]);
    s = reducer(s, { type: 'setShowTour', value: false });
    expect(s.showTourOnOpen).toBe(false);
  });
});

describe('cópia de segurança', () => {
  test('ida e volta', () => {
    let s = initialData();
    s = reducer(s, { type: 'setName', name: 'Maria' });
    s = reducer(s, { type: 'viewProduct', product: product('x', 10, 5) });
    s = reducer(s, { type: 'toggleFavorite', id: 'x' });
    const r = parseBackup(createBackup(s));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data).toEqual(s);
  });
  test('rejeita arquivo errado', () => {
    expect(parseBackup('não é json').ok).toBe(false);
    expect(parseBackup('{"app":"outro"}').ok).toBe(false);
    expect(parseBackup(JSON.stringify({ app: 'rotulo-claro', version: 99, data: {} })).ok).toBe(false);
  });
  test('limpa dados estranhos', () => {
    const r = parseBackup(
      JSON.stringify({ app: 'rotulo-claro', version: 1, data: { userName: '  ', favorites: ['nao-existe'], settings: { fontLevel: 42, themeMode: 'roxo' } } })
    );
    expect(r.ok && r.data.userName).toBeNull();
    expect(r.ok && r.data.favorites).toEqual([]);
    expect(r.ok && r.data.settings).toEqual({ themeMode: 'system', fontLevel: 1 });
  });
});

describe('unidades da porção', () => {
  test('lê unidades do texto da porção', () => {
    expect(parseServingUnits('20 g (4 unidades)')).toEqual({ count: 4, name: 'unidade' });
    expect(parseServingUnits('20g (4 balas)')).toEqual({ count: 4, name: 'bala' });
    expect(parseServingUnits('1 fatia (25 g)')).toEqual({ count: 1, name: 'fatia' });
    expect(parseServingUnits('30 g (2 1/2 colheres de sopa)')?.name).toBe('colher');
    expect(parseServingUnits('200 ml')).toBeNull();
    expect(parseServingUnits('25 g')).toBeNull();
    expect(parseServingUnits(null)).toBeNull();
  });
  test('plural', () => {
    expect(pluralize('bala')).toBe('balas');
    expect(pluralize('pão')).toBe('pães');
    expect(pluralize('colher')).toBe('colheres');
    expect(pluralize('biscoito')).toBe('biscoitos');
    expect(unitsText(1, 'bala')).toBe('1 bala');
    expect(unitsText(2.5, 'fatia')).toBe('2,5 fatias');
  });
  test('peso de cada unidade', () => {
    expect(gramsPerUnit(product('b', 90, null, { servingGrams: 20, servingUnits: 4, unitName: 'bala' }))).toBe(5);
    expect(gramsPerUnit(product('b', 90))).toBeNull();
  });
  test('Open Food Facts traz as unidades da porção', () => {
    const r = parseOffResponse({ status: 1, product: { product_name: 'Bala', serving_quantity: 20, serving_size: '20 g (4 unidades)', nutriments: {} } }, '7890000000001');
    expect(r.status === 'found' && r.product.servingUnits).toBe(4);
    expect(r.status === 'found' && r.product.per100g.carbs).toBeNull();
  });
});

describe('correção do produto', () => {
  test('produto corrigido não é sobrescrito ao escanear de novo', () => {
    let s = initialData();
    s = reducer(s, { type: 'viewProduct', product: product('x', null, null, { name: 'Ant' }) });
    s = reducer(s, { type: 'updateProduct', product: product('x', 90, null, { name: 'Bala de goma' }) });
    expect(s.products.x.edited).toBe(true);
    s = reducer(s, { type: 'viewProduct', product: product('x', null, null, { name: 'Ant' }) });
    expect(s.products.x.name).toBe('Bala de goma');
    expect(s.products.x.per100g.carbs).toBe(90);
  });
  test('backup antigo sem os campos novos é completado', () => {
    const old = { ...product('x', 10) } as any;
    delete old.servingUnits; delete old.photoUri; delete old.edited; delete old.unitName;
    const r = parseBackup(JSON.stringify({ app: 'rotulo-claro', version: 1, data: { products: { x: old }, recentIds: ['x'] } }));
    expect(r.ok && r.data.products.x).toMatchObject({ servingUnits: null, unitName: null, photoUri: null, edited: false });
  });
});

describe('juntar com a nuvem', () => {
  test('junta produtos, favoritos e diário dos dois lados sem duplicar', () => {
    let local = initialData();
    local = reducer(local, { type: 'setName', name: 'Carol' });
    local = reducer(local, { type: 'viewProduct', product: product('a', 10) });
    local = reducer(local, { type: 'toggleFavorite', id: 'a' });
    local = reducer(local, { type: 'addDiary', entry: { id: 'd1', productId: 'a', productName: 'a', grams: 10, carbs: 1, sugars: null, at: '2026-12-18T10:00:00.000Z' } });
    let remote = initialData();
    remote = reducer(remote, { type: 'viewProduct', product: product('b', 20) });
    remote = reducer(remote, { type: 'toggleFavorite', id: 'b' });
    remote = reducer(remote, { type: 'addDiary', entry: { id: 'd0', productId: 'b', productName: 'b', grams: 10, carbs: 2, sugars: null, at: '2026-12-17T10:00:00.000Z' } });
    remote = reducer(remote, { type: 'addDiary', entry: { id: 'd1', productId: 'a', productName: 'a', grams: 10, carbs: 1, sugars: null, at: '2026-12-18T10:00:00.000Z' } });
    const m = mergeData(local, remote);
    expect(m.userName).toBe('Carol');
    expect(Object.keys(m.products).sort()).toEqual(['a', 'b']);
    expect(m.favorites.sort()).toEqual(['a', 'b']);
    expect(m.diary.map((e) => e.id)).toEqual(['d0', 'd1']);
  });
  test('correção feita pela pessoa vence dado automático mais novo', () => {
    const local = { ...initialData(), products: { x: product('x', 99, null, { edited: true, savedAt: '2026-01-01T00:00:00.000Z' }) }, recentIds: ['x'] };
    const remote = { ...initialData(), products: { x: product('x', 1, null, { savedAt: '2026-12-01T00:00:00.000Z' }) }, recentIds: ['x'] };
    expect(mergeData(local, remote).products.x.per100g.carbs).toBe(99);
    expect(mergeData(remote, local).products.x.per100g.carbs).toBe(99);
  });
  test('sem nome local usa o da conta', () => {
    const remote = { ...initialData(), userName: 'Carol' };
    expect(mergeData(initialData(), remote).userName).toBe('Carol');
  });
});

describe('consultar depois', () => {
  test('busca que demora vira erro com sugestão de guardar', async () => {
    const never = (() => new Promise(() => {})) as unknown as typeof fetch;
    const r = await lookupBarcode('7891000100103', never, true, 50);
    expect(r.status).toBe('error');
    expect(r.status === 'error' && r.message).toContain('consultar depois');
  });
  test('guarda códigos sem repetir e limpa ao consultar', () => {
    let s = initialData();
    s = reducer(s, { type: 'addPending', code: '7891000100103', at: 'x' });
    s = reducer(s, { type: 'addPending', code: '7891000100103', at: 'y' });
    s = reducer(s, { type: 'addPending', code: '7891000100110', at: 'z' });
    expect(s.pending.map((p) => p.code)).toEqual(['7891000100103', '7891000100110']);
    s = reducer(s, { type: 'markPendingNotFound', code: '7891000100110' });
    expect(s.pending[1].status).toBe('not-found');
    s = reducer(s, { type: 'viewProduct', product: product('7891000100103', 10) });
    expect(s.pending.map((p) => p.code)).toEqual(['7891000100110']);
    s = reducer(s, { type: 'addPending', code: '7891000100103', at: 'w' });
    expect(s.pending).toHaveLength(1);
  });
  test('lote para no primeiro erro de conexão', async () => {
    const seen: string[] = [];
    const fake = async (c: string) =>
      c === '2' ? ({ status: 'error', message: 'x' } as const) : c === '1' ? ({ status: 'not-found' } as const) : ({ status: 'not-found' } as const);
    const r = await lookupMany(['1', '2', '3'], (c) => seen.push(c), fake);
    expect(r).toBe('stopped');
    expect(seen).toEqual(['1', '2']);
  });
  test('cópia antiga sem lista de pendentes é aceita', () => {
    const r = parseBackup(JSON.stringify({ app: 'rotulo-claro', version: 1, data: { pending: [{ code: 'abc' }, { code: '7891000100103', status: 'x' }] } }));
    expect(r.ok && r.data.pending).toEqual([{ code: '7891000100103', at: new Date(0).toISOString(), status: 'waiting' }]);
  });
});
