// const pool = require('../src/database/conexao');

// async function seed() {
//   try {
//     // checa se já existe algum pet
//     const [pets] = await pool.query('SELECT COUNT(*) as cnt FROM pets');
//     if (pets[0].cnt > 0) {
//       console.log('Já existem pets no banco — sem alterações.');
//       return;
//     }

//     // cria um usuário ONG (senha em texto plano para testes locais)
//     const [userRes] = await pool.query(
//       'INSERT INTO usuarios (nome, sobrenome, email, senha, tipo_usuario) VALUES (?, ?, ?, ?, ?)',
//       ['ONG Demo', 'Local', 'ongdemo@example.com', 'ong1234', 'ONG']
//     );
//     const usuarioId = userRes.insertId;

//     // cria a ONG
//     let ongId;
//     const [existingOng] = await pool.query('SELECT id FROM ongs WHERE nome_ong = ? LIMIT 1', ['ONG Demo']);
//     if (existingOng.length > 0) {
//       ongId = existingOng[0].id;
//     } else {
//       const [ongRes] = await pool.query(
//         'INSERT INTO ongs (usuario_id, nome_ong, telefone, descricao) VALUES (?, ?, ?, ?)',
//         [usuarioId, 'ONG Demo', '(11) 99999-0000', 'ONG de teste criada pelo seed.']
//       );
//       ongId = ongRes.insertId;
//     }

//     // insere os pets estáticos usados na página de pets
//     const petsToInsert = [
//       ['Pretinho', 'GATO', 'MACHO', 'PEQUENO', 4, null, 'SRD', 'Gatinho carinhoso', true, false, true, 'img/gato1.png', 'DISPONIVEL'],
//       ['Mel', 'CACHORRO', 'FEMEA', 'MEDIO', 6, null, 'SRD', 'Cachorrinha brincalhona', true, true, true, 'img/mel.png', 'DISPONIVEL'],
//       ['Mimi', 'GATO', 'FEMEA', 'PEQUENO', 3, null, 'SRD', 'Gatinha meiga', true, false, true, 'img/mimi.png', 'DISPONIVEL'],
//       ['Thor', 'CACHORRO', 'MACHO', 'GRANDE', 12, null, 'Fila', 'Cachorro grande e dócil', true, true, true, 'img/thor.png', 'DISPONIVEL'],
//       ['Luna', 'GATO', 'FEMEA', 'PEQUENO', 5, null, 'SRD', 'Gatinha tranquila', true, false, true, 'img/luna.png', 'DISPONIVEL'],
//       ['Bob', 'CACHORRO', 'MACHO', 'MEDIO', 2, null, 'SRD', 'Cachorro alegre', true, false, true, 'img/bob.png', 'DISPONIVEL'],
//       ['Nina', 'GATO', 'FEMEA', 'PEQUENO', 8, null, 'SRD', 'Gatinha fofa', true, false, true, 'img/Nina.png', 'DISPONIVEL'],
//       ['Luffy', 'CACHORRO', 'MACHO', 'MEDIO', 7, null, 'SRD', 'Cachorro sociável', true, true, true, 'img/luffy.png', 'DISPONIVEL'],
//       ['Amora', 'GATO', 'FEMEA', 'PEQUENO', 3, null, 'SRD', 'Gatinha esperta', true, false, true, 'img/Amora.png', 'DISPONIVEL'],
//       ['Zeca', 'CACHORRO', 'MACHO', 'GRANDE', 12, null, 'SRD', 'Cachorro grande e leal', true, true, true, 'img/zeca.png', 'DISPONIVEL'],
//     ];

//     for (const [nome, especie, sexo, porte, idade_meses, peso, raca, descricao, vacinado, castrado, vermifugado, foto_principal, status_pet] of petsToInsert) {
//       const [exists] = await pool.query(
//         'SELECT id FROM pets WHERE nome = ? AND ong_id = ? LIMIT 1',
//         [nome, ongId]
//       );
//       if (exists.length === 0) {
//         await pool.query(
//           `INSERT INTO pets (ong_id, nome, especie, sexo, porte, idade_meses, peso, raca, descricao, vacinado, castrado, vermifugado, foto_principal, status_pet)
//            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
//           [ongId, nome, especie, sexo, porte, idade_meses, peso, raca, descricao, vacinado, castrado, vermifugado, foto_principal, status_pet]
//         );
//       }
//     }

//     console.log('Seed concluído: ONG e pets atualizados.');
//   } catch (err) {
//     console.error('Erro no seed:', err);
//     throw err;
//   }
// }

// module.exports = { seed };
