const express = require('express');
const router = express.Router();
const ongsController = require('../controllers/ongsController');
const autenticarToken = require('../middlewares/authMiddleware');
const permitir = require('../middlewares/roleMiddleware');

// PUBLICAS
router.get('/', ongsController.listarOngs);
router.get('/:id', ongsController.buscarOng);

// JWT: qualquer usuario autenticado pode registrar a propria ONG
router.post('/', autenticarToken, ongsController.criarOng);

// JWT + ONG: atualizar a propria ONG
router.put('/', autenticarToken, permitir('ONG'), ongsController.atualizarOng);

module.exports = router;
