-- --------------------------------------------------------
-- Servidor:                     127.0.0.1
-- Versão do servidor:           10.4.32-MariaDB - mariadb.org binary distribution
-- OS do Servidor:               Win64
-- HeidiSQL Versão:              12.18.0.7304
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Copiando estrutura do banco de dados para miaudote
CREATE DATABASE IF NOT EXISTS `miaudote` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;
USE `miaudote`;

-- Copiando estrutura para tabela miaudote.usuarios
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  `sobrenome` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `telefone` varchar(20) DEFAULT NULL,
  `senha` varchar(255) NOT NULL,
  `foto_perfil` varchar(255) DEFAULT NULL,
  `tipo_usuario` enum('ADOTANTE','ONG','PROFISSIONAL','ADMIN') NOT NULL DEFAULT 'ADOTANTE',
  `ativo` tinyint(1) DEFAULT 1,
  `criado_em` timestamp NOT NULL DEFAULT current_timestamp(),
  `atualizado_em` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_usuario_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.administradores
CREATE TABLE IF NOT EXISTS `administradores` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint(20) NOT NULL,
  `nivel` enum('MASTER','MODERADOR') DEFAULT 'MODERADOR',
  PRIMARY KEY (`id`),
  KEY `fk_admin_usuario` (`usuario_id`),
  CONSTRAINT `fk_admin_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.categorias_profissionais
CREATE TABLE IF NOT EXISTS `categorias_profissionais` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nome` (`nome`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.enderecos
CREATE TABLE IF NOT EXISTS `enderecos` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint(20) NOT NULL,
  `cep` varchar(10) DEFAULT NULL,
  `rua` varchar(255) DEFAULT NULL,
  `numero` varchar(20) DEFAULT NULL,
  `complemento` varchar(100) DEFAULT NULL,
  `bairro` varchar(100) DEFAULT NULL,
  `cidade` varchar(100) DEFAULT NULL,
  `estado` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_endereco_usuario` (`usuario_id`),
  CONSTRAINT `fk_endereco_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.ongs
CREATE TABLE IF NOT EXISTS `ongs` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint(20) NOT NULL,
  `nome_ong` varchar(255) NOT NULL,
  `cnpj` varchar(20) DEFAULT NULL,
  `descricao` text DEFAULT NULL,
  `telefone` varchar(20) DEFAULT NULL,
  `site` varchar(255) DEFAULT NULL,
  `criado_em` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `cnpj` (`cnpj`),
  KEY `fk_ong_usuario` (`usuario_id`),
  CONSTRAINT `fk_ong_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.pets
CREATE TABLE IF NOT EXISTS `pets` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `ong_id` bigint(20) NOT NULL,
  `nome` varchar(100) NOT NULL,
  `especie` enum('CACHORRO','GATO') NOT NULL,
  `sexo` enum('MACHO','FEMEA') NOT NULL,
  `porte` enum('PEQUENO','MEDIO','GRANDE') NOT NULL,
  `idade_meses` int(11) DEFAULT NULL,
  `peso` decimal(5,2) DEFAULT NULL,
  `raca` varchar(100) DEFAULT NULL,
  `descricao` text DEFAULT NULL,
  `vacinado` tinyint(1) DEFAULT 0,
  `castrado` tinyint(1) DEFAULT 0,
  `vermifugado` tinyint(1) DEFAULT 0,
  `foto_principal` varchar(255) DEFAULT NULL,
  `status_pet` enum('DISPONIVEL','EM_ANALISE','ADOTADO') DEFAULT 'DISPONIVEL',
  `criado_em` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_pet_ong` (`ong_id`),
  KEY `idx_pet_status` (`status_pet`),
  KEY `idx_pet_especie` (`especie`),
  KEY `idx_pet_sexo` (`sexo`),
  KEY `idx_pet_porte` (`porte`),
  CONSTRAINT `fk_pet_ong` FOREIGN KEY (`ong_id`) REFERENCES `ongs` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.entrevistas_adocao
CREATE TABLE IF NOT EXISTS `entrevistas_adocao` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `solicitacao_id` bigint(20) NOT NULL,
  `possui_quintal` tinyint(1) DEFAULT NULL,
  `possui_outros_animais` tinyint(1) DEFAULT NULL,
  `quantidade_animais` int(11) DEFAULT 0,
  `mora_em` enum('CASA','APARTAMENTO') DEFAULT NULL,
  `concorda_visita` tinyint(1) DEFAULT NULL,
  `observacoes` text DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_entrevista_solicitacao` (`solicitacao_id`),
  CONSTRAINT `fk_entrevista_solicitacao` FOREIGN KEY (`solicitacao_id`) REFERENCES `solicitacoes_adocao` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.favoritos
CREATE TABLE IF NOT EXISTS `favoritos` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint(20) NOT NULL,
  `pet_id` bigint(20) NOT NULL,
  `criado_em` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_favorito_usuario` (`usuario_id`),
  KEY `fk_favorito_pet` (`pet_id`),
  CONSTRAINT `fk_favorito_pet` FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_favorito_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.login_historico
CREATE TABLE IF NOT EXISTS `login_historico` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint(20) NOT NULL,
  `ip` varchar(100) DEFAULT NULL,
  `dispositivo` varchar(255) DEFAULT NULL,
  `data_login` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_login_usuario` (`usuario_id`),
  CONSTRAINT `fk_login_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.notificacoes
CREATE TABLE IF NOT EXISTS `notificacoes` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint(20) NOT NULL,
  `titulo` varchar(255) DEFAULT NULL,
  `mensagem` text DEFAULT NULL,
  `lida` tinyint(1) DEFAULT 0,
  `criada_em` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_notificacao_usuario` (`usuario_id`),
  CONSTRAINT `fk_notificacao_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.pet_fotos (CORRIGIDA)
CREATE TABLE IF NOT EXISTS `pet_fotos` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `pet_id` bigint(20) NOT NULL,
  `foto_url` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_foto_pet` (`pet_id`),
  CONSTRAINT `fk_foto_pet` FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.profissionais
CREATE TABLE IF NOT EXISTS `profissionais` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint(20) NOT NULL,
  `especialidade` varchar(100) DEFAULT NULL,
  `registro_profissional` varchar(100) DEFAULT NULL,
  `experiencia_anos` int(11) DEFAULT 0,
  `descricao` text DEFAULT NULL,
  `criado_em` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_profissional_usuario` (`usuario_id`),
  CONSTRAINT `fk_profissional_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.profissional_categoria
CREATE TABLE IF NOT EXISTS `profissional_categoria` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `profissional_id` bigint(20) NOT NULL,
  `categoria_id` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_pc_profissional` (`profissional_id`),
  KEY `fk_pc_categoria` (`categoria_id`),
  CONSTRAINT `fk_pc_categoria` FOREIGN KEY (`categoria_id`) REFERENCES `categorias_profissionais` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_pc_profissional` FOREIGN KEY (`profissional_id`) REFERENCES `profissionais` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copiando estrutura para tabela miaudote.solicitacoes_adocao
CREATE TABLE IF NOT EXISTS `solicitacoes_adocao` (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `usuario_id` bigint(20) NOT NULL,
  `pet_id` bigint(20) NOT NULL,
  `observacoes` text DEFAULT NULL,
  `status` enum('PENDENTE','APROVADA','REJEITADA') DEFAULT 'PENDENTE',
  `data_solicitacao` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `fk_solicitacao_usuario` (`usuario_id`),
  KEY `fk_solicitacao_pet` (`pet_id`),
  KEY `idx_solicitacao_status` (`status`),
  CONSTRAINT `fk_solicitacao_pet` FOREIGN KEY (`pet_id`) REFERENCES `pets` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_solicitacao_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- --------------------------------------------------------
-- INSERÇÃO DE DADOS BASEADOS NAS IMAGENS DO DIRETÓRIO
-- --------------------------------------------------------

-- 1. Criando o Usuário Dono da ONG responsável
INSERT INTO `usuarios` (`id`, `nome`, `sobrenome`, `email`, `telefone`, `senha`, `tipo_usuario`, `ativo`) VALUES
(1, 'MiauDote', 'Abrigo', 'contato@miaudote.org', '11999999999', 'senha_segura_123', 'ONG', 1);

-- 2. Criando a ONG MiauDote
INSERT INTO `ongs` (`id`, `usuario_id`, `nome_ong`, `cnpj`, `descricao`, `telefone`, `site`) VALUES
(1, 1, 'MiauDote Associação Protetora', '12.345.678/0001-00', 'Associação dedicada ao resgate, tratamento e adoção responsável.', '1133334444', 'www.miaudote.org');

-- 3. Inserindo os Pets listados nas fotos do usuário
INSERT INTO `pets` (`id`, `ong_id`, `nome`, `especie`, `sexo`, `porte`, `idade_meses`, `peso`, `raca`, `descricao`, `vacinado`, `castrado`, `vermifugado`, `foto_principal`, `status_pet`) VALUES
(1, 1, 'Amora', 'GATO', 'FEMEA', 'PEQUENO', 8, 3.10, 'Vira-lata (SRD)', 'Gatinha muito dócil encontrada em um jardim.', 1, 1, 1, 'Amora.png', 'DISPONIVEL'),
(2, 1, 'bob', 'CACHORRO', 'MACHO', 'PEQUENO', 4, 5.20, 'Vira-lata (SRD)', 'Filhote super ativo que adora brincar com gravetos.', 1, 0, 1, 'bob.png', 'DISPONIVEL'),
(3, 1, 'luffy', 'CACHORRO', 'MACHO', 'PEQUENO', 12, 6.00, 'Maltês', 'Pequeno, dócil e muito companheiro.', 1, 1, 1, 'luffy.png', 'DISPONIVEL'),
(4, 1, 'luna', 'CACHORRO', 'FEMEA', 'MEDIO', 18, 14.20, 'Vira-lata (SRD)', 'Muito carinhosa, dócil e sociável com outros animais.', 1, 1, 1, 'luna.png', 'DISPONIVEL'),
(5, 1, 'mel', 'CACHORRO', 'FEMEA', 'PEQUENO', 24, 8.50, 'Vira-lata (SRD)', 'Comportada, ideal para ambientes menores ou apartamentos.', 1, 1, 1, 'mel.png', 'DISPONIVEL'),
(6, 1, 'mimi', 'GATO', 'FEMEA', 'MEDIO', 36, 4.00, 'Vira-lata (SRD)', 'Calma e independente, adora um cantinho ensolarado.', 1, 1, 1, 'mimi.png', 'DISPONIVEL'),
(7, 1, 'Nina', 'CACHORRO', 'FEMEA', 'PEQUENO', 5, 4.30, 'Cavalier King Charles', 'Filhote adorável e muito dócil.', 1, 0, 1, 'Nina.png', 'EM_ANALISE'),
(8, 1, 'Zeca', 'CACHORRO', 'MACHO', 'MEDIO', 5, 4.30, 'Cavalier King Charles', 'Filhote adorável e muito amigo.', 1, 0, 1, 'zeca.png', 'DISPONIVEL');

-- 4. Inserindo as fotos adicionais ou variantes encontradas no diretório
INSERT INTO `pet_fotos` (`id`, `pet_id`, `foto_url`) VALUES
(1, 4, 'luna (2).jpg'),         -- Foto extra da cadela Luna
(2, 1, 'gato_brincando.jpg'),  -- Foto complementar da Amora/Gatos
(3, 1, 'gato_aranhando.jpg'),  -- Foto complementar do comportamento de gatos
(4, 1, 'gato_vacinado.jpg');   -- Registro médico/vacinado do gato


-- --------------------------------------------------------
-- ESTRUTURA DA VIEW FINAL
-- --------------------------------------------------------
DROP TABLE IF EXISTS `pets_disponiveis`;
CREATE ALGORITHM=UNDEFINED SQL SECURITY DEFINER VIEW `pets_disponiveis` AS 
SELECT p.id, p.nome, p.especie, p.sexo, p.porte, p.idade_meses, p.raca,
       p.foto_principal, p.status_pet, o.nome_ong
FROM pets p
INNER JOIN ongs o ON p.ong_id = o.id
WHERE p.status_pet = 'DISPONIVEL';

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;

select * from pets_disponiveis;
select * from usuarios;