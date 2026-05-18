# TaskSync Solutions — Sistema de Gerenciamento de Tarefas

Sistema Kanban digital desenvolvido para a empresa fictícia **TaskSync Solutions**, permitindo o controle de tarefas distribuídas entre colaboradores e setores, com visualização em três colunas de status.

---

## 👥 Usuários de Acesso (Seed)

| Nome            | E-mail                     | Setor             |
|-----------------|----------------------------|-------------------|
| **Administrador** | admin@tasksync.com       | TI                |
| Ana Souza       | ana.souza@tasksync.com     | Recursos Humanos  |
| Carlos Mendes   | carlos.m@tasksync.com      | Financeiro        |
| Beatriz Lima    | beatriz.l@tasksync.com     | Marketing         |
| Diego Ferreira  | diego.f@tasksync.com       | Operações         |

> **Nota:** Não há sistema de login/autenticação. Os usuários listados são dados de exemplo já inseridos no banco.

---

## ⚙️ Requisitos

- **PHP** 8.0 ou superior
- **MySQL** 5.7 ou superior (ou MariaDB 10.4+)
- **Servidor web** com suporte a PHP: [XAMPP](https://www.apachefriends.org/) (recomendado), WAMP, Laragon ou similar

---

## 🚀 Instalação (XAMPP)

### 1. Clonar / Copiar o projeto
Coloque a pasta `todo-php` dentro de `C:\xampp\htdocs\`:
```
C:\xampp\htdocs\todo-php\
```

### 2. Criar o banco de dados
1. Inicie o **Apache** e o **MySQL** no painel do XAMPP
2. Acesse o **phpMyAdmin**: http://localhost/phpmyadmin
3. Clique em **Importar** → selecione o arquivo `backend/init.sql`
4. Clique em **Executar**

O banco `tasksync` será criado com as tabelas e dados de exemplo automaticamente.

### 3. Configurar a conexão (se necessário)
Edite o arquivo `backend/config/database.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');    // senha do MySQL (padrão XAMPP: vazia)
define('DB_NAME', 'tasksync');
```

### 4. Acessar a aplicação
Abra o navegador e acesse:
```
http://localhost/todo-php/frontend/index.html
```

---

## 📁 Estrutura do Projeto

```
todo-php/
├── backend/
│   ├── config/
│   │   └── database.php      # Conexão PDO com o banco
│   ├── api/
│   │   ├── users.php         # API REST – Usuários (GET/POST/PUT/DELETE)
│   │   └── tasks.php         # API REST – Tarefas  (GET/POST/PUT/DELETE)
│   └── init.sql              # Script de criação do banco + seed
├── frontend/
│   ├── index.html            # Interface principal (Quadro Kanban)
│   ├── css/
│   │   └── style.css         # Design system (dark mode, glassmorphism)
│   └── js/
│       ├── api.js            # Funções fetch para comunicação com a API
│       ├── modals.js         # Lógica dos modais de CRUD e notificações
│       └── kanban.js         # Renderização e lógica do quadro Kanban
├── docs/
│   ├── DER.png               # Diagrama Entidade-Relacionamento
│   └── caso_de_uso.png       # Diagrama de Caso de Uso (UML)
└── README.md                 # Este arquivo
```

---

## 🗃️ Banco de Dados

### Tabela `users`
| Campo      | Tipo         | Descrição               |
|------------|--------------|-------------------------|
| id         | INT PK       | Identificador único     |
| name       | VARCHAR(100) | Nome do colaborador     |
| email      | VARCHAR(150) | E-mail (único)          |
| sector     | VARCHAR(100) | Setor da empresa        |
| created_at | DATETIME     | Data de cadastro        |

### Tabela `tasks`
| Campo       | Tipo         | Descrição                              |
|-------------|--------------|----------------------------------------|
| id          | INT PK       | Identificador único                    |
| user_id     | INT FK       | Referência ao usuário responsável      |
| description | TEXT         | Descrição da tarefa                    |
| sector      | VARCHAR(100) | Setor da empresa                       |
| priority    | ENUM         | baixa / media / alta                   |
| status      | ENUM         | a_fazer / fazendo / concluido          |
| created_at  | DATETIME     | Data de cadastro (automática)          |

---

## 🎯 Funcionalidades

- ✅ Cadastro e edição de usuários
- ✅ Cadastro, edição e exclusão de tarefas
- ✅ Quadro Kanban com 3 colunas: **A Fazer / Fazendo / Concluído**
- ✅ Mover tarefa para o próximo status com um clique
- ✅ Filtros por usuário, prioridade e busca textual
- ✅ Badges de prioridade coloridos (Alta/Média/Baixa)
- ✅ Contadores de cards por coluna
- ✅ Notificações toast de feedback
- ✅ Interface responsiva (mobile, tablet, desktop)
- ✅ Design dark mode com glassmorphism

---

## 📚 Documentação

Os diagramas técnicos estão na pasta `docs/`:
- **DER.png** — Diagrama Entidade-Relacionamento
- **caso_de_uso.png** — Diagrama de Caso de Uso UML

---

## 🛠️ Tecnologias Utilizadas

| Camada    | Tecnologia                  |
|-----------|-----------------------------|
| Backend   | PHP 8 + PDO                 |
| Banco     | MySQL / MariaDB             |
| Frontend  | HTML5 + CSS3 + JavaScript   |
| Fontes    | Google Fonts (Inter)        |

---

*Projeto desenvolvido para avaliação acadêmica — SENAI*
