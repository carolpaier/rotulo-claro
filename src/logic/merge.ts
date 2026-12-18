import { AppData, Product } from './types';
import { prune } from './reducer';

// Junta os dados deste aparelho com os da conta na nuvem, sem perder nada.
// Usado no primeiro login e sempre que o app abre com a conta conectada.

function pickProduct(a: Product | undefined, b: Product | undefined): Product {
  if (!a) return b!;
  if (!b) return a;
  // Correção feita pela pessoa vale mais que dado automático; depois, o mais recente.
  if (a.edited !== b.edited) return a.edited ? a : b;
  return a.savedAt >= b.savedAt ? a : b;
}

const unique = (ids: string[]) => Array.from(new Set(ids));

export function mergeData(local: AppData, remote: AppData): AppData {
  const products: AppData['products'] = {};
  for (const id of unique([...Object.keys(local.products), ...Object.keys(remote.products)])) {
    products[id] = pickProduct(local.products[id], remote.products[id]);
  }
  const diaryById = new Map([...remote.diary, ...local.diary].map((e) => [e.id, e]));
  const hasCompare = local.compare.some(Boolean);
  return prune({
    userName: local.userName ?? remote.userName,
    products,
    recentIds: unique([...local.recentIds, ...remote.recentIds]),
    favorites: unique([...local.favorites, ...remote.favorites]),
    compare: hasCompare ? local.compare : remote.compare,
    diary: Array.from(diaryById.values()).sort((a, b) => a.at.localeCompare(b.at)),
    settings: local.settings,
    showTourOnOpen: local.showTourOnOpen,
    dismissedTips: unique([...local.dismissedTips, ...remote.dismissedTips]),
    pending: Array.from(new Map([...remote.pending, ...local.pending].map((p) => [p.code, p])).values()).filter((p) => !products[p.code]),
  });
}
