// ============================================================
// Demo pubblica di Samba User Manager.
// Sostituisce il server: ogni chiamata a /api/ riceve qui una risposta
// inventata e non lascia mai il browser. Utenti, cartelle e UID sono finti.
// Le modifiche restano in questa scheda, finche' non si ricomincia.
// ============================================================
(function () {
  const PREVIEW = document.documentElement.classList.contains('anteprima');
  const KEY = PREVIEW ? 'samba-anteprima' : 'samba-demo';
  const ADMIN = 'admin';
  const FOLDERS = ['Backup PC', 'Documenti', 'Documenti/Casa', 'Documenti/Fatture', 'Documenti/Fatture/2025', 'Documenti/Fatture/2026', 'Film',
    'Foto', 'Foto/2025', 'Foto/2026', 'Foto/2026/Estate', 'Musica', 'Musica/Rock', 'Musica/Classica', 'Scambio'];
  const pad = n => String(n).padStart(2, '0');
  const day = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ago = min => new Date(Date.now() - min * 60000);
  const stamp = d => `${day(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  const grant = (path, level, recursive = true) => ({ path, recursive, can_read: level !== 'drop' && level !== 'none', can_write: level === 'write' || level === 'drop', can_delete: level === 'write' || level === 'drop' });

  function seed() {
    const end = new Date(); end.setDate(end.getDate() + 5);
    const user = (username, uid, grants, more) => ({ username, uid, grants, expiry_date: null, suspended: false, notes: null, ...more });
    const log = (min, action, target, details = '', who = ADMIN) => ({ timestamp: stamp(ago(min)), admin_username: who, action, target, details });
    return {
      start: Date.now(), nextUid: 30038, kicked: {},
      users: [
        user('anna', 30033, ['Backup PC', 'Documenti', 'Film', 'Foto', 'Musica', 'Scambio'].map(p => grant(p, 'write'))),
        user('giulia', 30035, [grant('Film', 'read'), grant('Musica', 'read'), grant('Scambio', 'write')], { notes: 'Accesso per le vacanze', expiry_date: `${day(end)}T18:00` }),
        user('marco', 30034, [grant('Documenti', 'read'), grant('Documenti/Fatture', 'none'), grant('Film', 'read'), grant('Foto', 'read'), grant('Scambio', 'write')]),
        user('ospite', 30036, [grant('Scambio', 'read')], { suspended: true }),
        user('scanner', 30037, [grant('Scambio', 'drop')], { notes: 'Stampante in studio' }),
      ],
      // Dove il disco non coincide con quanto impostato: qui qualcuno ha cambiato il permesso a mano.
      drift: [{ username: 'marco', path: 'Foto' }],
      log: [
        log(4, 'login', ADMIN),
        log(95, 'set-permission', 'scanner', 'path=Scambio r=False w=True d=True recursive=True'),
        log(97, 'set-notes', 'scanner'),
        log(98, 'create-user', 'scanner', 'expiry=None'),
        log(1500, 'suspend-user', 'ospite'),
        log(1530, 'set-expiry', 'giulia', `expiry=${day(end)}T18:00`),
        log(1535, 'clone-user', 'giulia', 'da=ospite expiry=None permessi_copiati=1'),
        log(4400, 'set-permission', 'marco', 'path=Documenti/Fatture r=False w=False d=False recursive=True'),
        log(4402, 'set-permission', 'marco', 'path=Documenti r=True w=False d=False recursive=True'),
        log(4410, 'reset-password', 'marco'),
        log(5900, 'auto-suspend-expired', 'ospite', 'Account scaduto: sospeso automaticamente', 'system'),
      ],
    };
  }

  let S = null;
  try { S = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { /* si riparte da capo */ }
  if (!S || (PREVIEW && document.body.dataset.page === 'users')) S = seed();
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* resta in memoria */ } };
  save();

  class ApiError extends Error { constructor(status, detail) { super(detail); this.status = status; } }
  const log = (action, target, details = '') => S.log.unshift({ timestamp: stamp(new Date()), admin_username: ADMIN, action, target, details });
  const find = name => { const u = S.users.find(x => x.username === name); if (!u) throw new ApiError(404, 'Utente non trovato.'); return u; };
  const folder = path => { if (path && !FOLDERS.includes(path)) throw new ApiError(400, "La cartella non esiste piu'."); return path; };
  const under = (path, top) => path === top || top === '' || path.startsWith(top + '/');
  const parents = path => { const p = path.split('/'); return p.slice(1).map((_, i) => p.slice(0, i + 1).join('/')); };
  const expired = u => !!u.expiry_date && new Date(u.expiry_date) <= new Date();

  // ── Permessi ───────────────────────────────────────────────
  const bits = g => ({ read: g.can_read, write: g.can_write, delete: g.can_delete });
  function effective(u, path) {
    const own = u.grants.find(g => g.path === path);
    if (own) return { ...bits(own), inherited_from: null };
    const above = [...(path ? [''] : []), ...parents(path)].reverse();
    for (const p of above) {
      const g = u.grants.find(x => x.path === p && x.recursive);
      if (g) return { ...bits(g), inherited_from: p };
    }
    return { read: false, write: false, delete: false, inherited_from: null };
  }
  const NONE = { read: false, write: false };
  function compare(u, path) {
    const perm = effective(u, path), expected = u.suspended ? NONE : { read: perm.read, write: perm.write || perm.delete };
    const own = p => { const e = effective(u, p); return u.suspended || S.drift.some(d => d.username === u.username && under(p, d.path)) ? NONE : { read: e.read, write: e.write || e.delete }; };
    const actual = own(path), closed = parents(path).find(p => { const a = own(p); return !a.read && !a.write; });
    return { username: u.username, uid: u.uid, suspended: u.suspended, expected, actual, inherited_from: perm.inherited_from, is_owner: false,
      matches: expected.read === actual.read && expected.write === actual.write, blocked_at: (actual.read || actual.write) && closed ? closed : null };
  }
  const sorted = () => [...S.users].sort((a, b) => a.username < b.username ? -1 : 1);
  const children = path => FOLDERS.filter(f => path ? f.startsWith(path + '/') && !f.slice(path.length + 1).includes('/') : !f.includes('/')).sort();

  // ── Connessioni: anna resta, gli altri vanno e vengono ─────
  const SEATS = [
    { username: 'anna', machine: 'portatile-anna', protocol: 'SMB3_11', encrypted: true, on: () => true, from: () => S.start - 7560000 },
    { username: 'giulia', machine: 'tablet-salotto', protocol: 'SMB3_02', encrypted: false, every: 24000, share: 13000, shift: 4000 },
    { username: 'marco', machine: 'pc-studio', protocol: 'SMB3_11', encrypted: true, every: 70000, share: 32000, shift: 45000 },
  ];
  function live() {
    const t = Date.now() - S.start;
    return SEATS.filter(s => {
      const u = S.users.find(x => x.username === s.username);
      if (!u || u.suspended || expired(u) || Date.now() - (S.kicked[s.username] || 0) < 20000) return false;
      return s.on ? s.on() : (t + s.every - s.shift) % s.every < s.share;
    }).map(s => ({ username: s.username, machine: s.machine, shares: ['Dati'], protocol: s.protocol, encrypted: s.encrypted,
      since: new Date(s.from ? s.from() : Date.now() - (t + s.every - s.shift) % s.every).toISOString() }));
  }

  // ── Risposte ───────────────────────────────────────────────
  const NAME = /^[a-z][a-z0-9_-]{1,31}$/;
  function add(name, b, extra) {
    if (!NAME.test(name)) throw new ApiError(400, 'Username non valido (minuscolo, 2-32 caratteri, lettere/numeri/-/_).');
    if ((b.password || '').length < 8) throw new ApiError(400, 'La password deve avere almeno 8 caratteri.');
    if (S.users.some(u => u.username === name)) throw new ApiError(409, "Utente gia' esistente.");
    S.users.push({ username: name, uid: S.nextUid++, grants: [], expiry_date: b.infinite ? null : b.expiry_date || null, suspended: false, notes: null, ...extra });
  }
  const py = v => v ? 'True' : 'False';
  const clearDrift = (name, path) => { S.drift = S.drift.filter(d => d.username !== name || !under(d.path, path)); };
  const audit = q => { q = (q || '').trim().toLowerCase(); return S.log.filter(e => !q || [e.target, e.details, e.action, e.admin_username].some(v => v.toLowerCase().includes(q))); };

  const ROUTES = [
    ['GET', /^users$/, () => ({ users: sorted().map(u => ({ ...u, grants: u.grants.length, expired: expired(u) })) })],
    ['POST', /^users$/, (m, q, b) => { add(b.username, b); log('create-user', b.username, `expiry=${b.expiry_date || 'None'}`); return { ok: true }; }],
    ['DELETE', /^users\/([^/]+)$/, m => { find(m[1]); S.users = S.users.filter(u => u.username !== m[1]); clearDrift(m[1], ''); log('delete-user', m[1]); return { ok: true }; }],
    ['POST', /^users\/([^/]+)\/suspend$/, m => { find(m[1]).suspended = true; log('suspend-user', m[1]); return { ok: true }; }],
    ['POST', /^users\/([^/]+)\/resume$/, m => { find(m[1]).suspended = false; log('resume-user', m[1]); return { ok: true }; }],
    ['POST', /^users\/([^/]+)\/reset-password$/, m => { find(m[1]); log('reset-password', m[1]); return { ok: true }; }],
    ['POST', /^users\/([^/]+)\/expiry$/, (m, q, b) => { find(m[1]).expiry_date = b.infinite ? null : b.expiry_date; log('set-expiry', m[1], `expiry=${b.expiry_date || 'None'}`); return { ok: true }; }],
    ['POST', /^users\/([^/]+)\/notes$/, (m, q, b) => { find(m[1]).notes = (b.notes || '').trim() || null; log('set-notes', m[1]); return { ok: true }; }],
    ['POST', /^users\/([^/]+)\/clone$/, (m, q, b) => {
      const src = find(m[1]); add(b.new_username, b, { grants: src.grants.map(g => ({ ...g })) });
      log('clone-user', b.new_username, `da=${src.username} expiry=${b.expiry_date || 'None'} permessi_copiati=${src.grants.length}`);
      return { ok: true, copied_permissions: src.grants.length };
    }],
    ['GET', /^tree$/, (m, q) => {
      const path = folder(q.get('path') || ''), u = q.get('user') ? find(q.get('user')) : null;
      return { path, children: children(path).map(p => ({ name: p.split('/').pop(), path: p, has_children: children(p).length > 0, ...(u ? { perm: effective(u, p) } : {}) })) };
    }],
    ['GET', /^tree\/descendants$/, (m, q) => { const p = folder(q.get('path') || ''); return { path: p, descendants: FOLDERS.filter(f => f !== p && under(f, p)) }; }],
    ['GET', /^permissions\/([^/]+)$/, (m, q) => effective(find(m[1]), folder(q.get('path') || ''))],
    ['GET', /^permissions\/([^/]+)\/all$/, m => ({ assignments: [...find(m[1]).grants].sort((a, b) => a.path < b.path ? -1 : 1) })],
    ['POST', /^permissions\/([^/]+)$/, (m, q, b) => {
      const u = find(m[1]), path = folder(b.path);
      u.grants = u.grants.filter(g => b.recursive ? !under(g.path, path) : g.path !== path);
      u.grants.push({ path, recursive: !!b.recursive, can_read: !!b.read, can_write: !!b.write, can_delete: !!b.delete });
      clearDrift(u.username, path);
      log('set-permission', u.username, `path=${path} r=${py(b.read)} w=${py(b.write)} d=${py(b.delete)} recursive=${py(b.recursive)}`);
      return { ok: true };
    }],
    ['POST', /^permissions\/([^/]+)\/reset-inherit$/, (m, q, b) => {
      const u = find(m[1]); u.grants = u.grants.filter(g => !under(g.path, b.path)); clearDrift(u.username, b.path);
      log('reset-inherit-permission', u.username, `path=${b.path} recursive=${py(b.recursive)}`); return { ok: true };
    }],
    ['POST', /^permissions\/([^/]+)\/revoke-all$/, m => { find(m[1]).grants = []; clearDrift(m[1], ''); log('revoke-all-permissions', m[1]); return { ok: true }; }],
    ['GET', /^folders\/matrix$/, () => ({
      users: sorted().map(u => ({ username: u.username, suspended: u.suspended })),
      folders: children('').map(p => ({ name: p, path: p, cells: Object.fromEntries(S.users.map(u => { const c = compare(u, p); return [u.username, { ...c.actual, matches: c.matches }]; })) })),
    })],
    ['GET', /^folders\/access$/, (m, q) => {
      const path = folder(q.get('path') || '');
      return { path, users: sorted().map(u => compare(u, path)), everyone: NONE, foreign: path === 'Foto' ? [{ uid: 4242, name: null, perm: 'r-x', kind: 'orphan' }] : [] };
    }],
    ['GET', /^sessions$/, () => ({ available: true, sessions: live() })],
    ['POST', /^sessions\/([^/]+)\/disconnect$/, m => { find(m[1]); S.kicked[m[1]] = Date.now(); log('disconnect-user', m[1]); return { ok: true }; }],
    ['GET', /^system\/acl-check$/, () => {
      const rows = S.users.filter(u => !u.suspended).flatMap(u => u.grants.map(g => ({ kind: 'mismatch', path: g.path, ...compare(u, g.path) })));
      return { checked: rows.length, folders: new Set(rows.map(r => r.path)).size, problems: rows.filter(r => !r.matches) };
    }],
    ['GET', /^system\/default-password$/, () => ({ in_use: false })],
    ['GET', /^system\/smbconf-status$/, () => ({ exists: true, section_missing: false, force_user_present: false, valid_users_line: 'valid users = @sambashare', zfs_warning: null })],
    ['GET', /^audit$/, (m, q) => ({ entries: audit(q.get('q')).slice(0, 300) })],
  ];

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, opt = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (!url.pathname.startsWith('/api/')) return realFetch(input, opt);
    const path = decodeURIComponent(url.pathname.slice(5)), method = opt.method || 'GET';
    let status = 200, body;
    try {
      const hit = ROUTES.map(([verb, re, fn]) => verb === method && re.exec(path) ? () => fn(re.exec(path), url.searchParams, opt.body ? JSON.parse(opt.body) : {}) : null).find(Boolean);
      if (!hit) throw new ApiError(404, 'Non disponibile nella demo.');
      body = hit();
      if (method !== 'GET') save();
    } catch (e) { status = e.status || 500; body = { detail: e.message }; }
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  };

  // ── Barra della demo e CSV ─────────────────────────────────
  document.getElementById('demo-reset').addEventListener('click', () => {
    try { sessionStorage.removeItem(KEY); } catch (e) { /* niente da togliere */ }
    location.href = '/samba/';
  });
  const csv = document.getElementById('export');
  if (csv) csv.addEventListener('click', e => {
    e.preventDefault();
    const cell = v => `"${String(v).replace(/"/g, '""')}"`, q = document.getElementById('search').value;
    const rows = [['data', 'amministratore', 'azione', 'utente', 'dettagli'], ...audit(q).map(r => [r.timestamp, r.admin_username, r.action, r.target, r.details])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv' }));
    a.download = 'registro-samba-demo.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
})();
