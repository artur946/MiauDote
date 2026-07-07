const express = require('express');
const router = express.Router();
const adocoesController = require('../controllers/adocoesController');
const autenticarToken = require('../middlewares/authMiddleware');
const permitir = require('../middlewares/roleMiddleware');

// JWT: solicitacoes de adocao e entrevistas
router.get('/', autenticarToken, adocoesController.listarSolicitacoes);
router.get('/:id', autenticarToken, adocoesController.buscarSolicitacao);
router.post('/', autenticarToken, adocoesController.criarSolicitacao);
router.post('/:id/entrevista', autenticarToken, adocoesController.responderEntrevista);

// JWT + ONG: aprovar / rejeitar adocoes
router.put('/:id/status', autenticarToken, permitir('ONG', 'ADMIN'), adocoesController.alterarStatus);

module.exports = router;
