const express = require('express');
const router = express.Router();
const notificacoesController = require('../controllers/notificacoesController');
const autenticarToken = require('../middlewares/authMiddleware');

// Todas exigem JWT
router.get('/', autenticarToken, notificacoesController.listarNotificacoes);
router.put('/:id/lida', autenticarToken, notificacoesController.marcarComoLida);
router.delete('/:id', autenticarToken, notificacoesController.deletarNotificacao);

module.exports = router;
