import { formatarBRL } from '@pdv/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Botao } from '@/componentes/Botao';
import { BottomSheet } from '@/componentes/BottomSheet';
import { Campo } from '@/componentes/Campo';
import { Chip } from '@/componentes/Chip';
import { Dinheiro } from '@/componentes/Dinheiro';
import { Icone } from '@/componentes/Icone';
import { Texto } from '@/componentes/Texto';
import { useToast } from '@/componentes/Toast';
import { useCarrinho, type Parcela } from '@/dados/carrinho';
import { mensagemDeFalhaLocal } from '@/dados/erros';
import {
  MOTIVOS_DESFAZER_RECEBIMENTO,
  MOTIVO_PARCELA_INTEGRADA,
  TEXTO_MOTIVO_MAXIMO,
  TEXTO_MOTIVO_MINIMO,
  parcelaDesfazivel,
  type MotivoDesfazerRecebimento,
} from '@/dados/recebimentoDesfeito';
import { cores, raio } from '@/tema';
import { falarDinheiro } from '@/util/dinheiroFalado';
import { iconeDoMeio } from '@/util/meios';
import { rotuloDaParcela } from './rotulos';

const MEIO_NA_FRASE: Record<Parcela['meio'], string> = {
  dinheiro: 'em dinheiro',
  pix: 'no Pix',
  cartao_credito: 'no cartão de crédito',
  cartao_debito: 'no cartão de débito',
  tap: 'na aproximação',
};

export const tituloDesfazer = (p: Pick<Parcela, 'meio' | 'valorCentavos'>): string => `Desfazer recebimento de ${formatarBRL(p.valorCentavos)} ${MEIO_NA_FRASE[p.meio]}?`;

/** Lista o que a venda em andamento já recebeu. Parcelas manuais podem ser desfeitas, com motivo e confirmação. */
export function ParcelasRecebidas({ titulo = 'Recebido até agora' }: { titulo?: string }) {
  const { parcelas, desfazerRecebimento } = useCarrinho();
  const toast = useToast();
  const [indice, setIndice] = useState<number | null>(null);
  const [motivo, setMotivo] = useState<MotivoDesfazerRecebimento | null>(null);
  const [texto, setTexto] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [tentouConfirmar, setTentouConfirmar] = useState(false);

  if (parcelas.length === 0) return null;
  const alvo = indice === null ? null : parcelas[indice] ?? null;

  const fechar = () => { setIndice(null); setMotivo(null); setTexto(''); setTentouConfirmar(false); };
  const textoLimpo = texto.trim();
  const textoValido = textoLimpo.length >= TEXTO_MOTIVO_MINIMO && textoLimpo.length <= TEXTO_MOTIVO_MAXIMO;
  const motivoPronto = motivo !== null && (motivo !== 'outro' || textoValido);

  const confirmar = async () => {
    if (indice === null || ocupado) return;
    setTentouConfirmar(true);
    if (!motivo || !motivoPronto) return;
    setOcupado(true);
    try {
      await desfazerRecebimento(indice, motivo, motivo === 'outro' ? textoLimpo : undefined);
      fechar();
      toast.mostrar('Recebimento desfeito');
    } catch (erro) {
      toast.mostrar(mensagemDeFalhaLocal(erro, 'Não foi possível desfazer o recebimento.'), { tipo: 'erro' });
    } finally {
      setOcupado(false);
    }
  };

  return (
    <View style={estilos.lista}>
      <Texto estilo="label" cor={cores.ink3} accessibilityRole="header">
        {titulo}
      </Texto>
      {parcelas.map((p, i) => {
        const desfazivel = parcelaDesfazivel(p);
        const descricao = `${rotuloDaParcela(p)}, recebido, ${falarDinheiro(p.valorCentavos)}`;
        return (
          <View key={`${i}-${p.meio}-${p.valorCentavos}`} style={estilos.parcela}>
            <View accessible accessibilityLabel={descricao} style={estilos.linha}>
              <View style={estilos.icone}>
                <Icone nome={iconeDoMeio(p.meio)} />
              </View>
              <View style={estilos.textos}>
                <Texto estilo="corpoMedio">{rotuloDaParcela(p)}</Texto>
                <View style={estilos.recebido}>
                  <Icone nome="check" tamanho={14} cor={cores.folha} espessura={2.5} />
                  <Texto estilo="legenda" cor={cores.folha}>
                    Recebido
                  </Texto>
                </View>
              </View>
              <Dinheiro centavos={p.valorCentavos} estilo="corpoMedio" accessible={false} />
            </View>
            {desfazivel ? (
              <Botao
                rotulo="Desfazer"
                variante="terciario"
                tamanho="S"
                accessibilityHint="Remove este recebimento da venda e registra o motivo"
                testID={`desfazer-recebimento-${i}`}
                onPress={() => { setMotivo(null); setTexto(''); setTentouConfirmar(false); setIndice(i); }}
              />
            ) : (
              <Texto estilo="legenda" cor={cores.ink3}>
                {MOTIVO_PARCELA_INTEGRADA}
              </Texto>
            )}
          </View>
        );
      })}

      {alvo ? (
        <BottomSheet visivel onFechar={fechar} titulo={tituloDesfazer(alvo)}>
          <Texto estilo="corpoL" cor={cores.ink2}>
            {alvo.meio === 'dinheiro'
              ? `Devolva ${formatarBRL(alvo.valorCentavos)} ao cliente. Esse valor sai da venda e fica registrado como recebimento desfeito.`
              : 'Esse valor sai da venda e fica registrado como recebimento desfeito. Confira se o cliente não foi cobrado.'}
          </Texto>
          <Texto estilo="label" cor={cores.ink3} accessibilityRole="header">
            Motivo
          </Texto>
          <View style={estilos.motivos}>
            {MOTIVOS_DESFAZER_RECEBIMENTO.map((m) => (
              <Chip key={m.id} rotulo={m.rotulo} ativo={motivo === m.id} onPress={() => setMotivo(m.id)} />
            ))}
          </View>
          {motivo === 'outro' ? (
            <Campo
              rotulo="Descreva o motivo"
              value={texto}
              onChangeText={setTexto}
              maxLength={TEXTO_MOTIVO_MAXIMO}
              erro={tentouConfirmar && !textoValido ? `Use de ${TEXTO_MOTIVO_MINIMO} a ${TEXTO_MOTIVO_MAXIMO} caracteres.` : null}
            />
          ) : null}
          {tentouConfirmar && !motivo ? (
            <Texto estilo="legenda" cor={cores.pitanga}>
              Escolha o motivo para continuar.
            </Texto>
          ) : null}
          <View style={estilos.acoes}>
            <Botao rotulo="Desfazer recebimento" variante="perigo" carregando={ocupado} onPress={() => void confirmar()} />
            <Botao rotulo="Voltar" variante="terciario" onPress={fechar} />
          </View>
        </BottomSheet>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: { gap: 8, paddingBottom: 12 },
  parcela: { gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: raio.md, backgroundColor: cores.surface },
  linha: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  icone: { width: 40, height: 40, borderRadius: raio.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.bg },
  textos: { flex: 1, minWidth: 0, gap: 2 },
  recebido: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  motivos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  acoes: { gap: 8, marginTop: 8 },
});
