import AsyncStorage from '@react-native-async-storage/async-storage';
import { classificarErroArmazenamento, ErroArmazenamento } from './erros';

/**
 * Armazenamento chave → JSON. Na versão de testes é o AsyncStorage (funciona no Expo Go e no
 * navegador); a troca por SQLite acontece antes do beta, sem mudar as telas.
 */
export interface Armazenamento {
  /** Identidade da partição em memória, quando o adapter é vinculado a uma conta. */
  obterEscopo?(): string | null;
  /** Retira somente a credencial rejeitada, preservando identidade e dados, mesmo se metadata falhou. */
  retirarCredencial?(tokenUsado: string): Promise<void>;
  /** Retorna null somente quando a chave está ausente; null como valor raiz é inválido. */
  obter<T>(chave: string): Promise<T | null>;
  gravar<T>(chave: string, valor: T): Promise<void>;
  remover(chave: string): Promise<void>;
  /** Apaga tudo que o app gravou (usado só pelo "Zerar dados" do modo dev). */
  limpar(): Promise<void>;
}

const PREFIXO = 'pdv:';

/** Qualquer rejeição do AsyncStorage é falha do armazenamento: disco cheio quando o texto indica, senão o tipo padrão. */
function falhaDoAsyncStorage(erro: unknown, padrao: 'falha_escrita' | 'leitura_invalida'): unknown {
  const classificado = classificarErroArmazenamento(erro, padrao);
  return classificado === erro && !(erro instanceof ErroArmazenamento) ? new ErroArmazenamento(padrao, undefined, erro) : classificado;
}

export class ArmazenamentoAsync implements Armazenamento {
  async obter<T>(chave: string): Promise<T | null> {
    let bruto: string | null;
    try {
      bruto = await AsyncStorage.getItem(PREFIXO + chave);
    } catch (erro) {
      throw falhaDoAsyncStorage(erro, 'leitura_invalida');
    }
    if (bruto === null) return null;
    let valor: unknown;
    try {
      valor = JSON.parse(bruto);
    } catch {
      throw new ErroArmazenamento('leitura_invalida', 'Dados armazenados contêm JSON inválido.');
    }
    if (valor === null) throw new ErroArmazenamento('leitura_invalida', 'Dados armazenados não podem conter null como valor raiz.');
    return valor as T;
  }

  async gravar<T>(chave: string, valor: T): Promise<void> {
    try {
      await AsyncStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
    } catch (erro) {
      throw falhaDoAsyncStorage(erro, 'falha_escrita');
    }
  }

  async remover(chave: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(PREFIXO + chave);
    } catch (erro) {
      throw falhaDoAsyncStorage(erro, 'falha_escrita');
    }
  }

  async limpar(): Promise<void> {
    // O diagnóstico da versão de testes sobrevive ao "Zerar dados" (ele é o que explica o que houve antes).
    const chaves = (await AsyncStorage.getAllKeys()).filter((c) => c.startsWith(PREFIXO) && c !== PREFIXO + 'diagnostico');
    await AsyncStorage.multiRemove(chaves);
  }
}
