-- ============================================================
-- TaskSync Solutions — Script de criação do banco de dados
-- ============================================================

CREATE DATABASE IF NOT EXISTS tasksync CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tasksync;

-- ------------------------------------------------------------
-- Tabela: users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL UNIQUE,
    sector     VARCHAR(100) NOT NULL,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Tabela: tasks
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tasks (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT          NOT NULL,
    description TEXT         NOT NULL,
    sector      VARCHAR(100) NOT NULL,
    priority    ENUM('baixa','media','alta') NOT NULL DEFAULT 'media',
    status      ENUM('a_fazer','fazendo','concluido') NOT NULL DEFAULT 'a_fazer',
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Seed: Usuários
-- admin / admin@tasksync.com  (usuário principal)
-- ------------------------------------------------------------
INSERT INTO users (name, email, sector) VALUES
('Administrador',    'admin@tasksync.com',    'TI'),
('Ana Souza',        'ana.souza@tasksync.com','Recursos Humanos'),
('Carlos Mendes',    'carlos.m@tasksync.com', 'Financeiro'),
('Beatriz Lima',     'beatriz.l@tasksync.com','Marketing'),
('Diego Ferreira',   'diego.f@tasksync.com',  'Operações');

-- ------------------------------------------------------------
-- Seed: Tarefas (distribuídas nos 3 status)
-- ------------------------------------------------------------
INSERT INTO tasks (user_id, description, sector, priority, status) VALUES
-- A Fazer
(1, 'Configurar servidor de homologação para o novo projeto ERP', 'TI',              'alta',  'a_fazer'),
(2, 'Atualizar manual de integração de colaboradores 2026',       'Recursos Humanos','media', 'a_fazer'),
(3, 'Elaborar relatório de despesas do 1º trimestre',             'Financeiro',      'alta',  'a_fazer'),

-- Fazendo
(4, 'Criar campanha de mídia social para lançamento do produto X','Marketing',       'alta',  'fazendo'),
(1, 'Migrar banco de dados legado para MySQL 8.0',                'TI',              'media', 'fazendo'),
(5, 'Mapear fluxo de logística para o novo fornecedor',           'Operações',       'baixa', 'fazendo'),

-- Concluído
(2, 'Conduzir processo seletivo para vagas de estágio',           'Recursos Humanos','media', 'concluido'),
(3, 'Fechar conciliação bancária de abril',                       'Financeiro',      'baixa', 'concluido'),
(4, 'Desenvolver identidade visual para evento corporativo',       'Marketing',       'alta',  'concluido');
