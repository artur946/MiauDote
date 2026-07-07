// Middleware de autorizacao por tipo de usuario (papel).
// Deve ser usado SEMPRE depois de autenticarToken,
// pois depende de req.usuario.tipo_usuario.
//
// Uso: router.post('/', autenticarToken, permitir('ONG'), controller.criar)
//      router.get('/', autenticarToken, permitir('ADMIN'), controller.listar)
function permitir(...tiposPermitidos) {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ message: 'Usuario nao autenticado.' });
    }

    if (!tiposPermitidos.includes(req.usuario.tipo_usuario)) {
      return res.status(403).json({
        message: 'Acesso negado. Permissao insuficiente para este recurso.',
      });
    }

    return next();
  };
}

module.exports = permitir;
