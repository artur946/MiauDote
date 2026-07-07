const pool = require('../database/conexao');

// GET /api/categorias  (PUBLICO) - lista categorias profissionais
async function listarCategorias(req, res) {
  try {
    const [cats] = await pool.query('SELECT id, nome FROM categorias_profissionais ORDER BY nome');
    return res.json(cats);
  } catch (erro) {
    console.error('Erro ao listar categorias:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// POST /api/categorias  (JWT + ADMIN) - cria categoria
async function criarCategoria(req, res) {
  try {
    const { nome } = req.body;
    if (!nome) {
      return res.status(400).json({ message: 'Informe o nome da categoria.' });
    }
    const [r] = await pool.query('INSERT INTO categorias_profissionais (nome) VALUES (?)', [nome]);
    return res.status(201).json({ message: 'Categoria criada.', id: r.insertId });
  } catch (erro) {
    console.error('Erro ao criar categoria:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// DELETE /api/categorias/:id  (JWT + ADMIN)
async function deletarCategoria(req, res) {
  try {
    await pool.query('DELETE FROM categorias_profissionais WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Categoria removida.' });
  } catch (erro) {
    console.error('Erro ao deletar categoria:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

module.exports = { listarCategorias, criarCategoria, deletarCategoria };
