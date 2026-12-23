let hwData = null;
let hwSel  = null;

async function loadHardware() {
  const data = await api('dashboard');
  if (data) {
    hwData = data;
    renderHwMap(data);
    renderHwPanel();
    renderHwSummary(data);
    renderHwBanners(data);
  } else {
    const el = document.getElementById('hw-case');
    if (el) el.innerHTML = '<div style="padding:24px;color:var(--red)">Backend non raggiungibile</div>';
  }
  schedule('hardware', loadHardware, POLL_INTERVAL);
}

function hwBtn(id, cls, style, inner) {
  const sel = (hwSel === id) ? ' is-selected' : '';
  return `<button type="button" class="hw-item ${cls}${sel}" style="${style}"
            onclick="hwSelect('${id}')" aria-pressed="${hwSel === id}">${inner}</button>`;
}

function hwStateClass(s) {
  return s === 'crit' ? 'is-crit' : (s === 'warn' ? 'is-warn' : '');
}

function hwTempClass(t, warn, crit) {
  if (t === null || t === undefined) return '';
  if (t >= crit) return 'is-crit';
  if (t >= warn) return 'is-warn';
  return '';
}

function ramFillClass(pct) {
  if (pct == null) return '';
  if (pct >= 92) return 'is-crit';
  if (pct >= 80) return 'is-warn';
  return '';
}

function fmtRate(bps) {
  if (bps == null) return '\u2013';
  if (bps < 1024)            return Math.round(bps) + ' B/s';
  if (bps < 1024 * 1024)     return (bps / 1024).toFixed(bps < 10240 ? 1 : 0).replace('.', ',') + ' kB/s';
  if (bps < 1024 * 1024 * 1024) return (bps / 1048576).toFixed(bps < 10485760 ? 2 : 1).replace('.', ',') + ' MB/s';
  return (bps / 1073741824).toFixed(2).replace('.', ',') + ' GB/s';
}

function netSpark(series, w, h) {
  w = w || 260; h = h || 56;
  const pts = (series || []).filter(p => p.rx != null || p.tx != null);
  if (pts.length < 2) return '<div class="net-nodata">storico non ancora disponibile</div>';

  const max = Math.max(1, ...pts.map(p => Math.max(p.rx || 0, p.tx || 0)));
  const path = key => pts.map((p, i) => {
    const x = (i / (pts.length - 1)) * (w - 4) + 2;
    const y = h - 3 - ((p[key] || 0) / max) * (h - 8);
    return (i ? 'L ' : 'M ') + x.toFixed(1) + ' ' + y.toFixed(1);
  }).join(' ');

  return `<svg viewBox="0 0 ${w} ${h}" role="img"
               aria-label="Traffico di rete, picco ${fmtRate(max)}"
               style="width:100%;height:${h}px;display:block">
            <path d="${path('rx')}" fill="none" stroke="var(--cyan)"  stroke-width="1.6" stroke-linejoin="round"/>
            <path d="${path('tx')}" fill="none" stroke="var(--purple)" stroke-width="1.6" stroke-linejoin="round"/>
          </svg>
          <div class="net-legend">
            <span><i class="rx"></i>in</span>
            <span><i class="tx"></i>out</span>
            <span class="pk">picco ${fmtRate(max)}</span>
          </div>`;
}

function poolFillClass(pct) {
  if (pct == null) return '';
  if (pct >= 85) return 'is-crit';
  if (pct >= 70) return 'is-warn';
  return '';
}

function poolBar(pct, forced) {
  const w = pct == null ? 0 : Math.max(0, Math.min(100, pct));
  const cls = forced || poolFillClass(pct);
  return `<span class="pl-bar ${cls}" role="img"
                aria-label="riempimento ${pct == null ? 'sconosciuto' : pct + ' per cento'}"
          ><span class="pl-fill" style="width:${w}%"></span></span>`;
}

