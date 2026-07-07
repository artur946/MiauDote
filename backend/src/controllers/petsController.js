const pool = require('../database/conexao');

// Helper: pega o ong_id (linha da tabela ongs) do usuario logado
async function obterOngIdDoUsuario(usuarioId) {
  const [linhas] = await pool.query('SELECT id FROM ongs WHERE usuario_id = ?', [usuarioId]);
  return linhas.length > 0 ? linhas[0].id : null;
}

// GET /api/pets  (PUBLICO) - lista pets com filtros opcionais
async function listarPets(req, res) {
  try {
    const { especie, sexo, porte, status, ong_id } = req.query;

    let sql = `
      SELECT p.*, o.nome_ong
      FROM pets p
      INNER JOIN ongs o ON p.ong_id = o.id
      WHERE 1 = 1
    `;
    const params = [];

    if (especie) { sql += ' AND p.especie = ?'; params.push(especie.toUpperCase()); }
    if (sexo) { sql += ' AND p.sexo = ?'; params.push(sexo.toUpperCase()); }
    if (porte) { sql += ' AND p.porte = ?'; params.push(porte.toUpperCase()); }
    if (ong_id) { sql += ' AND p.ong_id = ?'; params.push(ong_id); }
    if (status) {
      sql += ' AND p.status_pet = ?';
      params.push(status.toUpperCase());
    } else {
      sql += " AND p.status_pet = 'DISPONIVEL'";
    }

    sql += ' ORDER BY p.criado_em DESC';

    const [pets] = await pool.query(sql, params);
    return res.json(pets);
  } catch (erro) {
    console.error('Erro ao listar pets:', erro);
    return res.status(500).json({ message: 'Erro interno ao listar pets.' });
  }
}

// GET /api/pets/:id  (PUBLICO) - detalhe do pet + fotos
async function buscarPet(req, res) {
  try {
    const [pets] = await pool.query(
      `SELECT p.*, o.nome_ong, o.telefone AS telefone_ong, o.descricao AS descricao_ong
       FROM pets p
       INNER JOIN ongs o ON p.ong_id = o.id
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (pets.length === 0) {
      return res.status(404).json({ message: 'Pet nao encontrado.' });
    }

    const [fotos] = await pool.query(
      'SELECT id, foto_url FROM pet_fotos WHERE pet_id = ?',
      [req.params.id]
    );

    const pet = pets[0];
    pet.fotos = fotos;
    return res.json(pet);
  } catch (erro) {
    console.error('Erro ao buscar pet:', erro);
    return res.status(500).json({ message: 'Erro interno ao buscar pet.' });
  }
}

// POST /api/pets  (JWT + ONG) - cria pet
async function criarPet(req, res) {
  try {
    const ongId = await obterOngIdDoUsuario(req.usuario.id);
    if (!ongId) {
      return res.status(403).json({ message: 'Usuario nao possui ONG associada.' });
    }

    const {
      nome, especie, sexo, porte, idade_meses, peso, raca, descricao,
      vacinado, castrado, vermifugado, foto_principal, status_pet,
    } = req.body;

    if (!nome || !especie || !sexo || !porte) {
      return res.status(400).json({ message: 'Informe nome, especie, sexo e porte.' });
    }

    const [resultado] = await pool.query(
      `INSERT INTO pets
        (ong_id, nome, especie, sexo, porte, idade_meses, peso, raca, descricao,
         vacinado, castrado, vermifugado, foto_principal, status_pet)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ongId, nome, especie.toUpperCase(), sexo.toUpperCase(), porte.toUpperCase(),
        idade_meses || null, peso || null, raca || null, descricao || null,
        !!vacinado, !!castrado, !!vermifugado, foto_principal || null,
        (status_pet || 'DISPONIVEL').toUpperCase(),
      ]
    );

    return res.status(201).json({ message: 'Pet cadastrado com sucesso.', id: resultado.insertId });
  } catch (erro) {
    console.error('Erro ao criar pet:', erro);
    return res.status(500).json({ message: 'Erro interno ao criar pet.' });
  }
}

