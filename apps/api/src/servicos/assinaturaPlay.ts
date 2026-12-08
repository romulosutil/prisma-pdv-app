import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import {
  adicionarMeses,
  aplicarCompraPlay,
  avaliar,
  criarAssinaturaGratuita,
  encontrarCupom,
  estadoPlayLiberaCompra,
  gerarId,
  licencaDe,
  resolverProdutoPlay,
  serializarAssinatura,
  serializarLicenca,
  type Assinatura,
  type AssinaturaRes,
  type ConfirmarCompraPlayReq,
  type ProdutoPlayResolvido,
  type Relogio,
} from '@pdv/shared';
import type { Db } from '../db/conexao';
import { assinaturas, assinaturasPlay } from '../db/schema';
import type { Deps } from '../deps';
import { ErroApi } from '../erros';
import {
  criarVerificadorGooglePlay,
  decodificarRtdnPubSub,
  ErroGooglePlay,
  GOOGLE_PLAY_PACOTE_PADRAO,
  GOOGLE_PLAY_SKU_PRO_PADRAO,
  type CompraAssinaturaPlay,
  type VerificadorGooglePlay,
} from '../pagamentos/googlePlayBilling';
import { carregarAssinatura, registrarEvento, salvarAssinatura } from './assinatura';

export interface AmbienteGooglePlay {
  db: Db;
  relogio: Relogio;
  verificador: VerificadorGooglePlay;
  packageName: string;
  skuProMensal: string;
  cobrancaDesativada: boolean;
}

export function ambienteGooglePlay(
  deps: Pick<Deps, 'db' | 'relogio' | 'googlePlay' | 'cobrancaDesativada'>,
): AmbienteGooglePlay {
  return {
    db: deps.db,
    relogio: deps.relogio,
    verificador: deps.googlePlay?.verificador ?? criarVerificadorGooglePlay(null),
    packageName: deps.googlePlay?.packageName ?? GOOGLE_PLAY_PACOTE_PADRAO,
    skuProMensal: deps.googlePlay?.skuProMensal ?? GOOGLE_PLAY_SKU_PRO_PADRAO,
    cobrancaDesativada: Boolean(deps.cobrancaDesativada),
  };
}

export function hashPurchaseToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

export const PREFIXO_CLIENTE_PLAY = 'play:';

/** `assinaturas.cliente_ref` de uma assinatura gerenciada pela Google Play. */
export function clienteRefPlay(tokenHash: string): string {
  return `${PREFIXO_CLIENTE_PLAY}${tokenHash.slice(0, 16)}`;
}

export function ehClienteRefPlay(ref: string | null | undefined): boolean {
  return typeof ref === 'string' && ref.startsWith(PREFIXO_CLIENTE_PLAY);
}

const STATUS_COM_COBRANCA_VIVA: readonly string[] = ['em_teste', 'ativa', 'inadimplente', 'suspensa'];

function respostaAssinatura(a: Assinatura, agora: Date): AssinaturaRes {
  return {
    assinatura: serializarAssinatura(a),
    licenca: serializarLicenca(licencaDe(a, agora)),
  };
}

const estadoComprado = estadoPlayLiberaCompra;

