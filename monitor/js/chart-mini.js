// Grafico a linee senza librerie esterne: ceolab.it non carica nulla da altri siti.
// Copre solo ciò che usa lineChart() in app.js, con la stessa forma di Chart.js.
class Chart {
  constructor(canvas, cfg) {
    this.canvas = canvas; this.data = cfg.data; this.o = cfg.options; this.hover = null;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;' + (canvas.style.opacity ? 'opacity:' + canvas.style.opacity : '');
    this.box = canvas.parentElement;
    if (getComputedStyle(this.box).position === 'static') this.box.style.position = 'relative';
    this.tip = document.createElement('div');
    this.tip.className = 'cm-tip'; this.tip.hidden = true;
    this.box.appendChild(this.tip);
    this.move = e => {
      const n = this.data.labels.length, r = canvas.getBoundingClientRect();
      if (!this.area || n < 2) return;
      const p = (e.clientX - r.left - this.area.l) / (this.area.r - this.area.l);
      this.hover = Math.max(0, Math.min(n - 1, Math.round(p * (n - 1))));
      this.draw();
    };
    this.leave = () => { this.hover = null; this.draw(); };
    canvas.addEventListener('pointermove', this.move);
    canvas.addEventListener('pointerleave', this.leave);
    this.ro = new ResizeObserver(() => this.draw());
    this.ro.observe(this.box);
  }
  update() { this.draw(); }
  destroy() {
    this.ro.disconnect(); this.tip.remove();
    this.canvas.removeEventListener('pointermove', this.move);
    this.canvas.removeEventListener('pointerleave', this.leave);
  }
  scale() {
    const y = this.o.scales.y, v = this.data.datasets.flatMap(d => d.data).filter(x => x != null).map(Number);
    let lo = Math.min(...v, y.suggestedMin ?? Infinity), hi = Math.max(...v, y.suggestedMax ?? -Infinity);
    if (y.beginAtZero) lo = Math.min(0, lo);
    lo = y.min ?? lo; hi = y.max ?? hi;
    if (!(hi > lo)) hi = lo + 1;
    const raw = (hi - lo) / 4, m = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].find(k => k * m >= raw) * m;
    lo = y.min ?? Math.floor(lo / step) * step; hi = y.max ?? Math.ceil(hi / step) * step;
    const ticks = [];
    for (let t = lo; t <= hi + step / 1e3; t += step) ticks.push(t);
    return { lo, hi, ticks };
  }
  draw() {
    const w = this.box.clientWidth, h = this.box.clientHeight, dpr = window.devicePixelRatio || 1, c = this.canvas;
    if (!w || !h) return;
    c.width = w * dpr; c.height = h * dpr;
    const g = c.getContext('2d'), { x: X, y: Y } = this.o.scales, { lo, hi, ticks } = this.scale();
    g.scale(dpr, dpr);
    g.font = '12px Inter, sans-serif'; g.textBaseline = 'middle';
    const txt = ticks.map(t => String(Y.ticks.callback(t))), n = this.data.labels.length;
    const legend = this.o.plugins.legend.display;
    const a = this.area = { l: Math.max(...txt.map(t => g.measureText(t).width)) + 10, r: w - 6, t: legend ? 30 : 8, b: h - 24 };
    const px = i => a.l + (n < 2 ? 0 : i / (n - 1) * (a.r - a.l)), py = v => a.b - (v - lo) / (hi - lo) * (a.b - a.t);
    g.lineWidth = 1;
    ticks.forEach((t, i) => {
      g.strokeStyle = Y.grid.color; g.beginPath(); g.moveTo(a.l, py(t)); g.lineTo(a.r, py(t)); g.stroke();
      g.fillStyle = Y.ticks.color; g.textAlign = 'right'; g.fillText(txt[i], a.l - 8, py(t));
    });
    const k = Math.min(X.ticks.maxTicksLimit, Math.max(2, Math.floor((a.r - a.l) / 90)), n);
    g.fillStyle = X.ticks.color;
    for (let j = 0; j < k; j++) {
      const i = k < 2 ? 0 : Math.round(j / (k - 1) * (n - 1));
      g.textAlign = j === 0 ? 'left' : j === k - 1 ? 'right' : 'center';
      g.fillText(this.data.labels[i], px(i), h - 9);
    }
    this.data.datasets.forEach(d => {
      const pts = d.data.map((v, i) => v == null ? null : [px(i), py(Number(v))]).filter(Boolean);
      if (!pts.length) return;
      const line = () => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); };
      if (d.fill) {
        line(); g.lineTo(pts[pts.length - 1][0], a.b); g.lineTo(pts[0][0], a.b); g.closePath();
        g.fillStyle = d.backgroundColor; g.fill();
      }
      line(); g.strokeStyle = d.borderColor; g.lineWidth = d.borderWidth; g.lineJoin = 'round'; g.stroke();
    });
    if (legend) {
      let x = a.l; g.textAlign = 'left';
      this.data.datasets.forEach(d => {
        g.fillStyle = d.borderColor; g.beginPath(); g.arc(x + 4, 10, 4, 0, 7); g.fill();
        g.fillStyle = this.o.plugins.legend.labels.color; g.fillText(d.label, x + 13, 10);
        x += g.measureText(d.label).width + 30;
      });
    }
    const i = this.hover;
    this.tip.hidden = i == null || i >= n;
    if (this.tip.hidden) return;
    g.strokeStyle = X.ticks.color; g.lineWidth = 1; g.beginPath(); g.moveTo(px(i), a.t); g.lineTo(px(i), a.b); g.stroke();
    this.tip.textContent = '';
    const rows = [this.data.labels[i], ...this.data.datasets.filter(d => d.data[i] != null).map(d => d.label + ': ' + Y.ticks.callback(d.data[i]))];
    rows.forEach((r, j) => { const e = document.createElement(j ? 'span' : 'b'); e.textContent = r; this.tip.appendChild(e); });
    const tw = this.tip.offsetWidth;
    this.tip.style.left = Math.max(0, Math.min(w - tw, px(i) > w / 2 ? px(i) - tw - 12 : px(i) + 12)) + 'px';
  }
}
window.Chart = Chart;
