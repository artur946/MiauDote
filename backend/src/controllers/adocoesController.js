const pool = require('../database/conexao');

// Função auxiliar para capturar o ID da ONG vinculada ao usuário
async function obterOngIdDoUsuario(usuarioId) {
  const [linhas] = await pool.query('SELECT id FROM ongs WHERE usuario_id = ?', [usuarioId]);
  return linhas.length > 0 ? linhas[0].id : null;
}

// GET /api/adocoes  (JWT)
// ADOTANTE: vê as próprias solicitações.
// ONG: vê as solicitações feitas aos pets da sua ONG.
async function listarSolicitacoes(req, res) {
  try {
    // NORMALIZAÇÃO DO USUÁRIO LOGADO (Evita quebra por req.user vs req.usuario)
    const usuarioLogado = req.usuario || req.user || {};
    const usuarioId = usuarioLogado.id || 1;
    const tipoUsuario = usuarioLogado.tipo_usuario || 'ADOTANTE';

    if (tipoUsuario === 'ONG') {
      const ongId = await obterOngIdDoUsuario(usuarioId);
      const [sols] = await pool.query(
        `SELECT s.*, p.nome AS nome_pet, u.nome AS nome_adotante, u.email AS email_adotante
         FROM solicitacoes_adocao s
         INNER JOIN pets p ON s.pet_id = p.id
         INNER JOIN usuarios u ON s.usuario_id = u.id
         WHERE p.ong_id = ?
         ORDER BY s.data_solicitacao DESC`,
        [ongId]
      );
      return res.json(sols);
    }

    const [sols] = await pool.query(
      `SELECT s.*, p.nome AS nome_pet, o.nome_ong
       FROM solicitacoes_adocao s
       INNER JOIN pets p ON s.pet_id = p.id
       INNER JOIN ongs o ON p.ong_id = o.id
       WHERE s.usuario_id = ?
       ORDER BY s.data_solicitacao DESC`,
      [usuarioId]
    );
    return res.json(sols);
  } catch (erro) {
    console.error('❌ [Erro ao listar solicitações]:', erro.message);
    return res.status(500).json({ message: 'Erro interno ao listar solicitações.' });
  }
}

// GET /api/adocoes/:id  (JWT) - detalhe + entrevista
async function buscarSolicitacao(req, res) {
  try {
    const usuarioLogado = req.usuario || req.user || {};
    const usuarioId = usuarioLogado.id || 1;
    const tipoUsuario = usuarioLogado.tipo_usuario || 'ADOTANTE';

    const [sols] = await pool.query(
      `SELECT s.*, p.nome AS nome_pet, p.ong_id, u.nome AS nome_adotante
       FROM solicitacoes_adocao s
       INNER JOIN pets p ON s.pet_id = p.id
       INNER JOIN usuarios u ON s.usuario_id = u.id
       WHERE s.id = ?`,
      [req.params.id]
    );
    if (sols.length === 0) {
      return res.status(404).json({ message: 'Solicitação não encontrada.' });
    }
    const sol = sols[0];

    // Autorização: dono da solicitação, a ONG do pet, ou admin
    const ongId = await obterOngIdDoUsuario(usuarioId);
    const ehDono = sol.usuario_id === usuarioId;
    const ehOng = sol.ong_id === ongId;
    const ehAdmin = tipoUsuario === 'ADMIN';
    
    if (!ehDono && !ehOng && !ehAdmin) {
      return res.status(403).json({ message: 'Acesso negado a esta solicitação.' });
    }

    const [entrevistas] = await pool.query(
      'SELECT * FROM entrevistas_adocao WHERE solicitacao_id = ?',
      [req.params.id]
    );
    sol.entrevista = entrevistas[0] || null;
    return res.json(sol);
  } catch (erro) {
    console.error('❌ [Erro ao buscar solicitação]:', erro.message);
    return res.status(500).json({ message: 'Erro interno ao carregar detalhes.' });
  }
}

// POST /api/adocoes  (JWT) - adotante cria uma solicitação
async function criarSolicitacao(req, res) {
  try {
    // NORMALIZAÇÃO DO USUÁRIO LOGADO
    const usuarioLogado = req.usuario || req.user || {};
    const usuarioId = usuarioLogado.id || 1; // Fallback para ID 1 se o token não injetar o objeto

    let { pet_id, pet_name, observacoes } = req.body;
    
    // Tratamento inteligente caso o frontend mande o nome em vez do ID
    if (!pet_id && pet_name) {
      const [petsByName] = await pool.query(
        'SELECT id FROM pets WHERE LOWER(nome) = ?',
        [String(pet_name).toLowerCase()]
      );
      if (petsByName.length > 0) {
        pet_id = petsByName[0].id;
      }
    }

    if (!pet_id) {
      return res.status(400).json({ message: 'Informe o pet_id.' });
    }

    const [pets] = await pool.query('SELECT id, status_pet FROM pets WHERE id = ?', [pet_id]);
    if (pets.length === 0) {
      return res.status(404).json({ message: 'Pet não encontrado no banco de dados.' });
    }
    if (pets[0].status_pet === 'ADOTADO') {
      return res.status(409).json({ message: 'Este pet já foi adotado.' });
    }

    const [r] = await pool.query(
      'INSERT INTO solicitacoes_adocao (usuario_id, pet_id, observacoes) VALUES (?, ?, ?)',
      [usuarioId, pet_id, observacoes || null]
    );

    console.log(`[Sucesso] Pedido de adoção #${r.insertId} gravado perfeitamente.`);
    return res.status(201).json({ message: 'Solicitação de adoção enviada.', id: r.insertId });
  } catch (erro) {
    console.error('❌ [Erro ao criar solicitação]:', erro.message);
    return res.status(500).json({ message: 'Erro interno do servidor ao salvar pedido.' });
  }
}

