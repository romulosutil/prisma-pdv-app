/**
 * Tipo do produto ("Aparelho de barbear", "Detergente"…) em português, deduzido do nome e da categoria que
 * a fonte externa informou. Lista fechada, típica de mercadinho, por palavras-chave: é uma dica para o
 * operador, nunca uma classificação fiscal. Sem pista, devolve `null`.
 */

interface Regra {
  rotulo: string;
  /** Aplicada ao nome + categoria, sem acento, em minúsculas, pontuação virando espaço. */
  padrao: RegExp;
}

/** Minúsculas, sem acento; tudo que não é letra/dígito vira espaço ("en:shaving-razors" → "en shaving razors"). */
function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const BARBEAR = '(barbe|shav|razor|mach ?3|prestobarba|gillette)';

/** Do mais específico para o mais geral: a primeira regra que casar vence. */
const REGRAS: readonly Regra[] = [
  // Lâmina/blade só conta em contexto de barbear; vem antes do aparelho ("lâminas para aparelho de barbear").
  { rotulo: 'Lâmina de barbear', padrao: new RegExp(`\\b(laminas?|blades?|refils?|refills?|cartuchos?)\\b.*${BARBEAR}|${BARBEAR}.*\\b(laminas?|blades?|refils?|refills?)\\b`) },
  // Aparelho "forte" antes da espuma: "aparelho de barbear com gel" continua sendo aparelho.
  { rotulo: 'Aparelho de barbear', padrao: /\b(aparelhos? de barbear|prestobarba|mach ?3|barbeador(es)?|shaving razors?|razors?|disposable razors?)\b/ },
  { rotulo: 'Espuma/gel de barbear', padrao: /\b(espuma|gel|creme|cream|foam|balm|locao|pos barba|after ?shave|aftershave)\b.*\b(barbear|barba|shav\w*)\b|\b(barbear|shav\w*)\b.*\b(espuma|gel|creme|cream|foam|balm|locao|gel)\b/ },
  { rotulo: 'Desodorante', padrao: /\b(desodorantes?|deodorants?|antiperspirants?|antitranspirantes?)\b/ },
  { rotulo: 'Creme dental', padrao: /\b(creme dental|pasta de dentes?|dentifricios?|toothpastes?)\b/ },
  { rotulo: 'Escova de dentes', padrao: /\b(escovas? (de dentes?|dental)|toothbrush(es)?)\b/ },
  { rotulo: 'Xampu e condicionador', padrao: /\b(xampus?|shampoos?|condicionador(es)?|conditioners?)\b/ },
  { rotulo: 'Absorvente', padrao: /\b(absorventes?|sanitary (pads?|napkins?)|tampons?)\b/ },
  { rotulo: 'Fralda', padrao: /\b(fraldas?|diapers?)\b/ },
  { rotulo: 'Papel higiênico', padrao: /\b(papel higienico|toilet (paper|tissue)|bath tissue)\b/ },
  // Lava-louças antes de sabão e sabonete: "detergente"/"dish soap" não são sabonete.
  { rotulo: 'Detergente', padrao: /\b(detergentes?|lava ?loucas?|dish ?(soap|wash|washing|detergent)|dishwashing)\b/ },
  { rotulo: 'Sabão e lava-roupas', padrao: /\b(sabao|sabao em (po|barra)|lava ?roupas?|amaciantes?|laundry|fabric softener)\b/ },
  { rotulo: 'Sabonete', padrao: /\b(sabonetes?|body wash|bar soaps?|soaps?)\b/ },
  { rotulo: 'Desinfetante e limpeza', padrao: /\b(desinfetantes?|limpadores?|limpa \w+|multiuso|agua sanitaria|cloro|alvejantes?|bleach|disinfectants?|cleaners?|cleaning|household cleaning)\b/ },
  { rotulo: 'Pilhas e baterias', padrao: /\b(pilhas?|baterias?|batter(y|ies))\b/ },
  // Álcool de limpeza/higiene antes da bebida; bebida (cerveja, vodka…) ou "sem álcool" não entra aqui.
  { rotulo: 'Álcool e álcool em gel', padrao: /^(?!.*\b(cervejas?|beers?|vinhos?|wines?|vodkas?|whisk(e)?y|cachacas?|gin|rum|licor(es)?|liquors?|espumantes?|champagne|alcoholic)\b)(?!.*\b(sem|zero|0) alcool\b).*\b(alcool|alcohol gel|hand sanitizers?)\b/ },
  { rotulo: 'Bebida alcoólica', padrao: /\b(cervejas?|beers?|vinhos?|wines?|vodkas?|whisk(e)?y|cachacas?|gin|rum|licor(es)?|liquors?|espumantes?|champagne|alcoholic|alcoolic[oa]s?)\b/ },
  { rotulo: 'Refrigerante', padrao: /\b(refrigerantes?|sodas?|colas?|soft drinks?|guarana|energeticos?|energy drinks?|carbonated)\b/ },
  { rotulo: 'Suco', padrao: /\b(sucos?|juices?|nectar|nectares|refrescos?|agua de coco|coconut water)\b/ },
  { rotulo: 'Água', padrao: /^agua\b|\b(agua mineral|agua (com|sem) gas|mineral water|bottled water|sparkling water|spring water|waters)\b/ },
  { rotulo: 'Café', padrao: /\b(cafe|cafes|coffee|capuccino|cappuccino)\b/ },
  { rotulo: 'Biscoito', padrao: /\b(biscoitos?|bolachas?|cookies?|crackers?|wafers?|biscuits?)\b/ },
  { rotulo: 'Chocolate e doces', padrao: /\b(chocolates?|bombons?|balas?|doces?|candy|candies|confectioner(y|ies)|chicletes?|pirulitos?|chewing gum)\b/ },
  { rotulo: 'Laticínios', padrao: /\b(leite|milk|queijos?|cheese|iogurtes?|yogh?urts?|manteiga|requeijao|creme de leite|dairy|dairies|laticinios?)\b|(?<!peanut )(?<!body )(?<!cocoa )(?<!shea )\bbutter\b/ },
];

