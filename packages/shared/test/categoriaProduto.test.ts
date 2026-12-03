import { describe, expect, it } from 'vitest';
import { classificarProduto } from '../src/categoriaProduto';

describe('classificarProduto', () => {
  it('Gillette Prestobarba (UPCitemdb) é aparelho de barbear', () => {
    expect(
      classificarProduto({
        nome: 'Gillette Prestobarba 3 Fifa World Cup Brazil Special Edition Razorfree Shipping',
        categoriaFonte: 'Health & Beauty > Personal Care > Shaving & Grooming',
      }),
    ).toBe('Aparelho de barbear');
  });

  it('lâmina em contexto de barbear é "Lâmina de barbear"', () => {
    expect(classificarProduto({ nome: 'Lâminas para Aparelho de Barbear Gillette Mach3 2 Unidades' })).toBe('Lâmina de barbear');
    expect(classificarProduto({ nome: 'Refil', categoriaFonte: 'en:razor-blades' })).toBe('Lâmina de barbear');
  });

  it('espuma/gel de barbear não cai em aparelho', () => {
    expect(classificarProduto({ nome: 'Espuma de barbear sensitive' })).toBe('Espuma/gel de barbear');
    expect(classificarProduto({ nome: 'Shaving Cream Menthol', categoriaFonte: 'Health & Beauty > Personal Care > Shaving & Grooming' })).toBe('Espuma/gel de barbear');
  });

  it('BIC Comfort 3 Disposable Razors é aparelho', () => {
    expect(classificarProduto({ nome: 'BIC Comfort 3 Disposable Razors Men s 24 Count' })).toBe('Aparelho de barbear');
    expect(classificarProduto({ nome: 'BIC', categoriaFonte: 'en:shaving-razors' })).toBe('Aparelho de barbear');
  });

  it('limpeza e higiene do dia a dia', () => {
    expect(classificarProduto({ nome: 'Lava-louças Ypê Neutro' })).toBe('Detergente');
    expect(classificarProduto({ nome: 'Sabão em pó Omo 1kg' })).toBe('Sabão e lava-roupas');
    expect(classificarProduto({ nome: 'Sabonete Dove 90g' })).toBe('Sabonete');
    expect(classificarProduto({ nome: 'Desodorante Rexona Aerosol' })).toBe('Desodorante');
    expect(classificarProduto({ nome: 'Creme Dental Colgate Total 12' })).toBe('Creme dental');
    expect(classificarProduto({ nome: 'Escova Dental Oral-B' })).toBe('Escova de dentes');
    expect(classificarProduto({ nome: 'Shampoo Pantene 400ml' })).toBe('Xampu e condicionador');
    expect(classificarProduto({ nome: 'Papel Higiênico Neve 12 rolos' })).toBe('Papel higiênico');
    expect(classificarProduto({ nome: 'Água sanitária Qboa 1L' })).toBe('Desinfetante e limpeza');
    expect(classificarProduto({ nome: 'Pilha AA Duracell c/4' })).toBe('Pilhas e baterias');
    expect(classificarProduto({ nome: 'Fralda Pampers M' })).toBe('Fralda');
    expect(classificarProduto({ nome: 'Absorvente Always' })).toBe('Absorvente');
  });

  it('alimentos e bebidas', () => {
    expect(classificarProduto({ nome: 'Cerveja Brahma 350ml' })).toBe('Bebida alcoólica');
    expect(classificarProduto({ nome: 'Coca-Cola 2L' })).toBe('Refrigerante');
    expect(classificarProduto({ nome: 'Água mineral sem gás 500ml' })).toBe('Água');
    expect(classificarProduto({ nome: 'Suco de Laranja Del Valle' })).toBe('Suco');
    expect(classificarProduto({ nome: 'Café Pilão 500g' })).toBe('Café');
    expect(classificarProduto({ nome: 'Biscoito Recheado Trakinas' })).toBe('Biscoito');
    expect(classificarProduto({ nome: 'Chocolate ao Leite Lacta' })).toBe('Chocolate e doces');
    expect(classificarProduto({ nome: 'Leite Integral Italac 1L' })).toBe('Laticínios');
    expect(classificarProduto({ nome: 'Pasta de amendoim Dr. Peanut', categoriaFonte: 'en:peanut-butters' })).toBe('Mercearia');
  });

  it('álcool de limpeza/higiene não cai em bebida, e bebida continua bebida', () => {
    expect(classificarProduto({ nome: 'ALCOOL EM GEL CRISTAL 500G' })).toBe('Álcool e álcool em gel');
    expect(classificarProduto({ nome: 'Álcool 70% líquido 1L' })).toBe('Álcool e álcool em gel');
    expect(classificarProduto({ nome: 'Hand Sanitizer Gel 200ml' })).toBe('Álcool e álcool em gel');
    expect(classificarProduto({ nome: 'Cerveja Skol lata' })).toBe('Bebida alcoólica');
    expect(classificarProduto({ nome: 'Cerveja sem álcool 350ml' })).toBe('Bebida alcoólica');
    expect(classificarProduto({ nome: 'Vodka' })).toBe('Bebida alcoólica');
    expect(classificarProduto({ nome: 'Bebida alcoólica mista' })).toBe('Bebida alcoólica');
    expect(classificarProduto({ nome: 'X', categoriaFonte: 'en:alcoholic-beverages' })).toBe('Bebida alcoólica');
  });

  it('fallbacks pela categoria da fonte', () => {
    expect(classificarProduto({ nome: 'Produto X', categoriaFonte: 'Health & Beauty > Personal Care > Cosmetics' })).toBe('Higiene pessoal');
    expect(classificarProduto({ nome: 'Produto X', categoriaFonte: 'en:groceries' })).toBe('Mercearia');
    expect(classificarProduto({ nome: 'Organizador', categoriaFonte: 'Home & Garden > Kitchen & Dining' })).toBe('Bazar');
    expect(classificarProduto({ nome: 'Coisa', categoriaFonte: 'en:product' })).toBe('Bazar');
  });

  it('sem pista devolve null', () => {
    expect(classificarProduto({ nome: 'Item 123 Premium' })).toBeNull();
    expect(classificarProduto({ nome: '', categoriaFonte: null })).toBeNull();
    expect(classificarProduto({})).toBeNull();
  });
});
