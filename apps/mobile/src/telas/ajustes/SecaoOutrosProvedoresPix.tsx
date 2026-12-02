import type { AmbienteConectorPix, ConexaoProvedorPix, ProvedorConectorPix } from '@pdv/shared';
import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner } from '@/componentes/Banner';
import { Botao } from '@/componentes/Botao';
import { Campo } from '@/componentes/Campo';
import { Cartao } from '@/componentes/Cartao';
import { Secao } from '@/componentes/Secao';
import { Segmentado } from '@/componentes/Segmentado';
import { StatusPill } from '@/componentes/StatusPill';
import { Texto } from '@/componentes/Texto';
import { useToast } from '@/componentes/Toast';
import { useDados, usePreferencias } from '@/dados/hooks';
import { mensagemDeErro } from '@/servicos/backend';
import { cores, textoMonograma } from '@/tema';
import {
  CONECTORES_PIX,
  enderecoWebhook,
  faltaCompradorPicPay,
  montarReqConexao,
  rotuloWebhook,
  situacaoDoConector,
  type InfoConector,
  type ValoresConector,
} from '@/util/conectoresPix';
import { PROVEDORES_CONECTOR } from '@/util/provedores';

/** Asaas, PicPay e PagBank: o lojista cola a credencial e o Pix automático passa a sair pelo provedor. */
export function SecaoOutrosProvedoresPix({ ativo }: { ativo: boolean }) {
  const dados = useDados();
  const toast = useToast();
  const { definirConexao } = usePreferencias();
  const [conexoes, setConexoes] = useState<Partial<Record<ProvedorConectorPix, ConexaoProvedorPix>>>({});
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!ativo || !dados.backend.listarConexoesPix) return;
    try {
      const lista = await dados.backend.listarConexoesPix();
      setConexoes(Object.fromEntries(lista.map((c) => [c.provedor, c])));
      for (const c of lista) await definirConexao(c.provedor, c.conectada);
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  }, [ativo, dados.backend, definirConexao]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  if (!ativo) return null;

  return (
    <Secao titulo="Outros provedores Pix">
      <Texto estilo="corpo" cor={cores.ink2}>
        Conecte sua conta para gerar Pix com QR Code e confirmação automática. A credencial vai direto para o servidor e não fica guardada neste aparelho.
      </Texto>
      {erro ? <Banner tipo="erro" texto={erro} /> : null}
      {CONECTORES_PIX.map((info) => (
        <CartaoConector
          key={info.provedor}
          info={info}
          conexao={conexoes[info.provedor]}
          onConexao={async (c) => {
            setConexoes((atual) => ({ ...atual, [info.provedor]: c }));
            await definirConexao(info.provedor, c.conectada);
          }}
          toast={toast}
        />
      ))}
    </Secao>
  );
}

