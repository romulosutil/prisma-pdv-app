/** Usado pelo Expo no build e pelo app. Nenhum segredo pertence a esta configuração. */
function resolverAmbiente({ ambiente, urlApi, ferramentasTeste, desenvolvimento }) {
  const nome = ambiente;
  if (!['demo', 'homologacao', 'producao'].includes(nome)) {
    throw new Error('Defina EXPO_PUBLIC_AMBIENTE: demo, homologacao ou producao.');
  }
  const url = (urlApi || '').trim();
  if (nome === 'demo') {
    if (url) throw new Error('O perfil demo não pode receber EXPO_PUBLIC_API_URL.');
    return { ambiente: nome, modo: 'demo', urlApi: undefined };
  }
  let destino;
  try { destino = new URL(url); } catch { throw new Error('O perfil conectado exige EXPO_PUBLIC_API_URL HTTPS válida.'); }
  if (destino.protocol !== 'https:' || destino.username || destino.password || destino.search || destino.hash || destino.pathname !== '/') {
    throw new Error('Use uma origem HTTPS sem credenciais, caminho, query ou fragmento.');
  }
  if (ferramentasTeste) throw new Error('Ferramentas de teste não são permitidas em perfis conectados.');
  return { ambiente: nome, modo: 'http', urlApi: destino.origin };
}

/** Únicas variáveis EXPO_PUBLIC_* que o app lê. Tudo com esse prefixo vai para o bundle público. */
const VARIAVEIS_PUBLICAS_PERMITIDAS = ['EXPO_PUBLIC_AMBIENTE', 'EXPO_PUBLIC_API_URL', 'EXPO_PUBLIC_FERRAMENTAS_TESTE'];
/**
 * Definidas pelo próprio Expo CLI durante o Metro (ex.: `withMetroMultiPlatform` grava a raiz do projeto),
 * antes de o app.config.js ser relido no bundle de release. Não são segredos nem vêm do ambiente do dono.
 */
const VARIAVEIS_PUBLICAS_DO_EXPO = ['EXPO_PUBLIC_PROJECT_ROOT'];

function verificarVariaveisPublicas(env) {
  const proibidas = Object.keys(env).filter(
    (chave) => chave.startsWith('EXPO_PUBLIC_') && env[chave] !== undefined
      && !VARIAVEIS_PUBLICAS_PERMITIDAS.includes(chave) && !VARIAVEIS_PUBLICAS_DO_EXPO.includes(chave),
  );
  if (proibidas.length > 0) {
    throw new Error(`Variáveis públicas não permitidas (vão para o bundle do app): ${proibidas.join(', ')}. Segredos não podem usar o prefixo EXPO_PUBLIC_.`);
  }
}

module.exports = { resolverAmbiente, verificarVariaveisPublicas };
