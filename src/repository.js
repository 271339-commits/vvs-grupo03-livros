// Camada de acesso a dados: só SQL, sem regra de negócio.
// Nos testes unitários esta camada deve ser substituída por um mock.

const SELECT_BASE = `
  SELECT t.id, t.titulo AS titulo, t.isbn AS isbn, t.genero_id AS generoId, a.nome AS genero, t.criado_em AS criadoEm
  FROM livros t
  JOIN generos a ON a.id = t.genero_id`;

function criarRepository(pool) {
  return {
    async listarGeneros() {
      const [rows] = await pool.query('SELECT id, nome FROM generos ORDER BY id');
      return rows;
    },

    async generoExiste(id) {
      const [rows] = await pool.query('SELECT 1 FROM generos WHERE id = ?', [id]);
      return rows.length > 0;
    },

    // padrao: string usada no LIKE (ex.: "Ab%" ou "%Ab%")
    async buscarPorTitulo(padrao, limite) {
      const [rows] = await pool.query(
        `${SELECT_BASE} WHERE t.titulo LIKE ? ORDER BY t.titulo LIMIT ?`,
        [padrao, limite]
      );
      return rows;
    },

    async buscarPorId(id) {
      const [rows] = await pool.query(`${SELECT_BASE} WHERE t.id = ?`, [id]);
      return rows[0] || null;
    },

    async buscarPorIsbn(isbn) {
      const [rows] = await pool.query('SELECT id, isbn AS isbn FROM livros WHERE isbn = ?', [isbn]);
      return rows[0] || null;
    },

    async inserir({ titulo, isbn, generoId }) {
      const [res] = await pool.query(
        'INSERT INTO livros (titulo, isbn, genero_id) VALUES (?, ?, ?)',
        [titulo, isbn, generoId]
      );
      return res.insertId;
    },

    async atualizar(id, { titulo, isbn, generoId }) {
      const [res] = await pool.query(
        'UPDATE livros SET titulo = ?, isbn = ?, genero_id = ? WHERE id = ?',
        [titulo, isbn, generoId, id]
      );
      return res.affectedRows > 0;
    },

    async excluir(id) {
      const [res] = await pool.query('DELETE FROM livros WHERE id = ?', [id]);
      return res.affectedRows > 0;
    },
  };
}

module.exports = { criarRepository };
