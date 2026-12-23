// ============================================================
// DEMO PUBBLICA DEL MONITOR HOMELAB
// Sostituisce il backend: ogni chiamata a /api/ riceve qui una risposta
// inventata e non lascia mai il browser. Nomi, seriali e valori sono finti.
// ============================================================
(function () {
  const T0 = Date.now() / 1000;
  const now = () => Date.now() / 1000;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // Rumore ripetibile: lo stesso istante dà sempre lo stesso valore, così
  // lo storico e il dato in tempo reale combaciano.
  const wave = (t, s) => (Math.sin(t / 47 + s) + Math.sin(t / 173 + s * 2.1) + Math.sin(t / 911 + s * 3.7) + Math.sin(t / 5200 + s)) / 4;
  const val = (t, s, base, amp) => base + wave(t, s) * amp;

  // ── Blackout simulato ──────────────────────────────────────
  // Un secondo reale vale un minuto: 24 s a batteria, 8 s quasi scarica,
  // 12 s di spegnimento, poi torna la corrente e la batteria si ricarica.
  const SPEED = 60, LOW = 24, OFF = 32, END = 44, BOOT = 14;
  let start = null, back = null, chargeAt = 100, runAt = 1, simExtra = 0;
  const events = [
    { state: 'online',  s: T0 - 6 * 86400 + 260 },
    { state: 'battery', s: T0 - 6 * 86400 },
    { state: 'online',  s: T0 - 41 * 86400 },
  ];
  const live = [];

  const elapsed = () => start == null ? 0 : now() - start;
  const simNow  = () => now() + simExtra + (start == null ? 0 : elapsed() * (SPEED - 1));
  const phase   = () => start == null ? 'online' : elapsed() < LOW ? 'battery' : elapsed() < OFF ? 'low' : 'shutdown';
  const mark    = (state, s) => { if (events[0].state !== state) events.unshift({ state, s }); };
  const atSim   = e => now() + simExtra + e * SPEED - elapsed();

  function charge() {
    if (start != null) return cl(chargeAt - elapsed() * chargeAt * 0.0275, 6, 100);
    if (back != null)  return cl(chargeAt + (now() - back) * 2.5, 0, 100);
    return 100;
  }
  // Quota di macchine accese: scende durante lo spegnimento, risale dopo.
  function running() {
    if (start != null) return cl(runAt - Math.max(0, elapsed() - OFF) / 9, 0, 1);
    if (back != null)  return cl(runAt + (now() - back) / BOOT, 0, 1);
    return 1;
  }
  function step() {
    if (start == null) return;
    if (elapsed() >= LOW && events[0].state === 'battery') mark('low', atSim(LOW));
    if (elapsed() >= OFF && events[0].state === 'low') mark('shutdown', atSim(OFF));
    if (elapsed() >= END) restore();
  }
  function blackout() {
    chargeAt = charge(); runAt = running(); start = now(); back = null;
    mark('battery', now() + simExtra);
    refresh();
  }
  function restore() {
    const c = charge(), r = running(), s = simNow();
    simExtra = s - now(); start = null; back = now(); chargeAt = c; runAt = r;
    mark('online', s);
    refresh();
  }

  // ── UPS ────────────────────────────────────────────────────
  const LABEL = { online: 'Alimentato dalla rete', battery: 'A batteria', low: 'A batteria, quasi scarica', shutdown: 'Spegnimento forzato in corso' };
  const FLAGS = { online: 'OL', battery: 'OB DISCHRG', low: 'OB LB DISCHRG', shutdown: 'FSD OB LB' };
  const r1 = v => Math.round(v * 10) / 10;

  function ups() {
    step();
    const t = now(), st = phase(), on = st === 'online', c = charge(), charging = on && c < 99.5;
    const load = Math.round(val(t, 5, 15, 3) * (0.35 + 0.65 * running()));
    const bv = r1(on ? 25.6 + c / 100 * 1.7 : 20.4 + c / 100 * 4.8);
    const iv = on ? r1(val(t, 1, 231, 4)) : 0, ov = r1(on ? iv : 230 + wave(t, 2));
    const status = FLAGS[st] + (charging ? ' CHRG' : ''), hz = on ? r1(val(t, 3, 50, 0.1)) : 0;
    const note = charging ? ['CHRG', 'Batteria in carica'] : st === 'battery' || st === 'low' ? ['DISCHRG', 'Batteria in scarica'] : null;
    live.push({ s: simNow(), load, input_v: iv, battery_v: bv });
    if (live.length > 900) live.shift();
    return {
      ok: true, name: 'demo', model: 'UPS dimostrativo', power_w: 900, power_va: 1500, ts: Math.round(t),
      since: Math.round(t - (simNow() - events[0].s)), state: st, label: LABEL[st],
      severity: on ? 'ok' : st === 'battery' ? 'warn' : 'crit', flags: status.split(' '),
      notes: note ? [{ flag: note[0], severity: 'ok', text: note[1] }] : [],
      charge_pct: Math.round(c), charge_estimated: true, runtime_s: null,
      battery_v: bv, battery_v_low: 20.8, battery_v_high: 26, battery_v_nom: 24,
      load_pct: load, load_w: Math.round(load * 9), load_w_estimated: true,
      input_v: iv, input_hz: hz, output_v: ov, temp_c: 27, beeper: 'enabled',
      vars: {
        'input.voltage': String(iv), 'input.voltage.nominal': '230', 'input.frequency': String(hz), 'output.voltage': String(ov),
        'ups.load': String(load), 'battery.charge': String(Math.round(c)), 'battery.voltage': String(bv),
        'battery.voltage.high': '26.0', 'battery.voltage.low': '20.8', 'battery.voltage.nominal': '24',
        'ups.status': status, 'ups.temperature': '27', 'ups.beeper.status': 'enabled', 'ups.type': 'line-interactive', 'device.type': 'ups',
      },
    };
  }
  function upsHistory(h) {
    const s1 = simNow(), from = s1 - h * 3600, n = 240, pts = [], first = live.length ? live[0].s : s1;
    for (let i = 0; i < n; i++) {
      const s = from + (s1 - from) * i / n;
      if (s >= first) break;
      const out = s > T0 - 6 * 86400 - 1300 && s < T0 - 6 * 86400 + 1300;
      pts.push({ s, load: Math.round(val(s, 5, 15, 3)), input_v: out ? 0 : r1(val(s, 1, 231, 4)), battery_v: out ? 24.6 : 27.3 });
    }
    // Stessa distanza fra i punti dello storico, altrimenti i campioni al
    // secondo occuperebbero mezzo grafico.
    const gap = (s1 - from) / n;
    let last = pts.length ? pts[pts.length - 1].s : from - gap;
    live.forEach((p, i) => { if (p.s >= from && (p.s - last >= gap || i === live.length - 1)) { pts.push(p); last = p.s; } });
    const real = s => now() - (s1 - s);
    return { points: pts.map(p => ({ t: real(p.s), load: p.load, input_v: p.input_v, battery_v: p.battery_v })),
             events: events.map(e => ({ t: real(e.s), state: e.state })) };
  }

  // ── Server ─────────────────────────────────────────────────
  const known = new Set(), manual = {};
  const cpuPct = t => cl(val(t, 7, 21, 26), 3, 96), cpuT = t => val(t, 7, 46, 13), hbaT = t => val(t, 9, 51, 6), ramGb = t => val(t, 11, 41, 5);
  const FAN = { 1: [95, 1450], 2: [110, 1180], 3: [105, 1220], 4: [132, 1500] };
  const fanPwm = (ch, t) => manual[ch] ?? Math.round(cl(val(t, 20 + ch, FAN[ch][0], 26), 60, 255));
  function fans() {
    const t = now(), out = {};
    for (let ch = 1; ch <= 4; ch++) {
      const pwm = fanPwm(ch, t);
      out['pwm' + ch] = { pwm, pct: Math.round(pwm / 255 * 100), rpm: pwm < 20 ? 0 : Math.round((350 + pwm / 255 * FAN[ch][1]) / 10) * 10, source: 'demo', stale: null };
    }
    return out;
  }
  const cpu = t => ({ model: 'Processore a 6 core', usage_pct: r1(cpuPct(t) * (0.2 + 0.8 * running())), temp_socket: Math.round(cpuT(t)), freq_mhz: Math.round(val(t, 8, 3400, 900)),
    cores: Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => [i, Math.round(cpuT(t) - 3 + wave(t, 30 + i) * 4)])) });
  const ram = t => { const u = r1(ramGb(t) * (0.3 + 0.7 * running())); return { total_gb: 64, used_gb: u, free_gb: r1(64 - u), pct: Math.round(u / 64 * 100), temp_c: 38 }; };
  const hba = t => ({ model: 'Controller SAS/SATA', temp_c0: Math.round(hbaT(t)), temp_c1: null, temp_warn: 60, temp_crit: 70, source: 'demo', stale: false });

  const DISKS = [
    ['HDD', 'HDD 1', 'DEMO-HDD-0001', 4000, 34, 0, 21840], ['HDD', 'HDD 2', 'DEMO-HDD-0002', 4000, 35, 0, 21838],
    ['HDD', 'HDD 3', 'DEMO-HDD-0003', 4000, 37, 8, 38112],  ['HDD', 'HDD 4', 'DEMO-HDD-0004', 4000, 35, 0, 9214],
    ['SSD', 'SSD 1', 'DEMO-SSD-0001', 1000, 31, 0, 12020, 94], ['SSD', 'SSD 2', 'DEMO-SSD-0002', 1000, 30, 0, 12020, 95],
    ['SSD', 'SSD 3', 'DEMO-SSD-0003', 500, 32, 0, 17455, 88],
    ['NVME', 'NVMe 1', 'DEMO-NVM-0001', 1000, 42, 0, 8130, 97], ['NVME', 'NVMe 2', 'DEMO-NVM-0002', 1000, 43, 0, 8130, 97],
  ].map(([tipo, label, serial, gb, temp, rl, h, life], i) => ({
    tipo, label, serial, capacity_gb: gb, base: temp, seed: 40 + i, reallocated: rl, power_on_h: h, health_pct: life ?? null, sort_order: +label.slice(-1),
    device: tipo === 'NVME' ? '/dev/nvme' + (i - 7) + 'n1' : '/dev/sd' + 'abcdefg'[i], brand: 'Demo', model: 'Disco dimostrativo ' + (gb >= 1000 ? gb / 1000 + ' TB' : gb + ' GB'),
  }));
  const attr = (id, name, value, thresh, raw) => ({ id, name, value, worst: value, thresh, raw, raw_str: String(raw) });
  function disks() {
    const t = now();
    return DISKS.map(d => {
      const flash = d.tipo !== 'HDD', temp = Math.round(val(t, d.seed, d.base, 3)), written = flash ? d.power_on_h * 1.4 : null;
      return { ...d, temp_c: temp, pending: 0, uncorrect: 0, crc_errors: 0, spin_up_ms: flash ? null : 7400 + d.seed * 10, rpm: flash ? null : 7200,
        written_gb: written, power_cycles: 60 + d.seed, health_ok: true,
        health_state: d.reallocated ? 'warn' : 'ok', health_reasons: d.reallocated ? [d.reallocated + ' settori riallocati'] : [],
        attrs: [
          ...(flash ? [] : [attr(3, 'Spin_Up_Time', 100, 21, 7400 + d.seed * 10)]),
          attr(5, 'Reallocated_Sector_Ct', 100, 10, d.reallocated), attr(9, 'Power_On_Hours', 80, 0, d.power_on_h), attr(12, 'Power_Cycle_Count', 100, 0, 60 + d.seed),
          attr(194, 'Temperature_Celsius', 100 - temp, 0, temp), attr(197, 'Current_Pending_Sector', 100, 0, 0),
          attr(198, 'Offline_Uncorrectable', 100, 0, 0), attr(199, 'UDMA_CRC_Error_Count', 200, 0, 0),
          ...(flash ? [attr(231, 'SSD_Life_Left', d.health_pct, 10, d.health_pct)] : []),
        ] };
    });
  }
  const pool = (name, size, cap, frag, scrub) => ({ name, state: 'ONLINE', cap_pct: cap, size_gb: size, alloc_gb: size * cap / 100, free_gb: size * (1 - cap / 100), frag_pct: frag,
    read_err: 0, write_err: 0, cksum_err: 0, data_errors: false, stale: false, scrub_pct: scrub, rebuild_pct: null });
  const pools = () => [pool('macchine', 928, 46, 18, null), pool('servizi', 1390, 58, 24, null), pool('archivio', 7250, 63, 7, r1(37 + (now() - T0) / 30 % 60))];

  const G = 1073741824;
  const guest = (vmid, name, on, cores, max) => ({ vmid, name, on, cores, max });
  const VMS  = [guest(101, 'firewall', 1, .06, 4), guest(102, 'windows-server', 1, .11, 8), guest(103, 'laboratorio', 0, 0, 8), guest(104, 'backup', 1, .04, 4)];
  const LXCS = [guest(201, 'proxy-web', 1, .02, 1), guest(202, 'cloud-privato', 1, .09, 4), guest(203, 'database', 1, .07, 4), guest(204, 'monitor', 1, .05, 1), guest(205, 'dns', 1, .01, 1), guest(206, 'foto', 1, .13, 6), guest(207, 'prove', 0, 0, 2)];
  function guests(list) {
    const all = [...VMS, ...LXCS].filter(g => g.on), alive = Math.round(running() * all.length);
    return list.map(g => {
      const run = g.on && all.indexOf(g) < alive;
      return { vmid: g.vmid, name: g.name, status: run ? 'running' : 'stopped', cpu: run ? cl(val(now(), g.vmid, g.cores, g.cores), 0.002, 1) : 0,
        mem: run ? val(now(), g.vmid, .55, .1) * g.max * G : 0, maxmem: g.max * G };
    });
  }
  const rx = t => Math.pow(10, val(t, 13, 5.6, 1.3)), tx = t => Math.pow(10, val(t, 17, 5.2, 1.4));
  function net(h) {
    const t = now(), series = times(h, 60).map(x => ({ t: x, rx: rx(x), tx: tx(x) }));
    return { ok: true, rx_rate: rx(t), tx_rate: tx(t), rx_peak: Math.max(...series.map(p => p.rx)), tx_peak: Math.max(...series.map(p => p.tx)), series,
      interfaces: [{ name: 'vmbr0', kind: 'bridge', address: '192.0.2.10', active: true }, { name: 'eno1', kind: 'scheda fisica', address: '', active: true }, { name: 'eno2', kind: 'scheda fisica', address: '', active: false }] };
  }
  const times = (h, n) => { const t = now(); return Array.from({ length: n }, (_, i) => t - h * 3600 * (1 - i / (n - 1))); };
  const stamp = t => new Date(t * 1000).toISOString();

  const API = {
    ups, disks,
    ups_history: q => upsHistory(+q.get('hours') || 24),
    dashboard: () => { const t = now(); return { cpu: cpu(t), ram: ram(t), hba: hba(t), fans: fans(), disks: disks(), disks_missing: [], known_issues: [...known], pools: pools(), net: net(1), vms: guests(VMS), lxcs: guests(LXCS), ts: Math.round(t) }; },
    temps: () => { const t = now(); return { cpu: cpu(t), hba: hba(t), ram: { temp_c: 38 }, mobo: { 'Scheda madre': Math.round(val(t, 61, 34, 2)), 'Alimentazione CPU': Math.round(val(t, 62, 47, 6)), Chipset: Math.round(val(t, 63, 49, 3)) }, disks: disks() }; },
    fans: () => ({ current: fans(), manual: { ...manual }, agent: { hot: false }, hba_temp: hbaT(now()), curve: { temp_min: 55, temp_max: 75, pwm_min: 100, pwm_max: 255 },
      history: times(1, 60).map(t => ({ timestamp: stamp(t), ...Object.fromEntries([1, 2, 3, 4].map(c => ['pwm' + c + '_val', Math.round(cl(val(t, 20 + c, FAN[c][0], 26), 60, 255))])) })) }),
    charts: q => { const h = +q.get('hours') || 6, ts = times(h, 120);
      return { cpu_history: ts.map(t => ({ timestamp: stamp(t), usage_pct: cpuPct(t), temp_socket: cpuT(t) })), ram_history: ts.map(t => ({ timestamp: stamp(t), used_gb: ramGb(t), total_gb: 64 })),
        hba_history: ts.map(t => ({ timestamp: stamp(t), temp_c0: hbaT(t) })), net_history: net(h), vms: guests(VMS), lxcs: guests(LXCS), tasks: [] }; },
    logs: () => [['INFO', 'backup', 'Copia notturna completata: 9 macchine su 9'], ['INFO', 'zfs', 'Controllo del pool archivio avviato'], ['WARNING', 'smart', 'HDD 3: 8 settori riallocati'],
      ['INFO', 'fan', 'Curva HBA: 52 gradi, ventole al 52%'], ['INFO', 'collector', 'Campioni salvati']].map(([level, source, message], i) =>
      ({ timestamp: new Date((T0 - i * 5400 - 700) * 1000).toLocaleString('it-IT'), level, source, message })),
    disk_slots: () => ({ smart_stale: false, missing: [], unassigned: [], known: [...known] }),
    disk_history: q => { const d = DISKS.find(x => x.serial === q.get('serial')); return { points: d ? times(24, 60).map(t => ({ timestamp: stamp(t), temp_c: Math.round(val(t, d.seed, d.base, 3)) })) : [] }; },
    fan_set: (q, b) => { if (b.mode === 'manual') manual[b.channel] = b.pwm; else delete manual[b.channel]; return { ok: true }; },
    fan_curve: () => ({ ok: true, note: 'Demo: la modifica resta in questa pagina.' }),
    known_issue: (q, b) => { if (b.known) known.add(b.key); else known.delete(b.key); return { ok: true, known: [...known] }; },
    disk_reorder: (q, b) => { b.order.forEach((s, i) => { const d = DISKS.find(x => x.serial === s); if (d) { d.sort_order = i + 1; d.label = d.label.replace(/\d+$/, i + 1); } }); DISKS.sort((a, c) => a.tipo === c.tipo ? a.sort_order - c.sort_order : 0); return { ok: true }; },
  };

  // nell'anteprima della home il disco da controllare risulta già noto
  if (new URLSearchParams(location.search).has('anteprima')) DISKS.filter(d => d.reallocated).forEach(d => known.add(`disk:${d.serial}:warn:${d.reallocated} settori riallocati`));

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, opt = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (!url.pathname.startsWith('/api/')) return realFetch(input, opt);
    const fn = API[url.pathname.slice(5)];
    const body = fn ? fn(url.searchParams, opt.body ? JSON.parse(opt.body) : {}) : { ok: false, error: 'Non disponibile nella demo' };
    return new Response(JSON.stringify(body), { status: fn ? 200 : 404, headers: { 'Content-Type': 'application/json' } });
  };

  // ── Barra della demo ───────────────────────────────────────
  const TEXT = {
    battery:  '<b>Manca la corrente.</b> L\'UPS passa a batteria e il server resta acceso.',
    low:      '<b>Batteria quasi scarica.</b> È il momento di spegnere, prima che si esaurisca.',
    shutdown: '<b>Spegnimento ordinato.</b> Si fermano le macchine virtuali e i container, poi il server.',
    back:     '<b>La corrente è tornata.</b> Le macchine ripartono e la batteria si ricarica.',
    online:   '<b>Demo con dati inventati.</b> Nessun collegamento al server vero.',
  };
  let shown = '';
  function bar() {
    step();
    const st = phase(), key = st !== 'online' ? st : back != null && now() - back < 25 ? 'back' : 'online';
    if (key === shown) return;
    shown = key;
    document.getElementById('demo-text').innerHTML = TEXT[key] + (st !== 'online' ? ' <span>Un secondo vale un minuto.</span>' : '');
    document.getElementById('demo-btn').textContent = st === 'online' ? 'Simula un blackout' : 'Ridai corrente';
    document.getElementById('demo-bar').dataset.fase = key;
  }
  function refresh() {
    bar();
    if (typeof renderUpsEverywhere === 'function' && upsData) { upsData = ups(); renderUpsEverywhere(); }
  }
  document.getElementById('demo-btn').addEventListener('click', () => start == null ? blackout() : restore());
  bar();
  setInterval(bar, 250);
  if (new URLSearchParams(location.search).has('blackout')) window.addEventListener('load', () => setTimeout(blackout, 1200));
})();
