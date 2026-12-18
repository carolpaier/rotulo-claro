import { DiaryEntry } from './types';
import { round1 } from './nutrition';

/** Chave do dia no fuso do celular, ex.: "2026-12-14". */
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function entriesOfDay(entries: DiaryEntry[], day: Date): DiaryEntry[] {
  const key = dayKey(day);
  return entries
    .filter((e) => dayKey(new Date(e.at)) === key)
    .sort((a, b) => a.at.localeCompare(b.at));
}

export interface DayTotal {
  carbs: number;
  /** Quantos itens não tinham carboidrato informado. */
  unknown: number;
}

export function totalOf(entries: DiaryEntry[]): DayTotal {
  let carbs = 0;
  let unknown = 0;
  for (const e of entries) {
    if (e.carbs === null) unknown++;
    else carbs += e.carbs;
  }
  return { carbs: round1(carbs), unknown };
}

/** Totais dos dias anteriores (sem hoje), do mais recente ao mais antigo. */
export function previousDays(entries: DiaryEntry[], today: Date, howMany = 7): { key: string; label: string; total: DayTotal; count: number }[] {
  const out = [];
  for (let i = 1; i <= howMany; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const list = entriesOfDay(entries, d);
    if (list.length === 0) continue;
    const label = i === 1 ? 'Ontem' : d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'numeric' });
    out.push({ key: dayKey(d), label, total: totalOf(list), count: list.length });
  }
  return out;
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
