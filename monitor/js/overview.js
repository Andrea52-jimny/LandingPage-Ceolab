let ovData  = null;
let ovHist  = null;
let ovHistT = 0;

async function loadOverview() {
  if (upsData) renderOverviewPower();
  if (Date.now() - ovHistT > 60000) {
    ovHistT = Date.now();
    api('charts', { hours: 1 }).then(h => { if (h) { ovHist = h; if (ovData) renderOverview(); } });
  }
  const d = await api('dashboard');
  if (d) ovData = d;
  if (currentPage !== 'overview') return;
  if (d) renderOverview();
  else if (!ovData) setHTML(document.getElementById('ov-verdict'),
    '<h2>Il backend non risponde</h2><p>Controlla che il container homelab-backend sia avviato. Riprovo da solo ogni 5 secondi.</p>');
  schedule('overview', loadOverview, POLL_INTERVAL);
}

function renderOverviewPower() {
  const el = document.getElementById('ov-power');
  if (!el || !upsData) return;
  setHTML(el, powerScene(upsData) + (upsData.ok ? ''
    : `<p class="stage-note">${escHtml(upsData.error)} <a href="#ups">Apri la pagina UPS</a></p>`));
  if (ovData) renderVerdict();
}

function renderOverview() {
  if (!document.getElementById('ov-vitals')) return;
  renderVerdict();
  renderVitals();
  renderOvDisks(ovData.disks || []);
  setHTML(document.getElementById('ov-pools'), poolsHtml(ovData.pools || []));
  renderOvFans(ovData.fans || {});

  const guests = [...(ovData.vms || []), ...(ovData.lxcs || [])];
  renderVMList(guests, 'ov-guests', 'ov-guest-n', 'guest');
}

function ovIssues(d, u) {
  const out = [];
  const known = new Set(d.known_issues || []);
  const add = (sev, text, page, key = '') => out.push({ sev, text, page, key, known: !!key && known.has(key) });

  if (u && u.ok) {
    if (upsOnBattery(u) || u.state !== 'online') add(u.state === 'battery' ? 'warn' : 'crit', 'UPS: ' + u.label.toLowerCase(), 'ups');
    u.notes.filter(n => n.severity !== 'ok').forEach(n => add(n.severity, 'UPS: ' + n.text.toLowerCase(), 'ups'));
  }
  (d.disks || []).forEach(x => {
    const s = diskState(x);
    const why = (x.health_reasons || []).join(', ') || diskStateLabel(s).toLowerCase();
    if (s !== 'ok') add(s, `${x.label || x.device}: ${why}`, 'disks', x.serial ? `disk:${x.serial}:${s}:${why}`.slice(0, 200) : '');
  });
  (d.disks_missing || []).forEach(m => add('crit', `${m.label || m.serial} non rilevato`, 'disks', 'missing:' + m.serial));
  (d.pools || []).forEach(p => {
    const err = (p.read_err || 0) + (p.write_err || 0) + (p.cksum_err || 0);
    if ((p.state || '').toUpperCase() !== 'ONLINE') add('crit', `Pool ${p.name}: ${p.state}`, 'hardware', `pool:${p.name}:${p.state}`);
    if (p.data_errors === true || err > 0)     add('crit', `Pool ${p.name}: errori sui dati`, 'hardware');
    else if (p.cap_pct >= 85)                       add('warn', `Pool ${p.name} pieno al ${p.cap_pct}%`, 'hardware');
    if (p.stale) add('warn', `Pool ${p.name}: dato non aggiornato`, 'hardware');
  });
  const temp = (name, t, w, c, page) => {
    if (t != null && t >= w) add(t >= c ? 'crit' : 'warn', `${name} a ${fmtNum(t)} °C`, page);
  };
  temp('CPU', d.cpu?.temp_socket, 75, 90, 'temps');
  temp('HBA', d.hba?.temp_c0, d.hba?.temp_warn ?? 60, d.hba?.temp_crit ?? 70, 'temps');
  if (d.hba?.stale) add('warn', 'HBA: temperatura non aggiornata', 'temps');

  return out.sort((a, b) => (b.sev === 'crit') - (a.sev === 'crit'));
}

