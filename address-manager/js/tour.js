// Giro automatico per l'anteprima dentro la home di ceolab.it (?anteprima):
// un puntatore finto cerca, filtra, trascina e aggiunge un indirizzo.
(function () {
  if (!document.documentElement.classList.contains('anteprima') || /[?&]ferma/.test(location.search)) return;
  let pos = [760, 520];
  try { pos = JSON.parse(sessionStorage.getItem('indirizzi-puntatore')) || pos; } catch (e) { /* posizione iniziale */ }
  const G = Giro(pos);
  const wait = G.wait;
  const mid = r => [Math.round(r.left + Math.min(r.width / 2, 90)), Math.round(r.top + r.height / 2)];

  async function click(sel) {
    pos = mid((await G.until(sel)).getBoundingClientRect());
    await G.click(sel);
  }
  async function type(sel, text) {
    await click(sel);
    const el = document.querySelector(sel);
    el.value = '';
    for (const c of text) { el.value += c; el.dispatchEvent(new Event('input', { bubbles: true })); await wait(95); }
  }
  async function go(page) {
    pos = mid((await G.until(`.nav-btn[href="${page}"]`)).getBoundingClientRect());
    await G.move(...pos); await G.press();
    try { sessionStorage.setItem('indirizzi-puntatore', JSON.stringify(pos)); } catch (e) { /* riparte dal centro */ }
    location.replace(`${page}?anteprima`);   // cosi' non riempie la cronologia di chi visita
  }
  // Trascina un elemento passo per passo, come farebbe una mano.
  async function drag(from, to) {
    const grip = (await G.until(`${from} .adm-grip`)).getBoundingClientRect();
    let [x, y] = [grip.left + 12, grip.top + grip.height / 2];
    await G.move(x, y); await G.press();
    const fire = (type, el) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerType: 'mouse' }));
    fire('pointerdown', document.querySelector(`${from} .adm-grip`));
    const [x0, y0] = [x, y];
    for (let i = 1; i <= 24; i++) {
      const r = document.querySelector(to).getBoundingClientRect(), k = i / 24;   // la griglia si riassesta
      x = x0 + (r.left + r.width * .8 - x0) * k; y = y0 + (r.top + r.height / 2 - y0) * k;
      await G.follow(x, y);
      fire('pointermove', window);
    }
    await wait(500);
    fire('pointerup', window);
  }

  const STEPS = {
    async view() {
      await G.until('.tile[data-id]'); await wait(2000);
      await type('#search', 'foto'); await wait(1500);
      await click('#search'); const s = document.querySelector('#search'); s.value = ''; s.dispatchEvent(new Event('input')); await wait(500);
      await click('.side-cats [data-cat="=Media"]'); await wait(900);
      await click('#board [data-folder]'); await wait(1900);
      await click('.side-cats [data-cat="*"]'); await wait(1000);
      await go('/address-manager/admin/');
    },
    async admin() {
      await G.until('.adm-item'); await wait(1200);
      scrollTo({ top: 380, behavior: 'smooth' }); await wait(1000);
      await drag('.adm-item[data-id="7"]', '.adm-folder[data-id="8"] .adm-grid'); await wait(1600);
      scrollTo({ top: 0, behavior: 'smooth' }); await wait(900);
      await click('#btn-add'); await wait(500);
      await type('#svc-form [name="name"]', 'Ricette');
      await type('#svc-form [name="ip"]', '192.168.1.31');
      await type('#svc-form [name="port"]', '8096'); await wait(2200);   // gia' usato: lo segnala
      await type('#svc-form [name="port"]', '9000'); await wait(700);
      await click('#svc-form [name="category"]');
      const cat = document.querySelector('#svc-form [name="category"]');
      cat.value = 'Casa'; cat.dispatchEvent(new Event('change', { bubbles: true })); await wait(600);
      const box = document.querySelector('#svc-dialog');
      box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' }); await wait(900);
      await click('#svc-form .btn-primary'); await wait(2000);
      await go('/address-manager/hosts/');
    },
    async hosts() {
      await G.until('.h-row'); await wait(1600);
      await type('#filter', '1.31'); await wait(2400);
      await go('/address-manager/');
    },
  };
  const page = document.body.dataset.page;
  if (STEPS[page]) G.visible().then(STEPS[page]).catch(e => { console.warn(e.message); setTimeout(() => location.replace('/address-manager/?anteprima'), 5000); });
})();
