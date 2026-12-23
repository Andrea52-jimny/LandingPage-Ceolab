let dkOpen    = null;
let dkFilter  = 'all';
let dkHistory = {};

const DK_FILTERS = [
  { id: 'all',  label: 'Tutti' },
  { id: 'bad',  label: 'Con avvisi' },
  { id: 'HDD',  label: 'HDD' },
  { id: 'SSD',  label: 'SSD' },
  { id: 'NVME', label: 'NVMe' },
];

const DK_WATCHED = {
  3:   'Spin_Up_Time',
  5:   'Reallocated_Sector_Ct',
  197: 'Current_Pending_Sector',
  198: 'Offline_Uncorrectable',
  199: 'UDMA_CRC_Error_Count',
  231: 'SSD_Life_Left',
};

function dkIsBad(d)  { return d.health_state === 'warn' || d.health_state === 'crit'; }
function dkCls(d)    { return d.health_state === 'crit' ? 'is-crit' : (d.health_state === 'warn' ? 'is-warn' : ''); }

function renderDiskCon(disks) {
  const banners = document.getElementById('disk-banners');
  const content = document.getElementById('disks-content');
  if (!content) return;

  disks = disks || [];

  if (banners) {
    const bad = disks.filter(dkIsBad);
    setHTML(banners, dkSlotBanners() + bad.map(d => `
      <div class="pg-banner ${d.health_state === 'crit' ? 'is-crit' : ''}">
        <span class="dot"></span>
        <div class="bd">
          <div class="bt">${escHtml(d.label || d.tipo)} — ${escHtml(d.brand || '')} ${escHtml(d.serial || '')}</div>
          <div class="bx">${escHtml((d.health_reasons || []).join('. '))}.
            ${d.health_ok !== false
              ? 'L\'autodiagnosi del disco dice ancora PASSED: le sue soglie interne scattano molto più tardi di queste.'
              : 'Anche l\'autodiagnosi del disco è FAILED.'}</div>
        </div>
        <button type="button" class="btn-ghost" onclick="dkToggle('${escHtml(d.serial)}')">
          ${dkOpen === d.serial ? 'Chiudi' : 'Apri dettagli'}
        </button>
      </div>`).join(''));
  }

  const counts = {
    all:  disks.length,
    bad:  disks.filter(dkIsBad).length,
    HDD:  disks.filter(d => (d.tipo || '').toUpperCase() === 'HDD').length,
    SSD:  disks.filter(d => (d.tipo || '').toUpperCase() === 'SSD').length,
    NVME: disks.filter(d => (d.tipo || '').toUpperCase() === 'NVME').length,
  };
  const nCrit = disks.filter(d => d.health_state === 'crit').length;
  const nWarn = disks.filter(d => d.health_state === 'warn').length;
  const badN  = nCrit + nWarn;
  const temps = disks.map(d => d.temp_c).filter(x => x != null && !isNaN(x));
  const tMax  = temps.length ? Math.max(...temps) : null;
  const capGb = disks.reduce((s, d) => s + (Number(d.capacity_gb) || 0), 0);
  const capV  = capGb >= 1000 ? (capGb / 1000).toFixed(1) : String(capGb);
  const capU  = capGb >= 1000 ? ' TB' : ' GB';

  let h = '';
  if (typeof kpiTile === 'function') {
    h += `<div class="charts-kpis" style="margin-bottom:22px">
      ${kpiTile('Dischi totali', disks.length, '', (disks.length - badN) + ' nella norma',
                badN ? 'var(--amber)' : 'var(--green)')}
      ${kpiTile('Da controllare', badN, '',
                nCrit ? nCrit + (nCrit === 1 ? ' critico' : ' critici') : (badN ? 'nessun critico' : 'tutto regolare'),
                nCrit ? 'var(--red)' : (badN ? 'var(--amber)' : 'var(--green)'))}
      ${kpiTile('Temp massima', tMax != null ? tMax : '\u2013', '\u00b0C', 'tra tutti i dischi',
                tMax != null && typeof tempColor === 'function' ? tempColor(tMax) : null)}
      ${kpiTile('Capacit\u00e0', capV, capU, 'totale grezza', 'var(--cyan)')}
    </div>`;
  }
  h += '<div class="dk-filters">' + DK_FILTERS.map(f =>
    `<button type="button" class="dk-fbtn ${dkFilter === f.id ? 'is-on' : ''}"
       onclick="dkSetFilter('${f.id}')">${f.label} · ${counts[f.id] || 0}</button>`).join('') + '</div>';

  const pass = d => dkFilter === 'all'
    || (dkFilter === 'bad' ? dkIsBad(d) : (d.tipo || '').toUpperCase() === dkFilter);

  const groups = [
    { tipo: 'HDD',  name: 'HDD, collegati all\'HBA', },
    { tipo: 'SSD',  name: 'SSD, SATA scheda madre' },
    { tipo: 'NVME', name: 'NVMe, PCIe' },
  ];

  groups.forEach(g => {
    const list = disks.filter(d => (d.tipo || '').toUpperCase() === g.tipo && pass(d));
    if (!list.length) return;
    h += `<div class="dk-group">
            <div class="dk-ghead">
              <span class="t">${g.name}</span>
              <span class="line"></span>
              <span class="m">${list.length} unità</span>
            </div>
            ${list.map(dkRow).join('')}
          </div>`;
  });

  if (!h.includes('dk-group')) {
    h += '<div style="padding:28px;color:var(--text-muted)">Nessun disco corrisponde al filtro.</div>';
  }

  setHTML(content, h);

  if (dkOpen && !dkHistory[dkOpen]) dkLoadHistory(dkOpen);
}

