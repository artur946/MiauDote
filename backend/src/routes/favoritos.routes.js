const express = require('express');
const router = express.Router();
const favoritosController = require('../controllers/favoritosController');
const autenticarToken = require('../middlewares/authMiddleware');

// Todas exigem JWT
router.get('/', autenticarToken, favoritosController.listarFavoritos);
router.post('/', autenticarToken, favoritosController.adicionarFavorito);
router.delete('/:petId', autenticarToken, favoritosController.removerFavorito);

module.exports = router;
