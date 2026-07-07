const pool = require('../database/conexao');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// POST /api/auth/login  (PUBLICO)
// Recebe { email, senha } (tambem aceita "password") e devolve token JWT.
async function login(req, res) {
  try {
    const email = (req.body.email || '').trim();
    const senha = req.body.senha || req.body.password || '';

    if (!email || !senha) {
      return res.status(400).json({ message: 'Informe e-mail e senha.' });
    }

    const [linhas] = await pool.query(
      'SELECT id, nome, sobrenome, email, senha, tipo_usuario, ativo FROM usuarios WHERE email = ?',
      [email]
    );

    if (linhas.length === 0) {
      return res.status(401).json({ message: 'E-mail ou senha invalidos.' });
    }

    const usuario = linhas[0];

    if (!usuario.ativo) {
      return res.status(403).json({ message: 'Conta bloqueada. Contate o suporte.' });
    }

    let senhaConfere = false;
    if (usuario.senha.startsWith('$2') || usuario.senha.length === 60) {
      senhaConfere = await bcrypt.compare(senha, usuario.senha);
    } else {
      // Fallback para senhas em texto puro no banco de dados (ex: sementes/seeds)
      senhaConfere = (senha === usuario.senha);
    }

    if (!senhaConfere) {
      return res.status(401).json({ message: 'E-mail ou senha invalidos.' });
    }

    // Registra historico de login (best-effort)
    try {
      await pool.query(
        'INSERT INTO login_historico (usuario_id, ip, dispositivo) VALUES (?, ?, ?)',
        [usuario.id, req.ip, req.headers['user-agent'] || null]
      );
    } catch (e) {
      console.error('Falha ao registrar historico de login:', e.message);
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, tipo_usuario: usuario.tipo_usuario },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return res.json({
      message: 'Login realizado com sucesso!',
      token,
      user: {
        id: usuario.id,
        nome: usuario.nome,
        sobrenome: usuario.sobrenome,
        email: usuario.email,
        tipo_usuario: usuario.tipo_usuario,
      },
    });
  } catch (erro) {
    console.error('Erro no login:', erro);
    return res.status(500).json({ message: 'Erro interno ao fazer login.' });
  }
}

// POST /api/auth/cadastro  (PUBLICO)
// Cria um novo usuario. Aceita nome, sobrenome, email, telefone, senha, tipo_usuario.
async function cadastrar(req, res) {
  try {
    const nome = (req.body.nome || '').trim();
    const sobrenome = (req.body.sobrenome || '').trim();
    const email = (req.body.email || '').trim();
    const telefone = (req.body.telefone || '').trim() || null;
    const senha = req.body.senha || req.body.password || '';
    let tipo = (req.body.tipo_usuario || 'ADOTANTE').toUpperCase();

    // Nao se permite criar ADMIN pelo cadastro publico
    const tiposPublicos = ['ADOTANTE', 'ONG', 'PROFISSIONAL'];
    if (!tiposPublicos.includes(tipo)) {
      tipo = 'ADOTANTE';
    }

    if (!nome || !email || !senha) {
      return res.status(400).json({ message: 'Informe nome, e-mail e senha.' });
    }

    // Verifica e-mail duplicado
    const [existe] = await pool.query('SELECT id FROM usuarios WHERE email = ?', [email]);
    if (existe.length > 0) {
      return res.status(409).json({ message: 'Ja existe uma conta com este e-mail.' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const [resultado] = await pool.query(
      `INSERT INTO usuarios (nome, sobrenome, email, telefone, senha, tipo_usuario)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nome, sobrenome || '', email, telefone, senhaHash, tipo]
    );

    const token = jwt.sign(
      { id: resultado.insertId, email, tipo_usuario: tipo },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    return res.status(201).json({
      message: 'Conta criada com sucesso!',
      token,
      user: {
        id: resultado.insertId,
        nome,
        sobrenome,
        email,
        tipo_usuario: tipo,
      },
    });
  } catch (erro) {
    console.error('Erro no cadastro:', erro);
    return res.status(500).json({ message: 'Erro interno ao criar conta.' });
  }
}

// GET /api/auth/perfil  (JWT)
// Retorna os dados do usuario logado.
async function perfil(req, res) {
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
    return res.status(500).json({ message: 'Erro interno ao buscar perfil.' });
  }
}

module.exports = { login, cadastrar, perfil };
