'use strict';

/* Un indirizzo o una cartella letti da un file, pronti per api/backup.php. */

const isLocalHost = (host) => /^(10|127|192\.168|169\.254|172\.(1[6-9]|2\d|3[01])|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7]))\./.test(host)
  || !host.includes('.') || /\.(local|lan|home|internal|arpa)$/i.test(host);

/* Preferiti di un browser: il primo livello di cartelle diventa la categoria,
   il secondo la cartella; quelle più interne si appiattiscono nella seconda. */
function parseBookmarks(text) {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  const root = doc.querySelector('dl');
  if (!root) return null;
  const items = [];
  const categories = [];
  let skipped = 0;

  function link(a) {
    const href = (a.getAttribute('href') || '').trim();
    const u = parseLink(href);
    if (!u || !/^https?:$/.test(u.protocol) || href.length > 512) { skipped += 1; return null; }
    const internal = isLocalHost(u.hostname);
    return {
      kind: 'link',
      name: (a.textContent.trim() || u.hostname).slice(0, 120),
      url: href,   // com'è scritto: normalizzarlo toglierebbe la porta 80
      location: internal ? 'internal' : 'external',
      // Centinaia di preferiti da contattare ogni minuto non servono a nessuno.
      check_status: internal,
    };
  }

  function walk(dl, category, bucket) {
    for (const node of dl.children) {
      if (node.tagName !== 'DT') {
        // Il parser può annidare gli elementi dentro i <p> del formato.
        if (node.tagName === 'P') walk(node, category, bucket);
        continue;
      }
      const a = node.querySelector(':scope > a');
      const h = node.querySelector(':scope > h3');
      const sub = node.querySelector(':scope > dl') || (node.nextElementSibling?.tagName === 'DL' ? node.nextElementSibling : null);
      if (a) {
        const item = link(a);
        if (item && bucket) bucket.push(item);
        else if (item) items.push({ ...item, category });
      }
      if (!h || !sub) continue;
      const name = h.textContent.trim().slice(0, 80) || 'Senza nome';
      if (h.hasAttribute('personal_toolbar_folder') || h.hasAttribute('unfiled_bookmarks_folder')) {
        walk(sub, category, bucket);       // barra dei preferiti: contenitore, non categoria
      } else if (category === null) {
        if (!categories.includes(name)) categories.push(name);
        walk(sub, name, null);
      } else if (!bucket) {
        const kids = [];
        walk(sub, category, kids);
        // Una cartella sta tra gli interni o tra gli esterni: si divide se serve.
        for (const loc of ['internal', 'external']) {
          const children = kids.filter((k) => k.location === loc);
          if (children.length) items.push({ kind: 'folder', name, category, location: loc, children });
        }
      } else {
        walk(sub, category, bucket);
      }
    }
  }
  walk(root, null, null);
  return { data: { format: 'homelab-address-manager', version: 1, categories, items }, skipped };
}

