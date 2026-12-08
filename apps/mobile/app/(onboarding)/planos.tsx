import { aplicarDesconto, basePlanPlayDoCupom, formatarBRL, PLANOS, PLANOS_DISPONIVEIS, TESTE_DIAS, type Plano } from '@pdv/shared';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AvisoCompraPlay } from '@/componentes/AvisoCompraPlay';
import { Banner } from '@/componentes/Banner';
import { Botao } from '@/componentes/Botao';
import { CabecalhoEtapa } from '@/componentes/CabecalhoEtapa';
import { CampoCupom, useCupom } from '@/componentes/CampoCupom';
import { CartaoPlano } from '@/componentes/CartaoPlano';
import { TelaBase } from '@/componentes/TelaBase';
import { Texto } from '@/componentes/Texto';
import { useToast } from '@/componentes/Toast';
import { useAssinatura, useConta, useDados } from '@/dados/hooks';
import { useRascunho } from '@/nucleo/rascunho';
import { mensagemDeErro } from '@/servicos/backend';
import type { FalhaCompraPlay } from '@/servicos/erroCompraPlay';
import { assinarPelaPlay, respostaDaVerificacaoPlay } from '@/servicos/fluxoCompraPlay';
import {
  consultarOfertaPlay,
  descreverOfertaPlay,
  type OfertaAssinaturaPlay,
} from '@/servicos/playBilling';
import { useCanalCobranca } from '@/servicos/useCanalCobranca';
import { cores } from '@/tema';

const PLANOS_LOCAIS: Plano[] = PLANOS_DISPONIVEIS.map((id) => PLANOS[id]);

