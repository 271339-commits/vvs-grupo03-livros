// =====================================================================================
// Testes Unitários com Jest — Integrante 02: Francisco Emanuel Ribeiro Soares
// Login do GitHub: Francisco-Emanuel (francisco-emanuel)
// Cenários atribuídos (grupo com 4 integrantes): CT02, CT06, CT10, CT14, CT18
//
// Regras do projeto:
// - Testes de Regra: chamam direto as funções de src/regras.js (sem mock).
// - Testes de Rota: criam o app com criarApp(repo) passando mocks com jest.fn().
// - Nenhum teste unitário acessa o banco de dados real.
// =====================================================================================

const request = require('supertest');
const { criarApp } = require('../src/app');
const { validarDados } = require('../src/regras');

// Cria o repositório mock com jest.fn() para isolar os testes do banco de dados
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

describe('Testes do Integrante 02 — Francisco Emanuel (@francisco-emanuel)', () => {
  let repo;
  let app;
  const livroValido = { titulo: 'Dom Casmurro', isbn: '978-85-333-0227-3', generoId: 1 };

  beforeEach(() => {
    repo = criarRepoMock();
    app = criarApp(repo);
    // Suprime mensagens de console.error para não poluir o terminal de testes
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ===================================================================================
  // CT02 — Rota: POST /livros
  // Cenário: isbn que já existe no cadastro (repo.buscarPorIsbn encontra um registro)
  // Esperado: Status 409; repo.inserir não é chamado
  // ===================================================================================
  test('CT02 deve responder 409 quando o isbn já existe no cadastro', async () => {
    // 1) Preparar
    repo.buscarPorIsbn.mockResolvedValue({ id: 99, isbn: '9788533302273' });

    // 2) Agir
    const res = await request(app).post('/livros').send(livroValido);

    // 3) Conferir
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ erro: 'ISBN já existe no cadastro' });
    expect(repo.inserir).not.toHaveBeenCalled();
  });

  // ===================================================================================
  // CT06 — Rota: PUT /livros/:id
  // Cenário: Alterar usando o valor de isbn que pertence a OUTRO registro
  // Esperado: Status 409; repo.atualizar não é chamado
  // ===================================================================================
  test('CT06 deve responder 409 ao alterar usando isbn pertencente a outro registro', async () => {
    // 1) Preparar: O livro a alterar é o id=1, mas o isbn pertence ao livro id=2
    repo.buscarPorId.mockResolvedValue({ id: 1, titulo: 'Livro Atual', isbn: '9788535914849', generoId: 1 });
    repo.buscarPorIsbn.mockResolvedValue({ id: 2, isbn: '9788533302273' });

    // 2) Agir
    const res = await request(app).put('/livros/1').send(livroValido);

    // 3) Conferir
    expect(res.status).toBe(409);
    expect(res.body).toEqual({ erro: 'ISBN já existe no cadastro' });
    expect(repo.atualizar).not.toHaveBeenCalled();
  });

  // ===================================================================================
  // CT10 — Rota: GET /livros/:id
  // Cenário: Registro inexistente (repo.buscarPorId devolve null)
  // Esperado: Status 404 e corpo { "erro": "Livro não encontrado" }
  // ===================================================================================
  test('CT10 deve responder 404 quando o livro não for encontrado por id', async () => {
    // 1) Preparar
    repo.buscarPorId.mockResolvedValue(null);

    // 2) Agir
    const res = await request(app).get('/livros/999');

    // 3) Conferir
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ erro: 'Livro não encontrado' });
  });

  // ===================================================================================
  // CT14 — Rota: DELETE /livros/:id
  // Cenário: Excluir registro inexistente (repo.excluir devolve false)
  // Esperado: Status 404
  // ===================================================================================
  test('CT14 deve responder 404 ao tentar excluir registro inexistente', async () => {
    // 1) Preparar
    repo.excluir.mockResolvedValue(false);

    // 2) Agir
    const res = await request(app).delete('/livros/999');

    // 3) Conferir
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ erro: 'Livro não encontrado' });
  });

  // ===================================================================================
  // CT18 — Regra: validarDados (função pura em src/regras.js)
  // Cenário: isbn em formato inválido ("12345") e os demais campos válidos
  // Esperado: Lança erro cuja mensagem cita o campo isbn
  // ===================================================================================
  test('CT18 deve lançar erro citando o campo isbn quando formato for inválido', () => {
    // 1) Preparar dados com isbn inválido
    const dados = { titulo: 'Dom Casmurro', isbn: '12345', generoId: 1 };

    // 2 e 3) Agir e Conferir
    expect(() => validarDados(dados)).toThrow(/isbn/i);
  });
});
