/** Id único simples para itens criados no app (diário, produtos digitados). */
export function newId(prefix = ''): string {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return prefix ? `${prefix}-${id}` : id;
}
