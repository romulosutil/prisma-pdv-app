import { useEffect, useState } from 'react';
import { useRouter, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import type { RevisaoVenda } from '@pdv/shared';
import { Botao } from '@/componentes/Botao';
import { Campo } from '@/componentes/Campo';
import { Ilustra } from '@/componentes/Ilustra';
import { TelaBase } from '@/componentes/TelaBase';
import { Texto } from '@/componentes/Texto';
import { useToast } from '@/componentes/Toast';
import { useConta, useDados, useProdutos, useSincronizacao, useVendas } from '@/dados/hooks';
import type { EntradaSync } from '@/dados/syncTipos';
import { mensagemDeErro } from '@/servicos/backend';
import { descreverMotivoSync } from '@/servicos/motivosSync';
import { cores, raio } from '@/tema';
import { CabecalhoCaixa } from './CabecalhoCaixa';
import { LinhaValor } from './LinhaValor';
import { exportarPendencias } from './exportarPendencias';

function EstadoRevisao({ entrada, revisao }: { entrada: EntradaSync; revisao: RevisaoVenda | undefined }) {
  if (revisao?.estado === 'recusada' || (!revisao && entrada.motivo === 'venda_recusada_na_revisao')) {
    return <>
      <Texto estilo="corpoMedio" accessibilityRole="alert">Recusada pelo dono</Texto>
      {revisao?.justificativa ? <Texto estilo="corpo" selectable>{`Justificativa do dono: ${revisao.justificativa}`}</Texto> : null}
      <Texto estilo="corpo">A venda não entra no caixa, mas continua guardada neste aparelho, sem alteração, e pode ser exportada no arquivo de pendências.</Texto>
    </>;
  }
  if (revisao?.estado === 'aceita') return <Texto estilo="corpoMedio">Aceita pelo dono. Sincronize para concluir o envio; a venda sai da fila quando o servidor confirmar.</Texto>;
  if (revisao?.estado === 'pendente' || entrada.motivo === 'venda_em_revisao') return <Texto estilo="corpoMedio">Aguardando a decisão do dono. A venda continua guardada neste aparelho.</Texto>;
  return null;
}

export function StatusSincronizacao() {
  const dados = useDados();
  const router = useRouter();
  const toast = useToast();
  const { identidade } = useConta();
  const { situacao, pendentes, rejeitadas, ultimaSincronizacaoEm, mensagem, servico } = useSincronizacao();
  const { produtos } = useProdutos();
  const { vendas, numeroDe } = useVendas();
  const [entradas, setEntradas] = useState<EntradaSync[]>([]);
  const [revisoes, setRevisoes] = useState<RevisaoVenda[]>([]);
  const [observacoes, setObservacoes] = useState<Record<string, string>>({});
  const [pedindo, setPedindo] = useState<string | null>(null);
  const [exportando, setExportando] = useState(false);
  const demo = situacao === 'local';
  const ocupado = situacao === 'sincronizando';
  const semSessao = situacao === 'sem_sessao' || situacao === 'reautenticacao';
  const dono = !!identidade && (!identidade.papel || identidade.papel === 'dono');
  const conectado = !demo && !semSessao && dados.backend.modo === 'http';

  useEffect(() => {
    let atual = true;
    dados.listarPendenciasSync().then((lista) => { if (atual) setEntradas(lista); }).catch(() => { if (atual) setEntradas([]); });
    return () => { atual = false; };
  }, [dados, situacao, pendentes, rejeitadas, ultimaSincronizacaoEm, mensagem]);

  useEffect(() => {
    let atual = true;
    if (!conectado || (!dono && rejeitadas === 0)) { setRevisoes([]); return () => { atual = false; }; }
    // Durante a sincronização mantém a última lista; a consulta volta ao terminar.
    if (ocupado) return () => { atual = false; };
    servico.listarRevisoes().then((lista) => { if (atual) setRevisoes(lista); }).catch(() => { if (atual) setRevisoes([]); });
    return () => { atual = false; };
  }, [servico, conectado, ocupado, dono, rejeitadas, pendentes, ultimaSincronizacaoEm]);

  const revisaoDe = (e: EntradaSync) => revisoes.find((r) => r.id === e.mutacao.id);
  const revisoesPendentes = revisoes.filter((r) => r.estado === 'pendente').length;
  const pedirRevisao = async (e: EntradaSync) => {
    setPedindo(e.mutacao.id);
    try {
      const revisao = await servico.pedirRevisao(e.mutacao.id, observacoes[e.mutacao.id]);
      setRevisoes((lista) => [revisao, ...lista.filter((r) => r.id !== revisao.id)]);
      toast.mostrar('Pedido enviado ao dono. A venda continua guardada neste aparelho.');
    } catch (erro) {
      toast.mostrar(mensagemDeErro(erro), { tipo: 'erro' });
    } finally { setPedindo(null); }
  };

  const verificar = async () => {
    try { await servico.sincronizar({ forcar: true }); }
    catch { toast.mostrar('Não foi possível sincronizar. Seus registros continuam guardados.', { tipo: 'erro' }); }
  };
  const exportar = async () => {
    setExportando(true);
    try { await exportarPendencias(await servico.exportar()); }
    catch { toast.mostrar('Não foi possível exportar agora. Os registros continuam guardados.', { tipo: 'erro' }); }
    finally { setExportando(false); }
  };
  const retentar = async () => {
    try { await servico.retentarRejeitadas(); await verificar(); }
    catch { toast.mostrar('Entre novamente na mesma conta antes de tentar os registros em revisão.', { tipo: 'erro' }); }
  };
  const titulo = demo ? 'Modo local: dados neste aparelho'
    : semSessao ? 'Entre novamente para sincronizar'
      : ocupado ? 'Sincronizando seus registros'
        : situacao === 'offline' ? 'Sem conexão com o servidor'
          : rejeitadas > 0 ? 'Há registros para revisão'
            : pendentes > 0 ? 'Há registros aguardando envio'
              : ultimaSincronizacaoEm ? 'Dados confirmados no servidor' : 'Aguardando primeira sincronização';

  return (
    <TelaBase rolavel bordas={['top']} style={estilos.tela}>
      <CabecalhoCaixa secao="sync" />
      <View style={estilos.estado}>
        <Ilustra kind={demo || situacao === 'offline' || semSessao ? 'offline' : 'check'} size={140} />
        <View accessibilityLiveRegion="polite" style={estilos.textos}>
          <Texto estilo="tituloL" accessibilityRole="header" style={estilos.centro}>{titulo}</Texto>
          <Texto estilo="corpo" cor={cores.ink2} style={estilos.centro}>
            {demo ? 'Esta demonstração não envia os dados para um servidor.'
              : semSessao ? 'Os dados locais foram preservados. Entre na mesma conta para continuar o envio e a recuperação.'
                : 'Só retiramos um registro da fila quando o servidor confirma. Registros ainda pendentes permanecem neste aparelho.'}
          </Texto>
          {mensagem && mensagem !== 'Sem conexão com o servidor.' ? <Texto estilo="legenda" cor={cores.ink2} style={estilos.centro}>{mensagem}</Texto> : null}
        </View>
      </View>
      <View style={estilos.cartao}>
        <LinhaValor rotulo="Neste aparelho" valor={<Texto estilo="corpoMedio">{`${produtos.length} ${produtos.length === 1 ? 'produto' : 'produtos'} · ${vendas.length} ${vendas.length === 1 ? 'venda' : 'vendas'}`}</Texto>} />
        {!demo ? <>
          <LinhaValor rotulo="Aguardando confirmação" valor={<Texto estilo="corpoMedio">{pendentes}</Texto>} divisor />
          <LinhaValor rotulo="Preservados para revisão" valor={<Texto estilo="corpoMedio">{rejeitadas}</Texto>} divisor />
          <LinhaValor rotulo="Última sincronização concluída" valor={<Texto estilo="corpoMedio">{ultimaSincronizacaoEm ? new Date(ultimaSincronizacaoEm).toLocaleString('pt-BR') : 'Ainda não concluída'}</Texto>} divisor />
        </> : null}
      </View>
      {!demo && !semSessao ? <Botao rotulo="Sincronizar agora" icone="sincronizar" carregando={ocupado} onPress={() => void verificar()} /> : null}
      {conectado && dono ? <Botao rotulo={`Revisões de vendas (${revisoesPendentes} ${revisoesPendentes === 1 ? 'pendente' : 'pendentes'})`} variante="terciario" onPress={() => router.push('/gestao/revisoes' as Href)} /> : null}
      {!demo ? <Texto accessibilityRole="alert">Operações ainda não sincronizadas ficam somente neste aparelho. Sincronize antes de trocar, reinstalar ou limpar o aplicativo. O backup do Android não recupera essas pendências.</Texto> : null}
      {semSessao ? <Botao rotulo="Entrar na mesma conta" onPress={() => router.push('/entrar')} /> : null}
      {!demo && rejeitadas > 0 ? <>
        <Texto estilo="tituloM" accessibilityRole="header">Registros preservados para revisão</Texto>
        {entradas.filter((e) => e.bloqueada).map((e) => {
          const venda = e.mutacao.entidade === 'venda' ? vendas.find((v) => v.id === e.mutacao.dados.id) : undefined;
          const revisao = revisaoDe(e);
          const podePedir = conectado && !revisao && e.motivo === 'venda_fora_da_janela_offline' && e.mutacao.entidade === 'venda' && e.mutacao.operacao === 'upsert';
          return <View key={e.mutacao.id} style={estilos.aviso}>
            <Texto estilo="corpoMedio">{venda ? `Venda ${numeroDe(venda)}` : e.mutacao.entidade === 'venda' ? 'Venda' : e.mutacao.entidade === 'produto' ? 'Alteração de produto' : 'Alteração de caixa'}</Texto>
            <Texto estilo="corpo">{descreverMotivoSync(e.motivo)}</Texto>
            <EstadoRevisao entrada={e} revisao={revisao} />
            {podePedir ? <>
              <Texto estilo="corpo">A venda é enviada para o dono conferir exatamente como foi registrada. Nada muda nela: data, itens, valores e pagamentos continuam os mesmos, e ela só entra no caixa se o dono aceitar.</Texto>
              <Campo rotulo="Observação para o dono (opcional)" value={observacoes[e.mutacao.id] ?? ''} onChangeText={(t) => setObservacoes((o) => ({ ...o, [e.mutacao.id]: t }))} maxLength={500} multiline ajuda="Ex.: por que a venda ficou tanto tempo sem sincronizar." />
              <Botao rotulo="Pedir revisão ao dono" variante="secundario" carregando={pedindo === e.mutacao.id} desabilitado={pedindo !== null && pedindo !== e.mutacao.id} onPress={() => void pedirRevisao(e)} />
            </> : null}
          </View>;
        })}
        <Texto estilo="legenda" cor={cores.ink2}>Exporte o arquivo para guardar uma cópia ou levar ao atendimento pela conta autenticada. Não reinstale o app nem altere a data da venda. O arquivo permanece local até você escolher compartilhá-lo.</Texto>
        <Botao rotulo="Exportar pendências para revisão" variante="secundario" carregando={exportando} onPress={() => void exportar()} />
        {!semSessao ? <Botao rotulo="Conferir turnos confirmados" variante="terciario" onPress={() => router.push('/(tabs)/caixa/turnos')} /> : null}
        {!semSessao ? <Botao rotulo="Tentar novamente após revisão" variante="terciario" onPress={() => void retentar()} /> : null}
      </> : null}
      {!demo ? <Texto estilo="legenda" cor={cores.ink3}>Uma instalação recuperada recebe somente o que foi confirmado no servidor. Pendências de outro aparelho não são recuperadas automaticamente.</Texto> : null}
    </TelaBase>
  );
}

const estilos = StyleSheet.create({
  tela: { gap: 20, paddingTop: 24, paddingBottom: 32 },
  estado: { alignItems: 'center', gap: 12 },
  textos: { gap: 8 },
  centro: { textAlign: 'center' },
  cartao: { paddingHorizontal: 16, borderRadius: raio.md, backgroundColor: cores.surface },
  aviso: { gap: 8, padding: 16, borderRadius: raio.md, backgroundColor: cores.surface },
});