function dkRow(d) {
  const open = dkOpen === d.serial;
  const isSsd = ['SSD', 'NVME'].includes((d.tipo || '').toUpperCase());

  const metric = isSsd
    ? (d.health_pct != null ? d.health_pct + '%' : '–')
    : 'rl ' + (d.reallocated != null ? d.reallocated : '–');
  const metricCls = (!isSsd && d.reallocated > 0) ? 'warn'
                  : (isSsd && d.health_pct != null && d.health_pct <= 20) ? 'warn' : '';

  const labels = { ok: 'Nella norma', warn: 'Da controllare', crit: 'Critico' };
  const chipCls = { ok: 'st-ok', warn: 'st-warn', crit: 'st-crit' };
  const st = d.health_state || 'ok';

  return `
  <div class="dk-row ${dkCls(d)} ${open ? 'is-open' : ''}">
    <button type="button" class="dk-head" aria-expanded="${open}" onclick="dkToggle('${escHtml(d.serial)}')">
      <span class="dk-dot"></span>
      <span class="dk-label">${escHtml(d.label || d.tipo || '–')}</span>
      <span class="dk-brand">${escHtml(d.brand || '')}</span>
      <span class="dk-serial">${escHtml(d.serial || '')} · ${escHtml(d.device || '')}</span>
      <span class="dk-metric">${d.temp_c != null ? d.temp_c + ' °C' : '–'}</span>
      <span class="dk-metric ${metricCls}">${metric}</span>
      <span class="st-chip ${chipCls[st]}"><span class="st-dot"></span>${labels[st]}</span>
      <span class="dk-caret">${open ? 'Chiudi' : 'Dettagli'}</span>
    </button>
    ${open ? dkBody(d) : ''}
  </div>`;
}

