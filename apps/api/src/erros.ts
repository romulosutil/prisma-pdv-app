/** Erro esperado, com status HTTP e código estável para o cliente. `dados` vão junto no corpo da resposta. */
export class ErroApi extends Error {
  constructor(
    readonly status: number,
    readonly codigo: string,
    mensagem: string,
    readonly dados?: Record<string, string | number | boolean | null>,
  ) {
    super(mensagem);
    this.name = 'ErroApi';
  }
}
