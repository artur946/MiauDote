const pool = require('../database/conexao');

// GET /api/ongs  (PUBLICO) - lista todas as ONGs
async function listarOngs(req, res) {
  try {
    const [ongs] = await pool.query(
      `SELECT o.id, o.nome_ong, o.cnpj, o.descricao, o.telefone, o.site, o.criado_em,
              u.email
       FROM ongs o
       INNER JOIN usuarios u ON o.usuario_id = u.id
       WHERE u.ativo = TRUE
       ORDER BY o.nome_ong`
    );
    return res.json(ongs);
  } catch (erro) {
    console.error('Erro ao listar ongs:', erro);
    return res.status(500).json({ message: 'Erro interno ao listar ONGs.' });
  }
}

// GET /api/ongs/:id  (PUBLICO) - detalhe de uma ONG + seus pets
async function buscarOng(req, res) {
  try {
    const [ongs] = await pool.query(
      `SELECT o.id, o.nome_ong, o.cnpj, o.descricao, o.telefone, o.site, o.criado_em, u.email
       FROM ongs o INNER JOIN usuarios u ON o.usuario_id = u.id
       WHERE o.id = ?`,
      [req.params.id]
    );
    if (ongs.length === 0) {
      return res.status(404).json({ message: 'ONG nao encontrada.' });
    }
    const [pets] = await pool.query(
      "SELECT * FROM pets WHERE ong_id = ? ORDER BY criado_em DESC",
      [req.params.id]
    );
    const ong = ongs[0];
    ong.pets = pets;
    return res.json(ong);
  } catch (erro) {
    console.error('Erro ao buscar ong:', erro);
    return res.status(500).json({ message: 'Erro interno ao buscar ONG.' });
  }
}

// POST /api/ongs  (JWT) - cria/registra a ONG do usuario logado
async function criarOng(req, res) {
  try {
    const { nome_ong, cnpj, descricao, telefone, site } = req.body;
    if (!nome_ong) {
      return res.status(400).json({ message: 'Informe o nome da ONG.' });
    }

    const [existe] = await pool.query('SELECT id FROM ongs WHERE usuario_id = ?', [req.usuario.id]);
    if (existe.length > 0) {
      return res.status(409).json({ message: 'Este usuario ja possui uma ONG cadastrada.' });
    }

    const [resultado] = await pool.query(
      `INSERT INTO ongs (usuario_id, nome_ong, cnpj, descricao, telefone, site)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.usuario.id, nome_ong, cnpj || null, descricao || null, telefone || null, site || null]
    );

    // Garante que o tipo do usuario seja ONG
    await pool.query("UPDATE usuarios SET tipo_usuario = 'ONG' WHERE id = ?", [req.usuario.id]);

    return res.status(201).json({ message: 'ONG cadastrada com sucesso.', id: resultado.insertId });
  } catch (erro) {
    console.error('Erro ao criar ong:', erro);
    return res.status(500).json({ message: 'Erro interno ao criar ONG.' });
  }
}

// PUT /api/ongs  (JWT + ONG) - atualiza a propria ONG
async function atualizarOng(req, res) {
  try {
    const permitidos = ['nome_ong', 'cnpj', 'descricao', 'telefone', 'site'];
    const campos = [];
    const valores = [];
    for (const c of permitidos) {
      if (req.body[c] !== undefined) { campos.push(`${c} = ?`); valores.push(req.body[c]); }
    }
    if (campos.length === 0) {
      return res.status(400).json({ message: 'Nenhum dado para atualizar.' });
    }
    valores.push(req.usuario.id);
    const [r] = await pool.query(
      `UPDATE ongs SET ${campos.join(', ')} WHERE usuario_id = ?`,
      valores
    );
    if (r.affectedRows === 0) {
      return res.status(404).json({ message: 'ONG nao encontrada para este usuario.' });
    }
    return res.json({ message: 'ONG atualizada com sucesso.' });
  } catch (erro) {
    console.error('Erro ao atualizar ong:', erro);
    return res.status(500).json({ message: 'Erro interno ao atualizar ONG.' });
  }
}

module.exports = { listarOngs, buscarOng, criarOng, atualizarOng };
