import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { CONFIRMACAO_ACEITE_EXCEPCIONAL, OFFLINE_MAX_DIAS, formatarBRL, type RevisaoVenda } from '@pdv/shared';
import { Botao } from '@/componentes/Botao';
import { CabecalhoTela } from '@/componentes/CabecalhoTela';
import { Campo } from '@/componentes/Campo';
import { Confirmacao } from '@/componentes/Confirmacao';
import { Interruptor } from '@/componentes/Interruptor';
import { TelaBase } from '@/componentes/TelaBase';
import { Texto } from '@/componentes/Texto';
import { useConta } from '@/dados/hooks';
import { rotuloDaParcela } from '@/telas/pagar/rotulos';
import { useVoltar } from '@/util/useVoltar';
import { TelaGestao, useGestao } from './comum';

const DIA_MS = 86_400_000;
const DECIDIDAS_RECENTES = 20;
const quando = (iso: string) => new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const ESTADO: Record<RevisaoVenda['estado'], string> = { pendente: 'Aguardando sua decisão', aceita: 'Aceita', recusada: 'Recusada definitivamente' };

/** Justificativa válida para o servidor (10 a 500 caracteres depois de aparar). */
export function erroJustificativa(texto: string): string | null {
  const n = texto.trim().length;
  return n >= 10 && n <= 500 ? null : 'Escreva a justificativa com 10 a 500 caracteres.';
}

/** Só o dono decide. Outros papéis veem apenas o aviso; nada é consultado no servidor. */
export function RevisoesVenda() {
  const { identidade } = useConta();
  const dono = !!identidade && (!identidade.papel || identidade.papel === 'dono');
  return dono ? <RevisoesDoDono /> : <SemPermissao />;
}

function SemPermissao() {
  const voltar = useVoltar('/ajustes');
  return <TelaBase rolavel bordas={['top']} style={{ gap: 16, paddingTop: 16, paddingBottom: 40 }}>
    <CabecalhoTela titulo="Revisões de vendas" onVoltar={voltar} />
    <Texto estilo="corpo" accessibilityRole="alert">Somente o dono da loja decide as revisões de vendas fora do prazo. Suas vendas continuam guardadas no aparelho; acompanhe o pedido em Caixa → Sincronização.</Texto>
  </TelaBase>;
}

