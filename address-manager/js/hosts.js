'use strict';
(() => {
  let hosts = [];     // [{host, entries: [{port, s}]}]
  let doubles = [];   // coppie di indirizzi identici
  let status = {};

  const ipValue = (h) => h.split('.').reduce((n, p) => n * 256 + Number(p), 0);

  function build(services) {
    const byHost = new Map();
    const byKey = new Map();
    for (const s of services) {
      const u = s.kind === 'link' && parseLink(s.link);
      if (!u) continue;
      if (!byHost.has(u.hostname)) byHost.set(u.hostname, []);
      byHost.get(u.hostname).push({ port: portOf(u), s });
      const key = addressKey(s.link);
      if (byKey.has(key)) doubles.push([byKey.get(key), s]);
      else byKey.set(key, s);
    }
    hosts = [...byHost].map(([host, entries]) => ({ host, entries: entries.sort((a, b) => a.port - b.port) }));
    // Prima gli IP in ordine numerico, poi i nomi.
    hosts.sort((a, b) => (isIp(b.host) - isIp(a.host))
      || (isIp(a.host) ? ipValue(a.host) - ipValue(b.host) : a.host.localeCompare(b.host)));
  }

  function render() {
    const q = $('#filter').value.trim().toLowerCase();
    const rows = hosts.map((h) => {
      const entries = h.host.toLowerCase().includes(q) ? h.entries
        : h.entries.filter((e) => String(e.port).includes(q) || matches(e.s, q));
      if (!entries.length) return '';
      return `<div class="h-row"><b class="h-host">${esc(h.host)}</b><ul>${entries.map(({ port, s }) =>
        `<li><a href="${esc(s.link)}" target="_blank" rel="noopener"><span class="h-port">${port}</span> ${esc(s.name)}</a>${status[s.id] ? stateDot(status[s.id]) : ''}</li>`).join('')}</ul></div>`;
    }).join('');
    $('#hosts').innerHTML = rows || `<p class="empty">${hosts.length ? 'Nessun risultato.' : 'Ancora nessun indirizzo salvato.'}</p>`;
  }

  $('#filter').addEventListener('input', render);

  (async () => {
    try {
      const data = await api('api/services.php');
      build(data.services);
      const ports = new Set(hosts.flatMap((h) => h.entries.map((e) => `${h.host}:${e.port}`))).size;
      $('#verdict').textContent = `${plural(ports, 'porta', 'porte')} su ${hosts.length} host`;
      $('#issues').innerHTML = doubles.map(([a, b]) =>
        `<li><a href="/address-manager/admin/#${b.id}">${esc(a.name)} e ${esc(b.name)} hanno lo stesso indirizzo</a></li>`).join('');
      render();
      if (data.checks) watchStatus((r) => { status = r?.status || {}; render(); });
    } catch (err) {
      $('#hosts').innerHTML = `<p class="empty">${esc(err.message)}</p>`;
    }
  })();
})();
