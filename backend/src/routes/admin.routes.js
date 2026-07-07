const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const autenticarToken = require('../middlewares/authMiddleware');
const permitir = require('../middlewares/roleMiddleware');

// Todas as rotas administrativas exigem JWT + ADMIN
router.use(autenticarToken, permitir('ADMIN'));

router.get('/usuarios', adminController.listarUsuarios);
router.put('/usuarios/:id/bloquear', adminController.alternarBloqueio);
router.delete('/usuarios/:id', adminController.removerUsuario);

router.get('/ongs', adminController.listarOngs);
router.delete('/ongs/:id', adminController.removerOng);

router.get('/estatisticas', adminController.estatisticas);

module.exports = router;
