
const request = require('supertest');
const { criarApp } = require('../src/app');
const { validarId } = require('../src/regras');

// Criar repositório mockado
function criarRepoMock() {
    return {
        inserir: jest.fn(),
        buscarPorTitulo: jest.fn()
    };
}

// 2) Teste CT03
test('CT03 deve buscar livros por título e converter limite para número', async () => {
    // Preparar — criar o repositório mockado e a aplicação
    const repo = criarRepoMock();
    repo.buscarPorTitulo.mockResolvedValue([]);

    const app = criarApp(repo);

    // Agir — enviar uma requisição GET com título e limite na URL
    const res = await request(app).get('/livros?titulo=Ab&limite=5');

    // Conferir — verificar o status e os argumentos enviados ao repositório
    expect(res.status).toBe(200);
    expect(repo.buscarPorTitulo).toHaveBeenCalledWith('Ab%', 5);
});

// CT07 - Validar ID vazio ou nulo
test('CT07 deve lançar erro para ID vazio ou nulo', () => {
    // 1) Preparar — definir os valores inválidos
    const idVazio = '';
    const idNulo = null;

    // CT11 - Montar padrão quando o termo recebido é um número
test('CT11 deve aceitar termo numérico e retornar o padrão correto', () => {
    // 1) Preparar
    const termo = 123;
    const tipo = 'contem';

    // 2) Agir
    const resultado = montarPadrao(termo, tipo);

    // 3) Conferir
    expect(resultado).toBe('%123%');
});

    // 2) Agir e 3) Conferir — verificar se os dois casos lançam erro
    expect(() => validarId(idVazio)).toThrow('ID inválido');
    expect(() => validarId(idNulo)).toThrow('ID inválido');
});