function renderHwMap(d) {
  const el = document.getElementById('hw-case');
  if (!el) return;

  const disks = d.disks || [];
  const hdds  = disks.filter(x => (x.tipo || '').toUpperCase() === 'HDD');
  const ssds  = disks.filter(x => (x.tipo || '').toUpperCase() === 'SSD');
  const nvmes = disks.filter(x => (x.tipo || '').toUpperCase() === 'NVME');
  const fans  = d.fans || {};
  const hba   = d.hba  || {};
  const cpu   = d.cpu  || {};
  const ram   = d.ram  || {};
  const pools = d.pools || [];

  const bayH  = hdds.length * 58 + 56;
  const ssdH  = ssds.length * 58 + 32;
  const poolT = 88 + ssdH + 28;
  const poolH = 64 + Math.min(4, Math.max(1, pools.length)) * 34;

  const MB_BOTTOM  = 488;
  const FAN_BOTTOM = 616;
  const caseH = Math.max(88 + bayH, poolT + poolH, MB_BOTTOM, FAN_BOTTOM) + 24;
  el.style.height = caseH + 'px';

  let h = '';

  h += `<div class="hw-zone" style="left:24px;top:88px;width:236px;height:${bayH}px"></div>`;
  h += `<div class="hw-zone" style="left:292px;top:88px;width:432px;height:400px"></div>`;
  h += `<div class="hw-zone" style="left:292px;top:520px;width:432px;height:96px"></div>`;
  h += `<div class="hw-zone" style="left:756px;top:88px;width:236px;height:${ssdH}px"></div>`;

  h += `<div class="hw-title">Case ATX, vista interna</div>`;
  h += `<div class="hw-sub">${escHtml(cpuModelShort(cpu))} · ${ram.total_gb ? Math.round(ram.total_gb) + ' GB' : '–'} · ${escHtml(hba.model || 'HBA')}</div>`;

  h += `<div class="hw-zlabel" style="left:40px;top:100px">Bay 3.5" · ${hdds.length}× HDD</div>`;
  h += `<div class="hw-zlabel" style="left:308px;top:100px">Scheda madre</div>`;
  h += `<div class="hw-zlabel" style="left:308px;top:532px">Ventole PWM</div>`;
  h += `<div class="hw-zlabel" style="left:772px;top:100px">Cage 2.5" · ${ssds.length}× SSD</div>`;

  hdds.forEach((x, i) => {
    const st = hwStateClass(x.health_state);
    const bad = x.health_state === 'warn' || x.health_state === 'crit';
    const val = bad ? '⚠ ' + (x.reallocated ?? '!') : (x.temp_c != null ? x.temp_c + '°' : '–');
    h += hwBtn('disk:' + x.serial, st,
      `left:44px;top:${128 + i * 58}px;width:196px;height:44px`,
      `<span class="hw-dot"></span><span class="hw-name">${escHtml(x.label || 'HDD')} · ${escHtml(x.brand || '')}</span><span class="hw-val">${val}</span>`);
  });

  ssds.forEach((x, i) => {
    const st = hwStateClass(x.health_state);
    const bad = x.health_state === 'warn' || x.health_state === 'crit';
    const val = bad ? '⚠' : (x.temp_c != null ? x.temp_c + '°' : '–');
    h += hwBtn('disk:' + x.serial, st,
      `left:776px;top:${128 + i * 58}px;width:196px;height:44px`,
      `<span class="hw-dot"></span><span class="hw-name">${escHtml(x.label || 'SSD')} · ${escHtml(x.brand || '')}</span><span class="hw-val">${val}</span>`);
  });

  const cpuT = cpu.temp_socket;
  h += hwBtn('cpu', 'hw-block ' + hwTempClass(cpuT, 75, 90),
    'left:340px;top:140px;width:128px;height:128px',
    `<span class="hw-k">CPU</span>
     <span class="hw-big">${cpuT != null ? Math.round(cpuT) + '°' : '–'}</span>
     <span class="hw-s">${cpu.usage_pct != null ? Math.round(cpu.usage_pct) + '%' : '–'} · ${cpu.freq_mhz ? Math.round(cpu.freq_mhz) + ' MHz' : '–'}</span>`);

  const ramPct = (ram.total_gb && ram.used_gb != null && ram.total_gb > 0)
    ? Math.max(0, Math.min(100, Math.round((ram.used_gb / ram.total_gb) * 100)))
    : null;
  const ramCls = ramFillClass(ramPct);
  [512, 546, 580, 614].forEach(x => {
    h += hwBtn('ram', 'hw-stick ' + ramCls,
      `left:${x}px;top:128px;width:26px;height:152px`,
      `<span class="ram-fill" style="height:${ramPct == null ? 0 : ramPct}%"></span>`);
  });
  h += `<div class="hw-zlabel" style="left:512px;top:290px;font-family:var(--font-mono);letter-spacing:0">${
        ram.total_gb
          ? Math.round(ram.total_gb) + ' GB · ' +
            (ram.used_gb != null ? ram.used_gb.toFixed(1).replace('.', ',') + ' usati' : '–') +
            (ramPct != null ? ' · ' + ramPct + '%' : '')
          : 'RAM –'}</div>`;

  const hbaT = hba.temp_c0;
  h += hwBtn('hba', hwTempClass(hbaT, hba.temp_warn ?? 60, hba.temp_crit ?? 70),
    'left:324px;top:328px;width:240px;height:52px',
    `<span class="hw-dot"></span><span class="hw-name" style="font-family:var(--font-ui);font-size:13px;font-weight:600">${escHtml(hba.model || 'HBA')}</span><span class="hw-val">${hbaT != null ? Math.round(hbaT) + '°' : '–'}</span>`);

  nvmes.forEach((x, i) => {
    h += hwBtn('disk:' + x.serial, hwStateClass(x.health_state),
      `left:596px;top:${328 + i * 30}px;width:104px;height:22px;padding:0 8px`,
      `<span class="hw-dot" style="width:6px;height:6px"></span><span class="hw-name" style="font-size:10px">${escHtml(x.label || 'NVMe')} · ${x.temp_c != null ? x.temp_c + '°' : '–'}</span>`);
  });

  const net   = d.net || {};
  const netUp = (net.interfaces || []).filter(i => i.active);
  const netNames = netUp.length
    ? netUp.slice(0, 3).map(i => i.name).join(' \u00b7 ')
    : 'nessuna interfaccia attiva';
  h += hwBtn('net', 'hw-block pl-card' + (net.ok === false ? ' is-warn' : ''),
    'left:324px;top:400px;width:376px;height:72px',
    `<span class="hw-k">Rete \u00b7 ${escHtml(netNames)}</span>
     <span class="net-rates">
       <span class="net-r"><i class="rx"></i>${fmtRate(net.rx_rate)}</span>
       <span class="net-r"><i class="tx"></i>${fmtRate(net.tx_rate)}</span>
     </span>`);

  const fanLabels = { pwm1: 'Front 1', pwm2: 'Front 2', pwm3: 'CPU', pwm4: 'Rear (HBA)' };
  ['pwm1', 'pwm2', 'pwm3', 'pwm4'].forEach((k, i) => {
    const f = fans[k] || {};
    h += hwBtn('fan:' + k, 'hw-fan',
      `left:${316 + i * 102}px;top:552px;width:88px;height:52px`,
      `${fanIcon(f.rpm)}<span class="hw-k">${fanLabels[k]}</span><span class="hw-v">${f.rpm != null ? f.rpm + ' rpm' : '–'}</span>`);
  });

  const poolLines = pools.slice(0, 4).map(p => {
    const pct = p.cap_pct != null ? Math.round(p.cap_pct) : null;
    return `<span class="pl-mini">
              <span class="pl-mtop">
                <span class="pl-name">${escHtml(p.name)}</span>
                <span class="pl-pct">${pct != null ? pct + '%' : '–'}</span>
              </span>
              ${poolBar(pct)}
            </span>`;
  }).join('');
  const poolBad = pools.some(p => (p.state || '').toUpperCase() !== 'ONLINE');
  h += hwBtn('pools', 'hw-block pl-card ' + (poolBad ? 'is-crit' : ''),
    `left:756px;top:${poolT}px;width:236px;height:${poolH}px`,
    `<span class="hw-k">Pool ZFS</span>${poolLines || '<span class="hw-s">nessun pool</span>'}`);

  setHTML(el, h);
  hwFit();
}

