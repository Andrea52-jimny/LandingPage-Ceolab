const API_BASE      = '/api';
const PAGES_BASE    = 'pages';

const APP_BUILD     = '2026.12.23-2';

const POLL_INTERVAL        = 2000;
const POLL_INTERVAL_CHARTS = 15000;

const PAGES = ['overview', 'ups', 'hardware', 'disks', 'temps', 'fans', 'charts'];

let currentPage  = 'overview';
let pollTimer    = null;
let charts       = {};
let pageCache    = {};

async function loadPageHTML(page) {
  if (pageCache[page]) return pageCache[page];
  try {
    const r = await fetch(`${PAGES_BASE}/${page}.html?v=${APP_BUILD}`, { cache: 'no-cache' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const html = await r.text();
    pageCache[page] = html;
    return html;
  } catch(e) {
    return `<div style="color:var(--red);padding:24px">Errore caricamento pagina: ${e.message}</div>`;
  }
}

async function navigateTo(page) {
  clearTimeout(pollTimer);
  currentPage = page;
  apiFailing.clear();

  document.querySelectorAll('.nav-btn').forEach(b => {
    const on = b.dataset.page === page;
    b.classList.toggle('active', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });

  const html = await loadPageHTML(page);
  if (currentPage !== page) return;

  Object.values(charts).forEach(ch => ch.destroy());
  charts = {};

  const container = document.getElementById('page-container');
  container.innerHTML = html;
  container.classList.remove('page-transition');
  void container.offsetWidth;
  container.classList.add('page-transition');
  window.scrollTo(0, 0);

  bindPageListeners(page);
  loadPage(page);
}

function schedule(page, fn, ms) {
  if (currentPage !== page) return;
  clearTimeout(pollTimer);
  pollTimer = setTimeout(fn, ms);
}

function bindPageListeners(page) {
  if (page === 'fans') {
    ['curve-temp-min','curve-temp-max','curve-pwm-min','curve-pwm-max'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', () => drawFanCurve({}));
    });
    const btn = document.getElementById('btn-save-curve');
    if (btn) btn.addEventListener('click', saveFanCurve);
  }
}

function pageFromHash() {
  const p = location.hash.slice(1);
  return PAGES.includes(p) ? p : 'overview';
}
window.addEventListener('hashchange', () => navigateTo(pageFromHash()));

function loadPage(page) {
  switch (page) {
    case 'hardware':  loadHardware();  break;
    case 'overview':  loadOverview();  break;
    case 'ups':       loadUpsPage();   break;
    case 'charts':    pollCharts();    break;
    case 'disks':     loadDisks();     break;
    case 'temps':     loadTemps();     break;
    case 'fans':      pollFans();      break;
  }
}

const apiFailing = new Set();

async function api(endpoint, params = {}) {
  const url = new URL(API_BASE + '/' + endpoint, window.location.origin);
  Object.entries(params).forEach(([k,v]) => url.searchParams.set(k, v));
  let out = null;
  try {
    const r = await fetch(url.toString(), { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    out = await r.json();
    apiFailing.delete(endpoint);
  } catch(e) {
    console.error(`API error [${endpoint}]:`, e.message);
    apiFailing.add(endpoint);
  }
  showConnection();
  return out;
}

function showConnection() {
  const dot  = document.getElementById('global-status-dot');
  const text = document.getElementById('global-status-text');
  const upd  = document.getElementById('last-update');
  if (!dot || !text) return;
  const bad = apiFailing.size > 0;
  dot.className = 'status-dot' + (bad ? ' error' : '');
  text.textContent = bad ? 'Nessuna risposta: ' + [...apiFailing].join(', ') : 'Collegato';
  if (!bad && upd) upd.textContent = new Date().toLocaleTimeString('it-IT');
}

function diskState(d) {
  if (!d) return 'ok';
  if (d.health_state) return d.health_state;
  return d.health_ok === false ? 'crit' : 'ok';
}
function diskStateLabel(s) {
  return s === 'crit' ? 'Critico' : (s === 'warn' ? 'Da controllare' : 'OK');
}
function gotoPage(page) {
  if (location.hash === '#' + page) navigateTo(page);
  else location.hash = page;
}

let _chartHours = 6;
function setChartRange(h, btn) {
  _chartHours = h;
  document.querySelectorAll('#range-tabs button').forEach(b => b.classList.toggle('active', b === btn));
  clearTimeout(pollTimer);
  pollCharts();
}

async function pollCharts() {
  const [data, logs] = await Promise.all([
    api('charts', { hours: _chartHours }),
    api('logs', { limit: 50 })
  ]);
  if (data) renderCharts(data);
  if (logs) renderLogsSimple(logs, 'charts-log');
  schedule('charts', pollCharts, POLL_INTERVAL_CHARTS);
}

function _cfmt(n, d = 0) { return (n == null || isNaN(n)) ? '–' : Number(n).toFixed(d); }
function _cstats(rows, fn) {
  const v = (rows || []).map(fn).map(Number).filter(x => x != null && !isNaN(x));
  if (!v.length) return null;
  const sum = v.reduce((a, b) => a + b, 0);
  return { cur: v[v.length - 1], min: Math.min(...v), max: Math.max(...v), avg: sum / v.length, n: v.length };
}
function _tempColor(t) { return t == null ? 'var(--text-primary)' : t >= 80 ? 'var(--red)' : t >= 65 ? 'var(--amber)' : 'var(--green)'; }
function _pctColor(p)  { return p == null ? 'var(--text-primary)' : p >= 90 ? 'var(--red)' : p >= 70 ? 'var(--amber)' : 'var(--cyan)'; }

function kpiTile(label, val, unit, sub, color) {
  return `<div class="kpi">
    <div class="k-label">${label}</div>
    <div class="k-val" style="color:${color || 'var(--text-primary)'}">${val}<span class="k-unit">${unit}</span></div>
    <div class="k-sub">${sub}</div>
  </div>`;
}

function renderKPIs(cpu, ram, hba) {
  const el = document.getElementById('chart-kpis');
  if (!el) return;
  const u = _cstats(cpu, r => r.usage_pct);
  const ct = _cstats(cpu, r => r.temp_socket);
  const ru = _cstats(ram, r => r.used_gb);
  const rt = _cstats(ram, r => r.total_gb);
  const h0 = _cstats(hba, r => r.temp_c0);
  const total = rt && rt.cur ? rt.cur : null;
  setHTML(el, [
    kpiTile('Utilizzo CPU', u ? _cfmt(u.cur, 0) : '–', '%',
      u ? `media ${_cfmt(u.avg, 0)}% · max ${_cfmt(u.max, 0)}%` : 'in attesa di dati',
      u ? _pctColor(u.cur) : null),
    kpiTile('Temperatura CPU', ct ? _cfmt(ct.cur, 0) : '–', '°C',
      ct ? `media ${_cfmt(ct.avg, 0)}° · max ${_cfmt(ct.max, 0)}°` : 'in attesa di dati',
      ct ? _tempColor(ct.cur) : null),
    kpiTile('RAM usata', ru ? _cfmt(ru.cur, 1) : '–', total ? ` / ${_cfmt(total, 0)} GB` : ' GB',
      (ru && total) ? `${_cfmt(ru.cur / total * 100, 0)}% occupata · picco ${_cfmt(ru.max, 1)} GB` : (ru ? `picco ${_cfmt(ru.max, 1)} GB` : 'in attesa di dati'),
      (ru && total) ? _pctColor(ru.cur / total * 100) : 'var(--purple)'),
    kpiTile('Temperatura HBA', h0 ? _cfmt(h0.cur, 0) : '–', '°C',
      h0 ? `media ${_cfmt(h0.avg, 0)}° · max ${_cfmt(h0.max, 0)}°` : 'in attesa di dati',
      h0 ? _tempColor(h0.cur) : null),
  ].join(''));
}

function renderCharts(data) {
  const cpu = data.cpu_history || [], ram = data.ram_history || [], hba = data.hba_history || [];
  renderKPIs(cpu, ram, hba);
  let ramTotal;
  for (let i = ram.length - 1; i >= 0; i--) { if (ram[i].total_gb) { ramTotal = Number(ram[i].total_gb); break; } }
  renderMetricChart('chart-cpu', 'empty-cpu', 'cur-cpu', cpu, r => r.usage_pct == null ? null : Math.max(0, Math.min(100, r.usage_pct)),
    { label: 'CPU', color: '--cyan', unit: '%', dec: 0, max: 100, curColor: _pctColor });
  renderMetricChart('chart-cputemp', 'empty-cputemp', 'cur-cputemp', cpu, r => r.temp_socket,
    { label: 'Temp CPU', color: '--amber', unit: '°C', dec: 0, curColor: _tempColor });
  renderMetricChart('chart-ram', 'empty-ram', 'cur-ram', ram, r => r.used_gb,
    { label: 'RAM', color: '--purple', unit: ' GB', dec: 1, max: ramTotal,
      curColor: v => (ramTotal && v != null) ? _pctColor(v / ramTotal * 100) : 'var(--purple)' });
  renderMetricChart('chart-hba', 'empty-hba', 'cur-hba', hba, r => r.temp_c0,
    { label: 'Temp HBA', color: '--amber', unit: '°C', dec: 0, curColor: _tempColor });
  renderNetChart(data.net_history || {});
  renderVMList(data.vms || [], 'vm-list', 'vm-count', 'VM');
  renderVMList(data.lxcs || [], 'lxc-list', 'lxc-count', 'LXC');
  renderTasks(data.tasks || []);
}

function renderNetChart(net) {
  const canvasId = 'chart-net';
  const canvas   = document.getElementById(canvasId);
  if (!canvas) return;
  const emptyEl = document.getElementById('empty-net');
  const curEl   = document.getElementById('cur-net');

  const F = v => (typeof fmtRate === 'function')
    ? fmtRate(v)
    : (v == null ? '–' : Math.round(v) + ' B/s');

  const pts = (net.series || []).filter(p => p.rx != null || p.tx != null);

  if (curEl) {
    curEl.innerHTML = net.rx_rate != null || net.tx_rate != null
      ? `<span style="color:var(--cyan)">\u2193 ${F(net.rx_rate)}</span>
         <span style="color:var(--purple);margin-left:10px">\u2191 ${F(net.tx_rate)}</span>`
      : '–';
  }

  if (pts.length < 2) {
    if (charts[canvasId]) { charts[canvasId].destroy(); delete charts[canvasId]; }
    if (emptyEl) {
      emptyEl.hidden = false;
      emptyEl.textContent = net.error
        ? net.error
        : 'Nessun dato dall\u2019RRD di Proxmox per questo intervallo.';
    }
    canvas.style.opacity = '0';
    return;
  }
  if (emptyEl) emptyEl.hidden = true;
  canvas.style.opacity = '1';

  lineChart(canvasId, pts.map(p => p.t * 1000), [
    { label: 'In entrata', data: pts.map(p => p.rx), color: '--cyan' },
    { label: 'In uscita',  data: pts.map(p => p.tx), color: '--purple' },
  ], { fmt: F, zero: true });
}

function lineChart(id, times, series, opt = {}) {
  const canvas = document.getElementById(id);
  if (!canvas || typeof Chart === 'undefined') return;
  const p2  = n => String(n).padStart(2, '0');
  const long = times.length > 1 && times[times.length - 1] - times[0] > 36 * 3600e3;
  const labels = times.map(t => {
    const d = new Date(t);
    return (long ? p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + ' ' : '') + p2(d.getHours()) + ':' + p2(d.getMinutes());
  });
  const datasets = series.map(s => {
    const c = cssVar(s.color);
    return {
      label: s.label, data: s.data, borderColor: c, backgroundColor: c + '1f',
      borderWidth: 2, fill: series.length < 3, tension: 0.25, spanGaps: false,
      pointRadius: s.data.length < 3 ? 3 : 0, pointBackgroundColor: c, pointHoverRadius: 4,
    };
  });

  const old = charts[id];
  if (old && old.canvas === canvas) {
    old.data.labels = labels;
    datasets.forEach((d, i) => Object.assign(old.data.datasets[i], d));
    old.update('none');
    return;
  }

  const fmt  = opt.fmt || (v => v);
  const font = { family: 'Inter, sans-serif', size: 12 };
  const tick = cssVar('--text-muted'), grid = cssVar('--border');
  charts[id] = new Chart(canvas, {
    type: 'line',
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false, animation: { duration: 400 },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: !!opt.legend, position: 'top', align: 'start',
          labels: { color: cssVar('--text-secondary'), font, boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: 'circle' } },
        tooltip: {
          backgroundColor: cssVar('--text-primary'), titleColor: cssVar('--bg-base'), bodyColor: cssVar('--bg-base'),
          titleFont: font, bodyFont: font, padding: 10, cornerRadius: 6, displayColors: series.length > 1,
          callbacks: { label: c => ' ' + c.dataset.label + ': ' + fmt(c.parsed.y) },
        },
      },
      scales: {
        x: { ticks: { color: tick, maxTicksLimit: 6, maxRotation: 0, font }, grid: { display: false }, border: { color: grid } },
        y: { beginAtZero: !!opt.zero, min: opt.min, max: opt.max, suggestedMin: opt.softMin, suggestedMax: opt.softMax,
             ticks: { color: tick, font, maxTicksLimit: 5, callback: v => fmt(v) },
             grid: { color: grid }, border: { display: false } },
      },
    },
  });
}

function renderMetricChart(canvasId, emptyId, curId, rows, valueFn, opt) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const emptyEl = document.getElementById(emptyId);
  const curEl = document.getElementById(curId);
  const st = _cstats(rows, valueFn);

  if (curEl) {
    curEl.textContent = st ? _cfmt(st.cur, opt.dec ?? 0) + opt.unit : '–';
    curEl.style.color = st ? (opt.curColor ? opt.curColor(st.cur) : `var(${opt.color})`) : 'var(--text-muted)';
  }

  if (!st) {
    if (charts[canvasId]) { charts[canvasId].destroy(); delete charts[canvasId]; }
    if (emptyEl) { emptyEl.hidden = false; emptyEl.textContent = 'Raccolta dati in corso… i grafici compaiono tra qualche minuto.'; }
    canvas.style.opacity = '0';
    return;
  }
  if (emptyEl) emptyEl.hidden = true;
  canvas.style.opacity = '1';

  lineChart(canvasId, rows.map(r => new Date(r.timestamp).getTime()),
    [{ label: opt.label, data: rows.map(valueFn), color: opt.color }],
    { fmt: v => fmtNum(v, opt.dec ?? 0) + opt.unit, zero: true, softMax: opt.max });
}

