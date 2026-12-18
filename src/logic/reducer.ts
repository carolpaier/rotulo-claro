import { AppData, DiaryEntry, MAX_RECENT, Product, Settings } from './types';

// Todas as mudanças de dados passam por aqui (fácil de testar).

export type Action =
  | { type: 'load'; data: AppData }
  | { type: 'setName'; name: string }
  | { type: 'viewProduct'; product: Product }
  | { type: 'setPrice'; id: string; price: number | null }
  | { type: 'updateProduct'; product: Product }
  | { type: 'toggleFavorite'; id: string }
  | { type: 'setCompareSlot'; slot: 0 | 1; id: string | null }
  | { type: 'addToCompare'; id: string }
  | { type: 'addDiary'; entry: DiaryEntry }
  | { type: 'removeDiary'; id: string }
  | { type: 'removeRecent'; id: string }
  | { type: 'setSettings'; settings: Partial<Settings> }
  | { type: 'setShowTour'; value: boolean }
  | { type: 'dismissTip'; tip: string }
  | { type: 'resetTips' }
  | { type: 'addPending'; code: string; at: string }
  | { type: 'removePending'; code: string }
  | { type: 'markPendingNotFound'; code: string }
  | { type: 'eraseAll' };

/** Remove do armazenamento os produtos que não estão em uso em lugar nenhum. */
export function prune(data: AppData): AppData {
  const favorites = new Set(data.favorites);
  // Histórico: favoritos não contam no limite.
  const recentIds: string[] = [];
  let nonFav = 0;
  for (const id of data.recentIds) {
    if (!(id in data.products)) continue;
    if (favorites.has(id)) recentIds.push(id);
    else if (nonFav < MAX_RECENT) {
      recentIds.push(id);
      nonFav++;
    }
  }
  const keep = new Set<string>([...recentIds, ...data.favorites, ...data.compare.filter((x): x is string => !!x)]);
  const products: AppData['products'] = {};
  for (const id of keep) if (data.products[id]) products[id] = data.products[id];
  return { ...data, recentIds, products };
}

export function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'load':
      return action.data;
    case 'setName':
      return { ...state, userName: action.name.trim() || null };
    case 'viewProduct': {
      const existing = state.products[action.product.id];
      // Se a pessoa corrigiu o produto, a versão dela vale. Senão, mantém só o preço e a foto.
      const product = existing?.edited
        ? existing
        : existing
          ? { ...action.product, price: existing.price ?? action.product.price, photoUri: existing.photoUri ?? action.product.photoUri }
          : action.product;
      return prune({
        ...state,
        products: { ...state.products, [product.id]: product },
        recentIds: [product.id, ...state.recentIds.filter((id) => id !== product.id)],
        pending: state.pending.filter((p) => p.code !== product.id),
      });
    }
    case 'updateProduct':
      return prune({
        ...state,
        products: { ...state.products, [action.product.id]: { ...action.product, edited: true } },
        recentIds: [action.product.id, ...state.recentIds.filter((id) => id !== action.product.id)],
      });
    case 'setPrice': {
      const p = state.products[action.id];
      if (!p) return state;
      return { ...state, products: { ...state.products, [action.id]: { ...p, price: action.price } } };
    }
    case 'toggleFavorite': {
      const isFav = state.favorites.includes(action.id);
      return prune({
        ...state,
        favorites: isFav ? state.favorites.filter((id) => id !== action.id) : [action.id, ...state.favorites],
      });
    }
    case 'setCompareSlot': {
      const compare: AppData['compare'] = [...state.compare];
      compare[action.slot] = action.id;
      return prune({ ...state, compare });
    }
    case 'addToCompare': {
      const [a, b] = state.compare;
      if (a === action.id || b === action.id) return state;
      const compare: AppData['compare'] = a === null ? [action.id, b] : b === null ? [a, action.id] : [b, action.id];
      return prune({ ...state, compare });
    }
    case 'addDiary':
      return { ...state, diary: [...state.diary, action.entry] };
    case 'removeDiary':
      return { ...state, diary: state.diary.filter((e) => e.id !== action.id) };
    case 'removeRecent':
      return prune({ ...state, recentIds: state.recentIds.filter((id) => id !== action.id) });
    case 'setSettings':
      return { ...state, settings: { ...state.settings, ...action.settings } };
    case 'setShowTour':
      return { ...state, showTourOnOpen: action.value };
    case 'dismissTip':
      return state.dismissedTips.includes(action.tip) ? state : { ...state, dismissedTips: [...state.dismissedTips, action.tip] };
    case 'resetTips':
      return { ...state, dismissedTips: [] };
    case 'addPending': {
      // Se já foi consultado com sucesso, não precisa guardar.
      if (state.products[action.code] || state.pending.some((p) => p.code === action.code)) return state;
      return { ...state, pending: [...state.pending, { code: action.code, at: action.at, status: 'waiting' }] };
    }
    case 'removePending':
      return { ...state, pending: state.pending.filter((p) => p.code !== action.code) };
    case 'markPendingNotFound':
      return { ...state, pending: state.pending.map((p) => (p.code === action.code ? { ...p, status: 'not-found' } : p)) };
    case 'eraseAll':
      // Apaga tudo, mas mantém as preferências de tema e letra.
      return {
        userName: null,
        products: {},
        recentIds: [],
        favorites: [],
        compare: [null, null],
        diary: [],
        settings: state.settings,
        showTourOnOpen: true,
        dismissedTips: [],
        pending: [],
      };
  }
}
