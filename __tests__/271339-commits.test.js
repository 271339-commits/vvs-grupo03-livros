// =====================================================================================
// Testes Unitários com Jest — Integrante 01 (Líder): Mateus
// Login do GitHub: 271339-commits
// Cenários atribuídos (grupo com 4 integrantes): CT01, CT05, CT09, CT13, CT17
// =====================================================================================

const request = require('supertest');
const { criarApp } = require('../src/app');
const { normalizarIsbn, validarDados } = require('../src/regras');

function criarRepoMock() {
  return {
    listarGeneros: jest.fn(),
    generoExiste: jest.fn().mockResolvedValue(true),
    buscarPorTitulo: jest.fn().mockResolvedValue([]),
    buscarPorId: jest.fn(),
    buscarPorIsbn: jest.fn().mockResolvedValue(null),
    inserir: jest.fn().mockResolvedValue(10),
    atualizar: jest.fn().mockResolvedValue(true),
    excluir: jest.fn(),
  };
}

describe('Testes do Integrante 01 — Líder (@271339-commits)', () => {
  let repo;
  let app;
  const livroValido = { titulo: 'Dom Casmurro', isbn: '978-85-333-0227-3', generoId: 1 };

  beforeEach(() => {
    repo = criarRepoMock();
    app = criarApp(repo);
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ===================================================================================
  // CT01 — Regra: normalizarIsbn
  // Cenário: normalizarIsbn("978-85-333-0227-3")
  // Esperado: Retorna "9788533302273"
  // ===================================================================================
  test('CT01 deve normalizar o isbn removendo pontuações', () => {
    expect(normalizarIsbn('978-85-333-0227-3')).toBe('9788533302273');
  });

  // ===================================================================================
  // CT05 — Rota: PUT /livros/:id
  // Cenário: Alterar um registro inexistente (repo.buscarPorId devolve null)
  // Esperado: Status 404; repo.atualizar não é chamado
  // ===================================================================================
  test('CT05 deve responder 404 ao alterar registro inexistente', async () => {
    repo.buscarPorId.mockResolvedValue(null);

    const res = await request(app).put('/livros/99').send(livroValido);

    expect(res.status).toBe(404);
    expect(repo.atualizar).not.toHaveBeenCalled();
  });

  // ===================================================================================
  // CT09 — Rota: POST /livros
  // Cenário: Corpo válido (inclusão bem-sucedida)
  // Esperado: Status 201 (e não 200)
  // ===================================================================================
  test('CT09 deve responder 201 ao incluir livro com dados válidos', async () => {
    const res = await request(app).post('/livros').send(livroValido);

    expect(res.status).toBe(201);
  });

  // ===================================================================================
  // CT13 — Rota: POST /livros
  // Cenário: repo.inserir falha com code: "ER_DUP_ENTRY" (cadastro simultâneo)
  // Esperado: Status 409
  // ===================================================================================
  test('CT13 deve converter ER_DUP_ENTRY do repository em status 409', async () => {
    repo.inserir.mockRejectedValue(Object.assign(new Error('dup'), { code: 'ER_DUP_ENTRY' }));

    const res = await request(app).post('/livros').send(livroValido);

    expect(res.status).toBe(409);
  });

  // ===================================================================================
  // CT17 — Regra: validarDados
  // Cenário: generoId igual a 0 e os demais campos válidos
  // Esperado: Lança erro cuja mensagem cita o campo generoId
  // ===================================================================================
  test('CT17 deve recusar generoId igual a 0 citando generoId', () => {
    const dados = { titulo: 'Dom Casmurro', isbn: '978-85-333-0227-3', generoId: 0 };

    expect(() => validarDados(dados)).toThrow(/generoId/i);
  });
});