function renderVMList(items, containerId, countId, tipo) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const cEl = document.getElementById(countId);
  const running = (items || []).filter(v => v.status === 'running').length;
  if (cEl) cEl.textContent = items && items.length ? `${running}/${items.length} attivi` : '';
  if (!items || !items.length) {
    el.innerHTML = `<div style="color:var(--text-muted);font-size:13px">Nessun ${tipo} trovato</div>`;
    return;
  }
  const sorted = [...items].sort((a, b) =>
    ((b.status === 'running') - (a.status === 'running')) ||
    String(a.name || '').localeCompare(String(b.name || '')));
  setHTML(el, sorted.map(v => {
    const run = v.status === 'running';
    const cpuPct = v.cpu ? Math.min(v.cpu * 100, 100) : 0;
    const memPct = (v.mem && v.maxmem) ? (v.mem / v.maxmem * 100) : 0;
    const memGB = v.mem ? (v.mem / 1073741824).toFixed(1) : '–';
    const maxGB = v.maxmem ? (v.maxmem / 1073741824).toFixed(0) : '–';
    return `<div class="vm-item ${run ? '' : 'stopped'}">
      <div class="vm-status ${run ? 'running' : ''}"></div>
      <div class="vm-main">
        <div class="vm-name">${escHtml(v.name || String(v.vmid))} <span class="vm-id">#${v.vmid}</span></div>
        <div class="vm-metrics">
          <span class="vm-metric" title="CPU"><span class="vmm-bar"><i style="width:${cpuPct}%;background:var(--cyan)"></i></span>${cpuPct.toFixed(0)}%</span>
          <span class="vm-metric" title="RAM"><span class="vmm-bar"><i style="width:${memPct}%;background:var(--purple)"></i></span>${memGB}/${maxGB}G</span>
        </div>
      </div>
      <div class="vm-badge ${run ? 'on' : 'off'}">${run ? 'attivo' : 'spento'}</div>
    </div>`;
  }).join(''));
}

