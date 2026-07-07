const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const autenticarToken = require('../middlewares/authMiddleware');

// PUBLICAS
router.post('/login', authController.login);
router.post('/cadastro', authController.cadastrar);
router.post('/registro', authController.cadastrar); // alias

// JWT
router.get('/perfil', autenticarToken, authController.perfil);

module.exports = router;