export async function confirmarCompraGooglePlay(
  amb: AmbienteGooglePlay,
  contaId: string,
  req: ConfirmarCompraPlayReq,
  opcoes: { exigirComprado?: boolean } = { exigirComprado: true },
): Promise<AssinaturaRes> {
  if (amb.cobrancaDesativada) {
    throw new ErroApi(409, 'cobranca_desativada', 'O acesso está liberado sem cobrança de assinatura.');
  }
  const packageName = req.packageName ?? amb.packageName;
  if (packageName !== amb.packageName) {
    throw new ErroApi(400, 'pacote_invalido', 'Pacote do aplicativo não corresponde à loja configurada.');
  }
  const tokenHash = hashPurchaseToken(req.purchaseToken);
  const agora = amb.relogio.agora();

  let compra: CompraAssinaturaPlay;
  try {
    compra = await amb.verificador.consultarAssinatura(packageName, req.purchaseToken);
  } catch (erro) {
    if (erro instanceof ErroGooglePlay) {
      if (erro.tipo === 'token_invalido') throw new ErroApi(400, 'token_play_invalido', 'Compra da Google Play inválida ou expirada.');
      if (erro.tipo === 'nao_configurado') throw new ErroApi(503, 'google_play_nao_configurado', 'Integração com a Google Play não configurada neste servidor.');
      throw new ErroApi(502, 'google_play_indisponivel', 'Não foi possível validar a assinatura na Google Play agora.');
    }
    throw erro;
  }

  if (opcoes.exigirComprado !== false && !estadoComprado(compra.subscriptionState)) {
    if (compra.subscriptionState === 'SUBSCRIPTION_STATE_PENDING') {
      throw new ErroApi(409, 'compra_pendente', 'A compra ainda está pendente na Google Play. Aguarde a confirmação do pagamento.');
    }
    if (compra.subscriptionState !== 'SUBSCRIPTION_STATE_CANCELED' || agora >= compra.expiryTime) {
      throw new ErroApi(409, 'compra_nao_ativa', 'Esta assinatura da Google Play não está ativa.');
    }
  }

  // Produto e plano base vêm da Play (não do cliente) e precisam estar no catálogo. Sem isso a
  // compra não é confirmada nem gravada.
  const produto = resolverProdutoPlay({ productId: compra.productId, basePlanId: compra.basePlanId, produtoEsperado: amb.skuProMensal });
  if (!produto.ok) {
    if (produto.motivo === 'produto_desconhecido') {
      throw new ErroApi(409, 'produto_play_desconhecido', 'Este produto da Google Play não corresponde a nenhum plano do aplicativo. A compra não foi confirmada.');
    }
    throw new ErroApi(409, 'plano_base_play_desconhecido', 'Este plano base da Google Play não corresponde a nenhum plano do aplicativo. A compra não foi confirmada.');
  }
  if (req.planoId && req.planoId !== produto.planoId) {
    throw new ErroApi(409, 'plano_play_divergente', 'O plano informado não corresponde à compra feita na Google Play. A compra não foi confirmada.');
  }

  // Cupom: o plano base comprado define o desconto cobrado pela Play e precisa corresponder ao
  // cupom informado. Isso vem ANTES da confirmação: se divergir, a compra não é confirmada e a
  // Play a estorna sozinha após 3 dias sem confirmação.
  const cupomInformado = req.codigoCupom?.trim() ? encontrarCupom(req.codigoCupom) : null;
  if (req.codigoCupom?.trim() && !cupomInformado) {
    throw new ErroApi(400, 'cupom_invalido', 'Cupom inválido. Confira o código e tente novamente.');
  }
  const cupomDoPlano = produto.cupom;
  if (cupomDoPlano && cupomDoPlano.codigo !== cupomInformado?.codigo) {
    // Restauração de compra já conhecida desta conta (mesmo token) não exige reenviar o cupom:
    // o desconto vem do plano base que a Play informa. Token desconhecido exige o cupom.
    const [conhecida] = await amb.db.select({ contaId: assinaturasPlay.contaId }).from(assinaturasPlay)
      .where(eq(assinaturasPlay.purchaseTokenHash, tokenHash));
    if (conhecida?.contaId !== contaId) {
      throw new ErroApi(
        409,
        'cupom_play_divergente',
        'Esta compra tem desconto de cupom, mas o cupom correspondente não foi informado. Informe o cupom e tente novamente; a compra não foi confirmada e será estornada pela Google Play.',
      );
    }
  }

  // Assinatura paga por cartão em vigor: confirmar a compra da Play geraria cobrança dupla. Sem a
  // confirmação, a Play estorna sozinha. Leitura simples, antes do acknowledge.
  {
    const { assinatura: vigente, clienteRef: refVigente } = await carregarAssinatura(amb.db, contaId, agora);
    if (refVigente && !ehClienteRefPlay(refVigente) && STATUS_COM_COBRANCA_VIVA.includes(avaliar(vigente, agora).status)) {
      throw new ErroApi(
        409,
        'assinatura_cartao_ativa',
        'Esta conta já tem uma assinatura paga por cartão. Cancele-a antes de assinar pela Google Play; a compra não foi confirmada e será estornada pela Google Play.',
      );
    }
  }

  // Confirma a compra na Google Play imediatamente (regra: confirmar em até 3 dias).
  let acknowledgedAgora = false;
  if (estadoComprado(compra.subscriptionState) && compra.acknowledgementState !== 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED') {
    try {
      await amb.verificador.confirmarAssinatura(packageName, compra.productId || req.productId, req.purchaseToken);
      acknowledgedAgora = true;
    } catch (erro) {
      if (erro instanceof ErroGooglePlay && erro.tipo === 'token_invalido') {
        throw new ErroApi(400, 'token_play_invalido', 'Não foi possível confirmar a compra na Google Play.');
      }
      throw new ErroApi(502, 'google_play_indisponivel', 'Falha ao confirmar a assinatura na Google Play. Tente novamente.');
    }
  }

  return amb.db.transaction(async (tx) => {
    const [existentePlay] = await tx.select().from(assinaturasPlay)
      .where(eq(assinaturasPlay.purchaseTokenHash, tokenHash)).for('update');
    if (existentePlay && existentePlay.contaId !== contaId) {
      throw new ErroApi(409, 'token_em_outra_conta', 'Esta assinatura da Google Play já está vinculada a outra conta.');
    }

    const { assinatura: atual } = await carregarAssinatura(tx, contaId, agora);
    const assinaturaId = atual.status === 'sem_assinatura' ? gerarId() : atual.id;
    const baseAtual: Assinatura = atual.status === 'sem_assinatura'
      ? { ...atual, id: assinaturaId }
      : atual;

    const nova = aplicarCompraPlay(baseAtual, compra, produto, agora);
    await salvarAssinatura(tx, nova, agora, clienteRefPlay(tokenHash));

    const acknowledgedEm = acknowledgedAgora || compra.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED'
      ? (existentePlay?.acknowledgedEm ?? agora)
      : null;

    if (existentePlay) {
      await tx.update(assinaturasPlay).set({
        productId: compra.productId || req.productId,
        orderId: compra.orderId,
        estadoPlay: compra.subscriptionState,
        acknowledgedEm,
        emTesteGratis: compra.emTesteGratis,
        autoRenewEnabled: compra.autoRenewing,
        inicioEm: compra.startTime,
        expiraEm: compra.expiryTime,
        atualizadoEm: agora,
      }).where(eq(assinaturasPlay.id, existentePlay.id));
    } else {
      await tx.insert(assinaturasPlay).values({
        id: gerarId(),
        contaId,
        assinaturaId,
        packageName,
        productId: compra.productId || req.productId,
        purchaseTokenHash: tokenHash,
        orderId: compra.orderId,
        estadoPlay: compra.subscriptionState,
        acknowledgedEm,
        emTesteGratis: compra.emTesteGratis,
        autoRenewEnabled: compra.autoRenewing,
        inicioEm: compra.startTime,
        expiraEm: compra.expiryTime,
        ultimaNotificacaoEm: null,
        ultimoEventoOrdem: 0,
        criadoEm: agora,
        atualizadoEm: agora,
      });
    }

    await registrarEvento(tx, nova, 'play_compra_validada', {
      estadoPlay: compra.subscriptionState,
      productId: compra.productId || req.productId,
      acknowledged: Boolean(acknowledgedEm),
      emTesteGratis: compra.emTesteGratis,
      expiraEm: compra.expiryTime.toISOString(),
    }, agora);

    return respostaAssinatura(nova, agora);
  });
}