function renderTasks(tasks) {
  const el = document.getElementById('tasks-list');
  if (!el) return;
  if (!tasks.length) { el.innerHTML = '<div style="color:var(--text-muted);font-size:13px;padding:8px 0">Nessuna operazione in corso</div>'; return; }
  el.innerHTML = tasks.map(t => {
    const ts = t.starttime ? new Date(t.starttime * 1000).toLocaleString('it-IT') : '';
    return `<div class="task-item">[${ts}] ${t.type}${t.id ? ' · '+t.id : ''} — ${t.status || t.exitstatus || 'running'}</div>`;
  }).join('');
}

function renderLogsSimple(logs, containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!logs.length) { el.innerHTML = '<div style="color:var(--text-muted);font-size:13px">Nessun log disponibile</div>'; return; }
  el.innerHTML = '<div style="max-height:300px;overflow-y:auto">' +
    logs.map(l => `
      <div class="log-entry">
        <span class="log-ts">${l.timestamp}</span>
        <span class="log-level ${l.level}">${l.level}</span>
        <span class="log-src">${l.source || '–'}</span>
        <span class="log-msg">${escHtml(l.message)}</span>
      </div>`).join('') + '</div>';
}

let lastDisksData = null;

let lastDiskSlots = null;

async function loadDisks() {
  const [data, slots] = await Promise.all([api('disks'), api('disk_slots')]);
  lastDisksData = data;
  lastDiskSlots = slots;
  if (data) {
    renderDiskSlots(data);
    renderDiskCon(data);
  } else {
    const c = document.getElementById('disks-content');
    if (c) c.innerHTML = '<div style="color:var(--red);padding:20px">Errore lettura SMART</div>';
  }
  schedule('disks', loadDisks, POLL_INTERVAL);
}

