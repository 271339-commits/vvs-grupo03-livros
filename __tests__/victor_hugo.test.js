
const request = require('supertest');
const { criarApp } = require('../src/app');
const { validarId, montarPadrao } = require('../src/regras');


function criarRepoMock() {
    return {
        inserir: jest.fn(),
        buscarPorTitulo: jest.fn(),
        excluir: jest.fn(),
        generoExiste: jest.fn(),
        buscarPorIsbn: jest.fn()
    };
}

// CT03 
test('CT03 deve buscar livros por título e converter limite para número', async () => {
    
    const repo = criarRepoMock();
    repo.buscarPorTitulo.mockResolvedValue([]);

    const app = criarApp(repo);

    
    const res = await request(app).get('/livros?titulo=Ab&limite=5');


    expect(res.status).toBe(200);
    expect(repo.buscarPorTitulo).toHaveBeenCalledWith('Ab%', 5);
});

// CT07 
test('CT07 deve lançar erro para ID vazio ou nulo', () => {
    
    const idVazio = '';
    const idNulo = null;

    
    expect(() => validarId(idVazio)).toThrow('ID inválido');
    expect(() => validarId(idNulo)).toThrow('ID inválido');
});

// CT11 
test('CT11 deve aceitar termo numérico e retornar o padrão correto', () => {
    
    const termo = 123;
    const tipo = 'contem';

    
    const resultado = montarPadrao(termo, tipo);


    expect(resultado).toBe('%123%');
});

// CT15 
test('CT15 deve retornar status 500 sem expor a mensagem técnica', async () => {
    
    const repo = criarRepoMock();
    repo.excluir.mockRejectedValue(new Error('timeout na conexão'));

    const app = criarApp(repo);

    
    const res = await request(app).delete('/livros/4');


    expect(res.status).toBe(500);
    expect(res.body).toEqual({
        erro: 'Erro interno'
    });

    expect(JSON.stringify(res.body)).not.toContain('timeout na conexão');
});

// CT19 
test('CT19 deve cadastrar livro com título e ISBN normalizados', async () => {
    
    const repo = criarRepoMock();

    repo.generoExiste.mockResolvedValue(true);
    repo.buscarPorIsbn.mockResolvedValue(null);
    repo.inserir.mockResolvedValue({ id: 1 });

    const app = criarApp(repo);


    const res = await request(app)
        .post('/livros')
        .send({
            titulo: '  Dom Casmurro  ',
            isbn: '978-85-333-0227-3',
            generoId: 1
        });

    
    expect(res.status).toBe(201);

    expect(repo.inserir).toHaveBeenCalledTimes(1);

    expect(repo.inserir).toHaveBeenCalledWith({
        titulo: 'Dom Casmurro',
        isbn: '9788533302273',
        generoId: 1
    });
});
