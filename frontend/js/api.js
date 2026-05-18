// ============================================================
// TaskSync Solutions — Camada de comunicação com a API PHP
// ============================================================

const BASE = '../backend/api';

const API = {
  // ---------- Usuários ----------------------------------------
  getUsers:   ()     => request(`${BASE}/users.php`),
  getUser:    (id)   => request(`${BASE}/users.php?id=${id}`),
  createUser: (data) => request(`${BASE}/users.php`, 'POST', data),
  updateUser: (data) => request(`${BASE}/users.php`, 'PUT',  data),
  deleteUser: (id)   => request(`${BASE}/users.php?id=${id}`, 'DELETE'),

  // ---------- Tarefas -----------------------------------------
  getTasks:   ()     => request(`${BASE}/tasks.php`),
  getTask:    (id)   => request(`${BASE}/tasks.php?id=${id}`),
  createTask: (data) => request(`${BASE}/tasks.php`, 'POST', data),
  updateTask: (data) => request(`${BASE}/tasks.php`, 'PUT',  data),
  deleteTask: (id)   => request(`${BASE}/tasks.php?id=${id}`, 'DELETE'),
};

async function request(url, method = 'GET', body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(url, opts);
  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = json.error || `Erro ${res.status}`;
    throw new Error(msg);
  }
  return json;
}
