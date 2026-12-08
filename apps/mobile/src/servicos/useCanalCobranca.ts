import type { ConfiguracaoCobrancaRes } from '@pdv/shared';
import { useEffect, useState } from 'react';
import { useAssinatura, useDados } from '@/dados/hooks';
import { resolverCanalCobranca, type CanalCobranca } from './canalCobranca';

export interface EstadoCanalCobranca {
  canal: CanalCobranca;
  googlePlay: boolean;
  /** Configuração de cobrança do servidor; `null` enquanto carrega ou se a consulta falhar. */
  config: ConfiguracaoCobrancaRes | null;
  /** A configuração ainda está sendo consultada (telas de cartão esperam antes de decidir). */
  carregando: boolean;
  packageName: string;
  sku: string;
}

// A configuração é a mesma para todas as telas: a última lida evita piscar entre planos e cartão.
const configPorBackend = new WeakMap<object, ConfiguracaoCobrancaRes>();

/** Canal de cobrança da assinatura, único para planos, assinatura, bloqueio e cartão. */
export function useCanalCobranca(): EstadoCanalCobranca {
  const dados = useDados();
  const { assinatura, modo } = useAssinatura();
  const backend = dados.backend;
  const consulta = backend?.obterConfiguracaoCobranca;
  const [config, setConfig] = useState<ConfiguracaoCobrancaRes | null>(() => (backend ? configPorBackend.get(backend) ?? null : null));
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    let ativo = true;
    if (!backend || !backend.obterConfiguracaoCobranca) return undefined;
    backend
      .obterConfiguracaoCobranca()
      .then((cfg) => {
        configPorBackend.set(backend, cfg);
        if (ativo) setConfig(cfg);
      })
      .catch(() => {
        if (ativo) setFalhou(true);
      });
    return () => {
      ativo = false;
    };
  }, [backend]);

  const canal = resolverCanalCobranca({ config, modo: modo ?? backend?.modo, semCartao: !assinatura || assinatura.cartao === null });
  return {
    canal,
    googlePlay: canal === 'google_play',
    config,
    carregando: Boolean(consulta) && config === null && !falhou,
    packageName: config?.packageName ?? 'br.com.pdv.mobile',
    sku: config?.skuProMensal ?? 'prisma_pro_mensal',
  };
}
