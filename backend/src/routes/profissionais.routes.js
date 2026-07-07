const express = require('express');
const router = express.Router();
const profissionaisController = require('../controllers/profissionaisController');
const autenticarToken = require('../middlewares/authMiddleware');
const permitir = require('../middlewares/roleMiddleware');

// PUBLICAS
router.get('/', profissionaisController.listarProfissionais);

// JWT + PROFISSIONAL: categorias do proprio profissional
router.get('/me/categorias', autenticarToken, permitir('PROFISSIONAL'), profissionaisController.listarMinhasCategorias);
router.post('/me/categorias', autenticarToken, permitir('PROFISSIONAL'), profissionaisController.adicionarCategoria);
router.delete('/me/categorias/:categoriaId', autenticarToken, permitir('PROFISSIONAL'), profissionaisController.removerCategoria);

// JWT: criar o proprio perfil profissional
router.post('/', autenticarToken, profissionaisController.criarPerfilProfissional);

// JWT + PROFISSIONAL: atualizar proprio perfil
router.put('/', autenticarToken, permitir('PROFISSIONAL'), profissionaisController.atualizarPerfilProfissional);

// PUBLICA: detalhe (depois das rotas /me para evitar conflito)
router.get('/:id', profissionaisController.buscarProfissional);

module.exports = router;