/* Finestra "Importa ed esporta": un albero categoria > cartella > indirizzo con le caselle. */
function transferDialog(current, reload) {
  const dialog = $('#tr-dialog');
  const form = $('#tr-form');
  const f = form.elements;
  const tree = $('#tr-tree');
  const input = $('#tr-input');
  const go = $('#tr-go');
  let nodes = [];      // elementi dell'albero; data-i è l'indice qui
  let file = null;     // contenuto del file da importare
  const importing = () => f.op.value === 'import';
  const linkOf = (s) => s.link || (s.url ? (/^https?:\/\//i.test(s.url) ? s.url : `http://${s.url}`) : `${s.scheme || 'http'}://${s.ip}${s.port ? `:${s.port}` : ''}`);
  // Stessa regola di service_key() in lib/services.php.
  const keyOf = (s) => `${String(s.name).trim().toLowerCase()}|${s.kind === 'folder' ? `folder|${s.location}` : linkOf(s).replace(/\/+$/, '')}`;

  function error(message) {
    $('.form-error', form).textContent = message || '';
    $('.form-error', form).hidden = !message;
  }

  function row(node, cls = '') {
    nodes.push(node);
    return `<label class="${node.known ? 'is-known' : ''}"><input type="checkbox" data-i="${nodes.length - 1}" class="${cls}" ${node.known ? 'disabled' : 'checked'}>
      <span>${esc(node.label)}</span>${node.note ? `<small>${esc(node.note)}</small>` : ''}</label>`;
  }

  // items: [{..., children}]; known: chiavi già presenti (solo importando)
  function draw(items, categories, known) {
    nodes = [];
    const names = [...new Set([...categories, ...items.map(catOf).filter(Boolean)]), ''];
    const leaf = (s) => {
      const have = known?.has(keyOf(s));
      return row({ s, label: s.name, note: have ? 'già presente' : linkOf(s).replace(/^https?:\/\//, ''), known: have });
    };
    tree.innerHTML = names.map((name) => {
      const own = items.filter((s) => catOf(s) === name);
      if (!own.length) return '';
      const body = own.map((s) => {
        if (s.kind !== 'folder') return leaf(s);
        const kids = s.children || [];
        const have = !kids.length && known?.has(keyOf(s));
        return `<div>${row({ s: kids.length ? null : s, label: s.name, note: have ? 'già presente' : `cartella, ${plural(kids.length, 'indirizzo', 'indirizzi')}`, known: have }, 'is-group')}
          <div class="tr-kids">${kids.map(leaf).join('')}</div></div>`;
      }).join('');
      return `<div class="tr-cat">${row({ s: null, label: name || 'Senza categoria' }, 'is-group')}<div class="tr-kids">${body}</div></div>`;
    }).join('');
    sync();
  }

  const boxes = (root) => [...root.querySelectorAll('input[data-i]')];
  const leaves = () => boxes(tree).filter((b) => nodes[b.dataset.i].s && !b.disabled);

  // Le caselle dei gruppi seguono il contenuto; poi conteggio e pulsante.
  function sync() {
    for (const group of [...tree.querySelectorAll('.is-group')].reverse()) {
      const kids = boxes(group.closest('label').nextElementSibling || group.closest('label')).filter((b) => nodes[b.dataset.i].s && b !== group);
      if (!kids.length) continue;
      const free = kids.filter((b) => !b.disabled);
      const on = free.filter((b) => b.checked).length;
      group.disabled = !free.length;
      group.checked = on > 0 && on === free.length;
      group.indeterminate = on > 0 && on < free.length;
    }
    const total = leaves();
    const on = total.filter((b) => b.checked).length;
    const all = $('#tr-all');
    all.checked = on > 0 && on === total.length;
    all.indeterminate = on > 0 && on < total.length;
    all.disabled = !total.length;
    $('#tr-count').textContent = total.length ? `${on} di ${total.length} selezionati` : 'Niente di nuovo da importare';
    go.disabled = !on;
  }

  function hint() {
    $('#tr-hint').textContent = importing()
      ? 'Aggiunge gli elementi scelti. Non modifica e non elimina quello che c\'è già.'
      : f.format.value === 'html' ? 'Contiene solo nomi e link, divisi per categoria e cartella: si importa in qualsiasi browser.'
        : 'Conserva anche icone, visibilità e descrizioni. Si può importare di nuovo da qui.';
  }

  function show(only) {
    error();
    const imp = importing();
    $('#tr-file').hidden = !imp;
    $('#tr-format').hidden = imp;
    $('#tr-tools').hidden = $('#tr-tree').hidden = $('#tr-hint').hidden = imp && !file;
    $('#tr-private').hidden = !imp || !file;
    go.textContent = imp ? 'Importa' : 'Scarica';
    hint();
    if (imp && !file) { tree.innerHTML = ''; go.disabled = true; return; }

    const { all, cats } = current();
    if (imp) {
      draw(file.items, file.categories, new Set(all.map(keyOf)));
      return;
    }
    const items = all.filter((s) => s.parent_id === null)
      .map((s) => (s.kind === 'folder' ? { ...s, children: all.filter((k) => k.parent_id === s.id) } : s));
    draw(items, cats.map((c) => c.name));
    if (!all.length) $('#tr-count').textContent = 'Niente da esportare';
    if (only) {
      leaves().forEach((b) => { const { s } = nodes[b.dataset.i]; b.checked = s.id === only || s.parent_id === only; });
      sync();
      tree.querySelector('input:checked')?.scrollIntoView({ block: 'center' });
    }
  }

  tree.addEventListener('change', (e) => {
    if (e.target.classList.contains('is-group')) {
      const kids = e.target.closest('label').nextElementSibling;
      if (kids) boxes(kids).forEach((b) => { if (!b.disabled) b.checked = e.target.checked; });
    }
    sync();
  });
  $('#tr-all').addEventListener('change', (e) => { leaves().forEach((b) => { b.checked = e.target.checked; }); sync(); });
  form.addEventListener('change', (e) => { if (e.target.name === 'op') show(); if (e.target.name === 'format') hint(); });

  $('#tr-pick').addEventListener('click', () => input.click());
  input.addEventListener('change', async () => {
    const picked = input.files[0];
    if (!picked) return;
    file = null;
    let problem = '';
    let skipped = 0;
    let bookmarks = false;
    try {
      const text = await picked.text();
      if (/^\s*[{[]/.test(text)) {
        const data = JSON.parse(text);
        if (data.format === 'homelab-address-manager' && Array.isArray(data.items)) {
          const good = (s) => s && typeof s === 'object';
          data.items = data.items.filter(good).map((s) => (Array.isArray(s.children) ? { ...s, children: s.children.filter(good) } : s));
          file = { ...data, categories: Array.isArray(data.categories) ? data.categories : [] };
        }
      } else {
        const parsed = parseBookmarks(text);
        if (parsed) { file = parsed.data; skipped = parsed.skipped; bookmarks = true; }
      }
    } catch (_) { file = null; }
    if (!file) problem = 'Questo file non è un\'esportazione di Address Manager né un file di preferiti.';
    input.value = '';
    $('#tr-name').textContent = picked.name;
    // I preferiti personali non devono finire per sbaglio nella vista pubblica.
    f.private.checked = bookmarks;
    show();
    error(problem);
    if (skipped) $('#tr-hint').textContent += ` ${plural(skipped, 'voce saltata', 'voci saltate')}: non sono pagine web o il link è troppo lungo.`;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const picked = new Set(leaves().filter((b) => b.checked).map((b) => nodes[b.dataset.i].s));
    if (!picked.size) return;
    const complete = picked.size === leaves().length;

    if (!importing()) {
      const query = new URLSearchParams({ format: f.format.value });
      if (!complete) query.set('ids', [...picked].map((s) => s.id).join(','));
      downloadBackup(query);
      dialog.close();
      return;
    }

    const mark = (s) => (f.private.checked ? { ...s, is_private: 1 } : s);
    const items = [];
    for (const s of file.items) {
      if (s.kind !== 'folder') { if (picked.has(s)) items.push(mark(s)); continue; }
      const children = (s.children || []).filter((k) => picked.has(k)).map(mark);
      if (children.length || picked.has(s)) items.push(mark({ ...s, children }));
    }
    go.disabled = true;
    try {
      const r = await api('api/backup.php', { ...file, categories: complete ? file.categories : [], items });
      file = null;
      $('#tr-name').textContent = '';
      dialog.close();
      toast(`${plural(r.added, 'elemento importato', 'elementi importati')}${r.skipped ? `, ${r.skipped} già presenti` : ''}`);
      await reload();
    } catch (err) {
      go.disabled = false;
      error(err.message);
    }
  });

  return {
    open(op, only) {
      file = null;
      form.reset();
      $('#tr-name').textContent = '';
      f.op.value = op;
      dialog.showModal();
      $('input[name="op"]:checked', form).focus();
      show(only ? Number(only) : null);
    },
  };
}
