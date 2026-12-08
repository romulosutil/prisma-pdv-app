import {
  deveLembrarFimTeste,
  diasRestantesTeste,
  formatarBRL,
  formatarDataCurta,
  valorMensalAssinatura,
  temAcesso,
  type Assinatura,
} from '@pdv/shared';

export interface AvisoAssinatura {
  tipo: 'info' | 'atencao' | 'erro';
  texto: string;
  acao: { rotulo: string; destino: '/atualizar-cartao' | '/ajustes/assinatura' };
}

/** Banner da tela Início: fim do teste (D-2), cobrança que falhou ou cancelamento com acesso restante. */
export function avisoDeAssinatura(assinatura: Assinatura | null, agora: Date, opcoes: { canalGooglePlay?: boolean } = {}): AvisoAssinatura | null {
  if (!assinatura) return null;

  if (deveLembrarFimTeste(assinatura, agora)) {
    const dias = diasRestantesTeste(assinatura, agora);
    const sufixoDias = `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
    // Na Google Play quem cobra e renova é a Play: sem preço nem data de cobrança locais.
    if (opcoes.canalGooglePlay) {
      return {
        tipo: 'info',
        texto: `Seu teste grátis termina em ${sufixoDias}. Depois, a Google Play renova a assinatura Pro automaticamente, a menos que você cancele.`,
        acao: { rotulo: 'Gerenciar na Google Play', destino: '/ajustes/assinatura' },
      };
    }
    const preco = formatarBRL(valorMensalAssinatura(assinatura));
    return {
      tipo: 'info',
      texto: `Seu teste termina em ${dias} ${dias === 1 ? 'dia' : 'dias'}. Em ${formatarDataCurta(assinatura.testeTerminaEm)} cobraremos ${preco}.`,
      acao: { rotulo: 'Ver assinatura', destino: '/ajustes/assinatura' },
    };
  }

  if (assinatura.status === 'inadimplente') {
    // Na Google Play a forma de pagamento é da Play: o app não coleta cartão, leva à tela da assinatura.
    if (opcoes.canalGooglePlay) {
      return {
        tipo: 'erro',
        texto: 'Houve uma falha no pagamento pela Google Play. Regularize sua forma de pagamento na Play Store para continuar vendendo.',
        acao: { rotulo: 'Gerenciar na Google Play', destino: '/ajustes/assinatura' },
      };
    }
    return {
      tipo: 'erro',
      texto: 'Não conseguimos cobrar seu cartão. Atualize para continuar vendendo.',
      acao: { rotulo: 'Atualizar cartão', destino: '/atualizar-cartao' },
    };
  }

  if (assinatura.status === 'cancelada' && assinatura.acessoAte && temAcesso(assinatura, agora)) {
    if (opcoes.canalGooglePlay) {
      return {
        tipo: 'atencao',
        texto: `Sua assinatura Pro termina em ${formatarDataCurta(assinatura.acessoAte)}. Para continuar, reative pela Google Play.`,
        acao: { rotulo: 'Gerenciar na Google Play', destino: '/ajustes/assinatura' },
      };
    }
    return {
      tipo: 'atencao',
      texto: `Sua assinatura termina em ${formatarDataCurta(assinatura.acessoAte)}. Reative para continuar vendendo depois dessa data.`,
      acao: { rotulo: 'Reativar', destino: '/ajustes/assinatura' },
    };
  }

  return null;
}
