const express = require('express');
const router = express.Router();
const petsController = require('../controllers/petsController');
const autenticarToken = require('../middlewares/authMiddleware');
const permitir = require('../middlewares/roleMiddleware');

// PUBLICAS
router.get('/', petsController.listarPets);
router.get('/:id', petsController.buscarPet);

// JWT + ONG (CRUD de pets e fotos)
router.post('/', autenticarToken, permitir('ONG'), petsController.criarPet);
router.put('/:id', autenticarToken, permitir('ONG'), petsController.atualizarPet);
router.delete('/:id', autenticarToken, permitir('ONG'), petsController.deletarPet);

router.post('/:id/fotos', autenticarToken, permitir('ONG'), petsController.adicionarFoto);
router.delete('/:petId/fotos/:fotoId', autenticarToken, permitir('ONG'), petsController.removerFoto);

module.exports = router;