function RevisoesDoDono() {
  const g = useGestao(), { dados, token, mesmoPerfil } = g;
  const { identidade } = useConta();
  const [revisoes, setRevisoes] = useState<RevisaoVenda[]>([]);
  const [operadores, setOperadores] = useState<Record<string, string>>({});
  const [aparelhos, setAparelhos] = useState<Record<string, string>>({});
  const [selecionadaId, selecionar] = useState<string | null>(null);
  const [justificativa, setJustificativa] = useState('');
  const [confirmado, setConfirmado] = useState(false);
  const [erroForm, setErroForm] = useState<string | null>(null);
  const [recusando, setRecusando] = useState(false);

  const atualizar = useCallback(async () => {
    if (!dados.backend.listarRevisoesVenda || !token) return;
    const lista = await dados.backend.listarRevisoesVenda(undefined, token);
    if (!mesmoPerfil()) return;
    setRevisoes(lista);
    // Nomes só para leitura; sem eles a tela mostra o identificador curto.
    const [equipe, lista2] = await Promise.all([
      dados.backend.listarEquipe ? dados.backend.listarEquipe().catch(() => []) : Promise.resolve([]),
      dados.backend.listarAparelhos().catch(() => []),
    ]);
    if (!mesmoPerfil()) return;
    setOperadores(Object.fromEntries(equipe.map((v) => [v.operadorId, v.nome])));
    setAparelhos(Object.fromEntries(lista2.map((a) => [a.id, a.nome])));
  }, [dados, token, mesmoPerfil]);
  useEffect(() => { void g.executar(atualizar); }, [atualizar]);

  const pendentes = revisoes.filter((r) => r.estado === 'pendente');
  const decididas = revisoes.filter((r) => r.estado !== 'pendente')
    .sort((a, b) => Date.parse(b.decididaEm ?? b.solicitadaEm) - Date.parse(a.decididaEm ?? a.solicitadaEm))
    .slice(0, DECIDIDAS_RECENTES);
  const selecionada = revisoes.find((r) => r.id === selecionadaId) ?? null;
  const nomeOperador = (id: string) => operadores[id] ?? `Usuário ${id.slice(0, 8)}`;
  const nomeAparelho = (id: string) => `${aparelhos[id] ?? `Aparelho ${id.slice(0, 8)}`}${id === identidade?.aparelhoId ? ' (este aparelho)' : ''}`;

  const abrir = (id: string) => { selecionar(id); setJustificativa(''); setConfirmado(false); setErroForm(null); setRecusando(false); };
  const substituir = (r: RevisaoVenda) => setRevisoes((lista) => lista.map((x) => (x.id === r.id ? r : x)));

  const aceitar = () => {
    if (!selecionada) return;
    const erro = erroJustificativa(justificativa) ?? (confirmado ? null : 'Marque a confirmação de que a venda aconteceu na data original.');
    setErroForm(erro);
    if (erro || !dados.backend.decidirRevisaoVenda) return;
    const id = selecionada.id;
    void g.executar(async () => {
      const r = await dados.backend.decidirRevisaoVenda!(id, { decisao: 'aceitar', justificativa: justificativa.trim(), confirmacao: CONFIRMACAO_ACEITE_EXCEPCIONAL }, token);
      if (!mesmoPerfil()) return;
      substituir(r); setJustificativa(''); setConfirmado(false);
      // Se a venda é deste aparelho, o reenvio idempotente a retira da fila local.
      await Promise.resolve(dados.sincronizacao.sincronizar({ forcar: true })).catch(() => undefined);
    }, 'Venda aceita. Ela entra no caixa com a data original e o aparelho de origem confirma ao sincronizar.');
  };
  const pedirRecusa = () => {
    const erro = erroJustificativa(justificativa);
    setErroForm(erro);
    if (!erro) setRecusando(true);
  };
  const recusar = () => {
    if (!selecionada || !dados.backend.decidirRevisaoVenda) return;
    const id = selecionada.id;
    setRecusando(false);
    void g.executar(async () => {
      const r = await dados.backend.decidirRevisaoVenda!(id, { decisao: 'recusar', justificativa: justificativa.trim() }, token);
      if (!mesmoPerfil()) return;
      substituir(r); setJustificativa(''); setConfirmado(false);
    }, 'Venda recusada definitivamente. Ela continua guardada no aparelho de origem e pode ser exportada.');
  };

  const item = (r: RevisaoVenda) => <Botao key={r.id} rotulo={`${selecionadaId === r.id ? 'Selecionada: ' : ''}${quando(r.vendaCriadaEm)} · ${formatarBRL(r.totalCentavos)} · ${nomeOperador(r.operadorId)}${r.estado === 'pendente' ? '' : ` · ${ESTADO[r.estado]}`}`} variante="terciario" tamanho="M" desabilitado={g.ocupado} onPress={() => abrir(r.id)} />;

  return <TelaGestao titulo="Revisões de vendas" estado={g} atualizar={atualizar}>
    <Texto estilo="corpo">{`Vendas feitas sem internet há mais de ${OFFLINE_MAX_DIAS} dias só entram no caixa com a sua decisão. Confira os dados originais com o caderno, a gaveta ou o extrato. Nada na venda é alterado: ao aceitar, ela entra exatamente como foi registrada, com a data original.`}</Texto>
    <Texto estilo="tituloM" accessibilityRole="header">{`Aguardando sua decisão (${pendentes.length})`}</Texto>
    {pendentes.length ? pendentes.map(item) : <Texto estilo="corpo">Nenhuma venda aguardando revisão.</Texto>}
    {decididas.length ? <>
      <Texto estilo="tituloM" accessibilityRole="header">Decididas recentemente</Texto>
      {decididas.map(item)}
    </> : null}
    {selecionada ? <Detalhe
      revisao={selecionada}
      agora={dados.relogio.agora()}
      operador={nomeOperador(selecionada.operadorId)}
      aparelho={nomeAparelho(selecionada.aparelhoId)}
      decisor={selecionada.decididaPor ? nomeOperador(selecionada.decididaPor) : null}
    >
      {selecionada.estado === 'pendente' ? <>
        <Campo rotulo="Justificativa da decisão" value={justificativa} onChangeText={(t) => { setJustificativa(t); setErroForm(null); }} multiline maxLength={500} contadorCaracteres erro={erroForm} ajuda="Obrigatória para aceitar ou recusar, de 10 a 500 caracteres. Fica registrada com a decisão." />
        <Interruptor rotulo={CONFIRMACAO_ACEITE_EXCEPCIONAL} ligado={confirmado} onChange={(v) => { setConfirmado(v); setErroForm(null); }} />
        <Texto estilo="legenda">A confirmação vale só para aceitar. Se outra validação do servidor impedir a venda (turno, pagamento, assinatura), nada é gravado e a revisão continua pendente.</Texto>
        <Botao rotulo="Aceitar" carregando={g.ocupado} onPress={aceitar} />
        <Botao rotulo="Recusar definitivamente" variante="perigo" desabilitado={g.ocupado} onPress={pedirRecusa} />
        <Confirmacao
          visivel={recusando}
          onFechar={() => setRecusando(false)}
          titulo="Recusar definitivamente?"
          texto="A venda não entra no caixa e a decisão não pode ser desfeita. Ela continua guardada no aparelho de origem, sem alteração, e pode ser exportada."
          rotuloConfirmar="Recusar definitivamente"
          perigo
          carregando={g.ocupado}
          onConfirmar={recusar}
        />
      </> : null}
    </Detalhe> : null}
  </TelaGestao>;
}

