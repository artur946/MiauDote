const jwt = require('jsonwebtoken');

// Middleware que exige um token JWT valido.
// Coloca os dados do usuario logado em req.usuario.
function autenticarToken(req, res, next) {
  const cabecalho = req.headers['authorization'];

  if (!cabecalho) {
    return res.status(401).json({ message: 'Token nao informado. Acesso negado.' });
  }

  const partes = cabecalho.split(' ');
  const token = partes.length === 2 ? partes[1] : partes[0];

  if (!token) {
    return res.status(401).json({ message: 'Token mal formatado. Acesso negado.' });
  }

  try {
    const dadosUsuario = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = dadosUsuario; // { id, email, tipo_usuario }
    return next();
  } catch (erro) {
    console.error('Erro ao validar token:', erro.message);
    return res.status(401).json({ message: 'Token invalido ou expirado.' });
  }
}

module.exports = autenticarToken;
