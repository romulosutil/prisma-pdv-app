import type { ConectorPix, ProvedorConector } from './tipos';

export interface RegistroConectores {
  /** `undefined` quando o provedor não está habilitado neste servidor. */
  obter(provedor: string): ConectorPix | undefined;
  /** Provedores habilitados, na ordem de registro. */
  provedores(): ProvedorConector[];
}

export function criarRegistro(conectores: readonly ConectorPix[]): RegistroConectores {
  const mapa = new Map<string, ConectorPix>();
  for (const c of conectores) {
    if (mapa.has(c.provedor)) throw new Error(`Conector Pix duplicado: ${c.provedor}`);
    mapa.set(c.provedor, c);
  }
  return {
    obter: (provedor) => mapa.get(provedor),
    provedores: () => [...mapa.keys()] as ProvedorConector[],
  };
}
