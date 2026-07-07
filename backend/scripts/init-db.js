// const path = require('path');
// const fs = require('fs');
// const mysql = require('mysql2/promise');
// const dotenv = require('dotenv');

// dotenv.config({ path: path.resolve(__dirname, '../.env') });

// async function initDatabase() {
//   const sqlFilePath = path.resolve(__dirname, '../src/database/banco.sql');
//   const sql = fs.readFileSync(sqlFilePath, 'utf8');

//   const connection = await mysql.createConnection({
//     host: process.env.DB_HOST || '127.0.0.1',
//     user: process.env.DB_USER || 'root',
//     password: process.env.DB_PASSWORD || '',
//     port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
//     multipleStatements: true,
//   });

//   try {
//     console.log('Conectado ao MySQL. Iniciando criação do banco de dados...');
//     await connection.query(sql);
//     console.log('Banco de dados inicializado com sucesso.');
//     await connection.end();

//     const { seed } = require('./seed_pets');
//     await seed();
//     console.log('Seed de pets executado com sucesso.');
//   } catch (erro) {
//     console.error('Erro ao inicializar banco de dados:', erro.message);
//     process.exit(1);
//   }
// }

// initDatabase().catch((erro) => {
//   console.error('Erro inesperado ao iniciar o banco:', erro.message);
//   process.exit(1);
// });
