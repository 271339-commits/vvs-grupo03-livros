// require = "importar" um módulo (equivale ao import do Java).
  const request = require('supertest');                             // faz requisições HTTP ao app sem abrir porta
  const { criarApp } = require('../src/app');                       // monta o app recebendo um repository
  const { validarId, montarPadrao, validarDados} = require('../src/regras');
  
  // Criar repository falso 
  function criarRepoMock() {
  return {
    listarGeneros: jest.fn(),
    generoExiste: jest.fn(),
    buscarPorTitulo: jest.fn(),
    buscarPorId: jest.fn(),
    buscarPorIsbn: jest.fn(),
    inserir: jest.fn(),
    atualizar: jest.fn(),
    excluir: jest.fn(),
  };
}
  
  test('CT01 - GET /livros deve responder 400 quando o modo de busca não existe', async () => {
    // 1) Preparar
    const repo = criarRepoMock();
    const app = criarApp(repo);


    // 2) Agir 
    const res = await request(app).get('/livros?titulo=Ab&modo=exato');

    // 3) Conferir
    expect(res.status).toBe(400);
    expect(res.body.erro).toContain("Modo de busca inválido. Use: prefixo ou contem");          // toContain: a mensagem cita o campo com problema
    expect(repo.buscarPorTitulo).not.toHaveBeenCalled();
  });

    
  test('CT05 - POST /livros deve responder 400  com mensagem que cita o campo titulo', async () => {
    // 1) Preparar
    const repo = criarRepoMock();
    const app = criarApp(repo);
    const corpo = { titulo: 'A', isbn: '978-85-333-0227-3', generoId: 11 };


    // 2) Agir 
    const res = await request(app).post('/livros').send(corpo);

    // 3) Conferir
    expect(res.status).toBe(400);
    expect(res.body.erro).toContain("Campo titulo deve ter entre 2 e 150 caracteres");          // toContain: a mensagem cita o campo com problema
    expect(repo.generoExiste).not.toHaveBeenCalled();
    expect(repo.buscarPorIsbn).not.toHaveBeenCalled();
    expect(repo.inserir).not.toHaveBeenCalled();
  });

   test('CT09 - POST /livros deve responder 400  com mensagem "erro": "ID inválido"', async () => {
    // 1) Preparar
    const repo = criarRepoMock();
    const app = criarApp(repo);
    const corpo = { titulo: 'Dom Casmurro', isbn: '978-85-333-0227-3', generoId: 1};


    // 2) Agir 
    const res = await request(app).put('/livros/abc').send(corpo);

    // 3) Conferir
    expect(res.status).toBe(400);
    expect(res.body.erro).toBe("ID inválido");          // toBe: a mensagem cita o campo com problema e verifica igualdade exata com regras.js
    expect(repo.atualizar).not.toHaveBeenCalled();
    expect(repo.buscarPorId).not.toHaveBeenCalled();
  });


test('CT13 - validarDados deve lançar erro quando o titulo tem menos de 2 caracteres sem os espaços das pontas', () => {
  // 1) Preparar
  const dados = { titulo: ' A ' };

  // 2) Agir
  // A chamada e a verificação da função fica dentro do expect abaixo.

  // 3) Conferir
  expect(() => validarDados(dados)).toThrow('titulo');
});

test('CT17 - GET /generos deve responder  500 com { "erro": "Erro interno" }', async () => {
    // 1) Preparar
    const repo = criarRepoMock();
    const app = criarApp(repo);
    repo.listarGeneros.mockRejectedValue(new Error('banco fora do ar'));

    // 2) Agir 
    const res = await request(app).get('/generos');
    console.log('Resposta da API:', res.status, res.body);

    // 3) Conferir
    expect(res.status).toBe(500);
    expect(res.body.erro).toBe("Erro interno");
    });