// PUT /api/pets/:id  (JWT + ONG) - atualiza pet (somente o dono)
async function atualizarPet(req, res) {
  try {
    const ongId = await obterOngIdDoUsuario(req.usuario.id);
    const [donos] = await pool.query('SELECT ong_id FROM pets WHERE id = ?', [req.params.id]);

    if (donos.length === 0) {
      return res.status(404).json({ message: 'Pet nao encontrado.' });
    }
    if (donos[0].ong_id !== ongId) {
      return res.status(403).json({ message: 'Voce nao pode editar pets de outra ONG.' });
    }

    const permitidos = [
      'nome', 'especie', 'sexo', 'porte', 'idade_meses', 'peso', 'raca',
      'descricao', 'vacinado', 'castrado', 'vermifugado', 'foto_principal', 'status_pet',
    ];
    const campos = [];
    const valores = [];

    for (const campo of permitidos) {
      if (req.body[campo] !== undefined) {
        campos.push(`${campo} = ?`);
        valores.push(req.body[campo]);
      }
    }

    if (campos.length === 0) {
      return res.status(400).json({ message: 'Nenhum dado para atualizar.' });
    }

    valores.push(req.params.id);
    await pool.query(`UPDATE pets SET ${campos.join(', ')} WHERE id = ?`, valores);

    return res.json({ message: 'Pet atualizado com sucesso.' });
  } catch (erro) {
    console.error('Erro ao atualizar pet:', erro);
    return res.status(500).json({ message: 'Erro interno ao atualizar pet.' });
  }
}

// DELETE /api/pets/:id  (JWT + ONG) - remove pet (somente o dono)
async function deletarPet(req, res) {
  try {
    const ongId = await obterOngIdDoUsuario(req.usuario.id);
    const [donos] = await pool.query('SELECT ong_id FROM pets WHERE id = ?', [req.params.id]);

    if (donos.length === 0) {
      return res.status(404).json({ message: 'Pet nao encontrado.' });
    }
    if (donos[0].ong_id !== ongId) {
      return res.status(403).json({ message: 'Voce nao pode remover pets de outra ONG.' });
    }

    await pool.query('DELETE FROM pets WHERE id = ?', [req.params.id]);
    return res.json({ message: 'Pet removido com sucesso.' });
  } catch (erro) {
    console.error('Erro ao deletar pet:', erro);
    return res.status(500).json({ message: 'Erro interno ao deletar pet.' });
  }
}

// POST /api/pets/:id/fotos  (JWT + ONG) - adiciona foto ao pet
async function adicionarFoto(req, res) {
  try {
    const ongId = await obterOngIdDoUsuario(req.usuario.id);
    const [donos] = await pool.query('SELECT ong_id FROM pets WHERE id = ?', [req.params.id]);

    if (donos.length === 0) {
      return res.status(404).json({ message: 'Pet nao encontrado.' });
    }
    if (donos[0].ong_id !== ongId) {
      return res.status(403).json({ message: 'Pet nao pertence a sua ONG.' });
    }

    const { foto_url } = req.body;
    if (!foto_url) {
      return res.status(400).json({ message: 'Informe a foto_url.' });
    }

    const [resultado] = await pool.query(
      'INSERT INTO pet_fotos (pet_id, foto_url) VALUES (?, ?)',
      [req.params.id, foto_url]
    );

    return res.status(201).json({ message: 'Foto adicionada.', id: resultado.insertId });
  } catch (erro) {
    console.error('Erro ao adicionar foto:', erro);
    return res.status(500).json({ message: 'Erro interno ao adicionar foto.' });
  }
}

// DELETE /api/pets/:petId/fotos/:fotoId  (JWT + ONG) - remove foto
async function removerFoto(req, res) {
  try {
    const ongId = await obterOngIdDoUsuario(req.usuario.id);
    const [donos] = await pool.query('SELECT ong_id FROM pets WHERE id = ?', [req.params.petId]);

    if (donos.length === 0) {
      return res.status(404).json({ message: 'Pet nao encontrado.' });
    }
    if (donos[0].ong_id !== ongId) {
      return res.status(403).json({ message: 'Pet nao pertence a sua ONG.' });
    }

    await pool.query('DELETE FROM pet_fotos WHERE id = ? AND pet_id = ?', [
      req.params.fotoId,
      req.params.petId,
    ]);

    return res.json({ message: 'Foto removida.' });
  } catch (erro) {
    console.error('Erro ao remover foto:', erro);
    return res.status(500).json({ message: 'Erro interno ao remover foto.' });
  }
}

module.exports = {
  listarPets,
  buscarPet,
  criarPet,
  atualizarPet,
  deletarPet,
  adicionarFoto,
  removerFoto,
};