const HW_CANVAS_W = 1016;

function hwFit() {
  const el     = document.getElementById('hw-case');
  const scroll = el && el.parentElement;
  if (!el || !scroll) return;

  const avail = scroll.clientWidth;
  if (!avail) return;

  const scale = Math.min(1.45, Math.max(0.72, avail / HW_CANVAS_W));
  el.style.transform = scale === 1 ? '' : 'scale(' + scale + ')';

  const baseH = parseFloat(el.style.height) || 640;
  scroll.style.height = Math.ceil(baseH * scale) + 'px';
  scroll.style.overflowX = HW_CANVAS_W * scale > avail + 1 ? 'auto' : 'hidden';
}

if (!window.__hwFitBound) {
  window.__hwFitBound = true;
  let t = null;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(hwFit, 120);
  });
}

function cpuModelShort(cpu) {
  return cpu && cpu.model ? cpu.model : 'Processore';
}

function hwSelect(id) {
  hwSel = id;
  renderHwMap(hwData);
  renderHwPanel();
}

function kv(k, v, cls) {
  return `<div class="hw-kv"><span class="k">${escHtml(k)}</span><span class="v ${cls || ''}">${v}</span></div>`;
}

function renderHwPanel() {
  const el = document.getElementById('hw-panel');
  if (!el || !hwData) return;

  if (!hwSel) {
    const bad = (hwData.disks || []).find(x => x.health_state === 'crit')
             || (hwData.disks || []).find(x => x.health_state === 'warn');
    hwSel = bad ? 'disk:' + bad.serial : 'cpu';
  }

  let title = '', sub = '', chip = '', rows = '', extra = '';

  if (hwSel.startsWith('disk:')) {
    const serial = hwSel.slice(5);
    const d = (hwData.disks || []).find(x => x.serial === serial);
    if (!d) { hwSel = 'cpu'; return renderHwPanel(); }
    const isSsd = ['SSD', 'NVME'].includes((d.tipo || '').toUpperCase());

    title = `${d.label || d.tipo} — ${d.brand || ''}`.trim();
    sub   = `${d.serial} · ${d.device || ''}`;
    chip  = stateChip(d.health_state);
    rows  = kv('Temperatura', d.temp_c != null ? d.temp_c + ' °C' : '–')
          + kv('Settori riallocati (5)', d.reallocated ?? '–', d.reallocated > 0 ? 'warn' : '')
          + kv('Settori pendenti (197)', d.pending ?? '–', d.pending > 0 ? 'crit' : '')
          + kv('Non correggibili (198)', d.uncorrect ?? '–', d.uncorrect > 0 ? 'crit' : '')
          + kv('Errori CRC UDMA (199)', d.crc_errors ?? '–', d.crc_errors > 0 ? 'warn' : '')
          + (isSsd
              ? kv('Vita residua', d.health_pct != null ? d.health_pct + ' %' : '–')
              : kv('Spin-up time (3)', fmtSpinUp(d.spin_up_ms)))
          + kv('Autodiagnosi smartctl', d.health_ok === false ? 'FAILED' : (d.health_ok === true ? 'PASSED' : '–'),
               d.health_ok === false ? 'crit' : 'ok');

    if (d.health_reasons && d.health_reasons.length) {
      extra = `<div class="hw-note"><b>Perché non è verde</b>
        <p>${escHtml(d.health_reasons.join('. '))}.
        ${d.health_ok !== false ? 'Il disco si autodiagnostica ancora PASSED: le soglie interne di smartctl scattano molto più tardi di queste.' : ''}</p></div>`;
    }
    extra += `<button type="button" class="btn-primary" style="width:100%;margin-top:14px"
                onclick="gotoDisk('${escHtml(d.serial)}')">Apri tutti gli attributi SMART</button>`;

  } else if (hwSel === 'cpu') {
    const c = hwData.cpu || {};
    const cores = c.cores || {};
    title = 'Processore';
    sub   = cpuModelShort(c);
    chip  = stateChip(c.temp_socket >= 90 ? 'crit' : (c.temp_socket >= 75 ? 'warn' : 'ok'));
    rows  = kv('Temperatura package', c.temp_socket != null ? Math.round(c.temp_socket) + ' °C' : '–')
          + Object.keys(cores).sort().map(k => kv('Core ' + k, Math.round(cores[k]) + ' °C')).join('')
          + kv('Utilizzo', c.usage_pct != null ? Math.round(c.usage_pct) + ' %' : '–')
          + kv('Frequenza', c.freq_mhz ? Math.round(c.freq_mhz) + ' MHz' : '–');

  } else if (hwSel === 'ram') {
    const r = hwData.ram || {};
    const pct = (r.total_gb && r.used_gb != null) ? Math.round(r.used_gb / r.total_gb * 100) : null;
    title = 'Memoria';
    sub   = 'DDR4 · letta dal nodo Proxmox';
    chip  = stateChip(pct >= 95 ? 'crit' : (pct >= 85 ? 'warn' : 'ok'));
    rows  = kv('Totale', r.total_gb != null ? r.total_gb.toFixed(1) + ' GB' : '–')
          + kv('In uso', r.used_gb != null ? r.used_gb.toFixed(1) + ' GB' : '–')
          + kv('Libera', r.free_gb != null ? r.free_gb.toFixed(1) + ' GB' : '–')
          + kv('Occupazione', pct != null ? pct + ' %' : '–');
    if (r.total_gb == null) {
      extra = `<div class="hw-note"><b>Nessun dato dal nodo</b>
        <p>La RAM reale si legge dall'API Proxmox: dentro l'LXC <code>/proc/meminfo</code> mostrerebbe il limite del container.
        Controlla host e token nelle <a href="#" onclick="gotoPage('settings');return false">Impostazioni</a>, e che il token abbia il ruolo PVEAuditor.</p></div>`;
    }

  } else if (hwSel === 'hba') {
    const hb = hwData.hba || {};
    const warn = hb.temp_warn ?? 60, crit = hb.temp_crit ?? 70;
    title = 'Controller HBA';
    sub   = (hb.model || '–') + ' · IT mode';
    chip  = stateChip(hb.temp_c0 >= crit ? 'crit' : (hb.temp_c0 >= warn ? 'warn' : 'ok'));
    rows  = kv('Temperatura ROC', hb.temp_c0 != null ? hb.temp_c0 + ' °C' : '–')
          + kv('Secondo controller', hb.temp_c1 != null ? hb.temp_c1 + ' °C' : '–')
          + kv('Dischi collegati', (hwData.disks || []).filter(x => (x.tipo || '') === 'HDD').length)
          + kv('Soglie', `${warn} / ${crit} °C`)
          + kv('Origine del dato', hb.source === 'file' ? 'file pubblicato dall\'host' : (hb.source || '–'));
    if (hb.stale) {
      extra = `<div class="hw-note"><b>Dato vecchio</b><p>Il file pubblicato dall'host non viene aggiornato: controlla il timer di <code>hba_temp_publish.sh</code>.</p></div>`;
    }

  } else if (hwSel.startsWith('fan:')) {
    const k = hwSel.slice(4);
    const f = (hwData.fans || {})[k] || {};
    const names = { pwm1: 'Front 1', pwm2: 'Front 2', pwm3: 'CPU', pwm4: 'Rear (pilotata dall\'HBA)' };
    title = 'Ventola — ' + (names[k] || k);
    sub   = `hwmon ${k} / fan${k.slice(-1)}_input`;
    chip  = stateChip(f.rpm === 0 ? 'crit' : 'ok');
    rows  = kv('Giri', f.rpm != null ? f.rpm + ' rpm' : '–')
          + kv('PWM', f.pwm != null ? f.pwm + ' / 255' : '–')
          + kv('Duty cycle', f.pwm != null ? Math.round(f.pwm / 255 * 100) + ' %' : '–');
    if (f.rpm === 0) {
      extra = `<div class="hw-note"><b>Ventola ferma</b><p>Zero giri con PWM diverso da zero di solito significa cavo scollegato o ventola bloccata.</p></div>`;
    }

  } else if (hwSel === 'net') {
    const net = hwData.net || {};
    const att = (net.interfaces || []).filter(i => i.active);
    title = 'Rete';
    sub   = att.length + (att.length === 1 ? ' interfaccia attiva' : ' interfacce attive');
    chip  = stateChip(net.ok === false ? 'warn' : 'ok');

    rows = kv('In entrata', fmtRate(net.rx_rate))
         + kv('In uscita',  fmtRate(net.tx_rate))
         + kv('Picco in entrata', fmtRate(net.rx_peak))
         + kv('Picco in uscita',  fmtRate(net.tx_peak));

    rows += (net.interfaces || []).map(i => kv(
      i.name,
      `${escHtml(i.kind)}${i.address ? ' \u00b7 ' + escHtml(i.address) : ''}${i.active ? '' : ' \u00b7 inattiva'}`,
      i.active ? '' : 'muted'
    )).join('');

    extra = `<div class="net-chart">
               <div class="hw-eyebrow">Traffico, ultima ora</div>
               ${netSpark(net.series, 300, 64)}
             </div>
             <p class="net-note">Dato aggregato del nodo, medie al minuto dall\u2019RRD di Proxmox.
                Non distingue le singole interfacce, e tailscale0 non compare nell\u2019elenco
                perch\u00e9 non \u00e8 gestita da Proxmox \u2014 il suo traffico \u00e8 comunque contato.</p>`;

  } else if (hwSel === 'pools') {
    const pools = hwData.pools || [];
    title = 'Pool ZFS';
    sub   = pools.length + ' pool';
    chip  = stateChip(pools.some(p => (p.state || '').toUpperCase() !== 'ONLINE') ? 'crit' : 'ok');
    rows  = pools.map(p => {
      const pct = p.cap_pct != null ? Math.round(p.cap_pct) : null;
      const bad = (p.state || '').toUpperCase() !== 'ONLINE';
      return `<div class="pl-row${bad ? ' is-bad' : ''}">
                <div class="pl-head">
                  <span class="pl-name">${escHtml(p.name)}</span>
                  <span class="pl-state">${escHtml(p.state || '–')}</span>
                </div>
                ${poolBar(pct, bad ? 'is-crit' : null)}
                <div class="pl-foot">
                  <span>${pct != null ? pct + '% occupato' : '–'}</span>
                  <span>${p.free_gb != null ? fmtInt(Math.round(p.free_gb)) + ' GB liberi' : '–'}</span>
                </div>
              </div>`;
    }).join('');
  }

  setHTML(el, `
    <h3>${escHtml(title)}</h3>
    <div class="hw-psub">${escHtml(sub)}</div>
    <div style="margin-bottom:16px">${chip}</div>
    ${rows}
    ${extra}`);
}