function renderDiskSlots(disks) {
  const el = document.getElementById('disk-slots');
  if (!el) return;
  if (el.querySelector('.dragging')) return;
  if (!disks || !disks.length) {
    el.innerHTML = '<div class="empty-state">Nessun disco rilevato</div>';
    return;
  }

  const groups = [
    { tipo: 'NVME', title: 'NVMe M.2' },
    { tipo: 'SSD',  title: 'SSD SATA' },
    { tipo: 'HDD',  title: 'HDD meccanici' },
  ];

  el.innerHTML = groups.map(g => {
    const list = disks
      .filter(d => (d.tipo || '').toUpperCase() === g.tipo)
      .sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
    if (!list.length) return '';

    const items = list.map(d => {
      const st  = diskState(d);
      const cls = st === 'crit' ? ' is-crit' : (st === 'warn' ? ' is-warn' : '');
      const val = st === 'ok'
        ? (d.temp_c != null ? d.temp_c + '\u00b0C' : '\u2013')
        : diskStateLabel(st);

      return `<div class="sl-slot${cls}" draggable="true" data-serial="${escHtml(d.serial || '')}"
                   title="Trascina per riposizionare">
                <span class="sl-grip" aria-hidden="true">\u283f</span>
                <span class="sl-dot"></span>
                <span class="sl-label">${escHtml(d.label || d.device || d.serial || '\u2013')}</span>
                <span class="sl-val">${val}</span>
              </div>`;
    }).join('');

    return `
      <div class="sl-group">
        <div class="dk-ghead">
          <span class="t">${g.title}</span>
          <span class="line"></span>
          <span class="m">${list.length} ${list.length === 1 ? 'unit\u00e0' : 'unit\u00e0'} \u00b7 trascina per riordinare</span>
        </div>
        <div class="sl-grid draggable-group" data-tipo="${g.tipo}">${items}</div>
      </div>`;
  }).join('');

  bindDiskDragHandlers();
}

