import { View } from 'react-native';
import type { FalhaCompraPlay } from '@/servicos/erroCompraPlay';
import { MENSAGEM_COMPRA_PENDENTE } from '@/servicos/erroCompraPlay';
import { Banner } from './Banner';

export interface AvisoCompraPlayProps {
  /** Compra com pagamento pendente na Play (estado persistente do serviço). */
  pendente: boolean;
  /** Última falha da compra; só `indisponivel` aparece aqui (as outras viram toast). */
  falha: FalhaCompraPlay | null;
  verificando?: boolean;
  aoVerificar: () => void;
  aoTentarDeNovo: () => void;
}

/** Avisos que ficam na tela até o usuário agir: pagamento pendente e Google Play indisponível. */
export function AvisoCompraPlay({ pendente, falha, verificando, aoVerificar, aoTentarDeNovo }: AvisoCompraPlayProps) {
  const indisponivel = falha?.tipo === 'indisponivel';
  if (!pendente && !indisponivel) return null;
  return (
    <View style={{ gap: 12 }}>
      {pendente ? (
        <Banner
          tipo="atencao"
          texto={MENSAGEM_COMPRA_PENDENTE}
          acao={{ rotulo: verificando ? 'Verificando…' : 'Verificar pagamento', aoPressionar: () => { if (!verificando) aoVerificar(); } }}
        />
      ) : null}
      {indisponivel && falha ? (
        <Banner tipo="erro" texto={falha.mensagem} acao={{ rotulo: 'Tentar de novo', aoPressionar: aoTentarDeNovo }} />
      ) : null}
    </View>
  );
}
