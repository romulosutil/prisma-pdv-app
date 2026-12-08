import { formatarData, PLANOS } from '@pdv/shared';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AvisoCompraPlay } from '@/componentes/AvisoCompraPlay';
import { Banner } from '@/componentes/Banner';
import { Botao } from '@/componentes/Botao';
import { Ilustra } from '@/componentes/Ilustra';
import { TelaBase } from '@/componentes/TelaBase';
import { Texto } from '@/componentes/Texto';
import { useAssinatura } from '@/dados/hooks';
import { mensagemDeErro } from '@/servicos/backend';
import type { FalhaCompraPlay } from '@/servicos/erroCompraPlay';
import { respostaDaVerificacaoPlay, restaurarPelaPlay } from '@/servicos/fluxoCompraPlay';
import { abrirGerenciamentoPlay } from '@/servicos/playBilling';
import { useCanalCobranca } from '@/servicos/useCanalCobranca';
import { cores } from '@/tema';

/** Assinatura suspensa (ou cancelada e vencida): orienta regularização ou volta ao Free sem perder dados. */
export default function Bloqueio() {
  const router = useRouter();
  const { assinatura, servico, compraPendentePlay } = useAssinatura();
  const { googlePlay: modoGooglePlay, packageName, sku } = useCanalCobranca();
  const [reativando, setReativando] = useState(false);
  const [verificando, setVerificando] = useState(false);
  const [falhaPlay, setFalhaPlay] = useState<FalhaCompraPlay | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [info, setInfo] = useState<{ texto: string; tipo: 'info' | 'erro' } | null>(null);
  const cancelada = assinatura?.status === 'cancelada';

  const reativar = async () => {
    if (!assinatura) return;
    setErro(null);
    setInfo(null);
    setReativando(true);
    try {
      await servico.reativar(assinatura.planoId);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setReativando(false);
    }
  };

  const restaurarPlay = async () => {
    setErro(null);
    setInfo(null);
    setFalhaPlay(null);
    setReativando(true);
    try {
      const resultado = await restaurarPelaPlay(servico, { packageName, sku });
      if (resultado.ativada) {
        router.replace('/');
      } else if (resultado.falha.tipo === 'indisponivel') {
        setFalhaPlay(resultado.falha);
      } else if (resultado.falha.tipo !== 'pendente') {
        setErro(resultado.falha.mensagem);
      }
    } finally {
      setReativando(false);
    }
  };

  const verificarPagamento = async () => {
    setErro(null);
    setInfo(null);
    setVerificando(true);
    try {
      const resposta = respostaDaVerificacaoPlay(await servico.reconciliarComprasPlay());
      if (resposta.ativada) router.replace('/');
      else setInfo({ texto: resposta.mensagem, tipo: resposta.tom === 'erro' ? 'erro' : 'info' });
    } finally {
      setVerificando(false);
    }
  };

  const usarPlanoGratuito = async () => {
    setErro(null);
    setInfo(null);
    setReativando(true);
    try {
      await servico.ativarPlanoGratuito();
      router.replace('/');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setReativando(false);
    }
  };

  return (
    <TelaBase
      rolavel
      rodape={
        modoGooglePlay ? (
          <>
            <Botao
              rotulo="Regularizar na Google Play"
              onPress={() => void abrirGerenciamentoPlay(packageName, sku)}
            />
            <Botao
              rotulo="Restaurar compra"
              variante="secundario"
              tamanho="M"
              larguraTotal
              carregando={reativando}
              onPress={() => void restaurarPlay()}
            />
            <Botao
              rotulo="Continuar no plano gratuito"
              variante="terciario"
              tamanho="M"
              larguraTotal
              desabilitado={reativando}
              onPress={() => void usarPlanoGratuito()}
            />
          </>
        ) : cancelada ? (
          <>
            <Botao rotulo="Reativar assinatura" onPress={reativar} carregando={reativando} />
            <Botao rotulo="Atualizar cartão" variante="ghost" tamanho="M" larguraTotal onPress={() => router.push('/atualizar-cartao')} />
          </>
        ) : (
          <Botao rotulo="Atualizar cartão" onPress={() => router.push('/atualizar-cartao')} />
        )
      }
    >
      <View style={estilos.centro}>
        <Ilustra kind="pausa" size={200} />
        <Texto estilo="tituloXL" accessibilityRole="header" style={estilos.centrado}>
          {cancelada ? 'Assinatura cancelada' : 'Assinatura suspensa'}
        </Texto>
        <Texto estilo="corpoL" cor={cores.ink2} style={estilos.centrado}>
          {cancelada
            ? `Seu acesso ao plano ${assinatura ? PLANOS[assinatura.planoId].nome : 'Pro'} terminou${assinatura?.acessoAte ? ` em ${formatarData(assinatura.acessoAte)}` : ''}.`
            : modoGooglePlay
              ? 'Sua assinatura Pro não está ativa no momento. Você pode regularizar pela Google Play ou usar o plano gratuito.'
              : 'Não conseguimos cobrar seu cartão e o prazo de 7 dias terminou. Atualize o cartão para voltar a abrir vendas.'}
        </Texto>
        <Texto estilo="corpo" cor={cores.ink3} style={estilos.centrado}>
          Seus registros permanecem preservados. Consulte o suporte para exportação e pedidos de exclusão.
        </Texto>
        <Botao rotulo="Suporte, privacidade e exportação" variante="terciario" onPress={() => router.push('/suporte')} />
        {modoGooglePlay ? (
          <View style={estilos.aviso}>
            <AvisoCompraPlay
              pendente={Boolean(compraPendentePlay)}
              falha={falhaPlay}
              verificando={verificando}
              aoVerificar={() => void verificarPagamento()}
              aoTentarDeNovo={() => void restaurarPlay()}
            />
          </View>
        ) : null}
        {info ? (
          <View style={estilos.aviso}>
            <Banner tipo={info.tipo} texto={info.texto} />
          </View>
        ) : null}
        {erro ? (
          <View style={estilos.aviso}>
            <Banner tipo="erro" texto={erro} />
          </View>
        ) : null}
      </View>
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 24 },
  centrado: { textAlign: 'center' },
  aviso: { alignSelf: 'stretch' },
});
