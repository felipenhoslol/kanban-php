<?php
// ============================================================
// TaskSync Solutions — API de Tarefas
// Endpoints: GET | POST | PUT | DELETE
// ============================================================

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo    = getConnection();

$VALID_STATUS   = ['a_fazer', 'fazendo', 'concluido'];
$VALID_PRIORITY = ['baixa', 'media', 'alta'];

switch ($method) {

    // ----------------------------------------------------------
    // GET /tasks.php             → lista todas as tarefas (com nome do usuário)
    // GET /tasks.php?id=X        → tarefa específica
    // GET /tasks.php?status=X    → filtra por status
    // GET /tasks.php?user_id=X   → filtra por usuário
    // ----------------------------------------------------------
    case 'GET':
        $where  = [];
        $params = [];

        if (isset($_GET['id'])) {
            $where[]       = 't.id = :id';
            $params[':id'] = (int)$_GET['id'];
        }
        if (isset($_GET['status']) && in_array($_GET['status'], $VALID_STATUS)) {
            $where[]           = 't.status = :status';
            $params[':status'] = $_GET['status'];
        }
        if (isset($_GET['user_id'])) {
            $where[]             = 't.user_id = :user_id';
            $params[':user_id']  = (int)$_GET['user_id'];
        }

        $sql = '
            SELECT t.*, u.name AS user_name, u.email AS user_email
            FROM tasks t
            INNER JOIN users u ON u.id = t.user_id
        ';
        if ($where) {
            $sql .= ' WHERE ' . implode(' AND ', $where);
        }
        $sql .= ' ORDER BY
            FIELD(t.status, "a_fazer", "fazendo", "concluido"),
            FIELD(t.priority, "alta", "media", "baixa"),
            t.created_at ASC';

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $result = $stmt->fetchAll();

        if (isset($_GET['id'])) {
            echo $result ? json_encode($result[0]) : json_encode(['error' => 'Tarefa não encontrada']);
        } else {
            echo json_encode($result);
        }
        break;

    // ----------------------------------------------------------
    // POST /tasks.php → { user_id, description, sector, priority, status? }
    // ----------------------------------------------------------
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);

        $required = ['user_id', 'description', 'sector', 'priority'];
        foreach ($required as $field) {
            if (empty($data[$field])) {
                http_response_code(422);
                echo json_encode(['error' => "Campo obrigatório ausente: $field"]);
                exit;
            }
        }

        if (!in_array($data['priority'], $VALID_PRIORITY)) {
            http_response_code(422);
            echo json_encode(['error' => 'Prioridade inválida. Use: baixa, media ou alta']);
            break;
        }

        $status = 'a_fazer';
        if (!empty($data['status']) && in_array($data['status'], $VALID_STATUS)) {
            $status = $data['status'];
        }

        // Verifica se usuário existe
        $checkUser = $pdo->prepare('SELECT id FROM users WHERE id = :id');
        $checkUser->execute([':id' => (int)$data['user_id']]);
        if (!$checkUser->fetch()) {
            http_response_code(404);
            echo json_encode(['error' => 'Usuário não encontrado']);
            break;
        }

        $stmt = $pdo->prepare(
            'INSERT INTO tasks (user_id, description, sector, priority, status)
             VALUES (:user_id, :description, :sector, :priority, :status)'
        );
        $stmt->execute([
            ':user_id'     => (int)$data['user_id'],
            ':description' => trim($data['description']),
            ':sector'      => trim($data['sector']),
            ':priority'    => $data['priority'],
            ':status'      => $status,
        ]);

        http_response_code(201);
        $newId = $pdo->lastInsertId();
        $row   = $pdo->prepare(
            'SELECT t.*, u.name AS user_name FROM tasks t
             INNER JOIN users u ON u.id = t.user_id WHERE t.id = :id'
        );
        $row->execute([':id' => $newId]);
        echo json_encode($row->fetch());
        break;

    // ----------------------------------------------------------
    // PUT /tasks.php → { id, [user_id, description, sector, priority, status] }
    // ----------------------------------------------------------
    case 'PUT':
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['id'])) {
            http_response_code(422);
            echo json_encode(['error' => 'Campo obrigatório: id']);
            break;
        }

        // Busca tarefa atual
        $current = $pdo->prepare('SELECT * FROM tasks WHERE id = :id');
        $current->execute([':id' => (int)$data['id']]);
        $task = $current->fetch();

        if (!$task) {
            http_response_code(404);
            echo json_encode(['error' => 'Tarefa não encontrada']);
            break;
        }

        // Mescla dados (mantém atual se não enviado)
        $userId      = isset($data['user_id'])     ? (int)$data['user_id']             : $task['user_id'];
        $description = isset($data['description']) ? trim($data['description'])         : $task['description'];
        $sector      = isset($data['sector'])       ? trim($data['sector'])              : $task['sector'];
        $priority    = isset($data['priority'])     ? $data['priority']                  : $task['priority'];
        $status      = isset($data['status'])       ? $data['status']                    : $task['status'];

        if (!in_array($priority, $VALID_PRIORITY)) {
            http_response_code(422);
            echo json_encode(['error' => 'Prioridade inválida']);
            break;
        }
        if (!in_array($status, $VALID_STATUS)) {
            http_response_code(422);
            echo json_encode(['error' => 'Status inválido']);
            break;
        }
        if (empty($description) || empty($sector)) {
            http_response_code(422);
            echo json_encode(['error' => 'Descrição e setor não podem ser vazios']);
            break;
        }

        $stmt = $pdo->prepare(
            'UPDATE tasks SET user_id = :user_id, description = :description,
             sector = :sector, priority = :priority, status = :status
             WHERE id = :id'
        );
        $stmt->execute([
            ':user_id'     => $userId,
            ':description' => $description,
            ':sector'      => $sector,
            ':priority'    => $priority,
            ':status'      => $status,
            ':id'          => (int)$data['id'],
        ]);

        $row = $pdo->prepare(
            'SELECT t.*, u.name AS user_name FROM tasks t
             INNER JOIN users u ON u.id = t.user_id WHERE t.id = :id'
        );
        $row->execute([':id' => (int)$data['id']]);
        echo json_encode($row->fetch());
        break;

    // ----------------------------------------------------------
    // DELETE /tasks.php?id=X
    // ----------------------------------------------------------
    case 'DELETE':
        $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
        if (!$id) {
            http_response_code(422);
            echo json_encode(['error' => 'Parâmetro id é obrigatório']);
            break;
        }

        $stmt = $pdo->prepare('DELETE FROM tasks WHERE id = :id');
        $stmt->execute([':id' => $id]);

        if ($stmt->rowCount()) {
            echo json_encode(['success' => true, 'message' => 'Tarefa excluída com sucesso']);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Tarefa não encontrada']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Método não permitido']);
}