function renderVerdict() {
  const el = document.getElementById('ov-verdict');
  if (!el) return;
  const all_  = ovIssues(ovData, upsData);
  const list  = all_.filter(i => !i.known);
  const known = all_.filter(i => i.known);
  const crit = list.filter(i => i.sev === 'crit').length;
  const n = (k, uno, tanti) => k === 1 ? uno : k + ' ' + tanti;

  const title = crit ? n(crit, 'Un problema da risolvere', 'problemi da risolvere')
    : list.length ? n(list.length, 'Una cosa da controllare', 'cose da controllare')
    : 'Tutto regolare';
  const all = [...(ovData.vms || []), ...(ovData.lxcs || [])];
  const run = all.filter(v => v.status === 'running').length;

  setHTML(el, `<h2>${title}</h2>` + (list.length
    ? `<ul class="issues">${list.map(i => `<li class="issue is-${i.sev}"><a href="#${i.page}">${escHtml(i.text)}</a>${
        i.key ? `<button type="button" data-key="${escHtml(i.key)}" onclick="setKnownIssue(this.dataset.key, true)" title="Non contarlo più, finché la situazione resta questa">È voluto</button>` : ''}</li>`).join('')}</ul>`
    : `<p>${known.length ? 'Nessun problema nuovo' : `${(ovData.disks || []).length} dischi e ${(ovData.pools || []).length} pool sani`}, ${run} fra VM e container in funzione.</p>`) + (known.length
    ? `<p class="known">Già noti: ${known.map(i => `<span><a href="#${i.page}">${escHtml(i.text)}</a> <button type="button" data-key="${escHtml(i.key)}" onclick="setKnownIssue(this.dataset.key, false)">Segnala di nuovo</button></span>`).join('')}</p>` : ''));
}

async function setKnownIssue(key, known) {
  try {
    const r = await fetch(API_BASE + '/known_issue', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, known }),
    });
    const res = await r.json();
    if (!r.ok || !res.ok) throw new Error(res.error || 'HTTP ' + r.status);
    ovData.known_issues = res.known;
    renderVerdict();
  } catch (e) { showToast('Avviso non aggiornato: ' + e.message, 'error'); }
}

