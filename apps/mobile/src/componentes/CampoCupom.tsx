import { basePlanPlayDoCupom, encontrarCupom, type CupomAplicado } from '@pdv/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { cores } from '@/tema';
import { Botao } from './Botao';
import { Campo } from './Campo';
import { Texto } from './Texto';

export const ERRO_CUPOM_INVALIDO = 'Cupom inválido. Confira o código e tente novamente.';
export const ERRO_CUPOM_PENDENTE = 'Aplique ou remova o cupom antes de continuar.';
export const ERRO_CUPOM_FORA_DA_PLAY = 'Este cupom não vale para assinatura pela Google Play.';

export interface OpcoesCupom {
  /** Na compra pela Google Play o cupom precisa ter um plano base próprio; senão é recusado. */
  exigirPlay?: boolean;
}

export interface EstadoCupom {
  codigo: string;
  cupom: CupomAplicado | null;
  erro: string | null;
  /** Há um código digitado que ainda não foi aplicado (bloqueia o avanço). */
  pendente: boolean;
  editar(valor: string): void;
  /** Aplica o código digitado ou, se já aplicado, remove o cupom. */
  alternar(): void;
  /** Retorna false (e mostra o erro ao lado do campo) se houver código digitado e não aplicado. */
  podeContinuar(): boolean;
}

export function useCupom({ exigirPlay = false }: OpcoesCupom = {}): EstadoCupom {
  const [codigo, setCodigo] = useState('');
  const [cupom, setCupom] = useState<CupomAplicado | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const pendente = codigo.trim().length > 0 && !cupom;

  return {
    codigo,
    cupom,
    erro,
    pendente,
    editar(valor) {
      setCodigo(valor);
      setCupom(null);
      setErro(null);
    },
    alternar() {
      if (cupom) {
        setCupom(null);
        setCodigo('');
        setErro(null);
        return;
      }
      const encontrado = encontrarCupom(codigo);
      if (!encontrado) {
        setErro(ERRO_CUPOM_INVALIDO);
        return;
      }
      if (exigirPlay && !basePlanPlayDoCupom(encontrado.codigo)) {
        setErro(ERRO_CUPOM_FORA_DA_PLAY);
        return;
      }
      setErro(null);
      setCodigo(encontrado.codigo);
      setCupom(encontrado);
    },
    podeContinuar() {
      if (!pendente) return true;
      setErro(ERRO_CUPOM_PENDENTE);
      return false;
    },
  };
}

export interface CampoCupomProps {
  estado: EstadoCupom;
  /** Complemento da mensagem de cupom aplicado (ex.: preço com desconto). */
  detalhe?: string;
}

export function CampoCupom({ estado, detalhe }: CampoCupomProps) {
  const { cupom } = estado;
  return (
    <View style={estilos.cupom}>
      <Campo
        rotulo="Cupom de desconto (opcional)"
        value={estado.codigo}
        maxLength={40}
        autoCapitalize="characters"
        autoCorrect={false}
        erro={estado.erro}
        onChangeText={estado.editar}
      />
      <Botao rotulo={cupom ? 'Remover cupom' : 'Aplicar cupom'} variante="secundario" onPress={estado.alternar} />
      {cupom ? (
        <Texto estilo="corpoMedio" cor={cores.folha} accessibilityLiveRegion="polite">
          {`${cupom.codigo}: ${cupom.percentualDesconto}% de desconto vitalício.${detalhe ? ` ${detalhe}` : ''}`}
        </Texto>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  cupom: { gap: 12 },
});