function stateChip(s) {
  const map = {
    ok:   ['st-ok',   'Nella norma'],
    warn: ['st-warn', 'Da tenere d\'occhio'],
    crit: ['st-crit', 'Richiede attenzione'],
  };
  const [cls, label] = map[s] || ['st-unknown', 'Dato non disponibile'];
  return `<span class="st-chip ${cls}"><span class="st-dot"></span>${label}</span>`;
}

function renderHwSummary(d) {
  const el = document.getElementById('hw-summary');
  if (!el) return;
  const disks = d.disks || [];
  const n = { ok: 0, warn: 0, crit: 0 };
  disks.forEach(x => { n[x.health_state || 'ok'] = (n[x.health_state || 'ok'] || 0) + 1; });

  const lost = (d.disks_missing || []).filter(m => !(d.known_issues || []).includes('missing:' + m.serial)).length;
  let h = '';
  if (lost)   h += `<span class="st-chip st-crit"><span class="st-dot"></span>${lost} non ${lost === 1 ? 'rilevato' : 'rilevati'}</span>`;
  if (n.crit) h += `<span class="st-chip st-crit"><span class="st-dot"></span>${n.crit} critici</span>`;
  if (n.warn) h += `<span class="st-chip st-warn"><span class="st-dot"></span>${n.warn} da controllare</span>`;
  h += `<span class="st-chip st-ok"><span class="st-dot"></span>${n.ok} dischi OK</span>`;
  setHTML(el, h);
}

