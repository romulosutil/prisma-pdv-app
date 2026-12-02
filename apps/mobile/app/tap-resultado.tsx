import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Botao } from '@/componentes/Botao';
import { TelaBase } from '@/componentes/TelaBase';
import { Texto } from '@/componentes/Texto';
import { totalDoCarrinho, valorRestante } from '@/dados/carrinho';
import { useDados } from '@/dados/hooks';
import { lerTapPendente, limparTapPendente } from '@/dados/tapPendente';
import { registrar as registrarDiagnostico } from '@/diagnostico/registro';
import { cores } from '@/tema';
import { lerResultadoInfiniteTap } from '@/util/infiniteTap';

/** Destino de pdv://tap-resultado: conclui o pagamento no InfiniteTap ou volta ao cartão com o NSU manual. */
export default function TapResultado() {
  const router = useRouter();
  const dados = useDados();
  const params = useLocalSearchParams();
  const [erro, setErro] = useState<string | null>(null);
  const [valorVolta, setValorVolta] = useState<string | null>(null);
  const executou = useRef(false);

  useEffect(() => {
    if (executou.current) return;
    executou.current = true;
    void (async () => {
      const armazenamento = dados.armazenamentoDaLoja;
      try {
        const pendente = await lerTapPendente(armazenamento);
        if (!pendente) {
          setErro('Não há cobrança InfiniteTap em andamento. Se já cobrou, digite o NSU do comprovante.');
          return;
        }
        setValorVolta(String(pendente.valorCentavos));
        const resultado = lerResultadoInfiniteTap(params, pendente.pedidoId);
        if (resultado.tipo !== 'aprovado') {
          registrarDiagnostico('pagamento', 'retorno InfiniteTap não aprovado', { resultado: resultado.tipo });
          if (resultado.tipo === 'recusado') await limparTapPendente(armazenamento);
          setErro(resultado.motivo);
          return;
        }
        const atual = dados.carrinho.obter();
        if (atual.itens.length === 0) {
          setErro('A venda não está mais aberta. Confira o comprovante no InfinitePay antes de refazer a cobrança.');
          return;
        }
        // Retorno repetido (ex.: app recriado): não registra a parcela duas vezes.
        if (valorRestante(totalDoCarrinho(atual.itens), atual.parcelas) > 0) {
          await dados.carrinho.adicionarParcela({
            meio: 'tap',
            provedor: 'infinitepay',
            confirmacao: 'aparelho',
            identificadorExterno: resultado.nsu,
            maquininha: 'InfiniteTap',
            valorCentavos: pendente.valorCentavos,
          });
          registrarDiagnostico('pagamento', 'pagamento recebido', { meio: 'tap', provedor: 'infinitepay', valorCentavos: pendente.valorCentavos, resultado: 'aprovado' });
        }
        await limparTapPendente(armazenamento);
        const depois = dados.carrinho.obter();
        if (valorRestante(totalDoCarrinho(depois.itens), depois.parcelas) > 0) {
          router.replace('/pagar/dividir');
          return;
        }
        const venda = await dados.carrinho.concluir();
        router.replace({ pathname: '/pagar/sucesso', params: { venda: venda.id } });
      } catch (e) {
        setErro(e instanceof Error ? e.message : 'Não foi possível registrar o pagamento do InfiniteTap.');
      }
    })();
  }, [dados, params, router]);

  return (
    <TelaBase>
      <View style={estilos.conteudo}>
        {erro ? (
          <>
            <Texto estilo="tituloM">Cobrança no InfiniteTap não concluída</Texto>
            <Texto cor={cores.ink2}>{erro}</Texto>
            <Botao
              rotulo="Voltar ao cartão e digitar NSU"
              larguraTotal
              onPress={() => router.replace({ pathname: '/pagar/cartao', params: { tap: '1', ...(valorVolta ? { valor: valorVolta } : {}) } })}
            />
          </>
        ) : (
          <Texto cor={cores.ink2}>Confirmando o pagamento do InfiniteTap...</Texto>
        )}
      </View>
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  conteudo: { flex: 1, gap: 16, justifyContent: 'center', padding: 16 },
});