export async function ativarPlanoGratuito(db: Db, contaId: string, relogio: Relogio, cobrancaDesativada: boolean): Promise<AssinaturaRes> {
  if (cobrancaDesativada) {
    throw new ErroApi(409, 'cobranca_desativada', 'O acesso está liberado sem cobrança de assinatura.');
  }
  const agora = relogio.agora();
  return db.transaction(async (tx) => {
    const { assinatura: bruta, clienteRef } = await carregarAssinatura(tx, contaId, agora);
    const atual = avaliar(bruta, agora);
    if (ehClienteRefPlay(clienteRef) && STATUS_COM_COBRANCA_VIVA.includes(atual.status)) {
      throw new ErroApi(
        409,
        'gerenciado_pela_google_play',
        'Esta assinatura é gerenciada pela Google Play. Cancele-a na Google Play antes de mudar para o plano Free, senão a cobrança continua.',
      );
    }
    const id = atual.status === 'sem_assinatura' ? gerarId() : atual.id;
    const nova: Assinatura = {
      ...criarAssinaturaGratuita({ id, contaId, agora }),
      criadaEm: atual.status === 'sem_assinatura' ? agora : atual.criadaEm,
      periodoAtualFim: adicionarMeses(agora, 120),
      // Cupom é vitalício: passar pelo Free não pode apagá-lo (docs/assinatura-unica-e-cupons.md).
      cupom: atual.cupom ?? null,
    };
    // Limpa o vínculo com a Play/cartão: uma RTDN do token antigo não pode mais alterar o Free.
    await salvarAssinatura(tx, nova, agora, null);
    await registrarEvento(tx, nova, 'plano_free_ativado', {}, agora);
    return respostaAssinatura(nova, agora);
  });
}

