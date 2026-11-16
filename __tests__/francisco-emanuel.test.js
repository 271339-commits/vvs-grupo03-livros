// =====================================================================================
// Testes Unitários com Jest — Integrante 02: Francisco Emanuel Ribeiro Soares
// Login do GitHub: Francisco-Emanuel (francisco-emanuel)
// Cenários atribuídos (Versão 2 — grupo com 4 integrantes): CT02, CT06, CT10, CT14, CT18
//
// Regras do projeto:
// - Testes de Regra: chamam direto as funções de src/regras.js (sem mock).
// - Testes de Rota: criam o app com criarApp(repo) passando mocks com jest.fn().
// - Nenhum teste unitário acessa o banco de dados real.
// =====================================================================================

const request = require('supertest');
const { criarApp } = require('../src/app');
const { validarDados, validarLimite } = require('../src/regras');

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
  // CT02 — Regra: validarDados (função pura em src/regras.js)
  // Cenário: Dados válidos com campos a mais:
  //          { titulo: "Dom Casmurro", isbn: "978-85-333-0227-3", generoId: 1, id: 99, ativo: true }
  // Esperado: Retorna somente os 3 campos: { titulo: "Dom Casmurro", isbn: "9788533302273", generoId: 1 }
  //           (os campos a mais são descartados)
  // ===================================================================================
  test('CT02 deve retornar somente os 3 campos esperados descartando campos extras em validarDados', () => {
    // 1) Preparar
    const dados = {
      titulo: 'Dom Casmurro',
      isbn: '978-85-333-0227-3',
      generoId: 1,
      id: 99,
      ativo: true,
    };

    // 2) Agir
    const resultado = validarDados(dados);

    // 3) Conferir
    expect(resultado).toEqual({
      titulo: 'Dom Casmurro',
      isbn: '9788533302273',
      generoId: 1,
    });
    expect(resultado).not.toHaveProperty('id');
    expect(resultado).not.toHaveProperty('ativo');
  });

  // ===================================================================================
  // CT06 — Regra: validarLimite (função pura em src/regras.js)
  // Cenário: validarLimite(1) e validarLimite(60) (os dois extremos permitidos)
  // Esperado: Retorna 1 e 60, respectivamente (não lança erro)
  // ===================================================================================
  test('CT06 deve aceitar os dois extremos permitidos (1 e 60) em validarLimite', () => {
    // 1) Preparar
    const limiteMinimo = 1;
    const limiteMaximo = 60;

    // 2) Agir
    const resultadoMin = validarLimite(limiteMinimo);
    const resultadoMax = validarLimite(limiteMaximo);

    // 3) Conferir
    expect(resultadoMin).toBe(1);
    expect(resultadoMax).toBe(60);
  });

  // ===================================================================================
  // CT10 — Rota: PUT /livros/:id
  // Cenário: PUT /livros/4 com isbn digitado fora do padrão ("978-85-333-0227-3"); o registro 4 existe
  // Esperado: Status 200; o dono do isbn é procurado com o valor normalizado:
  //           repo.buscarPorIsbn é chamado com "9788533302273"
  // ===================================================================================
  test('CT10 deve responder 200 no PUT /livros/4 e consultar repo.buscarPorIsbn com ISBN normalizado', async () => {
    // 1) Preparar
    repo.buscarPorId.mockResolvedValue({
      id: 4,
      titulo: 'Memórias Póstumas',
      isbn: '9788535914849',
      generoId: 1,
    });
    repo.generoExiste.mockResolvedValue(true);
    repo.buscarPorIsbn.mockResolvedValue(null);
    repo.atualizar.mockResolvedValue(true);

    const payload = {
      titulo: 'Dom Casmurro',
      isbn: '978-85-333-0227-3',
      generoId: 1,
    };

    // 2) Agir
    const res = await request(app).put('/livros/4').send(payload);

    // 3) Conferir
    expect(res.status).toBe(200);
    expect(repo.buscarPorIsbn).toHaveBeenCalledWith('9788533302273');
    expect(repo.atualizar).toHaveBeenCalledWith(4, {
      titulo: 'Dom Casmurro',
      isbn: '9788533302273',
      generoId: 1,
    });
    expect(res.body).toEqual({
      id: 4,
      titulo: 'Dom Casmurro',
      isbn: '9788533302273',
      generoId: 1,
    });
  });

  // ===================================================================================
  // CT14 — Regra: validarDados (função pura em src/regras.js)
  // Cenário: titulo com exatamente 2 caracteres (o mínimo) e os demais campos válidos
  // Esperado: Não lança erro; retorna o titulo com os 2 caracteres
  // ===================================================================================
  test('CT14 deve aceitar titulo com exatamente 2 caracteres (mínimo permitido) em validarDados', () => {
    // 1) Preparar
    const dados = {
      titulo: 'Ab',
      isbn: '978-85-333-0227-3',
      generoId: 1,
    };

    // 2) Agir
    const resultado = validarDados(dados);

    // 3) Conferir
    expect(resultado).toEqual({
      titulo: 'Ab',
      isbn: '9788533302273',
      generoId: 1,
    });
    expect(resultado.titulo).toBe('Ab');
  });

  // ===================================================================================
  // CT18 — Rota: DELETE /livros/:id
  // Cenário: DELETE /livros/abc
  // Esperado: Status 400 com { "erro": "ID inválido" }; repo.excluir não é chamado
  // ===================================================================================
  test('CT18 deve responder 400 com "ID inválido" no DELETE /livros/abc sem chamar repo.excluir', async () => {
    // 1) Preparar — não precisa configurar retorno do mock, pois não deve chegar ao repository

    // 2) Agir
    const res = await request(app).delete('/livros/abc');

    // 3) Conferir
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ erro: 'ID inválido' });
    expect(repo.excluir).not.toHaveBeenCalled();
  });
});
