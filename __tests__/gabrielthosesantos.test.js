// =====================================================================================
// TESTES UNITÁRIOS COM JEST — GRUPO 03: API DE LIVROS
// Integrante 04 — Versão 2 do enunciado (grupo com 4 integrantes)
// Cenários: CT04, CT08, CT12, CT16 e CT20
//
// Organização do arquivo:
// - Testes de ROTA: simulam requisições HTTP com Supertest e repository falso (jest.fn()).
// - Testes de REGRA: chamam diretamente funções de src/regras.js, sem banco de dados.
// - Cada teste segue AAA: 1) Preparar  2) Agir  3) Conferir.
//
// IMPORTANTE: salvar como __tests__/SEU_LOGIN.test.js, usando seu login GitHub em minúsculas.
// =====================================================================================

const request = require('supertest');
const { criarApp } = require('../src/app');
const { validarDados } = require('../src/regras');
const { ErroNegocio } = require('../src/erros');

// Repository falso: permite verificar as rotas sem acessar o MySQL de verdade.
// Cada teste chama esta função para receber mocks novos, independentes entre si.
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

describe('Testes do Integrante 04 — Grupo 03 (Livros)', () => {
  // ===================================================================================
  // CT04 — Rota: PATCH /livros/:id (rota inexistente em src/app.js)
  // Cenário: Enviar PATCH /livros/1 com um corpo válido.
  // Esperado: Status 404 e corpo { erro: 'Rota não encontrada' }.
  //           repo.atualizar NÃO deve ser chamado.
  // ===================================================================================
  test('CT04 deve responder 404 ao tentar PATCH /livros/1, sem atualizar o livro', async () => {
    // 1) Preparar
    const repo = criarRepoMock();
    const app = criarApp(repo);
    const corpo = { titulo: 'Dom Casmurro', isbn: '978-85-333-0227-3', generoId: 1 };

    // 2) Agir
    const res = await request(app).patch('/livros/1').send(corpo);

    // 3) Conferir
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ erro: 'Rota não encontrada' });
    expect(repo.atualizar).not.toHaveBeenCalled();
    expect(repo.buscarPorId).not.toHaveBeenCalled();
  });

  // ===================================================================================
  // CT08 — Rota: POST /livros (falha de banco que NÃO é duplicidade)
  // Cenário: repo.inserir rejeita a operação com code: 'ER_LOCK_WAIT_TIMEOUT'.
  // Esperado: Status 500 e corpo { erro: 'Erro interno' }.
  //           NÃO deve responder 409 (esse status é usado para ISBN duplicado).
  // ===================================================================================
  test('CT08 deve responder 500 se o banco falhar no POST sem ser ISBN duplicado', async () => {
    // 1) Preparar
    const repo = criarRepoMock();
    repo.generoExiste.mockResolvedValue(true);
    repo.buscarPorIsbn.mockResolvedValue(null);
    const erroBanco = new Error('lock wait timeout');
    erroBanco.code = 'ER_LOCK_WAIT_TIMEOUT';
    repo.inserir.mockRejectedValue(erroBanco);
    const app = criarApp(repo);
    const corpo = { titulo: 'Dom Casmurro', isbn: '978-85-333-0227-3', generoId: 1 };

    // Silencia apenas o console.error que a API produz ao registrar a falha simulada.
    const logErro = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      // 2) Agir
      const res = await request(app).post('/livros').send(corpo);

      // 3) Conferir
      expect(res.status).toBe(500);
      expect(res.body).toEqual({ erro: 'Erro interno' });
      expect(repo.inserir).toHaveBeenCalledTimes(1);
      expect(repo.inserir).toHaveBeenCalledWith({
        titulo: 'Dom Casmurro',
        isbn: '9788533302273',
        generoId: 1,
      });
    } finally {
      logErro.mockRestore();
    }
  });

  // ===================================================================================
  // CT12 — Rota: POST /livros (dados normalizados na resposta)
  // Cenário: Enviar titulo ' Dom Casmurro ' (com espaços) e ISBN com pontuação;
  //           repo.inserir devolve o ID 15.
  // Esperado: Status 201 e corpo com id: 15, titulo: 'Dom Casmurro',
  //           isbn: '9788533302273', generoId: 1 (dados limpos/normalizados).
  // ===================================================================================
  test('CT12 deve responder 201 com ID 15, título limpo e ISBN normalizado', async () => {
    // 1) Preparar
    const repo = criarRepoMock();
    repo.generoExiste.mockResolvedValue(true);
    repo.buscarPorIsbn.mockResolvedValue(null);
    repo.inserir.mockResolvedValue(15);
    const app = criarApp(repo);
    const corpo = { titulo: ' Dom Casmurro ', isbn: '978-85-333-0227-3', generoId: 1 };

    // 2) Agir
    const res = await request(app).post('/livros').send(corpo);

    // 3) Conferir
    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: 15,
      titulo: 'Dom Casmurro',
      isbn: '9788533302273',
      generoId: 1,
    });
    expect(repo.generoExiste).toHaveBeenCalledWith(1);
    expect(repo.buscarPorIsbn).toHaveBeenCalledWith('9788533302273');
    expect(repo.inserir).toHaveBeenCalledTimes(1);
    expect(repo.inserir).toHaveBeenCalledWith({
      titulo: 'Dom Casmurro',
      isbn: '9788533302273',
      generoId: 1,
    });
  });

  // ===================================================================================
  // CT16 — Regra: validarDados (função pura em src/regras.js)
  // Cenário: Chamar validarDados() SEM passar argumento.
  // Esperado: Lança erro de validação (NÃO um TypeError), e a mensagem cita
  //           os três campos obrigatórios: titulo, isbn e generoId.
  // ===================================================================================
  test('CT16 deve informar os três campos inválidos em validarDados sem argumento', () => {
    // 1) Preparar / 2) Agir: capturar o erro lançado pela função
    let erro;
    try {
      validarDados();
    } catch (e) {
      erro = e;
    }

    // 3) Conferir
    expect(erro).toBeInstanceOf(ErroNegocio);
    expect(erro).not.toBeInstanceOf(TypeError);
    expect(erro.status).toBe(400);
    expect(erro.message).toContain('titulo');
    expect(erro.message).toContain('isbn');
    expect(erro.message).toContain('generoId');
  });

  // ===================================================================================
  // CT20 — Rota: GET /livros (limite acima do máximo permitido)
  // Cenário: GET /livros?titulo=Ab&limite=61; o limite máximo aceito é 60.
  // Esperado: Status 400 com mensagem citando o limite.
  //           repo.buscarPorTitulo NÃO deve ser chamado (validação antes do banco).
  // ===================================================================================
  test('CT20 deve responder 400 para limite 61, sem consultar o repository', async () => {
    // 1) Preparar
    const repo = criarRepoMock();
    const app = criarApp(repo);

    // 2) Agir
    const res = await request(app).get('/livros').query({ titulo: 'Ab', limite: 61 });

    // 3) Conferir
    expect(res.status).toBe(400);
    expect(res.body.erro).toContain('Limite');
    expect(repo.buscarPorTitulo).not.toHaveBeenCalled();
  });
});
