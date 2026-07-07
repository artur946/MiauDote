const express = require('express');
const path = require('path');
const cors = require('cors');

// Rotas
const authRoutes = require('./routes/auth.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const enderecosRoutes = require('./routes/enderecos.routes');
const ongsRoutes = require('./routes/ongs.routes');
const profissionaisRoutes = require('./routes/profissionais.routes');
const categoriasRoutes = require('./routes/categorias.routes');
const petsRoutes = require('./routes/pets.routes');
const favoritosRoutes = require('./routes/favoritos.routes');
const adocoesRoutes = require('./routes/adocoes.routes');
const notificacoesRoutes = require('./routes/notificacoes.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Servir o front-end estatico a partir da pasta /frontend
const frontendPath = path.join(__dirname, '..', '..', 'frontend');
app.use(express.static(frontendPath));
console.log('Servindo arquivos estaticos de:', frontendPath);


// ========================================================
//  MIDDLEWARE DE VALIDAÇÃO PREVENTIVA (CORREÇÃO DO ERRO)
// ========================================================
app.use('/api/adocoes', (req, res, next) => {
  if (req.method === 'POST') {
    const { pet_id } = req.body || {};
    
    // Se o pet_id vier ausente, nulo, indefinido ou não for um número válido
    if (!pet_id || isNaN(parseInt(pet_id, 10))) {
      console.warn(`[API Guard] Requisição POST para /api/adocoes rejeitada por falta de pet_id.`);
      return res.status(400).json({ 
        error: true,
        message: 'O campo pet_id é obrigatório e precisa ser informado no corpo da requisição.' 
      });
    }
  }
  next();
});


// =========================
//  ROTAS DA API
// =========================
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/enderecos', enderecosRoutes);
app.use('/api/ongs', ongsRoutes);
app.use('/api/profissionais', profissionaisRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/pets', petsRoutes);
app.use('/api/favoritos', favoritosRoutes);
app.use('/api/adocoes', adocoesRoutes);
app.use('/api/notificacoes', notificacoesRoutes);
app.use('/api/admin', adminRoutes);

// Healthcheck simples
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', servico: 'MiAuDote API' });
});

// 404 para rotas de API nao encontradas
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Rota de API nao encontrada.' });
});

module.exports = app;