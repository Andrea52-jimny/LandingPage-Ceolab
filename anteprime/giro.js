// Puntatore finto per le anteprime vive della home: si muove e clicca da solo,
// e si ferma quando l'anteprima non si vede.
window.Giro = function (pos) {
  let seen = false, wake = [];
  const ready = () => { if (seen && !document.hidden) { wake.forEach(f => f()); wake = []; } };
  new IntersectionObserver(v => { seen = v[v.length - 1].isIntersecting; ready(); }).observe(document.body);
  document.addEventListener('visibilitychange', ready);
  const visible = () => new Promise(r => { wake.push(r); ready(); });
  const wait = async ms => { await new Promise(r => setTimeout(r, ms)); await visible(); };

  const dot = document.createElement('div');
  dot.style.cssText = 'position:fixed;left:-5px;top:-3px;z-index:9999;width:32px;height:32px;pointer-events:none;transition:transform .75s cubic-bezier(.4,0,.2,1)';
  dot.innerHTML = '<svg viewBox="0 0 24 24" style="display:block;width:100%;height:100%;fill:#fff;stroke:#111315;stroke-width:1.6;stroke-linejoin:round;transition:scale .12s;transform-origin:20% 15%"><path d="M5 3l14 8-6 1.6L10 19z"/></svg>';
  const place = (x, y) => { dot.style.transform = `translate(${x}px,${y}px)`; };
  place(...pos);
  document.body.appendChild(dot);

  return {
    wait, visible,
    async move(x, y) { place(x, y); await wait(850); },
    // segue la mano durante un trascinamento, senza ritardo
    async follow(x, y) { dot.style.transitionDuration = '.05s'; place(x, y); await wait(40); dot.style.transitionDuration = '.75s'; },
    async press() { dot.firstChild.style.scale = '.78'; await wait(140); dot.firstChild.style.scale = ''; },
    async until(sel) {
      for (let i = 0; i < 40; i++) { const el = document.querySelector(sel); if (el) return el; await new Promise(r => setTimeout(r, 100)); }
      throw new Error('Non trovato: ' + sel);
    },
    async click(sel, act) {
      const r = (await this.until(sel)).getBoundingClientRect();
      await this.move(Math.round(r.left + Math.min(r.width / 2, 90)), Math.round(r.top + r.height / 2));
      await this.press();
      const el = await this.until(sel); // puo' essere stato ridisegnato nel frattempo
      if (act) act(el); else el.click();
    },
  };
};