function bindDiskDragHandlers() {
  document.querySelectorAll('.draggable-group').forEach(group => {
    group.querySelectorAll('[draggable="true"]').forEach(item => {
      item.addEventListener('dragstart', () => {
        item.classList.add('dragging');
      });
      item.addEventListener('dragend', () => {
        item.classList.remove('dragging');
      });
    });

    group.addEventListener('dragover', e => {
      e.preventDefault();
      const dragging = group.querySelector('.dragging');
      if (!dragging) return;
      const after = getDragAfterElement(group, e.clientX, e.clientY);
      if (after == null) group.appendChild(dragging);
      else group.insertBefore(dragging, after);
    });

    group.addEventListener('drop', e => {
      e.preventDefault();
      const tipo  = group.dataset.tipo;
      const order = Array.from(group.querySelectorAll('[draggable="true"]'))
        .map(x => x.dataset.serial)
        .filter(Boolean);
      if (order.length) saveDiskOrder(tipo, order);
    });
  });
}

function getDragAfterElement(container, x, y) {
  const els = Array.from(container.querySelectorAll('[draggable="true"]:not(.dragging)'));

  for (const child of els) {
    const box = child.getBoundingClientRect();
    const sameRow = y >= box.top && y <= box.bottom;
    const afterPointer = sameRow
      ? x < box.left + box.width / 2
      : y < box.top + box.height / 2;
    if (afterPointer) return child;
  }
  return null;
}

async function saveDiskOrder(tipo, order) {
  try {
    const r = await fetch(API_BASE + '/disk_reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo, order })
    });
    const res = await r.json();
    if (res && res.ok) {
      showToast('Posizione aggiornata', 'success', { detail: tipo });
    } else {
      showToast('Errore salvataggio posizione', 'danger', { detail: res?.error || '' });
      const c = document.getElementById('disks-content');
      if (c) c.innerHTML = '';
    }
  } catch (e) {
    showToast('Errore di rete durante il salvataggio', 'danger');
  }
  clearTimeout(pollTimer);
  loadDisks();
}

function positionSelectHtml(tipo, group, d) {
  const prefix = { NVME: 'NVMe', SSD: 'SSD', HDD: 'HDD' }[tipo] || tipo;
  const currentRank = group.indexOf(d) + 1;
  const options = group.map((_, i) => {
    const rank = i + 1;
    return `<option value="${rank}" ${rank === currentRank ? 'selected' : ''}>${prefix} ${rank}</option>`;
  }).join('');
  return `<select class="form-input" style="padding:4px 8px;font-size:11px;min-width:90px"
            data-tipo="${tipo}" data-serial="${d.serial || ''}" onchange="onDiskPositionChange(this)">${options}</select>`;
}

function onDiskPositionChange(selectEl) {
  const tipo    = selectEl.dataset.tipo;
  const serial  = selectEl.dataset.serial;
  const newPos  = parseInt(selectEl.value, 10);
  if (!lastDisksData || !serial || !newPos) return;

  const order = lastDisksData
    .filter(d => (d.tipo || '').toUpperCase() === tipo)
    .sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99))
    .map(d => d.serial)
    .filter(Boolean);

  const from = order.indexOf(serial);
  if (from === -1) return;
  order.splice(from, 1);
  order.splice(newPos - 1, 0, serial);

  saveDiskOrder(tipo, order);
}

function tempColor(t) {
  if (!t) return 'var(--text-muted)';
  if (t > 55) return 'var(--red)';
  if (t > 45) return 'var(--amber)';
  return 'var(--green)';
}

async function loadTemps() {
  const data = await api('temps');
  if (data) renderTemps(data);
  schedule('temps', loadTemps, POLL_INTERVAL);
}

