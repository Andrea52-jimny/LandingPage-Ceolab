let upsData  = null;
let upsHours = 24;
let upsHistT = 0;

const UPS_POLL      = 1000;
const UPS_HIST_POLL = 3000;

async function startUps() {
  const d = await api('ups');
  upsData = d || { ok: false, error: 'Il backend non risponde: i dati dell\'UPS non sono disponibili.' };
  renderUpsEverywhere();
  setTimeout(startUps, UPS_POLL);
}

function upsOnBattery(u) {
  return !!(u && u.ok && ['battery', 'low', 'shutdown'].includes(u.state));
}

function upsPower(u) {
  if (!u || !u.ok) return 'unknown';
  if (u.state === 'low' || u.state === 'shutdown' || u.state === 'off') return 'critical';
  return upsOnBattery(u) ? 'battery' : (u.state === 'unknown' ? 'unknown' : 'mains');
}

function fmtSince(sec) {
  const s = Math.max(0, Math.round(sec));
  if (s < 60)    return s + ' s';
  if (s < 3600)  return Math.floor(s / 60) + ' min ' + (s < 600 ? (s % 60) + ' s' : '');
  if (s < 86400) return Math.floor(s / 3600) + ' h ' + Math.floor(s % 3600 / 60) + ' min';
  return Math.floor(s / 86400) + ' g ' + Math.floor(s % 86400 / 3600) + ' h';
}