function CartaoConector({
  info,
  conexao,
  onConexao,
  toast,
}: {
  info: InfoConector;
  conexao: ConexaoProvedorPix | undefined;
  onConexao: (c: ConexaoProvedorPix) => Promise<void>;
  toast: ReturnType<typeof useToast>;
}) {
  const dados = useDados();
  const visual = PROVEDORES_CONECTOR.find((p) => p.id === info.provedor)!;
  const situacao = situacaoDoConector(conexao);
  const reconectando = situacao !== 'desconectado';
  const [valores, setValores] = useState<ValoresConector>({});
  const [ambiente, setAmbiente] = useState<AmbienteConectorPix>('producao');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const ambienteConexao = conexao?.ambiente ?? null;
  useEffect(() => {
    if (ambienteConexao) setAmbiente(ambienteConexao);
  }, [ambienteConexao]);

  const conectar = async () => {
    if (!dados.backend.conectarProvedorPix || ocupado) return;
    const montado = montarReqConexao(info.provedor, valores, ambiente, reconectando, Boolean(conexao?.compradorConfigurado));
    if ('erro' in montado) {
      setErro(montado.erro);
      return;
    }
    setOcupado(true);
    setErro(null);
    try {
      const res = await dados.backend.conectarProvedorPix(info.provedor, montado.req);
      setValores({});
      await onConexao(res);
      toast.mostrar(`${info.nome} conectado.`, { tipo: 'sucesso' });
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setOcupado(false);
    }
  };

  const desconectar = async () => {
    if (!dados.backend.desconectarProvedorPix || ocupado) return;
    setOcupado(true);
    setErro(null);
    try {
      await dados.backend.desconectarProvedorPix(info.provedor);
      setValores({});
      if (conexao) {
        await onConexao({ ...conexao, conectada: false, contaRotulo: null, ambiente: null, credencialRecusadaDesde: null });
      }
      toast.mostrar(`${info.nome} desconectado.`, { tipo: 'sucesso' });
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setOcupado(false);
    }
  };

  const endereco = conexao?.conectada && conexao.webhook.modo === 'manual' ? enderecoWebhook(conexao) : null;
  const copiar = async () => {
    if (!endereco) return;
    await Clipboard.setStringAsync(endereco.texto);
    toast.mostrar(endereco.completo ? 'Endereço do aviso copiado.' : 'Caminho do aviso copiado.', { tipo: 'sucesso' });
  };

  return (
    <Cartao>
      <View style={estilos.cabecalho}>
        <View style={[estilos.monograma, { backgroundColor: visual.fundo }]}>
          <Texto cor={visual.cor} style={textoMonograma}>
            {visual.monograma}
          </Texto>
        </View>
        <View style={estilos.titulo}>
          <Texto estilo="tituloM">{info.nome}</Texto>
          <Texto estilo="legenda" cor={cores.ink3}>
            {conexao?.conectada && conexao.contaRotulo
              ? `Conta ${conexao.contaRotulo}${conexao.ambiente === 'sandbox' ? ' · testes' : ''}`
              : 'Pix automático na tela'}
          </Texto>
        </View>
        <StatusPill
          tipo={situacao === 'conectado' ? 'aberto' : situacao === 'reconectar' ? 'atencao' : 'inativo'}
          texto={situacao === 'conectado' ? 'Conectado' : situacao === 'reconectar' ? 'Reconectar' : 'Desconectado'}
        />
      </View>

      <Texto estilo="corpo" cor={cores.ink2}>
        {info.comoObter}
      </Texto>

      {situacao === 'reconectar' ? (
        <Banner tipo="atencao" texto={`O ${info.nome} recusou a credencial. Cole uma nova para voltar a cobrar por Pix automático.`} />
      ) : null}
      {conexao?.conectada ? (
        <Texto estilo="legenda" cor={cores.ink3}>
          {rotuloWebhook(conexao)}
        </Texto>
      ) : null}
      {faltaCompradorPicPay(conexao) ? (
        <Banner tipo="atencao" texto="Faltam os dados do titular (nome, e-mail e CPF/CNPJ). Sem eles o PicPay não gera cobranças. Preencha abaixo e toque em Atualizar." />
      ) : null}
      {endereco ? (
        <View style={estilos.bloco}>
          <Texto estilo="legenda" cor={cores.ink2}>
            {endereco.completo
              ? `No painel do ${info.nome}, cadastre o aviso de pagamento (webhook) com este endereço:`
              : `No painel do ${info.nome}, cadastre o aviso de pagamento (webhook) com o endereço da API seguido deste caminho. O endereço público da API ainda não está configurado no servidor:`}
          </Texto>
          <Texto estilo="corpoMedio" selectable>
            {endereco.texto}
          </Texto>
          <Botao rotulo={endereco.completo ? 'Copiar endereço do aviso' : 'Copiar caminho do aviso'} icone="copiar" variante="terciario" tamanho="S" onPress={() => void copiar()} />
        </View>
      ) : null}
      {erro ? <Banner tipo="erro" texto={erro} /> : null}

      <View style={estilos.formulario}>
        {info.campos.map((campo) => (
          <Campo
            key={campo.chave}
            rotulo={campo.rotulo}
            value={valores[campo.chave] ?? ''}
            onChangeText={(t) => {
              setValores((v) => ({ ...v, [campo.chave]: t }));
              setErro(null);
            }}
            secureTextEntry={campo.segredo}
            autoCapitalize={campo.chave === 'compradorNome' ? 'words' : 'none'}
            autoCorrect={false}
            autoComplete="off"
            {...(campo.teclado ? { keyboardType: campo.teclado } : {})}
            ajuda={
              (campo.opcionalAoReconectar && reconectando) || (campo.comprador && reconectando && conexao?.compradorConfigurado)
                ? 'Deixe em branco para manter o atual.'
                : campo.ajuda
            }
          />
        ))}
        {info.seletorAmbiente ? (
          <Segmentado
            rotuloGrupo={`Ambiente do ${info.nome}`}
            valor={ambiente}
            onChange={setAmbiente}
            opcoes={[
              { valor: 'producao', rotulo: 'Produção' },
              { valor: 'sandbox', rotulo: 'Testes' },
            ]}
          />
        ) : null}
        <Botao rotulo={reconectando ? `Atualizar ${info.nome}` : `Conectar ${info.nome}`} carregando={ocupado} onPress={() => void conectar()} />
        {conexao?.conectada ? (
          <Botao rotulo={`Desconectar ${info.nome}`} variante="perigo" tamanho="S" desabilitado={ocupado} onPress={() => void desconectar()} />
        ) : null}
      </View>
    </Cartao>
  );
}

const estilos = StyleSheet.create({
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  monograma: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  titulo: { flex: 1, minWidth: 0, gap: 2 },
  bloco: { gap: 6 },
  formulario: { gap: 10, paddingTop: 4 },
});
