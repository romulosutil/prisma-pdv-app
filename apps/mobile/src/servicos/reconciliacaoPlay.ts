import type { ConfiguracaoCobrancaRes, ConfirmarCompraPlayReq } from '@pdv/shared';
import { registrar } from '@/diagnostico/registro';
import { ErroBackend } from './backend';
import type { PontePlayBillingNativa } from './playBilling';

export type ResultadoReconciliacaoPlay =
  /** Sem sessão, fora do Android, canal que não é Google Play, ou a conta mudou no meio. */
  | 'ignorado'
  | 'sem_compra'
  | 'confirmada'
  | 'pendente'
  | 'sem_conexao'
  /** O servidor recusou a compra de forma definitiva (400/409). */
  | 'recusada'
  /** A Google Play ou o servidor não responderam; tenta de novo na próxima execução. */
  | 'indisponivel';

export interface DepsReconciliacaoPlay {
  temSessao(): boolean;
  /** Muda quando a conta ou o escopo mudam; uma execução em curso para se isso acontecer. */
  vinculo(): string;
  /** `null` quando não foi possível saber o canal (sem rede, modo demo). */
  obterConfiguracao(): Promise<ConfiguracaoCobrancaRes | null>;
  /** Código de cupom guardado para reenviar na confirmação (nunca o token da compra). */
  obterCupom(): Promise<string | null>;
  confirmar(req: ConfirmarCompraPlayReq): Promise<void>;
  aoMudarPendente(pendente: boolean): void;
  /** Ponte nativa injetada (testes). `undefined` usa o módulo real. */
  ponte?: PontePlayBillingNativa | null;
}

function recusaDefinitiva(erro: unknown): boolean {
  return erro instanceof ErroBackend && (erro.status === 409 || erro.status === 400);
}

/**
 * Recupera compras da Google Play que o servidor ainda não confirmou. A Play reembolsa a compra sem
 * acknowledge em 3 dias; se a rede cai entre a compra e a confirmação, o token só existe na própria
 * Play. Por isso o app não guarda token: consulta a Play e confirma o que estiver comprado e não
 * reconhecido (a confirmação é idempotente por token e conta). Nunca lança nem registra o token.
 */
export class ReconciliadorPlay {
  private emAndamento: Promise<ResultadoReconciliacaoPlay> | null = null;

  constructor(private readonly deps: DepsReconciliacaoPlay) {}

  reconciliar(): Promise<ResultadoReconciliacaoPlay> {
    if (this.emAndamento) return this.emAndamento;
    const execucao = this.executar()
      .catch((erro): ResultadoReconciliacaoPlay => {
        registrar('assinatura', 'reconciliação da Google Play falhou', { erro: erro instanceof Error ? erro.name : 'desconhecido' });
        return 'indisponivel';
      })
      .finally(() => {
        this.emAndamento = null;
      });
    this.emAndamento = execucao;
    return execucao;
  }

  private async executar(): Promise<ResultadoReconciliacaoPlay> {
    const { deps } = this;
    if (!deps.temSessao()) return 'ignorado';
    const vinculo = deps.vinculo();
    const mudou = () => vinculo !== deps.vinculo() || !deps.temSessao();

    const config = await deps.obterConfiguracao().catch(() => null);
    if (mudou()) return 'ignorado';
    if (config?.canal !== 'google_play') return 'ignorado';
    // Import tardio: o módulo depende do react-native e só importa quando o canal é a Google Play.
    const { consultarComprasPlay, playBillingDisponivel } = await import('./playBilling');
    if (!playBillingDisponivel(deps.ponte)) return 'ignorado';

    let compras;
    try {
      compras = await consultarComprasPlay({ sku: config.skuProMensal }, deps.ponte);
    } catch (erro) {
      registrar('assinatura', 'consulta de compras da Google Play falhou', { codigo: (erro as { code?: unknown } | null)?.code ?? null });
      return 'indisponivel';
    }
    if (mudou()) return 'ignorado';

    const pendentes = compras.filter((c) => c.estado === 'pendente');
    deps.aoMudarPendente(pendentes.length > 0);

    let resultado: ResultadoReconciliacaoPlay = pendentes.length > 0 ? 'pendente' : 'sem_compra';
    const aConfirmar = compras.filter((c) => c.estado !== 'pendente' && c.reconhecida !== true);
    for (const compra of aConfirmar) {
      const codigoCupom = await deps.obterCupom().catch(() => null);
      if (mudou()) return 'ignorado';
      try {
        await deps.confirmar({
          productId: compra.productId,
          purchaseToken: compra.purchaseToken,
          packageName: compra.packageName,
          ...(codigoCupom ? { codigoCupom } : {}),
        });
        resultado = 'confirmada';
      } catch (erro) {
        if (erro instanceof ErroBackend && erro.codigo === 'rede') return resultado === 'confirmada' ? resultado : 'sem_conexao';
        if (recusaDefinitiva(erro)) {
          const status = (erro as ErroBackend).status;
          registrar('assinatura', 'servidor recusou a compra da Google Play', { codigo: (erro as ErroBackend).codigo, status });
          if (resultado !== 'confirmada') resultado = 'recusada';
          continue;
        }
        registrar('assinatura', 'confirmação da compra da Google Play adiada', { erro: erro instanceof Error ? erro.name : 'desconhecido' });
        if (resultado !== 'confirmada') resultado = 'indisponivel';
      }
    }
    return resultado;
  }
}
