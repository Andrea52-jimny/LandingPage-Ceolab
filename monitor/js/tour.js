// Giro automatico per l'anteprima dentro la home di ceolab.it (?anteprima):
// simula un blackout, ridà corrente e poi visita le altre pagine.
(function () {
  if (!document.documentElement.classList.contains('anteprima') || /[?&]ferma/.test(location.search)) return;
  Element.prototype.scrollIntoView = function () {}; // farebbe scorrere anche la home
  const G = Giro([900, 500]);
  const scroll = top => window.scrollTo({ top, behavior: 'smooth' });
  // navigateTo e non il link: cambiare l'indirizzo riempirebbe la cronologia di chi visita.
  const go = page => G.click(`.nav-btn[data-page="${page}"]`, () => navigateTo(page));
  const loaded = async sel => { await G.until(sel); await G.wait(300); };

  (async function () {
    await loaded('#ov-power svg');
    await G.visible();
    await G.wait(3000);
    document.getElementById('demo-btn').click();   // va via la corrente
    await G.wait(8500);
    document.getElementById('demo-btn').click();   // e ritorna
    await G.wait(4000);
    await go('hardware');
    await loaded('#page-container button[aria-pressed]'); await G.wait(1200);
    await G.click('#page-container button[aria-pressed="false"]'); await G.wait(2200);
    await go('disks');
    await loaded('.dk-head'); await G.wait(1200);
    scroll(420); await G.wait(1800);
    await go('fans');
    await loaded('#fans-detail > *'); await G.wait(2600);
    await go('charts');
    await loaded('#chart-kpis > *'); await G.wait(1500);
    await G.click('#range-tabs [data-h="24"]'); await G.wait(2600);
    await go('overview');
    await G.wait(400);
    location.reload();
  })().catch(e => { console.warn(e.message); setTimeout(() => location.reload(), 8000); });
})();
