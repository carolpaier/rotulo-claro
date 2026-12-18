import { normalize } from './ingredients';

// Explicações curtas das frases que aparecem nas embalagens.

export interface Claim {
  id: string;
  title: string;
  meaning: string;
  forGlucose: string;
}

export const CLAIMS: Claim[] = [
  {
    id: 'sem-adicao',
    title: 'Sem adição de açúcar',
    meaning: 'A fábrica não colocou açúcar. Mas o açúcar que já vem nos ingredientes continua, como a lactose do leite ou a frutose da fruta.',
    forGlucose: 'Pode ter bastante açúcar. Olhe os carboidratos na tabela.',
  },
  {
    id: 'zero',
    title: 'Zero açúcar / Não contém açúcar',
    meaning: 'Quase nenhum açúcar no produto. Mas ele pode ter farinha ou amido.',
    forGlucose: 'Açúcar quase zero não quer dizer carboidrato zero. Olhe os carboidratos.',
  },
  {
    id: 'diet',
    title: 'Diet',
    meaning: 'Feito sem um ingrediente específico, que pode ser açúcar, gordura ou sal. Nem sempre é o açúcar.',
    forGlucose: 'Confira na embalagem qual ingrediente foi retirado.',
  },
  {
    id: 'light',
    title: 'Light',
    meaning: 'Tem menos de algum item (calorias, gordura, açúcar ou sal) do que a versão comum.',
    forGlucose: 'Pode ter menos gordura e o mesmo açúcar. Olhe os carboidratos.',
  },
  {
    id: 'integral',
    title: 'Integral',
    meaning: 'Tem farinha integral, mas muitas vezes misturada com farinha branca.',
    forGlucose: 'Farinha, integral ou não, vira glicose. Ajuda um pouco quando tem bastante fibra.',
  },
  {
    id: 'organico',
    title: 'Orgânico',
    meaning: 'Fala de como foi plantado, sem agrotóxicos.',
    forGlucose: 'Não muda nada na glicose. Açúcar orgânico é açúcar.',
  },
  {
    id: 'mascavo',
    title: 'Açúcar mascavo, demerara ou de coco',
    meaning: 'Açúcares menos refinados, com outra cor e outro sabor.',
    forGlucose: 'Sobem a glicose praticamente igual ao açúcar branco.',
  },
  {
    id: 'sal-rosa',
    title: 'Sal rosa',
    meaning: 'É quase todo cloreto de sódio, como o sal comum.',
    forGlucose: 'Não muda a glicose. Para a pressão, conta a quantidade de sal.',
  },
];

const PATTERNS: Record<string, RegExp> = {
  'sem-adicao': /sem adicao de acucar|no[ -]added[ -]sugar|sem acucar adicionado/,
  zero: /zero acucar|0% acucar|nao contem acucar|sem acucares?\b(?! adicionado)|sugar[ -]free|isento de acucar/,
  diet: /\bdiet\b/,
  light: /\blight\b/,
  integral: /\bintegra(l|is)\b|whole[ -]?grain|wholemeal/,
  organico: /\borganic[oa]s?\b|\borganic\b/,
  mascavo: /mascavo|demerara|acucar de coco/,
  'sal-rosa': /sal rosa|sal do himalaia/,
};

/** Detecta frases da embalagem no nome, selos e ingredientes do produto. */
export function detectClaims(texts: (string | null | undefined)[]): Claim[] {
  const all = normalize(texts.filter(Boolean).join(' | ').replace(/[-_]/g, ' '));
  return CLAIMS.filter((c) => PATTERNS[c.id].test(all));
}
