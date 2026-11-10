// require = "importar" um módulo (equivale ao import do Java).
  const request = require('supertest');                             // faz requisições HTTP ao app sem abrir porta
  const { criarApp } = require('../src/app');                       // monta o app recebendo um repository
  const { validarId, montarPadrao } = require('../src/regras');
  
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