function fmtWhen(unix) {
  return new Date(unix * 1000).toLocaleString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function upsWatts(u) {
  if (u.load_w == null) return '–';
  return (u.load_w_estimated ? 'circa ' : '') + fmtNum(u.load_w) + ' W';
}

function renderUpsEverywhere() {
  const u = upsData;
  document.body.dataset.power = upsPower(u);

  setHTML(document.getElementById('power-mini'), u.ok
    ? `<span class="pm-bar"><i style="height:${Math.max(0, Math.min(100, u.charge_pct ?? 0))}%"></i></span>
       <span><b>${upsOnBattery(u) ? 'A batteria' : escHtml(u.label)}</b><br>carico ${fmtNum(u.load_pct)}%</span>`
    : '<span class="pm-bar"></span><span><b>UPS non letto</b><br>apri per i dettagli</span>');

  let alert = '';
  if (upsOnBattery(u)) {
    const el = u.since ? ' da ' + fmtSince(u.ts - u.since) : '';
    alert = `<a class="power-alert" href="#ups">
      <b>${u.state === 'battery' ? 'Manca la corrente' : escHtml(u.label)}</b>
      <span>Il server va a batteria${el}. Tensione ${fmtNum(u.battery_v, 1)} V, carico ${fmtNum(u.load_pct)}%.</span></a>`;
  }
  setHTML(document.getElementById('power-alert'), alert);

  if (currentPage === 'ups') renderUpsPage();
  if (currentPage === 'overview') renderOverviewPower();
}

function powerScene(u) {
  const p     = upsPower(u);
  const load  = u && u.ok && u.load_pct != null ? u.load_pct : 0;
  const speed = (3 - Math.min(1, Math.round(load / 10) / 10) * 2.4).toFixed(2);
  const mains = p === 'mains';

  return `<div class="flow" data-power="${p}" style="--flow:${speed}s">
    <div class="flow-node">
      ${pylonSvg()}
      <div class="fn-label">Rete elettrica</div>
      <div class="fn-val">${u && u.ok ? fmtNum(u.input_v) : '–'}<small>V</small></div>
      <div class="fn-sub">${u && u.ok ? (mains ? fmtNum(u.input_hz, 1) + ' Hz' : 'assente o fuori norma') : 'non disponibile'}</div>
    </div>
    <div class="wire wire-in"><i></i></div>
    ${upsTower(u)}
    <div class="wire wire-out"><i></i></div>
    <div class="flow-node">
      ${serverSvg()}
      <div class="fn-label">Server</div>
      <div class="fn-val">${u && u.ok ? fmtNum(u.load_pct) : '–'}<small>% di carico</small></div>
      <div class="fn-sub">${u && u.ok ? upsWatts(u) : 'non disponibile'}</div>
    </div>
  </div>`;
}

function pylonSvg() {
  return `<svg class="fn-ico" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M22 60 30 6h4l8 54M12 22h40M8 34h48M27 22l12 12M37 22 25 34M25 34l15 14M39 34 24 48M24 48l18 12M40 48 22 60M12 22v5M52 22v5M8 34v5M56 34v5"/></svg>`;
}

function serverSvg() {
  return `<svg class="fn-ico" viewBox="0 0 64 64" aria-hidden="true">
    <path d="M14 4h36v54H14zM18 58v3M46 58v3M20 10h24v42H20zM14 16h3M14 22h3M14 28h3M14 34h3M47 16h3M47 22h3M47 28h3M47 34h3"/>
    <circle class="fn-led" cx="32" cy="7" r="1.3"/></svg>`;
}

function upsTower(u) {
  const ok     = !!(u && u.ok);
  const charge = ok && u.charge_pct != null ? Math.max(0, Math.min(100, u.charge_pct)) : 0;
  const cells  = ok && u.battery_v_nom ? Math.max(1, Math.min(4, Math.round(u.battery_v_nom / 12))) : 2;
  const has    = f => ok && u.flags.includes(f);
  const bars   = (x, pct, cls) => [0, 1, 2, 3, 4].map(i =>
    `<rect class="lcd-seg ${cls} ${pct > i * 20 ? 'on' : ''}" x="${x + i * 12}" y="116" width="9" height="${12}" rx="1.5"/>`).join('');

  const gap = 10, areaX = 40, areaW = 160;
  const cw  = (areaW - gap * (cells - 1)) / cells;
  const top = 218, h = 116;
  const lvl = top + h * (1 - charge / 100);
  const wave = `M-60 6 ${Array.from({ length: 10 }, (_, i) => `q15 ${i % 2 ? 6 : -6} 30 0`).join(' ')} V${h + 20} H-60 Z`;

  const cell = i => {
    const x = areaX + i * (cw + gap);
    return `<g>
      <rect class="cell-post" x="${x + 9}" y="${top - 8}" width="12" height="8" rx="2"/>
      <rect class="cell-post" x="${x + cw - 21}" y="${top - 8}" width="12" height="8" rx="2"/>
      <rect class="cell-box" x="${x}" y="${top}" width="${cw}" height="${h}" rx="6"/>
      <text class="cell-sign" x="${x + 15}" y="${top + 18}">−</text>
      <text class="cell-sign" x="${x + cw - 15}" y="${top + 18}">+</text>
      <text class="cell-name" x="${x + cw / 2}" y="${top + h - 12}">12 V</text>
    </g>`;
  };

  const desc = ok
    ? `UPS ${u.model}: ${u.label}, ingresso ${fmtNum(u.input_v)} volt, uscita ${fmtNum(u.output_v)} volt, carico ${fmtNum(u.load_pct)} per cento, carica ${fmtNum(u.charge_pct)} per cento`
    : 'UPS: dati non disponibili';

  return `<svg class="tower" viewBox="0 0 240 400" role="img" aria-label="${escHtml(desc)}">
    <defs>
      <clipPath id="tw-cells">${Array.from({ length: cells }, (_, i) =>
        `<rect x="${areaX + i * (cw + gap)}" y="${top}" width="${cw}" height="${h}" rx="6"/>`).join('')}</clipPath>
      <linearGradient id="tw-body" x1="0" x2="1"><stop offset="0" class="tb-a"/><stop offset=".12" class="tb-b"/><stop offset=".88" class="tb-b"/><stop offset="1" class="tb-a"/></linearGradient>
    </defs>
    <rect class="tw-foot" x="38" y="386" width="34" height="10" rx="3"/><rect class="tw-foot" x="168" y="386" width="34" height="10" rx="3"/>
    <rect class="tw-body" x="16" y="6" width="208" height="384" rx="16" fill="url(#tw-body)"/>

    <rect class="lcd" x="34" y="22" width="172" height="118" rx="8"/>
    <text class="lcd-k" x="46" y="42">INGRESSO</text><text class="lcd-k" x="194" y="42" text-anchor="end">USCITA</text>
    <text class="lcd-v" x="46" y="72">${ok ? fmtNum(u.input_v) : '---'}</text><text class="lcd-v" x="194" y="72" text-anchor="end">${ok ? fmtNum(u.output_v) : '---'}</text>
    <path class="lcd-line" d="M46 86H194"/>
    <text class="lcd-k" x="46" y="106">CARICO</text><text class="lcd-k" x="194" y="106" text-anchor="end">BATTERIA</text>
    ${bars(46, ok ? u.load_pct ?? 0 : 0, 'seg-load')}${bars(137, charge, 'seg-batt')}

    <rect class="bus" x="16" y="160" width="208" height="16"/>
    <path class="bus-flow bus-main" d="M16 168H224"/>
    <path class="bus-flow bus-charge" d="M120 168V206"/>
    <path class="bus-flow bus-batt" d="M120 206V168H224"/>

    <rect class="bay" x="30" y="200" width="180" height="146" rx="10"/>
    ${Array.from({ length: cells }, (_, i) => cell(i)).join('')}
    <g clip-path="url(#tw-cells)"><g class="liquid" style="transform:translateY(${lvl.toFixed(1)}px)"><path class="wave" d="${wave}"/></g></g>

    <g class="leds">
      <circle class="led led-line ${ok && !upsOnBattery(u) && u.state === 'online' ? 'on' : ''}" cx="42" cy="368" r="5"/>
      <circle class="led led-batt ${upsOnBattery(u) ? 'on' : ''}" cx="60" cy="368" r="5"/>
      <circle class="led led-fault ${ok && u.severity === 'crit' || has('RB') || has('ALARM') ? 'on' : ''}" cx="78" cy="368" r="5"/>
    </g>
    <circle class="tw-btn" cx="190" cy="368" r="10"/><path class="tw-btn-i" d="M190 362v6M186.500 364.500a5 5 0 1 0 7 0"/>
  </svg>`;
}

function loadUpsPage() {
  setUpsRange(upsHours);
  if (upsData) renderUpsPage();
}

function setUpsRange(h) {
  upsHours = h;
  upsHistT = 0;
  document.querySelectorAll('#ups-range button').forEach(b => b.classList.toggle('active', +b.dataset.h === h));
  loadUpsHistory();
}

async function loadUpsHistory() {
  const h = upsHours;
  upsHistT = Date.now();
  const d = await api('ups_history', { hours: h });
  if (currentPage !== 'ups' || h !== upsHours) return;
  renderUpsHistory(d || { points: [], events: [] });
}

function renderUpsPage() {
  const u = upsData;
  const sub = document.getElementById('ups-sub');
  if (!sub) return;

  sub.textContent = [u.model, u.power_va ? `${fmtNum(u.power_va)} VA / ${fmtNum(u.power_w)} W` : '', u.ok ? `letto alle ${new Date(u.ts * 1000).toLocaleTimeString('it-IT')}` : '']
    .filter(Boolean).join(' · ');

  const chip = (sev, text) => `<span class="st-chip st-${sev}"><span class="st-dot"></span>${escHtml(text)}</span>`;
  setHTML(document.getElementById('ups-chips'), u.ok
    ? chip(u.severity === 'ok' || !u.notes.length ? u.severity : (upsOnBattery(u) ? 'warn' : 'ok'), u.label)
      + u.notes.map(n => chip(n.severity, n.text)).join('')
    : chip('unknown', 'Dati non disponibili'));

  setHTML(document.getElementById('ups-error'), u.ok ? '' : `
    <div class="pg-banner"><span class="dot"></span><div class="bd">
      <div class="bt">L'UPS non è leggibile</div>
      <div class="bx">${escHtml(u.error)}</div>
    </div></div>`);

  setHTML(document.getElementById('ups-stage'), powerScene(u) + (u.ok && u.since
    ? `<p class="stage-note">In questo stato dal ${fmtWhen(u.since)}, ${fmtSince(u.ts - u.since)}.</p>` : ''));

  setHTML(document.getElementById('ups-reads'), u.ok ? upsReads(u) : '');
  setHTML(document.getElementById('ups-vars'), u.ok ? upsVarGroups(u.vars)
    : '<div class="empty-state">L\'elenco compare appena il server NUT risponde.</div>');

  if (Date.now() - upsHistT > UPS_HIST_POLL) loadUpsHistory();
}

function upsScale(v, min, max, okFrom, okTo, marks) {
  const pos = x => Math.max(0, Math.min(100, (x - min) / (max - min) * 100));
  return `<div class="scale">
    <span class="sc-ok" style="left:${pos(okFrom)}%;width:${pos(okTo) - pos(okFrom)}%"></span>
    ${v != null ? `<span class="sc-now" style="left:${pos(v).toFixed(1)}%"></span>` : ''}
    ${marks.map(m => `<span class="sc-mark" style="left:${pos(m)}%">${fmtNum(m, m % 1 ? 1 : 0)}</span>`).join('')}
  </div>`;
}

function upsReads(u) {
  const read = (label, val, unit, body, note, cls = '') => `<div class="read ${cls}">
    <div class="rd-label">${label}</div>
    <div class="rd-val">${val}<small>${unit}</small></div>
    ${body}<p class="rd-note">${note}</p></div>`;

  const lc = u.load_pct >= 90 ? 'is-crit' : u.load_pct >= 75 ? 'is-warn' : '';
  const lo = u.battery_v_low ?? 20.8, hi = u.battery_v_high ?? 26;
  const bMax = Math.ceil(Math.max(hi, u.battery_v ?? hi) + 1), bMin = Math.floor(lo - 1);
  const vBad = u.input_v != null && (u.input_v < 207 || u.input_v > 253);
  const bBad = u.battery_v != null && u.battery_v <= lo;

  const battNote = u.battery_v == null ? 'Non trasmessa.'
    : bBad ? 'Sotto la soglia bassa: spegnimento vicino.'
    : u.battery_v >= hi && !upsOnBattery(u) ? `Sopra i ${fmtNum(hi, 1)} V che NUT considera carica piena.`
    : upsOnBattery(u) ? 'In scarica: è il valore da tenere d\'occhio.' : 'Fra le due soglie usate da NUT.';

  return read('Carico', fmtNum(u.load_pct), '%', upsScale(u.load_pct, 0, 100, 0, 75, [0, 50, 100]),
      `${upsWatts(u)[0].toUpperCase() + upsWatts(u).slice(1)} su ${fmtNum(u.power_w)} disponibili.`, lc)
    + read('Tensione batteria', fmtNum(u.battery_v, 1), 'V', upsScale(u.battery_v, bMin, bMax, lo, bMax, [lo, hi]), battNote, bBad ? 'is-crit' : '')
    + read('Tensione di rete', fmtNum(u.input_v), 'V', upsScale(u.input_v, 180, 280, 207, 253, [207, 230, 253]),
      vBad ? 'Fuori dalla fascia normale 207-253 V.' : 'Nella fascia normale 207-253 V.', vBad ? 'is-warn' : '')
    + read(u.charge_estimated ? 'Carica stimata' : 'Carica', fmtNum(u.charge_pct), '%', upsScale(u.charge_pct, 0, 100, 40, 100, [0, 50, 100]),
      (u.charge_estimated ? 'L\'UPS non la misura: NUT la ricava dalla tensione. ' : '')
      + (u.runtime_s != null ? 'Autonomia ' + fmtSince(u.runtime_s) + '.' : 'Autonomia residua non fornita.'));
}

const UPS_GROUPS = [
  ['Rete e uscita', {
    'input.voltage': ['Tensione in ingresso', 'V'], 'input.voltage.nominal': ['Tensione nominale', 'V'],
    'input.voltage.fault': ['Tensione all\'ultimo guasto', 'V'], 'input.frequency': ['Frequenza', 'Hz'],
    'input.frequency.nominal': ['Frequenza nominale', 'Hz'], 'input.current.nominal': ['Corrente nominale', 'A'],
    'output.voltage': ['Tensione in uscita', 'V'], 'ups.load': ['Carico', '%'],
  }],
  ['Batteria', {
    'battery.charge': ['Carica (stima)', '%'], 'battery.runtime': ['Autonomia residua', 's'],
    'battery.voltage': ['Tensione', 'V'], 'battery.voltage.high': ['Soglia carica piena', 'V'],
    'battery.voltage.low': ['Soglia scarica', 'V'], 'battery.voltage.nominal': ['Tensione nominale', 'V'],
  }],
  ['Dispositivo', {
    'ups.status': ['Stato'], 'ups.temperature': ['Temperatura', '°C'], 'ups.beeper.status': ['Cicalino'],
    'ups.type': ['Tipo'], 'device.type': ['Classe'], 'ups.firmware': ['Firmware'],
    'ups.delay.shutdown': ['Ritardo spegnimento', 's'], 'ups.delay.start': ['Ritardo riaccensione', 's'],
    'ups.vendorid': ['ID produttore USB'], 'ups.productid': ['ID prodotto USB'],
  }],
  ['Driver NUT', {
    'driver.name': ['Driver'], 'driver.state': ['Stato del driver'], 'driver.version': ['Versione NUT'],
    'driver.version.data': ['Protocollo'], 'driver.version.internal': ['Versione interna'], 'driver.version.usb': ['Libreria USB'],
    'driver.parameter.port': ['Porta'], 'driver.parameter.pollinterval': ['Lettura rapida ogni', 's'],
    'driver.parameter.pollfreq': ['Lettura completa ogni', 's'], 'driver.parameter.synchronous': ['Scrittura sincrona'],
    'driver.parameter.vendorid': ['ID produttore richiesto'], 'driver.parameter.productid': ['ID prodotto richiesto'],
    'driver.flag.allow_killpower': ['Killpower consentito'], 'driver.debug': ['Livello di debug'],
  }],
];
const UPS_WORDS = { disabled: 'disattivato', enabled: 'attivo', muted: 'silenziato', quiet: 'a riposo' };
const UPS_CODES = /vendorid|productid|version|firmware/;

function upsVarGroups(vars) {
  const known = new Set();
  const row = (k, label, unit) => {
    known.add(k);
    const raw = vars[k];
    let v = UPS_WORDS[raw] || raw;
    if (unit && !UPS_CODES.test(k) && raw !== '' && !isNaN(raw)) v = raw.replace('.', ',') + ' ' + unit;
    return `<div class="uv-row" data-key="${escHtml(k)}"><dt>${escHtml(label)}<code>${escHtml(k)}</code></dt><dd>${escHtml(v) || '–'}</dd></div>`;
  };
  const groups = UPS_GROUPS.map(([title, map]) =>
    [title, Object.keys(map).filter(k => k in vars).map(k => row(k, ...map[k])).join('')]);
  const rest = Object.keys(vars).filter(k => !known.has(k)).sort();
  if (rest.length) groups.push(['Altri dati', rest.map(k => row(k, k)).join('')]);

  return groups.filter(g => g[1]).map(([t, rows]) =>
    `<section class="panel" data-key="${t}"><header class="p-head"><h3>${t}</h3></header><dl>${rows}</dl></section>`).join('');
}

const UPS_STATES = {
  online:   ['ok',   'Corrente presente'],     battery: ['warn', 'Passato a batteria'],
  low:      ['crit', 'Batteria quasi scarica'], shutdown: ['crit', 'Spegnimento forzato'],
  off:      ['crit', 'Uscita spenta'],         bypass:  ['warn', 'Bypass'],
  unknown:  ['unknown', 'Stato non riconosciuto'],
};

function renderUpsHistory(d) {
  const pts = d.points || [];
  const t   = pts.map(p => p.t * 1000);
  const draw = (id, emptyId, key, color, opt) => {
    const some  = pts.filter(p => p[key] != null).length > 1;
    const empty = document.getElementById(emptyId);
    if (!empty) return;
    empty.hidden = some;
    empty.textContent = some ? '' : 'Un campione al minuto: il grafico compare dopo i primi due.';
    document.getElementById(id).style.visibility = some ? '' : 'hidden';
    if (some) lineChart(id, t, [{ label: opt.label, data: pts.map(p => p[key]), color }], opt);
  };
  draw('ups-chart-v', 'ups-empty-v', 'input_v',   '--cyan',   { label: 'Rete',     fmt: v => fmtNum(v) + ' V', softMin: 200, softMax: 240 });
  draw('ups-chart-l', 'ups-empty-l', 'load',      '--purple', { label: 'Carico',   fmt: v => fmtNum(v) + '%',  zero: true, softMax: 50 });
  draw('ups-chart-b', 'ups-empty-b', 'battery_v', '--green',  { label: 'Batteria', fmt: v => fmtNum(v, 1) + ' V', softMin: 20, softMax: 28 });

  const ev = d.events || [];
  setHTML(document.getElementById('ups-events'), ev.length
    ? '<ol class="events">' + ev.map((e, i) => {
        const [sev, text] = UPS_STATES[e.state] || UPS_STATES.unknown;
        const dur = i > 0 ? 'durato ' + fmtSince(ev[i - 1].t - e.t) : 'in corso';
        return `<li class="ev-${sev}"><b>${text}</b><span>${fmtWhen(e.t)} · ${dur}</span></li>`;
      }).join('') + '</ol>'
    : '<div class="empty-state">Nessun cambio di stato registrato.</div>');
}
