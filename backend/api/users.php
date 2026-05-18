<?php
// ============================================================
// TaskSync Solutions — API de Usuários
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

switch ($method) {

    // ----------------------------------------------------------
    // GET /users.php          → lista todos os usuários
    // GET /users.php?id=X     → retorna usuário específico
    // ----------------------------------------------------------
    case 'GET':
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare('SELECT * FROM users WHERE id = :id');
            $stmt->execute([':id' => (int)$_GET['id']]);
            $user = $stmt->fetch();
            echo $user ? json_encode($user) : json_encode(['error' => 'Usuário não encontrado']);
        } else {
            $stmt = $pdo->query('SELECT * FROM users ORDER BY name ASC');
            echo json_encode($stmt->fetchAll());
        }
        break;

    // ----------------------------------------------------------
    // POST /users.php  →  { name, email, sector }
    // ----------------------------------------------------------
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['name']) || empty($data['email']) || empty($data['sector'])) {
            http_response_code(422);
            echo json_encode(['error' => 'Todos os campos são obrigatórios: name, email, sector']);
            break;
        }

        // Valida e-mail
        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            http_response_code(422);
            echo json_encode(['error' => 'E-mail inválido']);
            break;
        }

        // Verifica duplicidade
        $check = $pdo->prepare('SELECT id FROM users WHERE email = :email');
        $check->execute([':email' => trim($data['email'])]);
        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => 'E-mail já cadastrado']);
            break;
        }

        $stmt = $pdo->prepare(
            'INSERT INTO users (name, email, sector) VALUES (:name, :email, :sector)'
        );
        $stmt->execute([
            ':name'   => trim($data['name']),
            ':email'  => strtolower(trim($data['email'])),
            ':sector' => trim($data['sector']),
        ]);

        http_response_code(201);
        $newId = $pdo->lastInsertId();
        $row   = $pdo->prepare('SELECT * FROM users WHERE id = :id');
        $row->execute([':id' => $newId]);
        echo json_encode($row->fetch());
        break;

    // ----------------------------------------------------------
    // PUT /users.php  →  { id, name, email, sector }
    // ----------------------------------------------------------
    case 'PUT':
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['id']) || empty($data['name']) || empty($data['email']) || empty($data['sector'])) {
            http_response_code(422);
            echo json_encode(['error' => 'Campos obrigatórios: id, name, email, sector']);
            break;
        }

        if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            http_response_code(422);
            echo json_encode(['error' => 'E-mail inválido']);
            break;
        }

        // Verifica duplicidade excluindo o próprio registro
        $check = $pdo->prepare('SELECT id FROM users WHERE email = :email AND id != :id');
        $check->execute([':email' => trim($data['email']), ':id' => (int)$data['id']]);
        if ($check->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => 'E-mail já utilizado por outro usuário']);
            break;
        }

        $stmt = $pdo->prepare(
            'UPDATE users SET name = :name, email = :email, sector = :sector WHERE id = :id'
        );
        $stmt->execute([
            ':name'   => trim($data['name']),
            ':email'  => strtolower(trim($data['email'])),
            ':sector' => trim($data['sector']),
            ':id'     => (int)$data['id'],
        ]);

        $row = $pdo->prepare('SELECT * FROM users WHERE id = :id');
        $row->execute([':id' => (int)$data['id']]);
        echo json_encode($row->fetch());
        break;

    // ----------------------------------------------------------
    // DELETE /users.php?id=X
    // ----------------------------------------------------------
    case 'DELETE':
        $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
        if (!$id) {
            http_response_code(422);
            echo json_encode(['error' => 'Parâmetro id é obrigatório']);
            break;
        }

        $stmt = $pdo->prepare('DELETE FROM users WHERE id = :id');
        $stmt->execute([':id' => $id]);

        if ($stmt->rowCount()) {
            echo json_encode(['success' => true, 'message' => 'Usuário excluído com sucesso']);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Usuário não encontrado']);
        }
        break;

    default:
        http_response_code(405);
        echo json_encode(['error' => 'Método não permitido']);
}
