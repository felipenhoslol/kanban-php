// ============================================================
// TaskSync Solutions — Lógica do Quadro Kanban
// ============================================================

const COLUMNS = {
  a_fazer:   { el: 'col-todo',  label: 'TODO',        next: 'fazendo',   nextLabel: '> in_progress' },
  fazendo:   { el: 'col-doing', label: 'IN_PROGRESS',  next: 'concluido', nextLabel: '> done' },
  concluido: { el: 'col-done',  label: 'DONE',         next: null,        nextLabel: null },
};

let _allTasks = [];
let _filterUser     = '';
let _filterPriority = '';
let _filterSearch   = '';

// -------------------------------------------------------
// Inicialização
// -------------------------------------------------------
async function initKanban() {
  await refreshAll();
  bindFilters();
}

async function refreshAll() {
  try {
    _allTasks = await API.getTasks();
    renderStats();
    renderBoard();
  } catch (err) {
    showToast('Erro ao carregar tarefas: ' + err.message, 'error');
  }
}

// -------------------------------------------------------
// Filtros
// -------------------------------------------------------
function bindFilters() {
  document.getElementById('filter-user').addEventListener('change', e => {
    _filterUser = e.target.value; renderBoard();
  });
  document.getElementById('filter-priority').addEventListener('change', e => {
    _filterPriority = e.target.value; renderBoard();
  });
  document.getElementById('filter-search').addEventListener('input', e => {
    _filterSearch = e.target.value.toLowerCase(); renderBoard();
  });
  // Popula select de usuários no filtro
  API.getUsers().then(users => {
    const sel = document.getElementById('filter-user');
    users.forEach(u => {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = u.name;
      sel.appendChild(opt);
    });
  }).catch(() => {});
}

function filteredTasks() {
  return _allTasks.filter(t => {
    if (_filterUser     && String(t.user_id) !== _filterUser) return false;
    if (_filterPriority && t.priority !== _filterPriority)    return false;
    if (_filterSearch   && !t.description.toLowerCase().includes(_filterSearch)) return false;
    return true;
  });
}

// -------------------------------------------------------
// Estatísticas no header
// -------------------------------------------------------
function renderStats() {
  document.getElementById('stat-total').textContent  = _allTasks.length;
  document.getElementById('stat-todo').textContent   = _allTasks.filter(t => t.status === 'a_fazer').length;
  document.getElementById('stat-doing').textContent  = _allTasks.filter(t => t.status === 'fazendo').length;
  document.getElementById('stat-done').textContent   = _allTasks.filter(t => t.status === 'concluido').length;
}

// -------------------------------------------------------
// Renderização do board
// -------------------------------------------------------
function renderBoard() {
  const tasks = filteredTasks();
  Object.entries(COLUMNS).forEach(([status, col]) => {
    const colTasks = tasks.filter(t => t.status === status);
    const container = document.getElementById(col.el);

    // contador
    container.querySelector('.col-count').textContent = colTasks.length;

    // cards
    const cardsEl = container.querySelector('.kanban-cards');
    cardsEl.innerHTML = '';

    if (!colTasks.length) {
      cardsEl.innerHTML = `
        <div class="empty-col">
          <span>-- empty --</span>
        </div>`;
      return;
    }

    colTasks.forEach(task => cardsEl.appendChild(buildCard(task, col)));
  });
}

// -------------------------------------------------------
// Construção de um card
// -------------------------------------------------------
function buildCard(task, col) {
  const div = document.createElement('div');
  div.className = 'task-card';
  div.dataset.id = task.id;

  const date = new Date(task.created_at).toLocaleDateString('pt-BR');
  const initials = (task.user_name || '?').split(' ').map(w => w[0]).slice(0, 2).join('');
  const priorityLabels = { baixa: 'Baixa', media: 'Média', alta: 'Alta' };

  div.innerHTML = `
    <div class="card-top">
      <p class="card-desc">${escHtml(task.description)}</p>
      <span class="card-id">${task.id}</span>
    </div>
    <div class="card-meta">
      <span class="badge badge-sector">${escHtml(task.sector)}</span>
      <span class="badge badge-${task.priority}">[${task.priority}]</span>
    </div>
    <div class="card-user">
      <div class="avatar">${initials}</div>
      <span>${escHtml(task.user_name)}</span>
      <span class="card-date">${date}</span>
    </div>
    <div class="card-actions">
      ${col.next ? `<button class="btn btn-sm move-btn" onclick="moveTask(${task.id},'${col.next}')">$ ${col.nextLabel}</button>` : ''}
      <button class="btn btn-sm btn-outline" onclick="editTask(${task.id})">edit</button>
      <button class="btn btn-sm btn-danger"  onclick="confirmDeleteTask(${task.id})">rm</button>
    </div>`;
  return div;
}

// -------------------------------------------------------
// Ações dos cards
// -------------------------------------------------------
async function moveTask(id, newStatus) {
  try {
    // Glitch flash no card antes de mover para concluído
    if (newStatus === 'concluido') {
      const card = document.querySelector(`.task-card[data-id='${id}']`);
      if (card) {
        card.classList.add('card-glitch-done');
        await new Promise(r => setTimeout(r, 260));
        card.classList.remove('card-glitch-done');
      }
    }
    await API.updateTask({ id, status: newStatus });
    showToast('Status atualizado!', 'success');
    await refreshAll();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function editTask(id) {
  try {
    const task = _allTasks.find(t => t.id === id) || await API.getTask(id);
    await openTaskModal(task);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function confirmDeleteTask(id) {
  openConfirm('Deseja excluir esta tarefa? Esta ação não pode ser desfeita.', async () => {
    await API.deleteTask(id);
    showToast('Tarefa excluída.', 'success');
    await refreshAll();
  });
}

// -------------------------------------------------------
// Utilitário anti-XSS
// -------------------------------------------------------
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// -------------------------------------------------------
// Glitch FX — Logo hover
// -------------------------------------------------------
function initGlitchLogo() {
  const brand = document.getElementById('logo-brand');
  if (!brand) return;
  brand.addEventListener('mouseenter', () => {
    const h1 = brand.querySelector('h1');
    if (!h1) return;
    h1.classList.add('glitch-active');
    setTimeout(() => h1.classList.remove('glitch-active'), 240);
  });
}

// -------------------------------------------------------
// Bootstrap
// -------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initKanban();
  initGlitchLogo();
});