export async function processarRtdnGooglePlay(
  amb: AmbienteGooglePlay,
  corpo: unknown,
): Promise<{ processado: boolean; motivo?: string; estado?: string }> {
  const notif = decodificarRtdnPubSub(corpo);
  if (!notif) return { processado: false, motivo: 'payload_invalido' };
  if (notif.isTest) return { processado: true, motivo: 'teste' };
  if (notif.packageName !== amb.packageName) return { processado: false, motivo: 'pacote_desconhecido' };
  if (!notif.purchaseToken) return { processado: false, motivo: 'sem_token' };

  const tokenHash = hashPurchaseToken(notif.purchaseToken);
  const [registro] = await amb.db.select().from(assinaturasPlay).where(eq(assinaturasPlay.purchaseTokenHash, tokenHash));
  if (!registro) return { processado: false, motivo: 'token_desconhecido' };

  // Proteção contra notificações fora de ordem: evento mais antigo nunca sobrescreve estado mais novo.
  if (notif.eventTimeMillis > 0 && notif.eventTimeMillis < registro.ultimoEventoOrdem) {
    return { processado: false, motivo: 'evento_fora_de_ordem' };
  }

  const compra = await amb.verificador.consultarAssinatura(notif.packageName, notif.purchaseToken);
  const agora = amb.relogio.agora();
  const produto = resolverProdutoPlay({ productId: compra.productId, basePlanId: compra.basePlanId, produtoEsperado: amb.skuProMensal });
  if (!produto.ok) return { processado: false, motivo: 'produto_desconhecido' };
  let acknowledgedAgora = false;
  if (estadoComprado(compra.subscriptionState) && compra.acknowledgementState !== 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED') {
    await amb.verificador.confirmarAssinatura(notif.packageName, compra.productId || registro.productId, notif.purchaseToken);
    acknowledgedAgora = true;
  }

  return amb.db.transaction(async (tx) => {
    const [atualPlay] = await tx.select().from(assinaturasPlay)
      .where(eq(assinaturasPlay.id, registro.id)).for('update');
    if (!atualPlay) return { processado: false, motivo: 'token_desconhecido' };
    if (notif.eventTimeMillis > 0 && notif.eventTimeMillis < atualPlay.ultimoEventoOrdem) {
      return { processado: false, motivo: 'evento_fora_de_ordem' };
    }

    const { assinatura, clienteRef } = await carregarAssinatura(tx, atualPlay.contaId, agora);
    // Se a assinatura da conta foi substituída (outro token Play, cartão ou Free), este token
    // não governa mais a licença: só a linha de auditoria da Play é atualizada.
    const vigente = clienteRef === clienteRefPlay(tokenHash);
    const nova = vigente ? aplicarCompraPlay(assinatura, compra, produto, agora) : assinatura;
    if (vigente) await salvarAssinatura(tx, nova, agora);

    const novaOrdem = Math.max(atualPlay.ultimoEventoOrdem, notif.eventTimeMillis);
    await tx.update(assinaturasPlay).set({
      orderId: compra.orderId ?? atualPlay.orderId,
      estadoPlay: compra.subscriptionState,
      acknowledgedEm: acknowledgedAgora || compra.acknowledgementState === 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED'
        ? (atualPlay.acknowledgedEm ?? agora)
        : atualPlay.acknowledgedEm,
      emTesteGratis: compra.emTesteGratis,
      autoRenewEnabled: compra.autoRenewing,
      inicioEm: compra.startTime ?? atualPlay.inicioEm,
      expiraEm: compra.expiryTime,
      ultimaNotificacaoEm: agora,
      ultimoEventoOrdem: novaOrdem,
      atualizadoEm: agora,
    }).where(eq(assinaturasPlay.id, atualPlay.id));

    const chaveUnica = notif.eventTimeMillis > 0
      ? `rtdn:${tokenHash.slice(0, 16)}:${notif.eventTimeMillis}:${notif.notificationType ?? 0}:${compra.subscriptionState}`
      : undefined;
    if (!vigente) {
      await registrarEvento(tx, nova, 'play_rtdn_ignorada', {
        motivo: 'assinatura_substituida',
        notificationType: notif.notificationType,
        estadoPlay: compra.subscriptionState,
        eventTimeMillis: notif.eventTimeMillis,
      }, agora, chaveUnica);
      return { processado: false, motivo: 'assinatura_substituida' };
    }
    await registrarEvento(tx, nova, 'play_rtdn', {
      notificationType: notif.notificationType,
      estadoPlay: compra.subscriptionState,
      eventTimeMillis: notif.eventTimeMillis,
    }, agora, chaveUnica);

    return { processado: true, estado: nova.status };
  });
}

export function configuracaoCobrancaAtual(deps: { cobrancaDesativada?: boolean; billingProvider?: string; googlePlayPackageName?: string; googlePlaySkuPro?: string }) {
  const canal: 'disabled' | 'mock' | 'google_play' = deps.cobrancaDesativada
    ? 'disabled'
    : (deps.billingProvider === 'google_play' ? 'google_play' : 'mock');
  return {
    modoGratuito: Boolean(deps.cobrancaDesativada),
    canal,
    planoPadrao: 'free' as const,
    packageName: deps.googlePlayPackageName ?? GOOGLE_PLAY_PACOTE_PADRAO,
    skuProMensal: deps.googlePlaySkuPro ?? GOOGLE_PLAY_SKU_PRO_PADRAO,
  };
}