export default function Planos() {
  const router = useRouter();
  const toast = useToast();
  const dados = useDados();
  const { identidade } = useConta();
  const { servico, compraPendentePlay } = useAssinatura();
  const { rascunho, alterar } = useRascunho();
  const { googlePlay: canalGooglePlay, packageName, sku: skuPlay } = useCanalCobranca();
  const [planos, setPlanos] = useState(PLANOS_LOCAIS);
  const [ofertaPlay, setOfertaPlay] = useState<OfertaAssinaturaPlay | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [falhaPlay, setFalhaPlay] = useState<FalhaCompraPlay | null>(null);

  useEffect(() => {
    let ativo = true;
    dados
      .listarPlanos()
      .then((lista) => {
        if (ativo && lista.length > 0) setPlanos(lista);
      })
      .catch(() => undefined);
    return () => {
      ativo = false;
    };
  }, [dados]);

  const escolhido = planos.find((p) => p.id === rascunho.planoId) ?? planos.find((p) => p.id === 'free') ?? planos[0];
  const cupomEstado = useCupom({ exigirPlay: true });
  const cupom = cupomEstado.cupom;
  const basePlanCupom = cupom ? basePlanPlayDoCupom(cupom.codigo) ?? undefined : undefined;
  const ehFree = escolhido?.id === 'free' || (escolhido?.precoMensalCentavos ?? 0) === 0;
  const planoPro = planos.find((p) => p.id === 'pro') ?? PLANOS.pro;
  const descricaoPlay = descreverOfertaPlay(ofertaPlay, aplicarDesconto(planoPro.precoMensalCentavos, cupom));

  useEffect(() => {
    if (!canalGooglePlay) return;
    let ativo = true;
    // A oferta de outro plano base (com ou sem cupom) não pode ficar na tela enquanto a nova carrega.
    setOfertaPlay(null);
    consultarOfertaPlay({ sku: skuPlay, basePlanId: basePlanCupom })
      .then((oferta) => {
        if (ativo) setOfertaPlay(oferta);
      })
      .catch(() => undefined);
    return () => {
      ativo = false;
    };
  }, [canalGooglePlay, skuPlay, basePlanCupom]);

  const continuar = async () => {
    if (!escolhido || ocupado) return;
    if (ehFree) {
      setOcupado(true);
      try {
        if (dados.backend.ativarPlanoGratuito) {
          await servico.ativarPlanoGratuito();
        }
        router.replace('/pagamentos');
      } catch (erro) {
        toast.mostrar(mensagemDeErro(erro), { tipo: 'erro' });
      } finally {
        setOcupado(false);
      }
      return;
    }

    if (canalGooglePlay) {
      if (!cupomEstado.podeContinuar()) return;
      setOcupado(true);
      setFalhaPlay(null);
      try {
        const resultado = await assinarPelaPlay(servico, {
          packageName,
          sku: skuPlay,
          contaId: identidade?.contaId,
          ...(basePlanCupom ? { basePlanId: basePlanCupom } : {}),
          ...(cupom ? { codigoCupom: cupom.codigo } : {}),
        });
        if (resultado.ativada) {
          router.replace('/pagamentos');
        } else {
          // Pendente fica no aviso da tela (compraPendentePlay) e o plano gratuito segue disponível.
          setFalhaPlay(resultado.falha);
          if (resultado.falha.tipo !== 'indisponivel') toast.mostrar(resultado.falha.mensagem, { tipo: resultado.falha.tom });
        }
      } finally {
        setOcupado(false);
      }
      return;
    }

    router.push('/cartao');
  };

  const verificarPagamento = async () => {
    setVerificando(true);
    try {
      const resposta = respostaDaVerificacaoPlay(await servico.reconciliarComprasPlay());
      if (resposta.ativada) router.replace('/pagamentos');
      else toast.mostrar(resposta.mensagem, { tipo: resposta.tom });
    } finally {
      setVerificando(false);
    }
  };

  return (
    <TelaBase
      rolavel
      rodape={
        <>
          <Botao
            rotulo={
              ehFree
                ? 'Começar no plano gratuito'
                : canalGooglePlay
                  ? descricaoPlay.rotuloBotaoOnboarding
                  : `Começar ${TESTE_DIAS} dias grátis`
            }
            carregando={ocupado}
            onPress={() => void continuar()}
          />
          {!ehFree ? (
            <Botao
              rotulo="Continuar no plano gratuito"
              variante="ghost"
              tamanho="M"
              larguraTotal
              desabilitado={ocupado}
              onPress={() => router.replace('/pagamentos')}
            />
          ) : null}
          {escolhido && !ehFree ? (
            <Texto estilo="legenda" cor={cores.ink3} style={estilos.nota}>
              {canalGooglePlay
                ? descricaoPlay.notaCobranca
                : `Inclui ${TESTE_DIAS} dias grátis. Depois, ${formatarBRL(escolhido.precoMensalCentavos)} por mês. Cancele quando quiser.`}
            </Texto>
          ) : null}
        </>
      }
    >
      <CabecalhoEtapa etapa={3} total={6} onVoltar={() => router.back()} />
      <View style={estilos.corpo}>
        <View style={estilos.titulos}>
          <Texto estilo="tituloXL" accessibilityRole="header">
            Escolha seu plano
          </Texto>
          <Texto estilo="corpo" cor={cores.ink2}>
            Comece de graça para vender sem limite de vendas ou assine o Pro para liberar recursos avançados e equipe.
          </Texto>
        </View>
        {canalGooglePlay ? (
          <Banner tipo="info" texto="A assinatura Pro é cobrada e renovada pela Google Play. Cancelamento e reembolso também são feitos na Google Play." />
        ) : null}
        {canalGooglePlay ? (
          <AvisoCompraPlay
            pendente={Boolean(compraPendentePlay)}
            falha={falhaPlay}
            verificando={verificando}
            aoVerificar={() => void verificarPagamento()}
            aoTentarDeNovo={() => void continuar()}
          />
        ) : null}
        <View accessibilityRole="radiogroup" accessibilityLabel="Planos" style={estilos.lista}>
          {planos.map((plano) => {
            const usarOfertaPlay = canalGooglePlay && plano.id === 'pro' && ofertaPlay !== null;
            return (
              <CartaoPlano
                key={plano.id}
                plano={plano}
                selecionado={plano.id === escolhido?.id}
                precoFormatado={usarOfertaPlay ? descricaoPlay.precoFormatado : undefined}
                periodoLabel={usarOfertaPlay ? descricaoPlay.periodoLabel : undefined}
                detalheOferta={usarOfertaPlay ? descricaoPlay.detalheOferta : undefined}
                onPress={() => alterar({ planoId: plano.id })}
              />
            );
          })}
        </View>
        {canalGooglePlay && !ehFree ? (
          <CampoCupom estado={cupomEstado} detalhe={ofertaPlay ? `Na Google Play: ${descricaoPlay.precoPorPeriodo}.` : `Valor de referência: ${descricaoPlay.precoPorPeriodo}.`} />
        ) : null}
      </View>
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  corpo: { gap: 24, paddingTop: 16 },
  titulos: { gap: 8 },
  lista: { gap: 12 },
  nota: { textAlign: 'center' },
});
