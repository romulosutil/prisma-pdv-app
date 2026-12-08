CREATE TABLE "revisoes_venda" (
	"id" uuid NOT NULL,
	"loja_id" uuid NOT NULL,
	"conta_id" uuid NOT NULL,
	"venda_id" uuid NOT NULL,
	"aparelho_id" uuid NOT NULL,
	"operador_id" uuid NOT NULL,
	"venda_criada_em" timestamp with time zone NOT NULL,
	"total_centavos" bigint NOT NULL,
	"mutacao" jsonb NOT NULL,
	"hash" text NOT NULL,
	"observacao" text,
	"estado" text NOT NULL,
	"solicitada_em" timestamp with time zone NOT NULL,
	"solicitada_por_sessao" uuid NOT NULL,
	"decidida_em" timestamp with time zone,
	"decidida_por" uuid,
	"decidida_por_aparelho" uuid,
	"justificativa" text,
	CONSTRAINT "revisoes_venda_loja_id_id_pk" PRIMARY KEY("loja_id","id"),
	CONSTRAINT "revisoes_venda_decisao_check" CHECK (("revisoes_venda"."estado" = 'pendente' AND "revisoes_venda"."decidida_em" IS NULL AND "revisoes_venda"."decidida_por" IS NULL AND "revisoes_venda"."decidida_por_aparelho" IS NULL AND "revisoes_venda"."justificativa" IS NULL)
        OR ("revisoes_venda"."estado" IN ('aceita', 'recusada') AND "revisoes_venda"."decidida_em" IS NOT NULL AND "revisoes_venda"."decidida_por" IS NOT NULL AND "revisoes_venda"."decidida_por_aparelho" IS NOT NULL AND "revisoes_venda"."justificativa" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "revisoes_venda" ADD CONSTRAINT "revisoes_venda_loja_id_lojas_id_fk" FOREIGN KEY ("loja_id") REFERENCES "public"."lojas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "revisoes_venda" ADD CONSTRAINT "revisoes_venda_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "revisoes_venda_loja_estado_idx" ON "revisoes_venda" USING btree ("loja_id","estado");--> statement-breakpoint
CREATE FUNCTION "revisoes_venda_imutavel"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	IF TG_OP = 'DELETE' THEN
		-- Unica excecao: remocao autorizada da conta inteira (scripts/zerar-conta-teste-producao.sql),
		-- marcada na propria transacao com o ID da conta removida.
		IF current_setting('pdv.remocao_conta_autorizada', true) = OLD.conta_id::text THEN
			RETURN OLD;
		END IF;
		RAISE EXCEPTION 'revisoes_venda: registro de auditoria nao pode ser excluido' USING ERRCODE = 'check_violation';
	END IF;
	IF OLD.estado <> 'pendente' THEN
		RAISE EXCEPTION 'revisoes_venda: revisao ja decidida nao pode ser alterada' USING ERRCODE = 'check_violation';
	END IF;
	IF NEW.estado = 'pendente'
		OR NEW.id IS DISTINCT FROM OLD.id OR NEW.loja_id IS DISTINCT FROM OLD.loja_id OR NEW.conta_id IS DISTINCT FROM OLD.conta_id
		OR NEW.venda_id IS DISTINCT FROM OLD.venda_id OR NEW.aparelho_id IS DISTINCT FROM OLD.aparelho_id
		OR NEW.operador_id IS DISTINCT FROM OLD.operador_id OR NEW.venda_criada_em IS DISTINCT FROM OLD.venda_criada_em
		OR NEW.total_centavos IS DISTINCT FROM OLD.total_centavos OR NEW.mutacao IS DISTINCT FROM OLD.mutacao
		OR NEW.hash IS DISTINCT FROM OLD.hash OR NEW.observacao IS DISTINCT FROM OLD.observacao
		OR NEW.solicitada_em IS DISTINCT FROM OLD.solicitada_em OR NEW.solicitada_por_sessao IS DISTINCT FROM OLD.solicitada_por_sessao THEN
		RAISE EXCEPTION 'revisoes_venda: somente a decisao pode ser registrada' USING ERRCODE = 'check_violation';
	END IF;
	RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER "revisoes_venda_imutavel" BEFORE UPDATE OR DELETE ON "revisoes_venda" FOR EACH ROW EXECUTE FUNCTION "revisoes_venda_imutavel"();
