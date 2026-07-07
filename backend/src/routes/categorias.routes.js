const express = require('express');
const router = express.Router();
const categoriasController = require('../controllers/categoriasController');
const autenticarToken = require('../middlewares/authMiddleware');
const permitir = require('../middlewares/roleMiddleware');

// PUBLICA
router.get('/', categoriasController.listarCategorias);

// JWT + ADMIN
router.post('/', autenticarToken, permitir('ADMIN'), categoriasController.criarCategoria);
router.delete('/:id', autenticarToken, permitir('ADMIN'), categoriasController.deletarCategoria);

module.exports = router;
