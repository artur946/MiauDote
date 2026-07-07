const path = require('path');
// Garante o carregamento correto das variáveis de ambiente (.env)
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const app = require('./src/app');
const pool = require('./src/database/conexao');

const PORT = process.env.PORT || 3000;

/**
 * Middleware Global de Contingência e Validação (Opcional/Segurança)
 * Caso alguma rota POST/PUT de adoção esqueça de validar o body, este validador
 * intercepta requisições inválidas antes que elas atinjam e quebrem o banco de dados.
 */
app.use((req, res, next) => {
  // Se for uma requisição para salvar adoções, valida estritamente a presença do pet_id
  if (req.path === '/api/adocoes' && req.method === 'POST') {
    const { pet_id } = req.body || {};
    
    if (!pet_id || isNaN(parseInt(pet_id, 10))) {
      console.error(`[Aviso de Segurança] Requisição bloqueada: pet_id inválido ou ausente em ${req.path}`);
      return res.status(400).json({ 
        error: true,
        message: 'O campo pet_id é obrigatório e deve ser um número inteiro válido.' 
      });
    }
  }
  next();
});

async function startServer() {
  try {
    console.log('Tentando estabelecer conexão com o banco de dados MySQL...');
    // Testa a saúde da conexão usando o Pool configurado
    const connection = await pool.getConnection();
    console.log('Conexão com o banco de dados MySQL MariaDB estabelecida com sucesso!');
    connection.release(); // Libera a conexão de volta para o pool imediatamente
  } catch (erro) {
    console.error('❌ CRÍTICO: Falha ao conectar ao MySQL:', erro.message);
    console.error('Verifique se o XAMPP/WampServer está ativo e se os dados no arquivo .env estão corretos.');
    process.exit(1); // Encerra a aplicação imediatamente devido à falha de infraestrutura
  }

  // Inicializa o servidor HTTP apenas após a validação bem-sucedida do banco de dados
  app.listen(PORT, () => {
    console.log(`🚀 Servidor MiAuDote rodando perfeitamente em http://localhost:${PORT}`);
  });
}

// Inicializa a aplicação
startServer();

module.exports = app;