function dkBody(d) {
  const isSsd = ['SSD', 'NVME'].includes((d.tipo || '').toUpperCase());
  const attrs = d.attrs || [];

  const tiles = isSsd ? [
    tile('Vita residua', d.health_pct != null ? d.health_pct + ' %' : '–', 'soglia avviso 20 %',
         d.health_pct != null && d.health_pct <= 10 ? 'crit' : (d.health_pct != null && d.health_pct <= 20 ? 'warn' : '')),
    tile('Riallocati (5)', d.reallocated ?? '–', 'blocchi persi', d.reallocated > 0 ? 'warn' : ''),
    tile('Scritti', d.written_gb != null ? (d.written_gb / 1024).toFixed(1) + ' TB' : '–', 'dall\'origine'),
    tile('Ore di accensione', fmtInt(d.power_on_h), d.power_on_h ? (d.power_on_h / 8760).toFixed(1).replace('.', ',') + ' anni' : ''),
  ] : [
    tile('Riallocati (5)', d.reallocated ?? '–', 'settori persi e rimpiazzati',
         d.reallocated >= 50 ? 'crit' : (d.reallocated > 0 ? 'warn' : '')),
    tile('Pendenti (197)', d.pending ?? '–', 'letture fallite', d.pending > 0 ? 'crit' : ''),
    tile('Spin-up (3)', fmtSpinUp(d.spin_up_ms), 'avvio del motore'),
    tile('Ore di accensione', fmtInt(d.power_on_h), d.power_on_h ? (d.power_on_h / 8760).toFixed(1).replace('.', ',') + ' anni' : ''),
  ];

  let table = '';
  if (attrs.length) {
    table = `<div class="sm-wrap"><div class="sm-grid">
      <div class="sm-r sm-h">
        <span>ID</span><span>Attributo</span><span class="num">Attuale</span><span class="num">Peggiore</span>
        <span class="num">Soglia</span><span class="num">Grezzo</span><span class="num">Stato</span>
      </div>
      ${attrs.map(a => dkAttrRow(a, d)).join('')}
    </div></div>`;
    if (d.attrs_stale) {
      table += `<p style="margin:8px 0 0;font-size:12px;color:var(--amber)">
        Attributi dall'ultima lettura buona (${escHtml(d.attrs_stale)}): il file pubblicato dall'host non li contiene adesso.</p>`;
    }
  } else {
    table = `<p style="font-size:13px;color:var(--text-muted)">
      Nessun attributo disponibile. Lo script <code>smart_publish.sh</code> sull'host pubblica il JSON letto da
      <code>SMART_STATUS_FILE</code>: se il timer è fermo, qui non arriva nulla.</p>`;
  }

  let advice = '';
  if (dkIsBad(d)) {
    advice = `<div class="dk-advice ${d.health_state === 'crit' ? 'is-crit' : ''}">
      <div class="t">Cosa farne</div><p>${dkAdviceText(d)}</p></div>`;
  }

  const hist = dkHistory[d.serial];

  return `<div class="dk-body">
    <div class="dk-tiles">${tiles.join('')}</div>
    <div class="dk-cols">
      <div class="dk-main">
        <div class="hw-eyebrow">Attributi SMART di ${escHtml(d.device || '')}</div>
        ${table}
      </div>
      <div class="dk-side">
        <div class="dk-card">
          <div class="hw-eyebrow">Temperatura, 24 ore</div>
          ${hist ? dkSparkline(hist) : '<div class="loading" style="padding:12px 0"><div class="spinner"></div> storico...</div>'}
        </div>
        <div class="dk-card">
          <div class="hw-eyebrow">Identità</div>
          ${kv('Modello', escHtml(d.model || '–'))}
          ${kv('Capacità', d.capacity_gb ? fmtInt(d.capacity_gb) + ' GB' : '–')}
          ${kv('Rotazione', d.rpm ? fmtInt(d.rpm) + ' rpm' : (isSsd ? 'flash' : '–'))}
          ${kv('Cicli accensione', fmtInt(d.power_cycles))}
          ${d.serial ? kv('Posizione nel case', dkPositionSelect(d)) : ''}
          ${kv('Autodiagnosi', d.health_ok === false ? 'FAILED' : (d.health_ok === true ? 'PASSED' : '–'),
               d.health_ok === false ? 'crit' : 'ok')}
        </div>
      </div>
    </div>
    ${advice}
  </div>`;
}

