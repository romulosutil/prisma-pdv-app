-- Semente sintética para o teste de backup/restauração no CI (banco efêmero, já migrado).
-- Colunas conferidas contra apps/api/src/db/schema.ts. Sem dados reais, sem segredos.
-- Coerente com as checagens de scripts/verificar-restauracao-r5.sql:
--   total da venda = soma dos itens; total - fiado = soma dos pagamentos; caixa da venda = mesma loja/operador.
\set ON_ERROR_STOP on
BEGIN;

INSERT INTO contas (id, email, documento, nome_responsavel, criado_em, atualizado_em) VALUES
  ('00000000-0000-4000-8000-000000000001', 'dono.backup@example.test', '00000000000191', 'Dono Backup CI', '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z');

INSERT INTO lojas (id, conta_id, nome, criado_em, atualizado_em) VALUES
  ('00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000001', 'Loja Backup CI', '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z');

INSERT INTO usuarios (id, email, nome, criado_em, atualizado_em) VALUES
  ('00000000-0000-4000-8000-000000000003', 'dono.backup@example.test', 'Dono Backup CI', '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z'),
  ('00000000-0000-4000-8000-000000000004', 'operador.backup@example.test', 'Operador Backup CI', '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z');

INSERT INTO operadores (id, conta_id, loja_id, nome, papel, usuario_id, estado, permissoes, criado_em, atualizado_em) VALUES
  ('00000000-0000-4000-8000-000000000005', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'Dono Backup CI', 'dono', '00000000-0000-4000-8000-000000000003', 'ativo', NULL, '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z'),
  ('00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'Operador Backup CI', 'operador', '00000000-0000-4000-8000-000000000004', 'ativo', NULL, '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z');

INSERT INTO aparelhos (id, conta_id, loja_id, nome, criado_em, ultimo_acesso_em) VALUES
  ('00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'Aparelho Backup CI', '2026-12-01T12:00:00Z', '2026-12-01T12:30:00Z');

INSERT INTO assinaturas (id, conta_id, plano_id, status, criada_em, teste_termina_em, periodo_atual_inicio, periodo_atual_fim, tentativas_falhas, atualizado_em) VALUES
  ('00000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000001', 'negocio', 'em_teste', '2026-12-01T12:00:00Z', '2026-12-08T12:00:00Z', '2026-12-01T12:00:00Z', '2026-12-08T12:00:00Z', 0, '2026-12-01T12:00:00Z');

INSERT INTO faturas (id, assinatura_id, conta_id, valor_centavos, tipo, status, chave_idempotencia, criado_em, atualizado_em) VALUES
  ('00000000-0000-4000-8000-000000000009', '00000000-0000-4000-8000-000000000008', '00000000-0000-4000-8000-000000000001', 3490, 'primeira', 'aprovada', 'backup-ci-fatura-1', '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z');

INSERT INTO produtos (id, loja_id, nome, ean, preco_centavos, unidade, estoque, estoque_minimo, atalho, criado_em, atualizado_em, versao) VALUES
  ('00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000002', 'Produto A', '7891000000001', 500, 'un', 98000, 10000, true, '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z', 1),
  ('00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000002', 'Produto B', '7891000000002', 1000, 'un', 97000, 10000, false, '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z', 1);

INSERT INTO catalogo_ean (ean, nome, fonte, confianca, criado_em, atualizado_em) VALUES
  ('7891000000001', 'Produto A', 'proprio', 'confirmada', '2026-12-01T12:00:00Z', '2026-12-01T12:00:00Z');

INSERT INTO caixas (id, loja_id, aparelho_id, operador_id, aberto_em, troco_inicial_centavos, reservado, criado_em, atualizado_em, versao) VALUES
  ('00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000006', '2026-12-01T12:10:00Z', 10000, false, '2026-12-01T12:10:00Z', '2026-12-01T12:10:00Z', 1);

-- Venda 1: 2 x 500 + 1 x 500 = 1500, paga em Pix (500) e dinheiro (1000).
INSERT INTO vendas (id, loja_id, aparelho_id, operador_id, caixa_id, fiado, total_centavos, status, criado_em, atualizado_em, versao) VALUES
  ('00000000-0000-4000-8000-000000000020', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000012', NULL, 1500, 'concluida', '2026-12-01T12:20:00Z', '2026-12-01T12:20:00Z', 1);
INSERT INTO itens_venda (id, venda_id, loja_id, posicao, produto_id, descricao, preco_unitario_centavos, quantidade_milesimos, total_centavos, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000021', '00000000-0000-4000-8000-000000000020', '00000000-0000-4000-8000-000000000002', 0, '00000000-0000-4000-8000-000000000010', 'Produto A', 500, 2000, 1000, '2026-12-01T12:20:00Z'),
  ('00000000-0000-4000-8000-000000000022', '00000000-0000-4000-8000-000000000020', '00000000-0000-4000-8000-000000000002', 1, '00000000-0000-4000-8000-000000000010', 'Produto A', 500, 1000, 500, '2026-12-01T12:20:00Z');
INSERT INTO pagamentos_venda (id, venda_id, loja_id, posicao, meio, provedor, valor_centavos, troco_centavos, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000023', '00000000-0000-4000-8000-000000000020', '00000000-0000-4000-8000-000000000002', 0, 'pix', 'mercadopago', 500, 0, '2026-12-01T12:20:00Z'),
  ('00000000-0000-4000-8000-000000000024', '00000000-0000-4000-8000-000000000020', '00000000-0000-4000-8000-000000000002', 1, 'dinheiro', NULL, 1000, 0, '2026-12-01T12:20:00Z');
INSERT INTO detalhes_pagamentos_venda (pagamento_id, loja_id, confirmacao, identificador_externo, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000023', '00000000-0000-4000-8000-000000000002', 'manual', 'pix-ci-0001', '2026-12-01T12:20:00Z');
INSERT INTO movimentos_estoque (id, loja_id, produto_id, tipo, quantidade_milesimos, motivo, item_venda_id, operador_id, aparelho_id, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000025', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000010', 'venda', -2000, 'venda', '00000000-0000-4000-8000-000000000021', '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000007', '2026-12-01T12:20:00Z'),
  ('00000000-0000-4000-8000-000000000026', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000010', 'venda', -1000, 'venda', '00000000-0000-4000-8000-000000000022', '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000007', '2026-12-01T12:20:00Z');

INSERT INTO clientes (id, loja_id, nome, contato, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000030', '00000000-0000-4000-8000-000000000002', 'Cliente Fiado CI', 'contato-ci@example.test', '2026-12-01T12:30:00Z');

-- Venda 2 (fiado): 3 x 1000 = 3000; fiado 2000, pago 1000 em dinheiro.
INSERT INTO vendas (id, loja_id, aparelho_id, operador_id, caixa_id, fiado, total_centavos, status, criado_em, atualizado_em, versao) VALUES
  ('00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000012',
   '{"clienteId":"00000000-0000-4000-8000-000000000030","vencimento":"2026-12-20","valorCentavos":2000}'::jsonb, 3000, 'concluida', '2026-12-01T12:40:00Z', '2026-12-01T12:40:00Z', 1);
INSERT INTO itens_venda (id, venda_id, loja_id, posicao, produto_id, descricao, preco_unitario_centavos, quantidade_milesimos, total_centavos, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000041', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000002', 0, '00000000-0000-4000-8000-000000000011', 'Produto B', 1000, 3000, 3000, '2026-12-01T12:40:00Z');
INSERT INTO pagamentos_venda (id, venda_id, loja_id, posicao, meio, provedor, valor_centavos, troco_centavos, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000002', 0, 'dinheiro', NULL, 1000, 0, '2026-12-01T12:40:00Z');
INSERT INTO movimentos_estoque (id, loja_id, produto_id, tipo, quantidade_milesimos, motivo, item_venda_id, operador_id, aparelho_id, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000043', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000011', 'venda', -3000, 'venda', '00000000-0000-4000-8000-000000000041', '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000007', '2026-12-01T12:40:00Z');
INSERT INTO eventos_fiado (id, loja_id, venda_id, operador_id, aparelho_id, tipo, valor_centavos, meio, caixa_id, motivo, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000044', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000040', '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000007', 'recebimento', 500, 'dinheiro', '00000000-0000-4000-8000-000000000012', 'Recebimento parcial', '2026-12-01T13:00:00Z');

INSERT INTO movimentos_caixa (id, caixa_id, loja_id, tipo, valor_centavos, motivo, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000050', '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000002', 'suprimento', 5000, 'Reforço de troco', '2026-12-01T12:50:00Z'),
  ('00000000-0000-4000-8000-000000000051', '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000002', 'sangria', 2000, 'Sangria', '2026-12-01T12:55:00Z'),
  ('00000000-0000-4000-8000-000000000052', '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000002', 'recebimento_fiado', 500, 'Recebimento parcial', '2026-12-01T13:00:00Z');

INSERT INTO auditoria_caixa (id, loja_id, caixa_id, autor_operador_id, tipo, dados, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000053', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000005', 'conferencia', '{"origem":"ci"}'::jsonb, '2026-12-01T13:05:00Z');

INSERT INTO mudancas (loja_id, entidade, entidade_id, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000002', 'produto', '00000000-0000-4000-8000-000000000010', '2026-12-01T12:00:00Z'),
  ('00000000-0000-4000-8000-000000000002', 'produto', '00000000-0000-4000-8000-000000000011', '2026-12-01T12:00:00Z'),
  ('00000000-0000-4000-8000-000000000002', 'caixa', '00000000-0000-4000-8000-000000000012', '2026-12-01T12:10:00Z'),
  ('00000000-0000-4000-8000-000000000002', 'venda', '00000000-0000-4000-8000-000000000020', '2026-12-01T12:20:00Z'),
  ('00000000-0000-4000-8000-000000000002', 'venda', '00000000-0000-4000-8000-000000000040', '2026-12-01T12:40:00Z');
INSERT INTO mutacoes_aplicadas (id, loja_id, aparelho_id, criado_em) VALUES
  ('00000000-0000-4000-8000-000000000060', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000007', '2026-12-01T12:20:00Z');

INSERT INTO solicitacoes_suporte (id, conta_id, loja_id, operador_id, aparelho_id, tipo, mensagem, versao_politicas, criado_em, atualizado_em) VALUES
  ('00000000-0000-4000-8000-000000000070', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000006', '00000000-0000-4000-8000-000000000007', 'suporte', 'Mensagem sintética do CI', '2026-12', '2026-12-01T13:10:00Z', '2026-12-01T13:10:00Z');

COMMIT;
