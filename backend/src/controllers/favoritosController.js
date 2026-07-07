const pool = require('../database/conexao');

// GET /api/favoritos  (JWT) - lista favoritos do usuario logado
async function listarFavoritos(req, res) {
  try {
    const [favoritos] = await pool.query(
      `SELECT f.id AS favorito_id, f.criado_em,
              p.*, o.nome_ong
       FROM favoritos f
       INNER JOIN pets p ON f.pet_id = p.id
       INNER JOIN ongs o ON p.ong_id = o.id
       WHERE f.usuario_id = ?
       ORDER BY f.criado_em DESC`,
      [req.usuario.id]
    );
    return res.json(favoritos);
  } catch (erro) {
    console.error('Erro ao listar favoritos:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// POST /api/favoritos  (JWT) - adiciona um pet aos favoritos
async function adicionarFavorito(req, res) {
  try {
    const { pet_id } = req.body;
    if (!pet_id) {
      return res.status(400).json({ message: 'Informe o pet_id.' });
    }

    const [existe] = await pool.query(
      'SELECT id FROM favoritos WHERE usuario_id = ? AND pet_id = ?',
      [req.usuario.id, pet_id]
    );
    if (existe.length > 0) {
      return res.status(409).json({ message: 'Pet ja esta nos favoritos.' });
    }

    const [r] = await pool.query(
      'INSERT INTO favoritos (usuario_id, pet_id) VALUES (?, ?)',
      [req.usuario.id, pet_id]
    );
    return res.status(201).json({ message: 'Adicionado aos favoritos.', id: r.insertId });
  } catch (erro) {
    console.error('Erro ao adicionar favorito:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// DELETE /api/favoritos/:petId  (JWT) - remove dos favoritos
async function removerFavorito(req, res) {
  try {
    await pool.query(
      'DELETE FROM favoritos WHERE usuario_id = ? AND pet_id = ?',
      [req.usuario.id, req.params.petId]
    );
    return res.json({ message: 'Removido dos favoritos.' });
  } catch (erro) {
    console.error('Erro ao remover favorito:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

module.exports = { listarFavoritos, adicionarFavorito, removerFavorito };