function dkAttrRow(a, d) {
  const id = a.id;
  const watched = id != null && DK_WATCHED[id] !== undefined;
  let cls = '';

  if (watched && a.raw != null) {
    const raw = Number(a.raw);
    if ([197, 198].includes(id) && raw > 0) cls = 'is-crit';
    else if (id === 5 && raw >= 50)         cls = 'is-crit';
    else if (id === 5 && raw > 0)           cls = 'is-warn';
    else if (id === 199 && raw > 0)         cls = 'is-warn';
    else if (id === 231 && raw <= 10)       cls = 'is-crit';
    else if (id === 231 && raw <= 20)       cls = 'is-warn';
  }
  if (a.when_failed) cls = 'is-crit';

  const stato = cls === 'is-crit' ? 'Critico' : (cls === 'is-warn' ? 'Attenzione' : 'OK');
  const dash = v => (v === null || v === undefined || v === '') ? '—' : escHtml(String(v));

  return `<div class="sm-r ${cls}">
    <span class="id">${dash(id)}</span>
    <span class="n">${escHtml(a.name || '')}</span>
    <span class="num">${dash(a.value)}</span>
    <span class="num">${dash(a.worst)}</span>
    <span class="thr">${dash(a.thresh)}</span>
    <span class="raw">${dash(a.raw_str !== undefined && a.raw_str !== '' ? a.raw_str : a.raw)}</span>
    <span class="stt">${stato}</span>
  </div>`;
}

function dkAdviceText(d) {
  const bits = [];
  if (d.pending > 0) {
    bits.push('Ci sono settori che il disco non riesce più a leggere e non ha ancora rimpiazzato: è perdita di dati in corso. Sostituiscilo, e nel frattempo non togliere ridondanza al pool.');
  }
  if (d.reallocated > 0 && !(d.pending > 0)) {
    bits.push(`${d.reallocated} settori riallocati su ${fmtInt(d.power_on_h)} ore non sono un'emergenza: quello che conta è se il numero cresce. Tieni d'occhio 197 e 198, e lancia un <code>smartctl -t long ${escHtml(d.device || '')}</code> a server acceso per capire se la superficie sta cedendo.`);
  }
  if (d.crc_errors > 0) {
    bits.push('Gli errori CRC UDMA non vengono dal piatto ma dal collegamento: prima di sostituire il disco, controlla cavo SATA, backplane e porta dell\'HBA.');
  }
  if (d.health_pct != null && d.health_pct <= 20) {
    bits.push('La memoria flash è vicina a fine vita dichiarata: pianifica la sostituzione, non è un guasto improvviso.');
  }
  return bits.join(' ') || escHtml((d.health_reasons || []).join('. '));
}

function tile(k, v, s, state) {
  return `<div class="dk-tile ${state ? 'is-' + state : ''}">
    <div class="k">${k}</div><div class="v">${v}</div><div class="s">${s || ''}</div></div>`;
}

