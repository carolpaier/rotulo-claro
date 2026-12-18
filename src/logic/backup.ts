import { AppData, FONT_SCALES, initialData } from './types';

// Cópia de segurança: um arquivo JSON que a pessoa guarda e restaura em outro celular.

export const BACKUP_APP = 'rotulo-claro';
export const BACKUP_VERSION = 1;

export interface BackupFile {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  data: AppData;
}

export function createBackup(data: AppData, now = new Date()): string {
  const file: BackupFile = { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: now.toISOString(), data };
  return JSON.stringify(file, null, 2);
}

export type RestoreResult = { ok: true; data: AppData } | { ok: false; message: string };

const isObj = (v: unknown): v is Record<string, any> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function parseBackup(text: string): RestoreResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, message: 'Este arquivo não é uma cópia do Rótulo Claro.' };
  }
  if (!isObj(json) || json.app !== BACKUP_APP || !isObj(json.data)) {
    return { ok: false, message: 'Este arquivo não é uma cópia do Rótulo Claro.' };
  }
  if (typeof json.version !== 'number' || json.version > BACKUP_VERSION) {
    return { ok: false, message: 'Esta cópia é de uma versão mais nova do app. Atualize o app e tente de novo.' };
  }
  return { ok: true, data: sanitize(json.data) };
}

/** Garante que os dados têm o formato esperado, preenchendo o que faltar. */
export function sanitize(raw: Record<string, any>): AppData {
  const base = initialData();
  const products = isObj(raw.products) ? raw.products : {};
  const validProducts: AppData['products'] = {};
  for (const [id, p] of Object.entries(products)) {
    if (isObj(p) && typeof p.name === 'string' && isObj(p.per100g)) validProducts[id] = normalizeProduct(p);
  }
  const level = raw.settings?.fontLevel;
  const mode = raw.settings?.themeMode;
  return {
    userName: typeof raw.userName === 'string' && raw.userName.trim() ? raw.userName.trim() : null,
    products: validProducts,
    recentIds: Array.isArray(raw.recentIds) ? raw.recentIds.filter((id: unknown) => typeof id === 'string' && id in validProducts) : [],
    pending: Array.isArray(raw.pending)
      ? raw.pending
          .filter((p: any) => isObj(p) && typeof p.code === 'string' && /^\d{8,14}$/.test(p.code))
          .map((p: any) => ({ code: p.code, at: typeof p.at === 'string' ? p.at : new Date(0).toISOString(), status: p.status === 'not-found' ? 'not-found' : 'waiting' }))
      : [],
    favorites: Array.isArray(raw.favorites) ? raw.favorites.filter((id: unknown) => typeof id === 'string' && id in validProducts) : [],
    showTourOnOpen: typeof raw.showTourOnOpen === 'boolean' ? raw.showTourOnOpen : base.showTourOnOpen,
    dismissedTips: Array.isArray(raw.dismissedTips) ? raw.dismissedTips.filter((t: unknown) => typeof t === 'string') : [],
    compare: Array.isArray(raw.compare)
      ? [validId(raw.compare[0], validProducts), validId(raw.compare[1], validProducts)]
      : base.compare,
    diary: Array.isArray(raw.diary)
      ? raw.diary.filter((e: any) => isObj(e) && typeof e.id === 'string' && typeof e.at === 'string' && typeof e.grams === 'number')
      : [],
    settings: {
      themeMode: mode === 'light' || mode === 'dark' || mode === 'system' ? mode : base.settings.themeMode,
      fontLevel: Number.isInteger(level) && level >= 0 && level < FONT_SCALES.length ? level : base.settings.fontLevel,
    },
  };
}

function validId(id: unknown, products: AppData['products']): string | null {
  return typeof id === 'string' && id in products ? id : null;
}

/** Preenche campos que versões antigas do app não tinham. */
function normalizeProduct(p: Record<string, any>): AppData['products'][string] {
  const numOrNull = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  const strOrNull = (v: unknown) => (typeof v === 'string' && v ? v : null);
  return {
    ...(p as any),
    servingGrams: numOrNull(p.servingGrams),
    servingLabel: strOrNull(p.servingLabel),
    servingUnits: numOrNull(p.servingUnits),
    unitName: strOrNull(p.unitName),
    photoUri: strOrNull(p.photoUri),
    edited: p.edited === true,
    labels: Array.isArray(p.labels) ? p.labels : [],
    price: numOrNull(p.price),
  };
}