function renderTemps(data) {
  const el = document.getElementById('temps-content');
  if (!el) return;

  const cpu = data.cpu || {}, hba = data.hba || {};
  const groups = [
    { title: 'Processore', rows: [['Socket', cpu.temp_socket, 75, 90],
        ...Object.entries(cpu.cores || {}).map(([i, t]) => ['Core ' + i, t, 75, 90])] },
    { title: 'Controller HBA', rows: [['ROC C0', hba.temp_c0, hba.temp_warn ?? 60, hba.temp_crit ?? 70],
        ['ROC C1', hba.temp_c1, hba.temp_warn ?? 60, hba.temp_crit ?? 70]] },
    { title: 'Dischi', rows: (data.disks || []).map(d => [d.label || d.device, d.temp_c,
        d.tipo === 'HDD' ? 45 : 60, d.tipo === 'HDD' ? 55 : 70]) },
    { title: 'Scheda madre e RAM', rows: [['RAM', data.ram?.temp_c, 60, 80],
        ...Object.entries(data.mobo || {}).map(([k, v]) => [k, v, 70, 85])] },
  ].map(g => ({ ...g, rows: g.rows.filter(r => r[1] != null && !isNaN(r[1])) })).filter(g => g.rows.length);

  if (!groups.length) {
    setHTML(el, '<div class="empty-state">Nessun sensore leggibile.</div>');
    return;
  }

  const all  = groups.flatMap(g => g.rows.map(r => ({ name: r[0], group: g.title, t: +r[1], margin: r[2] - r[1] })));
  const near = all.reduce((a, b) => b.margin < a.margin ? b : a);
  const sum  = near.margin > 0
    ? `Il sensore più vicino alla soglia è <b>${escHtml(near.name)}</b>: ${fmtNum(near.t)} °C, ${fmtNum(near.margin)} sotto l'avviso.`
    : `<b>${escHtml(near.name)}</b> ha superato la soglia di avviso: ${fmtNum(near.t)} °C.`;

  setHTML(el, `<p class="lead">${sum}</p><div class="t-groups">` + groups.map(g => `
    <section class="panel t-group" data-key="${escHtml(g.title)}">
      <header class="p-head"><h3>${g.title}</h3></header>
      ${g.rows.map(([name, t, w, c]) => tempRow(name, +t, w, c)).join('')}
    </section>`).join('') + '</div>');
}

function tempRow(name, t, warn, crit) {
  const pos = v => Math.max(0, Math.min(100, (v - 20) / 80 * 100));
  const cls = t >= crit ? 'is-crit' : t >= warn ? 'is-warn' : '';
  return `<div class="t-row ${cls}" title="Avviso a ${warn} °C, critico a ${crit} °C">
    <span class="t-name">${escHtml(name)}</span>
    <span class="t-bar"><i style="width:${pos(t).toFixed(1)}%"></i><b style="left:${pos(warn)}%"></b><b style="left:${pos(crit)}%"></b></span>
    <span class="t-val">${fmtNum(t)}°</span>
  </div>`;
}

const FAN_NAMES = {
  pwm1: ['PWM1', 'Dissipatore CPU',  '2 ventole da 140 mm'],
  pwm2: ['PWM2', 'Estrazione Sup.',  'Ventola centrale superiore'],
  pwm3: ['PWM3', 'Estrazione Post.', 'Ventola posteriore case'],
  pwm4: ['PWM4', 'HBA + Frontali',   '2× Frontali + Pannello lat.'],
};

let lastFansData = null;

let fanManualState = {};

async function pollFans() {
  const data = await api('fans');
  if (data) { lastFansData = data; renderFansPage(data); }
  schedule('fans', pollFans, POLL_INTERVAL);
}

