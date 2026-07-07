const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const authController = require('../controllers/authController');
const autenticarToken = require('../middlewares/authMiddleware');

// PUBLICA: cadastro de novo usuario
router.post('/', authController.cadastrar);

// JWT: perfil do proprio usuario
router.get('/perfil', autenticarToken, usuariosController.meuPerfil);
router.put('/perfil', autenticarToken, usuariosController.atualizarMeuPerfil);

module.exports = router;
