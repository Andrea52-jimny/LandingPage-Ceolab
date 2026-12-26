'use strict';
(() => {
  let all = [];        // indirizzi + cartelle
  let cats = [];       // categorie salvate [{id, name, sort_order}]

  const board = $('#board');
  const dialog = $('#svc-dialog');
  const form = $('#svc-form');
  const f = form.elements;
  const catDialog = $('#cat-dialog');
  const catNew = $('#cat-new');
  const SERVICES = 'api/services.php';

  const LOCS = [['internal', 'Interni', 'host'], ['external', 'Esterni', 'globe']];
  const NEW_CAT = '__new__';   // voce "nuova categoria" nella select
  const childrenOf = (id) => all.filter((s) => s.parent_id === id);
  const byId = (id) => all.find((s) => s.id === Number(id));

  // Emoji pronte all'uso, raggruppate per tema. Le keyword servono alla ricerca.
  const EMOJI_CATS = [
    { name: 'Sistemi & Server', items: [
      ['🖥️', 'pc computer desktop server'], ['💻', 'laptop portatile notebook'],
      ['🧑‍💻', 'sviluppatore dev developer'], ['🖨️', 'stampante printer'],
      ['⌨️', 'tastiera keyboard'], ['🖱️', 'mouse'], ['🕹️', 'joystick controller retro'],
      ['💾', 'floppy salvataggio backup'], ['💿', 'disco cd'], ['📀', 'dvd disco blu-ray'],
      ['🗄️', 'archivio nas storage cassettiera'], ['🗃️', 'archivio schedario'],
      ['🧰', 'cassetta attrezzi toolbox'], ['⚙️', 'ingranaggio impostazioni settings config'],
      ['🛠️', 'strumenti tools manutenzione'], ['🔧', 'chiave inglese wrench'], ['🔨', 'martello'],
    ] },
    { name: 'Rete & Cloud', items: [
      ['🌐', 'globo web internet rete'], ['📡', 'antenna satellite parabola'],
      ['🛰️', 'satellite'], ['📶', 'segnale wifi rete'], ['🔌', 'spina alimentazione power plug'],
      ['🔗', 'collegamento link url'], ['☁️', 'cloud nuvola'], ['🌩️', 'nuvola temporale cloud'],
      ['🚀', 'razzo veloce deploy launch'], ['📥', 'download in scarica'],
      ['📤', 'upload out carica'], ['🔀', 'shuffle proxy reindirizzamento'],
      ['🧭', 'bussola navigazione dashboard'], ['🌍', 'mondo europa web'],
    ] },
    { name: 'Sicurezza', items: [
      ['🔒', 'lucchetto chiuso sicurezza privato'], ['🔓', 'lucchetto aperto'],
      ['🔐', 'lucchetto chiave sicuro'], ['🔑', 'chiave key password'],
      ['🛡️', 'scudo protezione firewall'], ['🚨', 'allarme sirena alert'],
      ['👮', 'poliziotto guardia'], ['🕵️', 'detective spia'], ['🧱', 'muro firewall mattoni'],
      ['🦠', 'virus malware antivirus'], ['👁️', 'occhio monitoraggio watch'],
      ['🔥', 'fuoco firewall'],
    ] },
    { name: 'Media & Intrattenimento', items: [
      ['🎬', 'ciak film cinema'], ['🎞️', 'pellicola film'], ['📺', 'tv televisione'],
      ['📻', 'radio'], ['🎵', 'nota musica music'], ['🎶', 'musica note'],
      ['🎧', 'cuffie audio'], ['🎙️', 'microfono podcast'], ['🎮', 'videogioco gaming'],
      ['📷', 'fotocamera foto photo'], ['📸', 'fotocamera flash'],
      ['🖼️', 'quadro immagine galleria foto'], ['🎨', 'tavolozza arte'],
      ['📚', 'libri libreria'], ['📖', 'libro lettura'], ['🎥', 'videocamera'],
    ] },
    { name: 'Casa & Domotica', items: [
      ['🏠', 'casa home'], ['🏡', 'casa giardino'], ['💡', 'lampadina luce light'],
      ['🔦', 'torcia'], ['🌡️', 'termometro temperatura'], ['❄️', 'neve freddo clima'],
      ['🚪', 'porta door'], ['🛋️', 'divano salotto'], ['🔔', 'campanello notifica bell'],
      ['🛏️', 'letto camera'], ['🚿', 'doccia'], ['🧹', 'scopa pulizia'], ['🌿', 'pianta verde'],
    ] },
    { name: 'Cartelle & Lavoro', items: [
      ['📁', 'cartella folder gruppo'], ['📂', 'cartella aperta folder'],
      ['🗂️', 'cartelle organizer divisori'], ['📧', 'email posta mail'],
      ['✉️', 'busta lettera mail'], ['📨', 'posta in arrivo'],
      ['💬', 'chat messaggio'], ['📞', 'telefono chiamata'], ['☎️', 'telefono fisso'],
      ['📱', 'smartphone cellulare'], ['📅', 'calendario agenda'], ['📇', 'rubrica contatti'],
      ['📝', 'appunti note nota'], ['✅', 'spunta completato ok'],
      ['📊', 'grafico statistiche dashboard'], ['📈', 'grafico crescita'],
      ['📌', 'puntina pin'], ['📍', 'posizione luogo location'],
      ['🏷️', 'etichetta tag categoria'], ['🔖', 'segnalibro bookmark'],
    ] },
    { name: 'Simboli & Colori', items: [
      ['⭐', 'stella preferito'], ['✨', 'scintille brillante'], ['⚡', 'fulmine energia veloce'],
      ['🎯', 'bersaglio obiettivo target'], ['❤️', 'cuore rosso'], ['🔴', 'pallino rosso'],
      ['🟠', 'pallino arancione'], ['🟡', 'pallino giallo'], ['🟢', 'pallino verde'],
      ['🔵', 'pallino blu'], ['🟣', 'pallino viola'], ['⚫', 'pallino nero'], ['⚪', 'pallino bianco'],
      ['🐳', 'balena docker container'], ['🐧', 'pinguino linux'], ['🦊', 'volpe firefox gitlab'],
      ['🤖', 'robot bot automazione'], ['🧠', 'cervello ai intelligenza'],
      ['🔋', 'batteria energia'], ['📦', 'pacco container box'],
    ] },
  ];

  async function load() {
    const data = await api(SERVICES);
    all = data.services;
    cats = data.categories;
    render();
  }

  // Esegue una modifica e ricarica; se fallisce la griglia torna com'è sul server.
  async function run(payload, done) {
    try {
      await api(SERVICES, payload);
      if (done) toast(done);
    } catch (err) {
      toast(err.message, 'error');
    }
    try { await load(); } catch (err) { toast(err.message, 'error'); }
  }

  // ---- Griglie ----
  function actions(s) {
    const link = s.kind === 'link';
    return `<span class="adm-acts">
        <button type="button" class="icon-btn" data-edit="${s.id}" title="Modifica" aria-label="Modifica ${esc(s.name)}">${svg('edit')}</button>
        <details class="menu"><summary class="icon-btn" title="Altro" aria-label="Altre azioni per ${esc(s.name)}">${svg('more')}</summary><div>
          ${link ? `<button type="button" data-pin="${s.id}">${s.is_pinned ? "Togli dall'evidenza" : 'Metti in evidenza'}</button>
          <button type="button" data-dup="${s.id}">Duplica</button>` : ''}
          <button type="button" data-export="${s.id}">Esporta</button>
          <button type="button" class="danger" data-del="${s.id}">Elimina</button>
        </div></details>
      </span>`;
  }
  const marks = (s) => (s.is_pinned ? `<span class="lock" title="In evidenza">${svg('pin')}</span>` : '')
    + (s.is_private ? `<span class="lock" title="Solo dopo l'accesso">${svg('lock')}</span>` : '');

  function itemCard(s, canDrag) {
    return `<div class="adm-item" data-id="${s.id}" data-drag="${canDrag ? 1 : 0}">
        <span class="adm-grip">${svg('grip')}</span>
        ${serviceIcon(s)}
        <span class="tile-text"><b>${esc(s.name)}${marks(s)}</b>
          <small><a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(shortAddress(s))}</a></small></span>
        ${actions(s)}
      </div>`;
  }

  // Cartella: intestazione trascinabile + griglia interna che accetta indirizzi.
  function folderBlock(s, kids, canDrag) {
    return `<div class="adm-folder" data-id="${s.id}" data-drag="${canDrag ? 1 : 0}">
        <div class="adm-fold-head">
          <span class="adm-grip">${svg('grip')}</span>
          ${serviceIcon(s)}
          <span class="tile-text"><b>${esc(s.name)}${marks(s)}</b><small>${plural(kids.length, 'indirizzo', 'indirizzi')}</small></span>
          ${actions(s)}
        </div>
        <div class="adm-grid adm-grid-nested" data-loc="${s.location}" data-cat="${esc(catOf(s))}" data-parent="${s.id}">
          ${kids.map((k) => itemCard(k, canDrag)).join('') || '<div class="adm-drop">Trascina qui gli indirizzi</div>'}
        </div>
      </div>`;
  }

  // Una griglia = (posizione, categoria). Contiene indirizzi e cartelle.
  function section(loc, cat, q) {
    let cards = '';
    let count = 0;
    for (const node of all) {
      if (node.parent_id !== null || node.location !== loc || catOf(node) !== cat) continue;
      if (node.kind === 'folder') {
        const self = matches(node, q);
        const kids = childrenOf(node.id).filter((k) => self || matches(k, q));
        if (!self && !kids.length) continue;
        cards += folderBlock(node, kids, !q);
        count += kids.length;
      } else if (matches(node, q)) {
        cards += itemCard(node, !q);
        count += 1;
      }
    }
    if (q && !cards) return '';   // in ricerca nascondi le griglie vuote
    return `<h3 class="group-title">${esc(cat || 'Senza categoria')} <span class="count">${count}</span></h3>
      <div class="adm-grid" data-loc="${loc}" data-cat="${esc(cat)}" data-parent="">
        ${cards || '<div class="adm-drop">Trascina qui</div>'}
      </div>`;
  }

  function render() {
    const q = $('#filter').value.trim().toLowerCase();   // con un filtro attivo non si trascina
    const names = categoryNames(cats, all);
    let found = false;
    board.innerHTML = LOCS.map(([loc, label, ico]) => {
      const html = [...names, ''].map((cat) => section(loc, cat, q)).join('');
      found = found || !!html;
      return html ? `<section><h2 class="col-title">${svg(ico)} ${label}</h2>${html}</section>` : '';
    }).join('');
    $('#empty').hidden = all.length > 0 && found;
    $('#empty').textContent = all.length ? 'Nessun risultato.' : 'Ancora nessun indirizzo. Creane uno con "Nuovo indirizzo".';
  }

  // ---- Drag & drop tra griglie (sposta + cambia categoria/tipo/cartella) ----
  // Trova l'elemento davanti al quale inserire, dato il puntatore.
  function itemAfter(grid, x, y) {
    const items = [...grid.querySelectorAll(':scope > .adm-item:not(.dragging), :scope > .adm-folder:not(.dragging)')];
    for (const it of items) {
      const r = it.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      if (y < cy - r.height / 2) return it;                      // riga superiore
      if (Math.abs(y - cy) <= r.height / 2 && x < cx) return it; // stessa riga, a sinistra
    }
    return null;
  }

  // Il trascinamento usa i pointer events invece del drag&drop HTML5: il drop
  // nativo non viene accettato quando la pagina si riassesta durante il
  // trascinamento (le griglie cambiano altezza) e su touch non funziona affatto.
  const drag = { node: null, parent: null, next: null, on: false };
  let press = null;        // pressione in corso, prima della soglia di movimento
  let justDragged = false; // evita che il clic finale apra un form

  // Legge la disposizione attuale: solo le griglie di primo livello, i figli
  // prendono categoria/posizione dalla cartella in cui si trovano ora.
  function currentItems() {
    const items = [];
    for (const g of board.querySelectorAll('.adm-grid:not(.adm-grid-nested)')) {
      const loc = g.dataset.loc;
      const cat = g.dataset.cat || '';
      for (const el of g.querySelectorAll(':scope > .adm-item, :scope > .adm-folder')) {
        items.push({ id: el.dataset.id, category: cat, location: loc, parent_id: null });
        if (!el.classList.contains('adm-folder')) continue;
        const nested = el.querySelector(':scope > .adm-grid');
        if (!nested) continue;
        for (const kid of nested.querySelectorAll(':scope > .adm-item')) {
          items.push({ id: kid.dataset.id, category: cat, location: loc, parent_id: el.dataset.id });
        }
      }
    }
    return items;
  }

  // Nessuna griglia resta "vuota e invisibile" durante il trascinamento:
  // il segnaposto tiene l'altezza e resta un bersaglio valido.
  function refreshPlaceholders() {
    for (const g of board.querySelectorAll('.adm-grid')) {
      const hasNodes = g.querySelector(':scope > .adm-item, :scope > .adm-folder');
      const ph = g.querySelector(':scope > .adm-drop');
      if (!hasNodes && !ph) {
        const d = document.createElement('div');
        d.className = 'adm-drop';
        d.textContent = g.dataset.parent ? 'Trascina qui gli indirizzi' : 'Trascina qui';
        g.appendChild(d);
      } else if (hasNodes && ph) {
        ph.remove();
      }
    }
  }

  function dragBegin(node) {
    drag.node = node;
    drag.parent = node.parentElement;
    drag.next = node.nextElementSibling;
    drag.on = true;
    node.classList.add('dragging');
    document.body.classList.add('is-dragging');
  }

  function dragTo(x, y) {
    // il nodo trascinato ha pointer-events:none, quindi non intercetta se stesso
    const el = document.elementFromPoint(x, y);
    const grid = el && el.closest ? el.closest('.adm-grid') : null;
    if (!grid) return;
    // Le cartelle non si annidano: niente drop dentro un'altra cartella.
    if (drag.node.classList.contains('adm-folder') && grid.dataset.parent) return;

    board.querySelectorAll('.adm-grid.over').forEach((g) => g.classList.remove('over'));
    grid.classList.add('over');

    const after = itemAfter(grid, x, y);
    if (after && after !== drag.node) grid.insertBefore(drag.node, after);
    else if (!after && drag.node.parentElement !== grid) grid.appendChild(drag.node);
    else if (!after && grid.lastElementChild !== drag.node) grid.appendChild(drag.node);
    refreshPlaceholders();
  }

  function dragClean() {
    if (drag.node) drag.node.classList.remove('dragging');
    board.querySelectorAll('.adm-grid.over').forEach((g) => g.classList.remove('over'));
    document.body.classList.remove('is-dragging');
    drag.node = null;
    drag.parent = null;
    drag.next = null;
    drag.on = false;
  }

  // Annulla: il nodo torna dove era.
  function dragAbort() {
    if (drag.node && drag.parent) {
      if (drag.next) drag.parent.insertBefore(drag.node, drag.next);
      else drag.parent.appendChild(drag.node);
    }
    dragClean();
    refreshPlaceholders();
  }

  function autoScroll(y) {
    const edge = 90;
    if (y < edge) window.scrollBy(0, -Math.ceil((edge - y) / 4));
    else if (y > window.innerHeight - edge) window.scrollBy(0, Math.ceil((y - window.innerHeight + edge) / 4));
  }

  board.addEventListener('pointerdown', (e) => {
    if (e.button) return;                                  // solo tasto principale
    if (e.target.closest('button, a, .menu')) return;             // azioni e link restano cliccabili
    const node = e.target.closest('.adm-item, .adm-folder');
    if (!node || node.dataset.drag !== '1') return;
    // Da touch si parte dalla maniglia, così la pagina resta scorrevole.
    if (e.pointerType === 'touch' && !e.target.closest('.adm-grip')) return;
    press = { node, x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointermove', (e) => {
    if (!press) return;
    if (!drag.on) {
      // soglia: sotto i 5px è un clic, non un trascinamento
      if (Math.abs(e.clientX - press.x) < 5 && Math.abs(e.clientY - press.y) < 5) return;
      dragBegin(press.node);
    }
    e.preventDefault();
    autoScroll(e.clientY);
    dragTo(e.clientX, e.clientY);
  }, { passive: false });

  window.addEventListener('pointerup', async () => {
    const wasDragging = drag.on;
    press = null;
    if (!wasDragging) return;
    justDragged = true;
    setTimeout(() => { justDragged = false; }, 0);
    const items = currentItems();
    dragClean();
    await run({ action: 'reorder', items });
  });

  window.addEventListener('pointercancel', () => {
    press = null;
    if (drag.on) dragAbort();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drag.on) {
      press = null;
      dragAbort();
    }
  });

  // ---- Modulo indirizzo / cartella ----
  function showError(root, message) {
    const el = $('.form-error', root);
    el.textContent = message || '';
    el.hidden = !message;
  }

  function fillCategories(selected) {
    f.category.innerHTML = '<option value="">Senza categoria</option>'
      + categoryNames(cats, all).map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('')
      + `<option value="${NEW_CAT}">Nuova categoria…</option>`;
    f.category.value = selected || '';
    catNew.hidden = true;
    catNew.value = '';
  }

  function fillFolders(selected) {
    const folders = all.filter((s) => s.kind === 'folder');
    f.parent_id.innerHTML = '<option value="">Nessuna</option>'
      + folders.map((s) => `<option value="${s.id}">${esc([s.name, catOf(s)].filter(Boolean).join(' · '))}</option>`).join('');
    f.parent_id.value = selected || '';
    $('#fld-folder').hidden = f.kind.value === 'folder' || !folders.length;
  }

  // Mostra solo i campi che servono per il tipo e il modo scelti.
  function syncForm() {
    const isFolder = f.kind.value === 'folder';
    form.querySelectorAll('.fld-addr').forEach((el) => { el.hidden = isFolder; });
    if (!isFolder) {
      $('#fld-ip').hidden = f.mode.value !== 'ip';
      $('#fld-url').hidden = f.mode.value !== 'url';
    }
    // Dentro una cartella, categoria e posizione le decide la cartella.
    const inFolder = !isFolder && !!f.parent_id.value;
    $('#fld-place').hidden = inFolder;
    $('#inherit-hint').hidden = !inFolder;
    syncDuplicate();
  }

  function formLink() {
    if (f.kind.value === 'folder') return null;
    if (f.mode.value === 'url') {
      const url = f.url.value.trim();
      return url && (/^https?:\/\//i.test(url) ? url : `http://${url}`);
    }
    return f.ip.value.trim() && `${f.scheme.value}://${f.ip.value.trim()}${f.port.value ? `:${f.port.value}` : ''}`;
  }

  // Avvisa se un altro servizio usa già lo stesso indirizzo; salvare resta possibile.
  function syncDuplicate() {
    const link = formLink();
    const key = link && addressKey(link);
    const twin = key && all.find((s) => s.kind === 'link' && s.id !== Number(f.id.value) && addressKey(s.link) === key);
    $('#dup-note').hidden = !twin;
    $('#dup-note').textContent = twin ? `Questo indirizzo è già usato da ${twin.name}.` : '';
  }

  function openForm(svc, kind = 'link', title = '') {
    const s = svc || { kind, location: 'internal', scheme: 'http', check_status: true };
    form.reset();
    showError(form);
    $('#svc-title').textContent = title
      || `${svc ? 'Modifica' : kind === 'folder' ? 'Nuova' : 'Nuovo'} ${s.kind === 'folder' ? 'cartella' : 'indirizzo'}`;
    for (const key of ['id', 'kind', 'name', 'description', 'ip', 'port', 'url', 'icon', 'icon_url']) f[key].value = s[key] ?? '';
    f.scheme.value = s.scheme;
    f.location.value = s.location;
    f.mode.value = s.url ? 'url' : 'ip';
    for (const key of ['is_private', 'is_pinned', 'check_status']) f[key].checked = !!s[key];
    fillCategories(catOf(s));
    fillFolders(s.parent_id);
    closeEmoji();
    syncEmoji();
    syncForm();
    dialog.showModal();
    f.name.focus();
  }

  form.addEventListener('input', syncDuplicate);
  form.addEventListener('change', (e) => {
    if (e.target === f.category) {
      catNew.hidden = f.category.value !== NEW_CAT;
      if (!catNew.hidden) catNew.focus();
    }
    // Un URL di solito è esterno, un IP interno: vale solo per gli indirizzi nuovi.
    if (e.target.name === 'mode' && !f.id.value) f.location.value = f.mode.value === 'url' ? 'external' : 'internal';
    syncForm();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    showError(form);
    const byUrl = f.mode.value === 'url';
    try {
      await api(SERVICES, {
        action: f.id.value ? 'update' : 'create',
        id: f.id.value,
        kind: f.kind.value,
        parent_id: f.parent_id.value,
        name: f.name.value,
        description: f.description.value,
        // L'URL ha la precedenza sul link, quindi con "IP e porta" va svuotato.
        url: byUrl ? f.url.value : '',
        ip: f.ip.value,
        port: f.port.value,
        scheme: f.scheme.value,
        icon: f.icon.value,
        icon_url: f.icon_url.value,
        category: f.category.value === NEW_CAT ? catNew.value : f.category.value,
        location: f.location.value,
        is_private: f.is_private.checked ? 1 : 0,
        is_pinned: f.is_pinned.checked ? 1 : 0,
        check_status: f.check_status.checked ? 1 : 0,
      });
      dialog.close();
      toast('Salvato');
      await load();
    } catch (err) {
      if (dialog.open) showError(form, err.message);
      else toast(err.message, 'error');
    }
  });

  board.addEventListener('click', (e) => {
    if (justDragged) return;   // il clic che chiude un trascinamento non apre nulla
    const btn = e.target.closest('button');
    if (!btn) return;
    const { edit, pin, dup, del } = btn.dataset;
    if (btn.dataset.export) transfer.open('export', btn.dataset.export);
    btn.closest('.menu')?.removeAttribute('open');
    if (edit) openForm(byId(edit));
    if (dup) {
      const s = byId(dup);
      openForm({ ...s, id: '', name: `${s.name} (copia)` }, 'link', 'Duplica indirizzo');
    }
    if (pin) {
      const s = byId(pin);
      run({ action: 'pin', id: s.id, is_pinned: s.is_pinned ? 0 : 1 }, s.is_pinned ? "Tolto dall'evidenza" : 'Messo in evidenza');
    }
    if (del) {
      const s = byId(del);
      const kids = childrenOf(s.id).length;
      ask(`Eliminare ${s.name}?`, kids ? `La cartella sparisce, ma ${kids === 1 ? "l'indirizzo dentro resta" : `i ${kids} indirizzi dentro restano`} nella griglia.` : 'Non si può annullare.',
        () => run({ action: 'delete', id: s.id }, 'Eliminato'));
    }
  });

  const delDialog = $('#del-dialog');
  let onConfirm = null;
  function ask(title, text, action) {
    $('#del-title').textContent = title;
    $('#del-text').textContent = text;
    onConfirm = action;
    delDialog.returnValue = '';
    delDialog.showModal();
  }
  delDialog.addEventListener('close', () => { if (delDialog.returnValue === 'ok') onConfirm(); });

  const transfer = transferDialog(() => ({ all, cats }), load);
  $('#btn-transfer').addEventListener('click', () => transfer.open('export'));

  // ---- Categorie ----
  function renderCats() {
    $('#cat-box').innerHTML = cats.map((c, i) => `<form class="row" data-id="${c.id}">
        <input type="text" name="name" value="${esc(c.name)}" maxlength="80" required aria-label="Nome della categoria ${esc(c.name)}" autocomplete="off">
        <span class="count">${all.filter((s) => catOf(s) === c.name && s.kind === 'link').length}</span>
        <button type="button" class="icon-btn is-up" data-move="-1" ${i ? '' : 'disabled'} aria-label="Sposta su ${esc(c.name)}" title="Sposta su">${svg('caret')}</button>
        <button type="button" class="icon-btn is-down" data-move="1" ${i < cats.length - 1 ? '' : 'disabled'} aria-label="Sposta giù ${esc(c.name)}" title="Sposta giù">${svg('caret')}</button>
        <button type="button" class="icon-btn" data-remove aria-label="Elimina ${esc(c.name)}" title="Elimina">${svg('del')}</button>
      </form>`).join('') || '<p class="empty">Nessuna categoria.</p>';
  }

  async function runCat(payload) {
    showError(catDialog);
    try {
      await api('api/categories.php', payload);
      await load();
      renderCats();
      return true;
    } catch (err) {
      renderCats();
      showError(catDialog, err.message);
      return false;
    }
  }

  const rename = (row) => {
    const name = row.elements.name.value.trim();
    const cat = cats.find((c) => c.id === Number(row.dataset.id));
    if (cat && name && name !== cat.name) return runCat({ action: 'rename', id: cat.id, name });
    if (cat) row.elements.name.value = cat.name;
    return null;
  };
  $('#cat-box').addEventListener('change', (e) => rename(e.target.form));
  $('#cat-box').addEventListener('submit', (e) => { e.preventDefault(); e.target.elements.name.blur(); });
  $('#cat-box').addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = Number(btn.closest('.row').dataset.id);
    const ids = cats.map((c) => c.id);
    if (btn.dataset.move) {
      const from = ids.indexOf(id);
      const to = from + Number(btn.dataset.move);
      [ids[from], ids[to]] = [ids[to], ids[from]];
      runCat({ action: 'reorder', ids });
    } else {
      const cat = cats.find((c) => c.id === id);
      const n = all.filter((s) => catOf(s) === cat.name).length;
      ask(`Eliminare la categoria ${cat.name}?`, n ? 'Gli indirizzi restano, in "Senza categoria".' : 'È vuota.',
        () => runCat({ action: 'delete', id }));
    }
  });
  $('#cat-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = e.target.elements.name;
    if (await runCat({ action: 'create', name: input.value.trim() })) input.value = '';
  });

  // ---- Selettore emoji ----
  const emojiPop = $('#emoji-pop');
  const emojiSearch = $('#emoji-search');

  function renderEmoji() {
    const q = emojiSearch.value.trim().toLowerCase();
    $('#emoji-grid').innerHTML = EMOJI_CATS.map((cat) => {
      const items = cat.items.filter(([emoji, words]) => !q || words.includes(q) || emoji === q);
      return items.length ? `<p class="hint">${esc(cat.name)}</p><div>${items.map(([emoji, words]) =>
        `<button type="button" data-emoji="${emoji}" title="${esc(words)}" aria-pressed="${f.icon.value === emoji}">${emoji}</button>`).join('')}</div>` : '';
    }).join('') || '<p class="hint">Nessuna emoji trovata.</p>';
  }
  function syncEmoji() {
    $('#emoji-trigger').textContent = f.icon.value ? `${f.icon.value}  Cambia emoji` : "Scegli un'emoji";
    $('#emoji-clear').hidden = !f.icon.value;
  }
  function closeEmoji() {
    emojiPop.hidden = true;
    emojiSearch.value = '';
    $('#emoji-trigger').setAttribute('aria-expanded', 'false');
  }
  function setEmoji(value) {
    f.icon.value = value;
    closeEmoji();
    syncEmoji();
  }
  $('#emoji-trigger').addEventListener('click', () => {
    if (!emojiPop.hidden) { closeEmoji(); return; }
    renderEmoji();
    emojiPop.hidden = false;
    $('#emoji-trigger').setAttribute('aria-expanded', 'true');
    emojiSearch.focus();
  });
  $('#emoji-clear').addEventListener('click', () => setEmoji(''));
  emojiSearch.addEventListener('input', renderEmoji);
  emojiSearch.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
  $('#emoji-grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-emoji]');
    if (b) setEmoji(b.dataset.emoji);
  });
  // Esc chiude prima il selettore, poi la finestra.
  dialog.addEventListener('cancel', (e) => {
    if (emojiPop.hidden) return;
    e.preventDefault();
    closeEmoji();
  });

  $('#btn-add').addEventListener('click', () => openForm(null, 'link'));
  $('#btn-add-folder').addEventListener('click', () => openForm(null, 'folder'));
  $('#btn-cats').addEventListener('click', () => { showError(catDialog); renderCats(); catDialog.showModal(); });
  $('#filter').addEventListener('input', render);

  load().then(() => {
    if (location.hash === '#importa') transfer.open('import');   // arrivo da "Sistema"
    const s = byId(location.hash.slice(1));   // arrivo da "Host e porte"
    if (s) openForm(s);
  }).catch((err) => toast(err.message, 'error'));
})();