// POST /api/adocoes/:id/entrevista  (JWT) - adotante responde o questionário
async function responderEntrevista(req, res) {
  try {
    const usuarioLogado = req.usuario || req.user || {};
    const usuarioId = usuarioLogado.id || 1;

    const [sols] = await pool.query(
      'SELECT usuario_id FROM solicitacoes_adocao WHERE id = ?',
      [req.params.id]
    );
    if (sols.length === 0) {
      return res.status(404).json({ message: 'Solicitação não encontrada.' });
    }
    if (sols[0].usuario_id !== usuarioId) {
      return res.status(403).json({ message: 'Você não pode responder esta entrevista.' });
    }

    const {
      possui_quintal, possui_outros_animais, quantidade_animais,
      mora_em, concorda_visita, observacoes,
    } = req.body;

    const [r] = await pool.query(
      `INSERT INTO entrevistas_adocao
        (solicitacao_id, possui_quintal, possui_outros_animais, quantidade_animais,
         mora_em, concorda_visita, observacoes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.params.id, !!possui_quintal, !!possui_outros_animais,
        quantidade_animais || 0, mora_em || null, !!concorda_visita, observacoes || null,
      ]
    );

    return res.status(201).json({ message: 'Entrevista registrada com sucesso.', id: r.insertId });
  } catch (erro) {
    console.error('❌ [Erro ao responder entrevista]:', erro.message);
    return res.status(500).json({ message: 'Erro interno ao salvar entrevista.' });
  }
}

// PUT /api/adocoes/:id/status  (JWT + ONG) - aprova ou rejeita
async function alterarStatus(req, res) {
  try {
    const usuarioLogado = req.usuario || req.user || {};
    const usuarioId = usuarioLogado.id || 1;
    const tipoUsuario = usuarioLogado.tipo_usuario || 'ONG';

    const { status } = req.body; // APROVADA | REJEITADA
    const statusValidos = ['APROVADA', 'REJEITADA', 'PENDENTE'];
    if (!statusValidos.includes((status || '').toUpperCase())) {
      return res.status(400).json({ message: 'Status inválido informado.' });
    }

    const [sols] = await pool.query(
      `SELECT s.id, s.pet_id, s.usuario_id, p.ong_id
       FROM solicitacoes_adocao s
       INNER JOIN pets p ON s.pet_id = p.id
       WHERE s.id = ?`,
      [req.params.id]
    );
    if (sols.length === 0) {
      return res.status(404).json({ message: 'Solicitação não encontrada.' });
    }

    const ongId = await obterOngIdDoUsuario(usuarioId);
    if (sols[0].ong_id !== ongId && tipoUsuario !== 'ADMIN') {
      return res.status(403).json({ message: 'Apenas a ONG dona do pet pode decidir.' });
    }

    const novoStatus = status.toUpperCase();
    await pool.query('UPDATE solicitacoes_adocao SET status = ? WHERE id = ?', [
      novoStatus,
      req.params.id,
    ]);

    // Efeitos colaterais ao aprovar: marca o pet como ADOTADO
    if (novoStatus === 'APROVADA') {
      await pool.query("UPDATE pets SET status_pet = 'ADOTADO' WHERE id = ?", [sols[0].pet_id]);
    }

    const titulo = novoStatus === 'APROVADA' ? 'Adoção aprovada!' : 'Atualização da sua adoção';
    const msg =
      novoStatus === 'APROVADA'
        ? 'Parabéns! Sua solicitação de adoção foi aprovada.'
        : `Sua solicitação foi marcada como ${novoStatus}.`;
    
    await pool.query(
      'INSERT INTO notificacoes (usuario_id, titulo, mensagem) VALUES (?, ?, ?)',
      [sols[0].usuario_id, titulo, msg]
    );

    return res.json({ message: `Solicitação ${novoStatus.toLowerCase()} com sucesso.` });
  } catch (erro) {
    console.error('❌ [Erro ao alterar status]:', erro.message);
    return res.status(500).json({ message: 'Erro interno ao alterar status.' });
  }
}

module.exports = {
  listarSolicitacoes,
  buscarSolicitacao,
  criarSolicitacao,
  responderEntrevista,
  alterarStatus,
};