function sparkline(values, color, max) {
  const v = (values || []).map(x => x == null ? null : Number(x)).filter(x => x != null && !isNaN(x));
  if (v.length < 2) return '<div class="spark"></div>';
  const top = max || Math.max(...v) * 1.15 || 1;
  const pts = v.map((y, i) => `${(i / (v.length - 1) * 100).toFixed(2)},${(38 - Math.min(1, y / top) * 36).toFixed(2)}`);
  return `<svg class="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" style="color:var(${color})">
    <polygon points="0,40 ${pts.join(' ')} 100,40" fill="currentColor" opacity=".14"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}

function renderVitals() {
  const { cpu = {}, ram = {}, hba = {}, net = {} } = ovData;
  const h = ovHist || {};
  const cls = (v, w, c) => v == null ? '' : v >= c ? 'is-crit' : v >= w ? 'is-warn' : '';
  const card = (page, name, val, unit, sub, spark, state) => `<a class="vital ${state}" href="#${page}">
    <span class="vt-name">${name}</span>
    <span class="big-num">${val}<small>${unit}</small></span>
    <span class="vt-sub">${sub}</span>${spark}</a>`;
  const rate = v => { const [n, u] = fmtRate(v).split(' '); return [n, u || '']; };
  const [rx, rxU] = rate(net.rx_rate);

  setHTML(document.getElementById('ov-vitals'),
    card('temps', 'CPU', fmtNum(cpu.usage_pct), '%',
      `${fmtNum(cpu.temp_socket)} °C · ${cpu.freq_mhz ? fmtNum(cpu.freq_mhz / 1000, 1) + ' GHz' : '–'}`,
      sparkline(h.cpu_history?.map(r => r.usage_pct), '--cyan', 100), cls(cpu.temp_socket, 75, 90))
  + card('charts', 'Memoria', ram.total_gb ? fmtNum(ram.used_gb, 1) : '–', 'GB',
      ram.total_gb ? `${fmtNum(ram.pct)}% di ${fmtNum(ram.total_gb)} GB` : 'nodo non leggibile',
      sparkline(h.ram_history?.map(r => r.used_gb), '--purple', ram.total_gb), '')
  + card('temps', 'Controller HBA', fmtNum(hba.temp_c0), '°C',
      `avviso a ${hba.temp_warn ?? 60} °C`,
      sparkline(h.hba_history?.map(r => r.temp_c0), '--amber', 90), cls(hba.temp_c0, hba.temp_warn ?? 60, hba.temp_crit ?? 70))
  + card('charts', 'Rete in entrata', rx, rxU,
      `in uscita ${fmtRate(net.tx_rate)}`,
      sparkline(h.net_history?.series?.map(p => p.rx), '--cyan'), ''));
}

function renderOvDisks(disks) {
  const types = [['NVME', 'NVMe'], ['SSD', 'SSD'], ['HDD', 'HDD']];
  setHTML(document.getElementById('ov-disks'), types.map(([t, name]) => {
    const list = disks.filter(d => (d.tipo || '').toUpperCase() === t);
    if (!list.length) return '';
    return `<div class="od-row" data-key="${t}"><span class="od-type">${name}</span><div class="od-list">
      ${list.map(d => {
        const s = diskState(d);
        return `<button type="button" class="od is-${s}" onclick="gotoDisk('${escHtml(d.serial || '')}')"
          title="${escHtml(diskStateLabel(s) + ((d.health_reasons || []).length ? ': ' + d.health_reasons.join(', ') : ''))}">
          <b>${escHtml((d.label || d.device || '–').replace(/^(NVMe|SSD|HDD)\s+/i, ''))}</b><span>${d.temp_c != null ? d.temp_c + '°' : '–'}</span></button>`;
      }).join('')}</div></div>`;
  }).join('') || '<div class="empty-state">Nessun disco rilevato</div>');
}

function poolsHtml(pools) {
  if (!pools.length) return '<div class="empty-state">Nessun pool rilevato</div>';
  return pools.map(p => {
    const bad  = (p.state || '').toUpperCase() !== 'ONLINE';
    const err  = (p.read_err || 0) + (p.write_err || 0) + (p.cksum_err || 0);
    const job  = (label, pct) => pct == null ? '' : `<div class="pl-job">${label} al ${fmtNum(pct, 1)}%${poolBar(pct, 'is-job')}</div>`;
    return `<div class="pl-row ${bad ? 'is-bad' : ''}" data-key="${escHtml(p.name)}">
      <div class="pl-head"><span class="pl-name">${escHtml(p.name)}</span><span class="pl-state">${escHtml(p.state || '–')}</span></div>
      ${poolBar(p.cap_pct, bad ? 'is-crit' : null)}
      <div class="pl-foot"><span>${p.cap_pct != null ? p.cap_pct + '% occupato' : '–'}</span>
        <span>${fmtNum(p.alloc_gb)} di ${fmtNum(p.size_gb)} GB</span><span>framm. ${p.frag_pct ?? '–'}%</span></div>
      ${p.data_errors === true || err ? `<div class="pl-err">Errori: ${p.read_err || 0} lettura, ${p.write_err || 0} scrittura, ${p.cksum_err || 0} checksum</div>` : ''}
      ${job('Scrub', p.scrub_pct)}${job('Ricostruzione', p.rebuild_pct)}
    </div>`;
  }).join('');
}

function renderOvFans(fans) {
  setHTML(document.getElementById('ov-fans'), Object.entries(FAN_NAMES).map(([k, [, role]]) => {
    const f = fans[k] || {};
    return `<div class="of">${fanIcon(f.rpm)}<div><b>${f.rpm != null ? fmtNum(f.rpm) : '–'}</b><small> giri/min</small><br>
      <span>${role}${f.pct != null ? ' · ' + f.pct + '%' : ''}</span></div></div>`;
  }).join(''));
}
