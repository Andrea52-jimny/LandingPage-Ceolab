/* Utility condivise da tutte le pagine dell'app. */
'use strict';

const $ = (sel, root = document) => root.querySelector(sel);
const CSRF = $('meta[name="csrf"]')?.content || '';

async function api(url, body) {
  const opts = body === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': CSRF },
    body: JSON.stringify(body),
  };
  let res;
  try { res = await fetch(url, opts); }
  catch (_) { throw new Error('Il server non risponde. Controlla che il container sia acceso.'); }
  let data = null;
  try { data = await res.json(); } catch (_) { /* nessun corpo */ }
  if (res.status === 401) {
    location.href = 'login.php';
    throw new Error('Sessione scaduta.');
  }
  if (!res.ok || !data) throw new Error(data?.error || `Errore del server (${res.status}).`);
  return data;
}

/* Vale anche dentro gli attributi. */
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const svg = (name) => `<svg class="i" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function toast(message, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast${type === 'error' ? ' is-error' : ''}`;
  el.textContent = message;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), type === 'error' ? 8000 : 3000);
}

async function copyText(text) {
  // navigator.clipboard esiste solo in HTTPS; in LAN l'app gira spesso in HTTP.
  try {
    await navigator.clipboard.writeText(text);
  } catch (_) {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) { toast('Copia non riuscita: seleziona il testo a mano.', 'error'); return; }
  }
  toast(`Copiato: ${text}`);
}

/* ---------- Indirizzi ---------- */
const catOf = (s) => (s.category || '').trim();
const parseLink = (link) => { try { return new URL(link); } catch (_) { return null; } };
const portOf = (u) => Number(u.port) || (u.protocol === 'https:' ? 443 : 80);
const isIp = (host) => /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

/* Due indirizzi sono in conflitto se portano alla stessa pagina della stessa porta. */
function addressKey(link) {
  const u = parseLink(link);
  return u ? `${u.hostname}:${portOf(u)}${u.pathname.replace(/\/$/, '')}${u.search}${u.hash}` : null;
}

function shortAddress(s) {
  return s.url ? s.link.replace(/^https?:\/\//, '').replace(/\/$/, '') : [s.ip, s.port].filter(Boolean).join(':');
}

function matches(s, q) {
  return !q || [s.name, s.description, s.category, s.ip, s.port, s.url]
    .some((v) => v && String(v).toLowerCase().includes(q));
}

/* Nomi delle categorie nell'ordine salvato, più quelli eventualmente rimasti solo sui servizi. */
function categoryNames(cats, services) {
  return [...new Set([...cats.map((c) => c.name), ...services.map(catOf).filter(Boolean)])];
}

/* Icona: emoji, poi immagine scelta, poi favicon. I servizi esterni senza
   /favicon.ico ripiegano sul servizio di Google; se manca tutto resta il segno neutro. */
function serviceIcon(s) {
  if (s.icon) return `<span class="ico">${esc(s.icon)}</span>`;
  if (s.kind === 'folder') return `<span class="ico">${svg('folder')}</span>`;
  const neutral = s.location === 'external' ? 'globe' : 'host';
  const u = parseLink(s.link);
  const src = s.icon_url || (u && `${u.origin}/favicon.ico`);
  if (!src) return `<span class="ico">${svg(neutral)}</span>`;
  const local = !u || isIp(u.hostname) || !u.hostname.includes('.') || /\.(local|lan|home|internal|arpa)$/i.test(u.hostname);
  const next = local ? '' : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(u.hostname)}&sz=64`;
  return `<span class="ico"><img src="${esc(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-next="${esc(next)}" data-neutral="${neutral}"></span>`;
}
// L'evento 'error' delle immagini non risale: si cattura in discesa.
document.addEventListener('error', (e) => {
  const img = e.target;
  if (img.tagName !== 'IMG' || img.dataset.neutral === undefined) return;
  if (img.dataset.next) {
    img.src = img.dataset.next;
    img.dataset.next = '';
  } else {
    img.parentElement.innerHTML = svg(img.dataset.neutral);
  }
}, true);

/* ---------- Stato dei servizi ---------- */
const STATE = {
  up: () => 'risponde',
  error: (r) => `errore ${r.http_code}`,
  down: () => 'non risponde',
};
const stateText = (r) => (r && STATE[r.state] ? STATE[r.state](r) : '');
function stateDot(r) {
  if (!r) return '<i class="dot"></i>';
  const text = stateText(r) + (r.ms != null ? `, ${r.ms} ms` : '');
  return `<i class="dot is-${esc(r.state)}" role="img" aria-label="${esc(text)}" title="${esc(text)}"></i>`;
}

/* Legge lo stato subito e poi ogni minuto, solo a pagina visibile. */
function watchStatus(onChange) {
  let last = 0;
  async function check() {
    if (document.hidden || Date.now() - last < 55000) return;
    last = Date.now();
    try { onChange(await api('api/status.php')); }
    catch (_) { onChange(null); }
  }
  check();
  setInterval(check, 60000);
  document.addEventListener('visibilitychange', check);
}

/* ---------- Comandi comuni ---------- */
document.addEventListener('click', (e) => {
  const copy = e.target.closest('[data-copy]');
  if (copy) copyText(copy.dataset.copy);
  if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
  document.querySelectorAll('.menu[open]').forEach((m) => { if (!m.contains(e.target)) m.open = false; });
});
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.matches('input, textarea, select') || $('dialog[open]')) return;
  const box = $('#search, #filter');
  if (box) { e.preventDefault(); box.focus(); }
});
$('#theme-btn').addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('hl-theme', root.dataset.theme); } catch (_) { /* navigazione privata */ }
});