/** Palavras de alimento genérico (categorias de Open Food Facts e do Google) e itens básicos pelo nome. */
const MERCEARIA = /\b(foods?|groceries|grocery|alimentos?|mercearia|cereals?|cereais|pasta|massas?|macarrao|arroz|rice|feijao|beans?|flour|farinha|sugar|acucar|oils?|oleos?|snacks?|sauces?|molhos?|conservas?|canned|frozen|breakfast|breads?|paes?|pao|meats?|carnes?|fish|peixes?|sardinha|atum|fruits?|frutas?|vegetables?|legumes?|spices?|temperos?|beverages?|bebidas?)\b/;
const HIGIENE = /\b(health and beauty|health beauty|beauty|personal care|cosmetics?|cosmeticos?|hygiene|higiene|skin care|hair care|oral care|perfumaria|grooming)\b/;
const BAZAR = /\b(home and garden|home garden|household|home|garden|kitchen|cozinha|toys?|brinquedos?|hardware|tools|office|stationery|papelaria|electronics|bazar|products?)\b/;

export interface EntradaClassificacao {
  nome?: string | null;
  /** Categoria da fonte: taxonomia do Google/UPCitemdb ("A > B > C") ou `categories_tags` das Open Facts. */
  categoriaFonte?: string | null;
}

/** Rótulo em pt-BR do tipo do produto, ou `null` quando não há pista. */
export function classificarProduto({ nome, categoriaFonte }: EntradaClassificacao): string | null {
  const nomeN = normalizar(nome ?? '');
  const categoriaN = normalizar((categoriaFonte ?? '').replace(/&/g, ' and '));
  const tudo = `${nomeN} ${categoriaN}`.trim();
  if (!tudo) return null;

  for (const regra of REGRAS) if (regra.padrao.test(tudo)) return regra.rotulo;

  // Fallbacks pelo grande grupo: higiene antes de alimento ("beauty" vale mais que "food" solto).
  if (HIGIENE.test(categoriaN)) return 'Higiene pessoal';
  if (MERCEARIA.test(tudo)) return 'Mercearia';
  if (BAZAR.test(categoriaN)) return 'Bazar';
  return null;
}
