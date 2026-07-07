const express = require('express');
const router = express.Router();
const enderecosController = require('../controllers/enderecosController');
const autenticarToken = require('../middlewares/authMiddleware');

// Todas exigem JWT (enderecos pertencem ao usuario logado)
router.get('/', autenticarToken, enderecosController.listarMeusEnderecos);
router.post('/', autenticarToken, enderecosController.criarEndereco);
router.put('/:id', autenticarToken, enderecosController.atualizarEndereco);
router.delete('/:id', autenticarToken, enderecosController.deletarEndereco);

module.exports = router;
