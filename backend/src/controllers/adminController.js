const pool = require('../database/conexao');

// GET /api/admin/usuarios  (JWT + ADMIN) - lista todos os usuarios
async function listarUsuarios(req, res) {
  try {
    const [usuarios] = await pool.query(
      `SELECT id, nome, sobrenome, email, telefone, tipo_usuario, ativo, criado_em
       FROM usuarios ORDER BY criado_em DESC`
    );
    return res.json(usuarios);
  } catch (erro) {
    console.error('Erro ao listar usuarios:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// PUT /api/admin/usuarios/:id/bloquear  (JWT + ADMIN) - bloqueia/desbloqueia
async function alternarBloqueio(req, res) {
  try {
    const { ativo } = req.body; // true = ativo, false = bloqueado
    const [r] = await pool.query('UPDATE usuarios SET ativo = ? WHERE id = ?', [
      ativo === undefined ? false : !!ativo,
      req.params.id,
    ]);
    if (r.affectedRows === 0) {
      return res.status(404).json({ message: 'Usuario nao encontrado.' });
    }
    return res.json({ message: 'Status do usuario atualizado.' });
  } catch (erro) {
    console.error('Erro ao bloquear usuario:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// DELETE /api/admin/usuarios/:id  (JWT + ADMIN) - remove conta
async function removerUsuario(req, res) {
  try {
    if (Number(req.params.id) === req.usuario.id) {
      return res.status(400).json({ message: 'Voce nao pode remover a propria conta.' });
    }
    await pool.query('DELETE FROM usuarios WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Usuario removido.' });
  } catch (erro) {
    console.error('Erro ao remover usuario:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// GET /api/admin/ongs  (JWT + ADMIN) - gestao de ONGs
async function listarOngs(req, res) {
  try {
    const [ongs] = await pool.query(
      `SELECT o.*, u.email, u.ativo
       FROM ongs o INNER JOIN usuarios u ON o.usuario_id = u.id
       ORDER BY o.criado_em DESC`
    );
    return res.json(ongs);
  } catch (erro) {
    console.error('Erro ao listar ongs (admin):', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// DELETE /api/admin/ongs/:id  (JWT + ADMIN)
async function removerOng(req, res) {
  try {
    await pool.query('DELETE FROM ongs WHERE id = ?', [req.params.id]);
    return res.json({ message: 'ONG removida.' });
  } catch (erro) {
    console.error('Erro ao remover ong:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// GET /api/admin/estatisticas  (JWT + ADMIN)
async function estatisticas(req, res) {
  try {
    const [[{ total_usuarios }]] = await pool.query('SELECT COUNT(*) AS total_usuarios FROM usuarios');
    const [[{ total_ongs }]] = await pool.query('SELECT COUNT(*) AS total_ongs FROM ongs');
    const [[{ total_pets }]] = await pool.query('SELECT COUNT(*) AS total_pets FROM pets');
    const [[{ pets_disponiveis }]] = await pool.query(
      "SELECT COUNT(*) AS pets_disponiveis FROM pets WHERE status_pet = 'DISPONIVEL'"
    );
    const [[{ pets_adotados }]] = await pool.query(
      "SELECT COUNT(*) AS pets_adotados FROM pets WHERE status_pet = 'ADOTADO'"
    );
    const [[{ total_adocoes }]] = await pool.query('SELECT COUNT(*) AS total_adocoes FROM solicitacoes_adocao');
    const [porTipo] = await pool.query(
      'SELECT tipo_usuario, COUNT(*) AS total FROM usuarios GROUP BY tipo_usuario'
    );

    return res.json({
      total_usuarios,
      total_ongs,
      total_pets,
      pets_disponiveis,
      pets_adotados,
      total_adocoes,
      usuarios_por_tipo: porTipo,
    });
  } catch (erro) {
    console.error('Erro ao gerar estatisticas:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

module.exports = {
  listarUsuarios,
  alternarBloqueio,
  removerUsuario,
  listarOngs,
  removerOng,
  estatisticas,
};
