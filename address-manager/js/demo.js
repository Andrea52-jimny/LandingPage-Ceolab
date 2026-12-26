// ============================================================
// Demo pubblica di HomeLab Address Manager.
// Sostituisce il server: ogni chiamata ad api/ riceve qui una risposta
// inventata e non lascia mai il browser. Nomi e indirizzi sono finti.
// Le modifiche restano in questa scheda, finche' non si ricomincia.
// ============================================================
(function () {
  const PREVIEW = document.documentElement.classList.contains('anteprima');
  const KEY = PREVIEW ? 'indirizzi-anteprima' : 'indirizzi-demo';
  const FORMAT = 'homelab-address-manager';

  function seed() {
    const rows = [];
    const add = (name, icon, category, address, more = {}) => {
      const [ip, port] = address.split(':');
      const url = address.includes('/') ? address : null;
      rows.push({
        id: rows.length + 1, kind: 'link', parent_id: null, name, description: '', icon, icon_url: null, category,
        ip: url ? null : ip, port: url || !port ? null : Number(port), url, scheme: 'http',
        location: url ? 'external' : 'internal', is_private: false, is_pinned: false, check_status: true, ...more,
      });
      return rows.length;
    };
    add('Proxmox', '🖥️', 'Infrastruttura', '192.168.1.10:8006', { scheme: 'https', is_pinned: true, description: 'Macchine virtuali e container' });
    add('TrueNAS', '🗄️', 'Infrastruttura', '192.168.1.20', { description: 'Dischi e copie di sicurezza' });
    add('Router', '📶', 'Infrastruttura', '192.168.1.1', { is_private: true });
    add('Pi-hole', '🛡️', 'Infrastruttura', '192.168.1.53:80', { description: 'Blocca la pubblicità in rete' });
    add('Jellyfin', '🎬', 'Media', '192.168.1.31:8096', { is_pinned: true, description: 'Film e serie' });
    add('Immich', '📷', 'Media', '192.168.1.32:2283', { description: 'Foto di famiglia' });
    add('Audiolibri', '🎧', 'Media', '192.168.1.33:13378');
    const books = add('Libri', '📚', 'Media', '', { kind: 'folder', ip: null });
    add('Kavita', '📖', 'Media', '192.168.1.33:5000', { parent_id: books });
    add('Calibre', '🔖', 'Media', '192.168.1.33:8083', { parent_id: books });
    add('Grafana', '📊', 'Monitoraggio', '192.168.1.40:3000');
    add('Uptime Kuma', '📈', 'Monitoraggio', '192.168.1.40:3001');
    add('Home Assistant', '🏠', 'Casa', '192.168.1.50:8123', { is_pinned: true });
    add('Password di casa', '🔑', 'Casa', '192.168.1.51:8443', { scheme: 'https', is_private: true });
    add('Archivio codice', '📦', 'Sviluppo', 'https://git.example.com/');
    add('Documentazione', '📝', 'Sviluppo', 'https://docs.example.com/');
    add('Nextcloud', '☁️', 'Cloud', 'https://cloud.example.com/', { is_pinned: true });
    add('Webmail', '📧', 'Cloud', 'https://mail.example.com/');
    add('Pannello DNS', null, null, 'https://dns.example.com/');
    return {
      next: rows.length + 1, nextCat: 7, rows,
      cats: ['Infrastruttura', 'Media', 'Monitoraggio', 'Casa', 'Sviluppo', 'Cloud'].map((name, i) => ({ id: i + 1, name })),
      view_private: 0, checks_enabled: 1,
    };
  }

  let S = null;
  try { S = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { /* si riparte da capo */ }
  if (!S || (PREVIEW && document.body.dataset.page === 'view')) S = seed();
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* resta in memoria */ } };
  save();

  // ── Regole, le stesse di lib/services.php ──────────────────
  const fail = message => { throw new Error(message); };
  const text = v => (v == null || typeof v === 'object' ? '' : String(v).trim());
  const flag = v => !!v && v !== '0' && v !== 'false';
  const link = s => (s.url ? (/^https?:\/\//i.test(s.url) ? s.url : `http://${s.url}`)
    : s.ip ? `${s.scheme}://${s.ip}${s.port ? `:${s.port}` : ''}` : '#');
  const key = s => `${s.name.toLowerCase()}|${s.kind === 'folder' ? `folder|${s.location}` : link(s).replace(/\/+$/, '')}`;
  const find = id => S.rows.find(r => r.id === Number(id));
  const folder = id => { const r = find(id); return r && r.kind === 'folder' ? r : null; };
  const catNamed = name => S.cats.find(c => c.name.toLowerCase() === name.toLowerCase());
  const ensureCat = name => { if (name && !catNamed(name)) S.cats.push({ id: S.nextCat++, name }); };
  const cats = () => S.cats.map((c, i) => ({ ...c, sort_order: i }));

  function clean(b, kind) {
    const f = kind === 'folder';
    const name = text(b.name).slice(0, 120) || fail('Il nome è obbligatorio');
    const ip = f ? '' : text(b.ip), url = f ? '' : text(b.url), port = f ? '' : text(b.port);
    if (!f && !ip && !url) fail('Serve almeno un IP oppure un URL');
    if (port && (!/^\d+$/.test(port) || port < 1 || port > 65535)) fail('Porta non valida');
    return {
      kind, name, description: text(b.description).slice(0, 500), ip: ip || null, port: port ? Number(port) : null, url: url || null,
      scheme: b.scheme === 'https' ? 'https' : 'http', icon: text(b.icon) || null, icon_url: text(b.icon_url) || null,
      category: text(b.category).slice(0, 80) || null, location: b.location === 'external' ? 'external' : 'internal',
      is_private: flag(b.is_private), is_pinned: !f && flag(b.is_pinned), check_status: f || flag(b.check_status ?? 1),
    };
  }
  function insert(data, parent) {
    ensureCat(data.category);
    const row = { id: S.next++, parent_id: parent || null, ...data };
    S.rows.push(row);
    return row.id;
  }

  const SERVICES = {
    create(b) {
      const data = clean(b, b.kind === 'folder' ? 'folder' : 'link');
      const p = data.kind === 'link' && folder(b.parent_id);
      if (p) Object.assign(data, { category: p.category, location: p.location });
      return { ok: true, id: insert(data, p && p.id) };
    },
    update(b) {
      const row = find(b.id) || fail('Elemento non trovato');
      const data = clean(b, row.kind);
      const p = row.kind === 'link' && folder(b.parent_id);
      if (p) Object.assign(data, { category: p.category, location: p.location });
      ensureCat(data.category);
      Object.assign(row, data, { parent_id: p ? p.id : null });
      if (row.kind === 'folder') S.rows.forEach(r => { if (r.parent_id === row.id) Object.assign(r, { category: row.category, location: row.location }); });
    },
    pin(b) { const row = find(b.id); if (row) row.is_pinned = flag(b.is_pinned); },
    delete(b) {
      const id = Number(b.id);
      S.rows = S.rows.filter(r => r.id !== id);
      S.rows.forEach(r => { if (r.parent_id === id) r.parent_id = null; });
    },
    reorder(b) {
      const moved = [];
      for (const it of b.items) {
        const row = find(it.id);
        if (!row) continue;
        const p = row.kind === 'link' && folder(it.parent_id);
        Object.assign(row, { category: text(it.category) || null, location: it.location, parent_id: p ? p.id : null });
        moved.push(row);
      }
      S.rows = [...moved, ...S.rows.filter(r => !moved.includes(r))];
    },
  };
  const CATEGORIES = {
    create(b) {
      const name = text(b.name).slice(0, 80) || fail('Il nome è obbligatorio');
      if (catNamed(name)) fail('Categoria già presente');
      ensureCat(name);
    },
    rename(b) {
      const cat = S.cats.find(c => c.id === b.id) || fail('Categoria non trovata');
      const same = catNamed(b.name);
      if (same && same !== cat) fail('Categoria già presente');
      S.rows.forEach(r => { if (r.category === cat.name) r.category = b.name; });
      cat.name = b.name;
    },
    delete(b) {
      const cat = S.cats.find(c => c.id === b.id) || fail('Categoria non trovata');
      S.rows.forEach(r => { if (r.category === cat.name) r.category = null; });
      S.cats = S.cats.filter(c => c !== cat);
    },
    reorder(b) { S.cats.sort((x, y) => b.ids.indexOf(x.id) - b.ids.indexOf(y.id)); },
  };

  function status() {
    if (!S.checks_enabled) return { enabled: false, status: {} };
    const out = {};
    for (const r of S.rows) {
      if (r.kind !== 'link' || !r.check_status) continue;
      out[r.id] = r.name === 'Uptime Kuma' ? { state: 'down', http_code: null, ms: null }
        : r.name === 'Webmail' ? { state: 'error', http_code: 502, ms: 84 }
          : { state: 'up', http_code: 200, ms: 3 + (r.id * 17) % 45 };
    }
    return { enabled: true, status: out };
  }

  // ── Esportazione e importazione ────────────────────────────
  function exportItems(chosen) {
    const strip = ({ id, parent_id, ...s }) => s;
    const take = s => !chosen || chosen.has(s.id);
    return S.rows.filter(s => s.parent_id === null).map(s => {
      const kids = S.rows.filter(k => k.parent_id === s.id && take(k));
      if (!take(s) && !kids.length) return null;
      return s.kind === 'folder' ? { ...strip(s), children: kids.map(strip) } : strip(s);
    }).filter(Boolean);
  }
  function bookmarks(items, names) {
    const list = l => l.map(i => (i.kind === 'folder' ? `<DT><H3>${esc(i.name)}</H3>\n<DL><p>\n${list(i.children)}</DL><p>\n`
      : `<DT><A HREF="${esc(link(i))}">${esc(i.name)}</A>\n`)).join('');
    const body = names.map(n => { const own = items.filter(i => i.category === n); return own.length ? `<DT><H3>${esc(n)}</H3>\n<DL><p>\n${list(own)}</DL><p>\n` : ''; }).join('');
    return `<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>Bookmarks</TITLE>\n<H1>Bookmarks</H1>\n<DL><p>\n${body}${list(items.filter(i => !names.includes(i.category)))}</DL><p>\n`;
  }
  window.downloadBackup = query => {
    const ids = query.get('ids'), html = query.get('format') === 'html';
    const items = exportItems(ids && new Set(ids.split(',').map(Number)));
    const names = S.cats.map(c => c.name).filter(n => !ids || items.some(i => i.category === n));
    const body = html ? bookmarks(items, names)
      : JSON.stringify({ format: FORMAT, version: 1, exported_at: new Date().toISOString(), categories: names, items }, null, 4);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: html ? 'text/html' : 'application/json' }));
    a.download = `indirizzi-demo.${html ? 'html' : 'json'}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  function importBackup(data) {
    if (data.version !== 1) fail("Backup creato da una versione più recente: aggiorna prima l'app");
    const before = JSON.stringify(S);
    const known = new Map(S.rows.map(r => [key(r), r.id]));
    let added = 0, skipped = 0;
    const put = (raw, parent) => {
      const c = clean(raw, raw.kind === 'folder' && !parent ? 'folder' : 'link');
      if (parent) Object.assign(c, { category: parent.category, location: parent.location });
      const k = key(c);
      if (known.has(k)) skipped++; else { known.set(k, insert(c, parent && parent.id)); added++; }
      return { ...c, id: known.get(k) };
    };
    try {
      data.categories.forEach(n => ensureCat(text(n).slice(0, 80)));
      for (const item of data.items) {
        const row = put(item, null);
        if (row.kind === 'folder') (item.children || []).forEach(k => put(k, row));
      }
    } catch (e) { S = JSON.parse(before); fail(`Importazione annullata. ${e.message}.`); }
    return { ok: true, added, skipped };
  }

  // ── Al posto del server ────────────────────────────────────
  const act = (group, b) => (group[b.action] || (() => fail('Azione sconosciuta')))(b);
  window.api = async (url, body) => {
    const name = url.match(/^api\/(\w+)\.php/)[1];
    let out = { ok: true };
    if (name === 'status') out = status();
    else if (name === 'services') out = body ? act(SERVICES, body) || out : { services: S.rows.map(r => ({ ...r, link: link(r) })), categories: cats(), admin: true, checks: !!S.checks_enabled };
    else if (name === 'categories') { act(CATEGORIES, body); out = { ok: true, categories: cats() }; }
    else if (name === 'backup') out = importBackup(body);
    else if (name === 'settings') {
      if (body.action === 'password') fail('Nella demo la password non si può cambiare');
      S[body.action] = body.value;
    }
    if (body) save();
    return JSON.parse(JSON.stringify(out));
  };

  // L'app cercherebbe l'icona di ogni servizio al suo indirizzo: qui sono finti,
  // e finirebbero nella rete di chi visita o a Google. Si usano solo le emoji.
  window.serviceIcon = s => `<span class="ico">${s.icon ? esc(s.icon)
    : s.icon_url ? `<img src="${esc(s.icon_url)}" alt="" referrerpolicy="no-referrer" data-next="" data-neutral="globe">`
      : svg(s.kind === 'folder' ? 'folder' : s.location === 'external' ? 'globe' : 'host')}</span>`;
  // Per lo stesso motivo i collegamenti ai servizi non si aprono.
  const block = e => {
    const a = e.target.closest('#app a[target="_blank"]');
    if (!a) return;
    e.preventDefault();
    if (e.type === 'click') toast(`Demo: qui si aprirebbe ${a.getAttribute('href')}`);
  };
  document.addEventListener('click', block);
  document.addEventListener('auxclick', block);

  document.querySelectorAll('[data-setting]').forEach(box => { box.checked = !!S[box.dataset.setting]; });
  document.querySelectorAll('[data-backup]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); downloadBackup(new URLSearchParams()); }));
  document.getElementById('demo-reset').addEventListener('click', () => {
    try { sessionStorage.removeItem(KEY); } catch (e) { /* niente da togliere */ }
    location.href = '/address-manager/';
  });

  if (PREVIEW) {
    // Dentro la home niente deve prendere il fuoco o far scorrere la pagina che la contiene.
    Element.prototype.scrollIntoView = function () {};
    HTMLElement.prototype.focus = function () {};
    HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  }
})();