function missingDiskBanners(list, known = []) {
  return (list || []).map(m => (known || []).includes('missing:' + m.serial)
    ? `<p class="known">${escHtml(m.label || m.tipo)} non rilevato, già noto.</p>` : `
    <div class="pg-banner is-crit">
      <span class="dot"></span>
      <div class="bd">
        <div class="bt">${escHtml(m.label || m.tipo)} non rilevato — ${escHtml(m.brand || '')} ${escHtml(m.serial || '')}</div>
        <div class="bx">Era configurato in questa posizione, ma il server non lo vede. Controlla che sia inserito bene e alimentato, e lo stato del pool con <code>zpool status</code>.</div>
      </div>
    </div>`).join('');
}

function renderHwBanners(d) {
  const el = document.getElementById('hw-banners');
  if (!el) return;
  const bad = (d.disks || []).filter(x => x.health_state === 'warn' || x.health_state === 'crit');
  setHTML(el, missingDiskBanners(d.disks_missing, d.known_issues) + bad.map(x => `
    <div class="pg-banner ${x.health_state === 'crit' ? 'is-crit' : ''}">
      <span class="dot"></span>
      <div class="bd">
        <div class="bt">${escHtml(x.label || x.tipo)} — ${escHtml(x.brand || '')} ${escHtml(x.serial || '')}</div>
        <div class="bx">${escHtml((x.health_reasons || []).join('. '))}${x.health_reasons && x.health_reasons.length ? '.' : ''}</div>
      </div>
      <button type="button" class="btn-ghost" onclick="gotoDisk('${escHtml(x.serial)}')">Dettagli SMART</button>
    </div>`).join(''));
}

function fmtSpinUp(raw) {
  if (raw == null || raw <= 0) return '\u2013';

  const ms = raw > 0xFFFF ? (raw & 0xFFFF) : raw;
  if (ms >= 200 && ms <= 60000) {
    const sec = ms / 1000;
    return (sec < 10 ? sec.toFixed(2) : sec.toFixed(1)).replace('.', ',') + ' s';
  }
  return fmtInt(raw) + ' (grezzo)';
}

function fmtInt(n) {
  if (n === null || n === undefined) return '–';
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}
