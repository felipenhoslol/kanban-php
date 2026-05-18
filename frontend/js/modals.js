// ============================================================
// TaskSync Solutions — Toast notifications
// ============================================================

function showToast(msg, type = 'info') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type]}</span><span>${msg}</span>`;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ============================================================
// TaskSync Solutions — Modal de Usuários
// ============================================================

let _userEditId = null;

function openUserModal(user = null) {
  _userEditId = user ? user.id : null;
  const modal = document.getElementById('modal-user');
  const title = modal.querySelector('.modal-header h2');
  title.textContent = user ? 'Editar Usuário' : 'Novo Usuário';

  setField('u-name',   user?.name   ?? '');
  setField('u-email',  user?.email  ?? '');
  setField('u-sector', user?.sector ?? '');
  clearErrors(modal);
  modal.classList.add('open');
}

function closeUserModal() {
  document.getElementById('modal-user').classList.remove('open');
}

async function submitUserModal() {
  const modal  = document.getElementById('modal-user');
  const name   = getField('u-name').trim();
  const email  = getField('u-email').trim();
  const sector = getField('u-sector').trim();
  let valid = true;

  clearErrors(modal);
  if (!name)   { setError('u-name',   'Nome é obrigatório');  valid = false; }
  if (!email)  { setError('u-email',  'E-mail é obrigatório'); valid = false; }
  if (!sector) { setError('u-sector', 'Setor é obrigatório'); valid = false; }
  if (!valid) return;

  const btn = modal.querySelector('#btn-save-user');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Salvando…';

  try {
    if (_userEditId) {
      await API.updateUser({ id: _userEditId, name, email, sector });
      showToast('Usuário atualizado!', 'success');
    } else {
      await API.createUser({ name, email, sector });
      showToast('Usuário cadastrado!', 'success');
    }
    closeUserModal();
    await refreshAll();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = 'Salvar';
  }
}

// ============================================================
// TaskSync Solutions — Modal de Tarefas
// ============================================================

let _taskEditId = null;

async function openTaskModal(task = null) {
  _taskEditId = task ? task.id : null;
  const modal = document.getElementById('modal-task');
  const title = modal.querySelector('.modal-header h2');
  title.textContent = task ? 'Editar Tarefa' : 'Nova Tarefa';

  // Popula select de usuários
  await populateUserSelect('t-user');

  setField('t-desc',     task?.description ?? '');
  setField('t-sector',   task?.sector      ?? '');
  setField('t-priority', task?.priority    ?? 'media');
  setField('t-status',   task?.status      ?? 'a_fazer');
  if (task?.user_id) setField('t-user', task.user_id);

  clearErrors(modal);
  modal.classList.add('open');
}

function closeTaskModal() {
  document.getElementById('modal-task').classList.remove('open');
}

async function submitTaskModal() {
  const modal    = document.getElementById('modal-task');
  const userId   = getField('t-user');
  const desc     = getField('t-desc').trim();
  const sector   = getField('t-sector').trim();
  const priority = getField('t-priority');
  const status   = getField('t-status');
  let valid = true;

  clearErrors(modal);
  if (!userId)  { setError('t-user',   'Selecione um usuário'); valid = false; }
  if (!desc)    { setError('t-desc',   'Descrição é obrigatória'); valid = false; }
  if (!sector)  { setError('t-sector', 'Setor é obrigatório'); valid = false; }
  if (!valid) return;

  const btn = modal.querySelector('#btn-save-task');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> Salvando…';

  try {
    if (_taskEditId) {
      await API.updateTask({ id: _taskEditId, user_id: userId, description: desc, sector, priority, status });
      showToast('Tarefa atualizada!', 'success');
    } else {
      await API.createTask({ user_id: userId, description: desc, sector, priority });
      showToast('Tarefa criada!', 'success');
    }
    closeTaskModal();
    await refreshAll();
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.innerHTML = 'Salvar';
  }
}

// ============================================================
// Modal de confirmação de exclusão
// ============================================================

let _confirmCallback = null;

function openConfirm(msg, callback) {
  _confirmCallback = callback;
  document.getElementById('confirm-msg').textContent = msg;
  document.getElementById('modal-confirm').classList.add('open');
}

function closeConfirm() {
  document.getElementById('modal-confirm').classList.remove('open');
}

async function executeConfirm() {
  if (!_confirmCallback) return;
  const btn = document.getElementById('btn-confirm-ok');
  btn.disabled = true;
  try {
    await _confirmCallback();
  } finally {
    btn.disabled = false;
    closeConfirm();
  }
}

// ============================================================
// Helpers
// ============================================================

function getField(id) {
  return document.getElementById(id)?.value ?? '';
}

function setField(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

function setError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  const group = el.closest('.form-group');
  if (!group) return;
  group.classList.add('has-error');
  group.querySelector('.form-error').textContent = msg;
}

function clearErrors(modal) {
  modal.querySelectorAll('.form-group.has-error').forEach(g => g.classList.remove('has-error'));
}

async function populateUserSelect(selectId) {
  const sel = document.getElementById(selectId);
  const current = sel.value;
  sel.innerHTML = '<option value="">— Selecione o usuário —</option>';
  try {
    const users = await API.getUsers();
    users.forEach(u => {
      const opt = document.createElement('option');
      opt.value = u.id;
      opt.textContent = `${u.name} (${u.sector})`;
      sel.appendChild(opt);
    });
    if (current) sel.value = current;
  } catch (_) {}
}

// Fecha modal ao clicar no overlay
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) {
      overlay.classList.remove('open');
    }
  });
});