function Detalhe({ revisao: r, agora, operador, aparelho, decisor, children }: { revisao: RevisaoVenda; agora: Date; operador: string; aparelho: string; decisor: string | null; children?: ReactNode }) {
  const v = r.venda;
  const referencia = r.decididaEm ? Date.parse(r.decididaEm) : agora.getTime();
  const dias = Math.max(0, Math.floor((referencia - Date.parse(r.vendaCriadaEm)) / DIA_MS));
  const alem = Math.max(1, dias - OFFLINE_MAX_DIAS);
  return <View style={{ gap: 8, paddingVertical: 8 }}>
    <Texto estilo="tituloM" accessibilityRole="header">Venda em revisão</Texto>
    <Texto estilo="corpoMedio">{ESTADO[r.estado]}</Texto>
    <Texto selectable>{`Data e hora originais: ${quando(r.vendaCriadaEm)} (horário de Brasília)`}</Texto>
    <Texto>{`${plural(dias, 'dia', 'dias')} entre a venda e ${r.decididaEm ? 'a decisão' : 'hoje'}: ${plural(alem, 'dia', 'dias')} além do prazo de ${OFFLINE_MAX_DIAS} dias.`}</Texto>
    <Texto estilo="corpoMedio">{`Total: ${formatarBRL(r.totalCentavos)}`}</Texto>
    {v.status === 'cancelada' ? <Texto>Registrada no aparelho como venda cancelada.</Texto> : null}
    {v.fiado ? <Texto>{`Venda no fiado: ${formatarBRL(v.fiado.valorCentavos)} com vencimento em ${v.fiado.vencimento.split('-').reverse().join('/')}.`}</Texto> : null}
    <Texto estilo="label">Itens</Texto>
    {v.itens.map((i) => <Texto key={i.id} selectable>{`${(i.quantidadeMilesimos / 1000).toLocaleString('pt-BR')} × ${i.descricao} · ${formatarBRL(i.precoUnitarioCentavos)} = ${formatarBRL(i.totalCentavos)}`}</Texto>)}
    <Texto estilo="label">Pagamentos</Texto>
    {v.pagamentos.length ? v.pagamentos.map((p) => <Texto key={p.id} selectable>{`${rotuloDaParcela(p)} · ${formatarBRL(p.valorCentavos)}${p.trocoCentavos > 0 ? ` · troco ${formatarBRL(p.trocoCentavos)}` : ''}`}</Texto>) : <Texto>Sem pagamento registrado.</Texto>}
    <Texto selectable>{`Operador: ${operador}`}</Texto>
    <Texto selectable>{`Aparelho de origem: ${aparelho}`}</Texto>
    <Texto selectable>{`Pedido de revisão em ${quando(r.solicitadaEm)}`}</Texto>
    <Texto selectable>{r.observacao ? `Observação do operador: ${r.observacao}` : 'Sem observação do operador.'}</Texto>
    {r.decididaEm ? <Texto selectable>{`Decidida em ${quando(r.decididaEm)}${decisor ? ` por ${decisor}` : ''}.`}</Texto> : null}
    {r.justificativa ? <Texto selectable>{`Justificativa: ${r.justificativa}`}</Texto> : null}
    <Texto estilo="legenda" selectable>{`ID da operação: ${r.id} · Venda: ${r.vendaId}`}</Texto>
    {children}
  </View>;
}
