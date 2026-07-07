const pool = require('../database/conexao');

// GET /api/notificacoes  (JWT) - lista notificacoes do usuario logado
async function listarNotificacoes(req, res) {
  try {
    const [nots] = await pool.query(
      'SELECT * FROM notificacoes WHERE usuario_id = ? ORDER BY criada_em DESC',
      [req.usuario.id]
    );
    return res.json(nots);
  } catch (erro) {
    console.error('Erro ao listar notificacoes:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// PUT /api/notificacoes/:id/lida  (JWT) - marca como lida
async function marcarComoLida(req, res) {
  try {
    const [r] = await pool.query(
      'UPDATE notificacoes SET lida = TRUE WHERE id = ? AND usuario_id = ?',
      [req.params.id, req.usuario.id]
    );
    if (r.affectedRows === 0) {
      return res.status(404).json({ message: 'Notificacao nao encontrada.' });
    }
    return res.json({ message: 'Notificacao marcada como lida.' });
  } catch (erro) {
    console.error('Erro ao marcar notificacao:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// DELETE /api/notificacoes/:id  (JWT)
async function deletarNotificacao(req, res) {
  try {
    await pool.query('DELETE FROM notificacoes WHERE id = ? AND usuario_id = ?', [
      req.params.id,
      req.usuario.id,
    ]);
    return res.json({ message: 'Notificacao removida.' });
  } catch (erro) {
    console.error('Erro ao remover notificacao:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

module.exports = { listarNotificacoes, marcarComoLida, deletarNotificacao };
