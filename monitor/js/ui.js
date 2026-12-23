function setHTML(el, html) {
  if (!el) return;
  const next = document.createElement(el.tagName);
  next.innerHTML = html;
  _morphKids(el, next);
}

function _morphKids(cur, next) {
  const want = Array.from(next.childNodes);
  want.forEach((n, i) => {
    const c = cur.childNodes[i];
    if (!c) { cur.appendChild(n); return; }
    const same = c.nodeType === n.nodeType && c.nodeName === n.nodeName
      && (c.nodeType !== 1 || (c.id === n.id && c.getAttribute('data-key') === n.getAttribute('data-key')));
    if (!same) { c.replaceWith(n); return; }
    if (c.nodeType !== 1) { if (c.data !== n.data) c.data = n.data; return; }
    _morphAttrs(c, n);
    _morphKids(c, n);
  });
  while (cur.childNodes.length > want.length) cur.lastChild.remove();
}

function _morphAttrs(c, n) {
  for (const a of Array.from(n.attributes)) {
    if (c.getAttribute(a.name) === a.value) continue;
    c.setAttribute(a.name, a.value);
    if (a.name === 'selected') c.selected = true;
  }
  for (const a of Array.from(c.attributes)) {
    if (!n.hasAttribute(a.name)) c.removeAttribute(a.name);
  }
}

function toggleTheme() {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('hl-theme', root.dataset.theme); } catch (e) { /* navigazione privata */ }
  if (currentPage === 'settings') return;
  Object.values(charts).forEach(ch => ch.destroy());
  charts = {};
  clearTimeout(pollTimer);
  loadPage(currentPage);
}

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function fmtNum(v, dec = 0) {
  if (v === null || v === undefined || isNaN(v)) return '\u2013';
  return Number(v).toLocaleString('it-IT', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}

let _toastSeq = 0;

function _ensureToastContainer() {
  let c = document.getElementById('toast-container');
  if (!c) {
    c = document.createElement('div');
    c.id = 'toast-container';
    c.className = 'toast-container';
    document.body.appendChild(c);
  }
  return c;
}

function showToast(message, type = 'info', opts = {}) {
  const container = _ensureToastContainer();
  const id = 'toast-' + (++_toastSeq);
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.id = id;
  el.innerHTML = `
    <span class="toast-icon">${_toastIcon(type)}</span>
    <div class="toast-body">
      <div class="toast-msg">${escHtml(message)}</div>
      ${opts.detail ? `<div class="toast-detail">${escHtml(opts.detail)}</div>` : ''}
    </div>
    <button class="toast-close" onclick="dismissToast('${id}')">&times;</button>
  `;
  container.appendChild(el);
  const duration = opts.duration ?? (type === 'danger' ? 8000 : 4500);
  if (duration > 0) setTimeout(() => dismissToast(id), duration);
  return id;
}

function dismissToast(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('toast-fade-out');
  setTimeout(() => el.remove(), 300);
}

function showTaskToast(message) {
  const container = _ensureToastContainer();
  const id = 'toast-' + (++_toastSeq);
  const el = document.createElement('div');
  el.className = 'toast info';
  el.id = id;
  el.innerHTML = `
    <span class="toast-spinner"></span>
    <div class="toast-body">
      <div class="toast-msg" data-role="msg">${escHtml(message)}</div>
      <div class="toast-detail" data-role="detail"></div>
    </div>
  `;
  container.appendChild(el);
  return id;
}

function updateTaskToast(id, message, detail = '') {
  const el = document.getElementById(id);
  if (!el) return;
  const msgEl = el.querySelector('[data-role="msg"]');
  const detEl = el.querySelector('[data-role="detail"]');
  if (msgEl) msgEl.textContent = message;
  if (detEl) detEl.textContent = detail;
}

function finishTaskToast(id, success, message, detail = '') {
  const el = document.getElementById(id);
  if (!el) { showToast(message, success ? 'success' : 'danger', { detail }); return; }
  el.className = `toast ${success ? 'success' : 'danger'}`;
  el.innerHTML = `
    <span class="toast-icon">${_toastIcon(success ? 'success' : 'danger')}</span>
    <div class="toast-body">
      <div class="toast-msg">${escHtml(message)}</div>
      ${detail ? `<div class="toast-detail">${escHtml(detail)}</div>` : ''}
    </div>
    <button class="toast-close" onclick="dismissToast('${id}')">&times;</button>
  `;
  setTimeout(() => dismissToast(id), success ? 4500 : 9000);
}

function _toastIcon(type) {
  switch (type) {
    case 'success': return '✓';
    case 'danger':  return '✕';
    case 'warning': return '⚠';
    default:        return 'ℹ';
  }
}

function _ensureConfirmOverlay() {
  let ov = document.getElementById('confirm-overlay');
  if (!ov) {
    ov = document.createElement('div');
    ov.id = 'confirm-overlay';
    ov.className = 'confirm-overlay';
    ov.innerHTML = `
      <div class="confirm-modal">
        <div class="confirm-header">
          <span id="confirm-icon">⚠</span>
          <span id="confirm-title">Conferma</span>
        </div>
        <div class="confirm-body">
          <div class="confirm-desc" id="confirm-desc"></div>
        </div>
        <div class="confirm-footer">
          <button class="btn-secondary" id="confirm-cancel">Annulla</button>
          <button class="btn-danger" id="confirm-ok">Conferma</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => { if (e.target === ov) closeConfirm(); });
  }
  return ov;
}

function closeConfirm() {
  const ov = document.getElementById('confirm-overlay');
  if (ov) ov.classList.remove('open');
}

function confirmAction({ title = 'Conferma', description = '', confirmLabel = 'Conferma', onConfirm }) {
  const ov = _ensureConfirmOverlay();
  document.getElementById('confirm-title').textContent = title;
  document.getElementById('confirm-desc').textContent = description;
  const okBtn = document.getElementById('confirm-ok');
  okBtn.textContent = confirmLabel;
  const cancelBtn = document.getElementById('confirm-cancel');

  const newOk = okBtn.cloneNode(true);
  okBtn.parentNode.replaceChild(newOk, okBtn);
  const newCancel = cancelBtn.cloneNode(true);
  cancelBtn.parentNode.replaceChild(newCancel, cancelBtn);

  newOk.addEventListener('click', () => { closeConfirm(); if (onConfirm) onConfirm(); });
  newCancel.addEventListener('click', closeConfirm);

  ov.classList.add('open');
}

function fmtBytes(b) {
  if (b === null || b === undefined) return '–';
  if (b > 1e9) return (b / 1e9).toFixed(1) + ' GB';
  if (b > 1e6) return (b / 1e6).toFixed(1) + ' MB';
  return (b / 1e3).toFixed(0) + ' KB';
}
