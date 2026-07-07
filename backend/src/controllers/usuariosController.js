const pool = require('../database/conexao');
const bcrypt = require('bcryptjs');

// GET /api/usuarios/perfil  (JWT) - dados do proprio usuario
async function meuPerfil(req, res) {
  try {
    const [linhas] = await pool.query(
      `SELECT id, nome, sobrenome, email, telefone, foto_perfil, tipo_usuario, ativo, criado_em
       FROM usuarios WHERE id = ?`,
      [req.usuario.id]
    );
    if (linhas.length === 0) {
      return res.status(404).json({ message: 'Usuario nao encontrado.' });
    }
    return res.json(linhas[0]);
  } catch (erro) {
    console.error('Erro ao buscar perfil:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// PUT /api/usuarios/perfil  (JWT) - atualiza o proprio perfil
async function atualizarMeuPerfil(req, res) {
  try {
    const { nome, sobrenome, telefone, foto_perfil, senha } = req.body;
    const campos = [];
    const valores = [];

    if (nome !== undefined) { campos.push('nome = ?'); valores.push(nome); }
    if (sobrenome !== undefined) { campos.push('sobrenome = ?'); valores.push(sobrenome); }
    if (telefone !== undefined) { campos.push('telefone = ?'); valores.push(telefone); }
    if (foto_perfil !== undefined) { campos.push('foto_perfil = ?'); valores.push(foto_perfil); }
    if (senha) {
      const hash = await bcrypt.hash(senha, 10);
      campos.push('senha = ?');
      valores.push(hash);
    }

    if (campos.length === 0) {
      return res.status(400).json({ message: 'Nenhum dado para atualizar.' });
    }

    valores.push(req.usuario.id);
    await pool.query(`UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`, valores);

    return res.json({ message: 'Perfil atualizado com sucesso.' });
  } catch (erro) {
    console.error('Erro ao atualizar perfil:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

module.exports = { meuPerfil, atualizarMeuPerfil };
