const pool = require('../database/conexao');

// GET /api/profissionais  (PUBLICO) - lista profissionais
async function listarProfissionais(req, res) {
  try {
    const [profs] = await pool.query(
      `SELECT pr.id, pr.especialidade, pr.registro_profissional, pr.experiencia_anos,
              pr.descricao, pr.criado_em,
              u.nome, u.sobrenome, u.email, u.telefone
       FROM profissionais pr
       INNER JOIN usuarios u ON pr.usuario_id = u.id
       WHERE u.ativo = TRUE
       ORDER BY u.nome`
    );

    // Anexa categorias de cada profissional
    for (const p of profs) {
      const [cats] = await pool.query(
        `SELECT c.id, c.nome
         FROM profissional_categoria pc
         INNER JOIN categorias_profissionais c ON pc.categoria_id = c.id
         WHERE pc.profissional_id = ?`,
        [p.id]
      );
      p.categorias = cats;
    }

    return res.json(profs);
  } catch (erro) {
    console.error('Erro ao listar profissionais:', erro);
    return res.status(500).json({ message: 'Erro interno ao listar profissionais.' });
  }
}

// GET /api/profissionais/:id  (PUBLICO)
async function buscarProfissional(req, res) {
  try {
    const [profs] = await pool.query(
      `SELECT pr.id, pr.especialidade, pr.registro_profissional, pr.experiencia_anos,
              pr.descricao, pr.criado_em, u.nome, u.sobrenome, u.email, u.telefone
       FROM profissionais pr
       INNER JOIN usuarios u ON pr.usuario_id = u.id
       WHERE pr.id = ?`,
      [req.params.id]
    );
    if (profs.length === 0) {
      return res.status(404).json({ message: 'Profissional nao encontrado.' });
    }
    const prof = profs[0];
    const [cats] = await pool.query(
      `SELECT c.id, c.nome FROM profissional_categoria pc
       INNER JOIN categorias_profissionais c ON pc.categoria_id = c.id
       WHERE pc.profissional_id = ?`,
      [prof.id]
    );
    prof.categorias = cats;
    return res.json(prof);
  } catch (erro) {
    console.error('Erro ao buscar profissional:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// POST /api/profissionais  (JWT) - cria o perfil profissional do usuario logado
async function criarPerfilProfissional(req, res) {
  try {
    const { especialidade, registro_profissional, experiencia_anos, descricao } = req.body;

    const [existe] = await pool.query(
      'SELECT id FROM profissionais WHERE usuario_id = ?',
      [req.usuario.id]
    );
    if (existe.length > 0) {
      return res.status(409).json({ message: 'Perfil profissional ja existe.' });
    }

    const [r] = await pool.query(
      `INSERT INTO profissionais
        (usuario_id, especialidade, registro_profissional, experiencia_anos, descricao)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.usuario.id, especialidade || null, registro_profissional || null,
        experiencia_anos || 0, descricao || null,
      ]
    );

    await pool.query("UPDATE usuarios SET tipo_usuario = 'PROFISSIONAL' WHERE id = ?", [req.usuario.id]);

    return res.status(201).json({ message: 'Perfil profissional criado.', id: r.insertId });
  } catch (erro) {
    console.error('Erro ao criar profissional:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// PUT /api/profissionais  (JWT + PROFISSIONAL) - atualiza proprio perfil
async function atualizarPerfilProfissional(req, res) {
  try {
    const permitidos = ['especialidade', 'registro_profissional', 'experiencia_anos', 'descricao'];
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
      `UPDATE profissionais SET ${campos.join(', ')} WHERE usuario_id = ?`,
      valores
    );
    if (r.affectedRows === 0) {
      return res.status(404).json({ message: 'Perfil profissional nao encontrado.' });
    }
    return res.json({ message: 'Perfil profissional atualizado.' });
  } catch (erro) {
    console.error('Erro ao atualizar profissional:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// GET /api/profissionais/me/categorias  (JWT + PROFISSIONAL)
async function listarMinhasCategorias(req, res) {
  try {
    const [profs] = await pool.query('SELECT id FROM profissionais WHERE usuario_id = ?', [req.usuario.id]);
    if (profs.length === 0) {
      return res.status(404).json({ message: 'Perfil profissional nao encontrado.' });
    }
    const [cats] = await pool.query(
      `SELECT c.id, c.nome FROM profissional_categoria pc
       INNER JOIN categorias_profissionais c ON pc.categoria_id = c.id
       WHERE pc.profissional_id = ?`,
      [profs[0].id]
    );
    return res.json(cats);
  } catch (erro) {
    console.error('Erro ao listar categorias do profissional:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// POST /api/profissionais/me/categorias  (JWT + PROFISSIONAL) - vincula categoria
async function adicionarCategoria(req, res) {
  try {
    const { categoria_id } = req.body;
    if (!categoria_id) {
      return res.status(400).json({ message: 'Informe categoria_id.' });
    }
    const [profs] = await pool.query('SELECT id FROM profissionais WHERE usuario_id = ?', [req.usuario.id]);
    if (profs.length === 0) {
      return res.status(404).json({ message: 'Perfil profissional nao encontrado.' });
    }
    await pool.query(
      'INSERT INTO profissional_categoria (profissional_id, categoria_id) VALUES (?, ?)',
      [profs[0].id, categoria_id]
    );
    return res.status(201).json({ message: 'Categoria vinculada.' });
  } catch (erro) {
    console.error('Erro ao adicionar categoria:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

// DELETE /api/profissionais/me/categorias/:categoriaId  (JWT + PROFISSIONAL)
async function removerCategoria(req, res) {
  try {
    const [profs] = await pool.query('SELECT id FROM profissionais WHERE usuario_id = ?', [req.usuario.id]);
    if (profs.length === 0) {
      return res.status(404).json({ message: 'Perfil profissional nao encontrado.' });
    }
    await pool.query(
      'DELETE FROM profissional_categoria WHERE profissional_id = ? AND categoria_id = ?',
      [profs[0].id, req.params.categoriaId]
    );
    return res.json({ message: 'Categoria removida.' });
  } catch (erro) {
    console.error('Erro ao remover categoria:', erro);
    return res.status(500).json({ message: 'Erro interno.' });
  }
}

module.exports = {
  listarProfissionais,
  buscarProfissional,
  criarPerfilProfissional,
  atualizarPerfilProfissional,
  listarMinhasCategorias,
  adicionarCategoria,
  removerCategoria,
};