function renderFansPage(data) {
  const cur = data.current || {};

  const fk = document.getElementById('fans-kpis');
  if (fk) {
    const chans = Object.keys(FAN_NAMES).map(key => cur[key] || {});
    const pcts = chans.map(f => f.pct).filter(x => x != null);
    const rpms = chans.map(f => f.rpm || 0).filter(x => x > 0);
    const avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null;
    const maxRpm = rpms.length ? Math.max(...rpms) : null;
    const active = pcts.filter(x => x > 0).length;
    const ht = (data.hba_temp != null) ? Math.round(data.hba_temp) : null;
    setHTML(fk, [
      kpiTile('Velocità media', avg ?? '–', '%', pcts.length < 4 ? `letti ${pcts.length} canali su 4` : active + '/4 ventole attive', avg > 90 ? 'var(--red)' : avg > 70 ? 'var(--amber)' : 'var(--cyan)'),
      kpiTile('RPM di picco', maxRpm != null ? maxRpm : '–', '', 'giri/min massimi', 'var(--text-primary)'),
      kpiTile('Temp HBA', ht != null ? ht : '–', '°C', 'pilota la curva PWM4', ht != null ? _tempColor(ht) : null),
      kpiTile('Curva PWM4', 'Auto', '', 'segue la temperatura HBA', null),
    ].join(''));
  }

  const missing = Object.keys(FAN_NAMES).filter(k => (cur[k] || {}).pct == null && (cur[k] || {}).rpm == null);
  setHTML(document.getElementById('fans-warn'), missing.length ? `
    <div class="pg-banner is-warn"><div class="bd"><div class="bt">${missing.map(k => FAN_NAMES[k][0]).join(', ')}: nessuna lettura</div>
      <div class="bx">Le ventole possono girare lo stesso: è l'app che non trova il chip della scheda madre. Controlla sull'host che il driver sia caricato: <code>cat /sys/class/hwmon/hwmon*/name</code></div></div></div>` : '');

  const grid = document.getElementById('fans-detail');
  if (grid) {
    setHTML(grid, Object.entries(FAN_NAMES).map(([key, [id, role, desc]]) => {
      const ch  = parseInt(key.replace('pwm', ''), 10);
      const f   = cur[key] || {};
      const pct = f.pct || 0;
      const barCls = pct > 90 ? 'crit' : pct > 70 ? 'warn' : '';
      const manageable = ch <= 3;
      const state = fanManualState[ch] || { open: false };

      let manualBlock;
      if (!manageable) {
        manualBlock = `<p class="p-note">Automatica: la pilota lo script sull'host in base alla temperatura HBA.</p>`;
      } else if (state.open) {
        const pwmVal = state.pwm ?? f.pwm ?? 128;
        manualBlock = `
          <div class="fan-manual">
            <label for="fan-range-${ch}">Velocità manuale <b id="fan-manual-pct-${ch}">${Math.round(pwmVal/255*100)}%</b></label>
            <input type="range" id="fan-range-${ch}" min="0" max="255" value="${pwmVal}" oninput="onFanSliderInput(${ch}, this.value)">
            <div class="set-actions">
              <button class="btn btn-sm btn-primary" onclick="applyFanManual(${ch})">Applica</button>
              <button class="btn btn-sm" onclick="revertFanAuto(${ch})">Torna automatica</button>
              <button class="btn btn-sm" onclick="closeFanManual(${ch})">Chiudi</button>
            </div>
          </div>`;
      } else {
        const set = data.manual?.[ch];
        const how = set == null ? 'Automatica: la regola la scheda madre.'
          : !data.agent   ? `Scelta: ${Math.round(set / 255 * 100)}%, ma il servizio sull'host non risponde.`
          : data.agent.hot ? `Scelta: ${Math.round(set / 255 * 100)}%. Ora automatica perché la CPU è calda.`
          : `Fissata a mano al ${Math.round(set / 255 * 100)}%.`;
        manualBlock = `<p class="p-note">${how}</p>
          <div class="set-actions"><button class="btn btn-sm" onclick="openFanManual(${ch})">Imposta velocità</button>${
            set == null ? '' : `<button class="btn btn-sm" onclick="revertFanAuto(${ch})">Torna automatica</button>`}</div>`;
      }

      return `
        <div class="panel fan-card" data-key="${key}-${state.open ? 'open' : 'closed'}">
          <div class="fan-top">
            ${fanIcon(f.rpm, 'fan-big')}
            <div>
              <div class="big-num">${f.pct != null ? pct : '\u2013'}<small>%</small></div>
              <div class="p-note">${f.rpm != null ? fmtNum(f.rpm) + ' giri/min' : 'giri non disponibili'}</div>
            </div>
          </div>
          <h3>${role}</h3>
          <p class="p-note">${id} · ${desc} · valore ${f.pwm ?? '\u2013'} su 255</p>
          <div class="progress-wrap"><div class="progress-bar ${barCls}" style="width:${pct}%"></div></div>
          ${manualBlock}
        </div>`;
    }).join(''));
  }

  const ht = document.getElementById('hba-live-temp');
  if (ht) ht.textContent = data.hba_temp != null ? `Adesso l'HBA è a ${Math.round(data.hba_temp)} °C.` : '';
  drawFanCurve(data.curve || {});

  renderFanHistory(data.history || []);
}

function fanIcon(rpm, cls = '') {
  const r = rpm ? Math.max(100, Math.round(rpm / 100) * 100) : 0;
  const style = r ? `animation-duration:${(60 / r * 24).toFixed(2)}s` : 'animation:none';
  const blade = a => `<path transform="rotate(${a} 24 24)" d="M24 21c-6-3-8-12-3-15 5-2 9 5 5 14z"/>`;
  return `<svg class="fan-ico ${cls}" viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="1.5" opacity=".35"/>
    <g class="fan-rot" style="${style}" fill="currentColor">${[0, 72, 144, 216, 288].map(blade).join('')}<circle cx="24" cy="24" r="4"/></g></svg>`;
}

