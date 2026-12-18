// Encontra na lista de ingredientes o que vira açúcar no corpo.

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

/** Açúcares com outros nomes. A ordem importa: termos mais longos primeiro. */
const SUGAR_TERMS: { term: string; label: string }[] = [
  { term: 'xarope de glicose', label: 'xarope de glicose' },
  { term: 'xarope de milho', label: 'xarope de milho' },
  { term: 'xarope de frutose', label: 'xarope de frutose' },
  { term: 'xarope de agave', label: 'xarope de agave' },
  { term: 'xarope de malte', label: 'xarope de malte' },
  { term: 'xarope', label: 'xarope' },
  { term: 'acucar mascavo', label: 'açúcar mascavo' },
  { term: 'acucar demerara', label: 'açúcar demerara' },
  { term: 'acucar organico', label: 'açúcar orgânico' },
  { term: 'acucar de coco', label: 'açúcar de coco' },
  { term: 'acucar invertido', label: 'açúcar invertido' },
  { term: 'acucar cristal', label: 'açúcar cristal' },
  { term: 'acucar', label: 'açúcar' },
  { term: 'maltodextrina', label: 'maltodextrina' },
  { term: 'extrato de malte', label: 'extrato de malte' },
  { term: 'dextrose', label: 'dextrose' },
  { term: 'glicose', label: 'glicose' },
  { term: 'frutose', label: 'frutose' },
  { term: 'sacarose', label: 'sacarose' },
  { term: 'maltose', label: 'maltose' },
  { term: 'lactose', label: 'lactose' },
  { term: 'melado', label: 'melado' },
  { term: 'melaco', label: 'melaço' },
  { term: 'rapadura', label: 'rapadura' },
  { term: 'caldo de cana', label: 'caldo de cana' },
  { term: 'suco concentrado', label: 'suco concentrado de fruta' },
  { term: 'mel', label: 'mel' },
];

/** Amidos: não são "açúcar", mas viram glicose na digestão. */
const STARCH_TERMS: { term: string; label: string }[] = [
  { term: 'farinha de trigo integral', label: 'farinha de trigo integral' },
  { term: 'farinha de trigo', label: 'farinha de trigo' },
  { term: 'farinha de arroz', label: 'farinha de arroz' },
  { term: 'farinha de milho', label: 'farinha de milho' },
  { term: 'amido de milho', label: 'amido de milho' },
  { term: 'amido modificado', label: 'amido modificado' },
  { term: 'amido', label: 'amido' },
  { term: 'fecula', label: 'fécula' },
  { term: 'polvilho', label: 'polvilho' },
  { term: 'tapioca', label: 'tapioca' },
  { term: 'fuba', label: 'fubá' },
];

/** Frases de alegação que contêm a palavra açúcar, mas não indicam açúcar. */
const CLAIM_PHRASES = [
  'sem adicao de acucares',
  'sem adicao de acucar',
  'sem acucares',
  'sem acucar',
  'zero acucares',
  'zero acucar',
  'isento de acucar',
  'nao contem acucares',
  'nao contem acucar',
];

function findTerms(normText: string, terms: { term: string; label: string }[]): string[] {
  const found: string[] = [];
  let text = normText;
  for (const { term, label } of terms) {
    const re = new RegExp(`(^|[^a-z])${term}(?=$|[^a-z])`, 'g');
    if (re.test(text)) {
      found.push(label);
      // Remove o termo encontrado para "açúcar mascavo" não contar também como "açúcar".
      text = text.replace(re, '$1 ');
    }
  }
  return found;
}

export interface IngredientFindings {
  sugars: string[];
  starches: string[];
}

export function analyzeIngredients(ingredientsText: string | null | undefined): IngredientFindings {
  if (!ingredientsText) return { sugars: [], starches: [] };
  let text = normalize(ingredientsText);
  // Frases como "sem açúcar" não indicam açúcar na receita.
  for (const fp of CLAIM_PHRASES) text = text.split(fp).join(' ');
  return {
    sugars: findTerms(text, SUGAR_TERMS),
    starches: findTerms(text, STARCH_TERMS),
  };
}
