const pool = require('../database/conexao');

// GET /api/enderecos  (JWT) - enderecos do usuario logado
async function listarMeusEnderecos(req, res) {
  try {
    const [ends] = await pool.query('SELECT * FROM enderecos WHERE usuario_id = ?', [req.usuario.id]);
    return res.json(ends);
  } catch (erro) {
    console.error('Erro ao listar enderecos:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// POST /api/enderecos  (JWT) - cria endereco
async function criarEndereco(req, res) {
  try {
    const { cep, rua, numero, complemento, bairro, cidade, estado } = req.body;
    const [r] = await pool.query(
      `INSERT INTO enderecos (usuario_id, cep, rua, numero, complemento, bairro, cidade, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.usuario.id, cep || null, rua || null, numero || null,
        complemento || null, bairro || null, cidade || null, estado || null,
      ]
    );
    return res.status(201).json({ message: 'Endereco cadastrado.', id: r.insertId });
  } catch (erro) {
    console.error('Erro ao criar endereco:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// PUT /api/enderecos/:id  (JWT) - atualiza endereco do proprio usuario
async function atualizarEndereco(req, res) {
  try {
    const permitidos = ['cep', 'rua', 'numero', 'complemento', 'bairro', 'cidade', 'estado'];
    const campos = [];
    const valores = [];
    for (const c of permitidos) {
      if (req.body[c] !== undefined) { campos.push(`${c} = ?`); valores.push(req.body[c]); }
    }
    if (campos.length === 0) {
      return res.status(400).json({ message: 'Nenhum dado para atualizar.' });
    }
    valores.push(req.params.id, req.usuario.id);
    const [r] = await pool.query(
      `UPDATE enderecos SET ${campos.join(', ')} WHERE id = ? AND usuario_id = ?`,
      valores
    );
    if (r.affectedRows === 0) {
      return res.status(404).json({ message: 'Endereco nao encontrado.' });
    }
    return res.json({ message: 'Endereco atualizado.' });
  } catch (erro) {
    console.error('Erro ao atualizar endereco:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// DELETE /api/enderecos/:id  (JWT)
async function deletarEndereco(req, res) {
  try {
    await pool.query('DELETE FROM enderecos WHERE id = ? AND usuario_id = ?', [
      req.params.id,
      req.usuario.id,
    ]);
    return res.json({ message: 'Endereco removido.' });
  } catch (erro) {
    console.error('Erro ao remover endereco:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

module.exports = { listarMeusEnderecos, criarEndereco, atualizarEndereco, deletarEndereco };
