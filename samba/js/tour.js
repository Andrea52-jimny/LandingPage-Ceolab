// Giro automatico per l'anteprima dentro la home di ceolab.it (?anteprima):
// un puntatore finto usa la demo da solo. Si ferma quando non si vede.
(function () {
  const root = document.documentElement;
  if (!root.classList.contains('anteprima')) return;
  // Dentro un riquadro farebbe scorrere anche la pagina che lo contiene.
  Element.prototype.scrollIntoView = function () {};
  if (/[?&]ferma/.test(location.search)) return;

  let seen = false, wake = [];
  new IntersectionObserver(v => { seen = v[v.length - 1].isIntersecting; if (seen) { wake.forEach(f => f()); wake = []; } }).observe(document.body);
  const wait = async ms => { await new Promise(r => setTimeout(r, ms)); if (!seen || document.hidden) await visible(); };
  const visible = () => new Promise(r => { if (seen && !document.hidden) r(); else { wake.push(r); document.addEventListener('visibilitychange', () => { if (!document.hidden && seen) r(); }, { once: true }); } });
  const until = async sel => { for (let i = 0; i < 40; i++) { const el = document.querySelector(sel); if (el) return el; await new Promise(r => setTimeout(r, 100)); } throw new Error(sel); };

  let pos = [760, 520];
  try { pos = JSON.parse(sessionStorage.getItem('samba-puntatore')) || pos; } catch (e) { /* posizione iniziale */ }
  const dot = document.createElement('div');
  dot.className = 'puntatore';
  dot.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z"/></svg>';
  const place = () => { dot.style.transform = `translate(${pos[0]}px,${pos[1]}px)`; };
  place(); document.body.appendChild(dot);

  async function click(sel) {
    let el = await until(sel);
    const r = el.getBoundingClientRect();
    pos = [Math.round(r.left + Math.min(r.width / 2, 90)), Math.round(r.top + r.height / 2)];
    place(); await wait(850);
    dot.classList.add('premi'); await wait(140);
    el = await until(sel); // l'elenco puo' essersi aggiornato nel frattempo
    if (el.tagName === 'SUMMARY') el.parentNode.open = true; else if (el.tagName !== 'A') el.click();
    dot.classList.remove('premi');
  }
  async function go(sel, url) {
    await click(sel);
    try { sessionStorage.setItem('samba-puntatore', JSON.stringify(pos)); } catch (e) { /* riparte dal centro */ }
    location.replace(url + (url.includes('?') ? '&' : '?') + 'anteprima');
  }
  const nav = i => `.nav-btn:nth-child(${i})`;

  const STEPS = {
    async users() {
      await until('.u-row[data-user]'); await wait(1800);
      await click('[data-user="ospite"] summary'); await wait(700);
      await click('[data-user="ospite"] [data-do="toggle"]'); await wait(2400);
      await click('[data-filter="soon"]'); await wait(300);
      await click('[data-filter="all"]'); await wait(1000);
      await go('[data-user="marco"] .u-act a', '/samba/permissions/?u=marco');
    },
    async permissions() {
      await until('.t-row'); await wait(1000);
      await click('[data-path="Foto"] .t-name'); await wait(1700);
      await click('[name="level"][value="write"]'); await wait(600);
      await click('#apply-btn'); await wait(2600);
      await go(nav(2), '/samba/folders/');
    },
    async folders() {
      await until('.matrix'); await until('.t-row'); await wait(1400);
      scrollTo({ top: 230, behavior: 'smooth' }); await wait(900);
      await click('#tree-root [data-path="Foto"] .t-name'); await wait(2000);
      await click('#tree-root [data-path="Documenti"] .t-caret'); await wait(600);
      await click('#tree-root [data-path="Documenti/Fatture"] .t-name'); await wait(2200);
      scrollTo({ top: 0, behavior: 'smooth' }); await wait(700);
      await go(nav(3), '/samba/sessions/');
    },
    async sessions() { await until('#sessions .row'); await wait(3600); await go(nav(4), '/samba/activity/'); },
    async activity() { await until('.log-row'); await wait(3400); await go(nav(1), '/samba/'); },
  };
  const page = document.body.dataset.page;
  if (STEPS[page]) visible().then(STEPS[page]).catch(() => setTimeout(() => location.replace('/samba/?anteprima'), 5000));
})();