function dkSparkline(hist) {
  const pts = (hist.points || []).filter(p => p.temp_c !== null);
  if (pts.length < 2) {
    return '<div style="font-size:12px;color:var(--text-muted)">Storico insufficiente: servono almeno due campioni.</div>';
  }
  const min = Math.min(...pts.map(p => Number(p.temp_c)));
  const max = Math.max(...pts.map(p => Number(p.temp_c)));
  const span = Math.max(1, max - min);
  const d = pts.map((p, i) => {
    const x = (i / (pts.length - 1)) * 256 + 2;
    const y = 56 - ((Number(p.temp_c) - min) / span) * 46;
    return (i ? 'L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
  }).join(' ');

  return `<svg viewBox="0 0 260 64" class="dk-spark" role="img"
            aria-label="Temperatura delle ultime 24 ore, da ${min} a ${max} gradi">
            <path d="${d}" fill="none" stroke="var(--cyan)" stroke-width="2"
                  stroke-linecap="round" stroke-linejoin="round"></path>
          </svg>
          <div class="dk-sparkfoot"><span>min ${min} °C</span><span>max ${max} °C</span></div>`;
}

async function dkLoadHistory(serial) {
  const r = await api('disk_history', { serial });
  dkHistory[serial] = r || { points: [] };
  if (currentPage === 'disks' && dkOpen === serial && lastDisksData) renderDiskCon(lastDisksData);
}

function dkToggle(serial) {
  dkOpen = (dkOpen === serial) ? null : serial;
  if (lastDisksData) renderDiskCon(lastDisksData);
  if (dkOpen && !dkHistory[dkOpen]) dkLoadHistory(dkOpen);
}

function dkSetFilter(id) {
  dkFilter = id;
  if (lastDisksData) renderDiskCon(lastDisksData);
}

function gotoDisk(serial) {
  dkOpen = serial;
  dkFilter = 'all';
  gotoPage('disks');
}

function dkPositionSelect(d) {
  if (typeof positionSelectHtml !== 'function' || !lastDisksData) return escHtml(d.label || '–');
  const tipo  = (d.tipo || '').toUpperCase();
  const group = lastDisksData
    .filter(x => (x.tipo || '').toUpperCase() === tipo)
    .sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
  return positionSelectHtml(tipo, group, d);
}

function dkSlotBanners() {
  const s = (typeof lastDiskSlots !== 'undefined') ? lastDiskSlots : null;
  if (!s || s.smart_stale) return '';
  const orphans = Array.isArray(s.unassigned) ? s.unassigned : [];
  if (!orphans.length) return missingDiskBanners(s.missing, s.known);

  return orphans.map(u => {
    const free = (s.missing || []).filter(m => !m.tipo || !u.tipo || m.tipo === u.tipo);
    const id   = 'dk-rep-' + String(u.serial || '').replace(/[^A-Za-z0-9]/g, '');
    const what = [u.brand, u.model].filter(Boolean).join(' ') || (u.tipo || 'Disco');
    const cap  = u.capacity_gb
      ? ' · ' + (u.capacity_gb >= 1000 ? (u.capacity_gb / 1000).toFixed(1) + ' TB' : u.capacity_gb + ' GB')
      : '';

    const body = free.length
      ? 'Non corrisponde a nessuna posizione configurata. Se ha preso il posto di un disco sostituito, dillo qui: '
        + 'la posizione passa a questo seriale, la riga vecchia sparisce e l\'avviso "disco non rilevato" si chiude '
        + 'da solo al prossimo giro delle notifiche.'
      : 'Non corrisponde a nessuna posizione configurata, e nessuna posizione risulta scoperta: sembra un disco '
        + 'aggiunto, non sostituito. Trascinalo nella mappa qui sotto per dargli una posizione.';

    const action = free.length
      ? `<div class="dk-rep">
           <select class="form-input" id="${id}">
             <option value="">— quale posizione prende —</option>
             ${free.map(m => `<option value="${escHtml(m.serial)}">${escHtml(m.label || '?')} · era ${escHtml([m.brand, m.serial].filter(Boolean).join(' '))}</option>`).join('')}
           </select>
           <button type="button" class="btn-primary btn-sm"
                   onclick="dkConfirmReplace('${escHtml(u.serial)}','${id}')">Conferma sostituzione</button>
         </div>`
      : '';

    return `
      <div class="pg-banner">
        <span class="dot"></span>
        <div class="bd">
          <div class="bt">Disco senza posizione — ${escHtml(what)}${cap} · ${escHtml(u.serial || '')}</div>
          <div class="bx">${body}</div>
          ${action}
        </div>
      </div>`;
  }).join('');
}

async function dkConfirmReplace(newSerial, selId) {
  const sel = document.getElementById(selId);
  const oldSerial = sel ? sel.value : '';
  if (!oldSerial) {
    showToast('Scegli prima quale posizione prende questo disco', 'warning');
    return;
  }
  if (sel) sel.disabled = true;

  try {
    const r = await fetch(API_BASE + '/disk_replace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ old_serial: oldSerial, new_serial: newSerial })
    });
    const res = await r.json().catch(() => null);
    if (r.ok && res && res.ok) {
      showToast('Posizione ' + (res.label || '') + ' assegnata al disco nuovo', 'success',
                { detail: res.replaced + ' → ' + newSerial });
    } else {
      showToast('Sostituzione non riuscita', 'danger',
                { detail: (res && res.error) ? res.error : ('HTTP ' + r.status) });
      if (sel) sel.disabled = false;
    }
  } catch (e) {
    showToast('Errore di rete durante la sostituzione', 'danger');
    if (sel) sel.disabled = false;
  }

  clearTimeout(pollTimer);
  loadDisks();
}