function drawFanCurve(curve) {
  const canvas = document.getElementById('fan-curve-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const pad = { l:50, r:20, t:20, b:40 };

  ctx.clearRect(0, 0, W, H);
  const ink = cssVar('--cyan'), dim = cssVar('--text-muted'), line = cssVar('--border'), bg = cssVar('--bg-card');

  const tMin = parseFloat(document.getElementById('curve-temp-min')?.value || curve.temp_min || 55);
  const tMax = parseFloat(document.getElementById('curve-temp-max')?.value || curve.temp_max || 75);
  const pMin = parseFloat(document.getElementById('curve-pwm-min')?.value  || curve.pwm_min  || 100);
  const pMax = parseFloat(document.getElementById('curve-pwm-max')?.value  || curve.pwm_max  || 255);

  const toX = t => pad.l + (t - 30) / (90 - 30) * (W - pad.l - pad.r);
  const toY = p => H - pad.b - (p / 255) * (H - pad.t - pad.b);

  ctx.strokeStyle = line; ctx.lineWidth = 1;
  for (let t = 30; t <= 90; t += 10) {
    ctx.beginPath(); ctx.moveTo(toX(t), pad.t); ctx.lineTo(toX(t), H-pad.b); ctx.stroke();
    ctx.fillStyle = dim; ctx.font = '12px Inter, sans-serif';
    ctx.fillText(t+'°C', toX(t)-10, H-pad.b+14);
  }
  for (let p = 0; p <= 255; p += 50) {
    ctx.beginPath(); ctx.moveTo(pad.l, toY(p)); ctx.lineTo(W-pad.r, toY(p)); ctx.stroke();
    ctx.fillStyle = dim;
    ctx.fillText(Math.round(p/2.55)+'%', 4, toY(p)+4);
  }

  ctx.beginPath();
  ctx.moveTo(toX(30), toY(pMin));
  ctx.lineTo(toX(tMin), toY(pMin));
  ctx.lineTo(toX(tMax), toY(pMax));
  ctx.lineTo(toX(90), toY(pMax));
  ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(toX(30), H-pad.b); ctx.lineTo(toX(30), toY(pMin));
  ctx.lineTo(toX(tMin), toY(pMin)); ctx.lineTo(toX(tMax), toY(pMax));
  ctx.lineTo(toX(90), toY(pMax)); ctx.lineTo(toX(90), H-pad.b); ctx.closePath();
  ctx.fillStyle = ink + '1f'; ctx.fill();

  [[tMin, pMin],[tMax, pMax]].forEach(([t, p]) => {
    ctx.beginPath(); ctx.arc(toX(t), toY(p), 6, 0, Math.PI*2);
    ctx.fillStyle = ink; ctx.fill();
    ctx.strokeStyle = bg; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = ink; ctx.font = '12px Inter, sans-serif';
    ctx.fillText(`${t}°C / ${Math.round(p/2.55)}%`, toX(t)+10, toY(p)-6);
  });
}

function renderFanHistory(history) {
  const v = (r, k) => r[k + '_val'] != null ? Math.round(r[k + '_val'] / 2.55) : null;
  lineChart('fan-history-chart', history.map(r => new Date(r.timestamp).getTime()), [
    { label: 'Dissipatore CPU', data: history.map(r => v(r, 'pwm1')), color: '--cyan' },
    { label: 'Superiore',       data: history.map(r => v(r, 'pwm2')), color: '--purple' },
    { label: 'Posteriore',      data: history.map(r => v(r, 'pwm3')), color: '--amber' },
    { label: 'HBA e frontali',  data: history.map(r => v(r, 'pwm4')), color: '--green' },
  ], { fmt: x => x + '%', min: 0, max: 100, legend: true });
}

function saveFanCurve() {
  const payload = {
    temp_min: parseFloat(document.getElementById('curve-temp-min').value),
    temp_max: parseFloat(document.getElementById('curve-temp-max').value),
    pwm_min:  parseFloat(document.getElementById('curve-pwm-min').value),
    pwm_max:  parseFloat(document.getElementById('curve-pwm-max').value),
  };
  fetch(API_BASE + '/fan_curve', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(r => r.json()).then(d => {
    if (d.ok) showToast('Curva salvata', 'success', { detail: d.note || '' });
    else showToast('Errore salvataggio curva', 'danger', { detail: d.error || '' });
  }).catch(() => showToast('Errore di rete', 'danger'));
  drawFanCurve(payload);
}

function openFanManual(ch) {
  const f = (lastFansData?.current || {})['pwm' + ch] || {};
  fanManualState[ch] = { open: true, pwm: lastFansData?.manual?.[ch] ?? f.pwm ?? 128 };
  if (lastFansData) renderFansPage(lastFansData);
}

function closeFanManual(ch) {
  delete fanManualState[ch];
  if (lastFansData) renderFansPage(lastFansData);
}

function onFanSliderInput(ch, val) {
  const pwm = parseInt(val, 10);
  fanManualState[ch] = { ...(fanManualState[ch] || {}), open: true, pwm };
  const pctEl = document.getElementById('fan-manual-pct-' + ch);
  if (pctEl) pctEl.textContent = Math.round(pwm / 255 * 100) + '%';
}

async function applyFanManual(ch) {
  const pwm = fanManualState[ch]?.pwm ?? 128;
  try {
    const r = await fetch(API_BASE + '/fan_set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: ch, mode: 'manual', pwm })
    });
    const res = await r.json();
    if (res && res.ok) {
      showToast(`PWM${ch}: ${Math.round(pwm / 255 * 100)}%, arriva alla ventola in pochi secondi`, 'success');
      if (lastFansData) (lastFansData.manual = lastFansData.manual || {})[ch] = pwm;
      closeFanManual(ch);
    }
    else showToast('Errore impostazione ventola', 'danger', { detail: res?.error || '' });
  } catch (e) {
    showToast('Errore di rete durante l\'impostazione', 'danger');
  }
}

async function revertFanAuto(ch) {
  try {
    const r = await fetch(API_BASE + '/fan_set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel: ch, mode: 'auto' })
    });
    const res = await r.json();
    if (res && res.ok) {
      showToast(`PWM${ch} torna automatica in pochi secondi`, 'success');
      if (lastFansData?.manual) lastFansData.manual[ch] = null;
    }
    else showToast('Errore ripristino automatico', 'danger', { detail: res?.error || '' });
  } catch (e) {
    showToast('Errore di rete durante il ripristino', 'danger');
  }
  closeFanManual(ch);
}

function escHtml(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

window.addEventListener('load', () => {
  startUps();
  navigateTo(pageFromHash());
});
