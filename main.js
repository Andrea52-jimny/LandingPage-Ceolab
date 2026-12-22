const stage = document.getElementById('stage');
const range = document.getElementById('seam');
let touched = false;

const setSeam = value => stage.style.setProperty('--x', value + '%');

range.addEventListener('input', () => {
  touched = true;
  setSeam(range.value);
});

// All'apertura il confine scorre da sinistra al centro, una volta sola.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const start = performance.now();
  const step = now => {
    if (touched) return;
    const t = Math.min((now - start) / 1400, 1);
    setSeam(12 + 38 * (1 - Math.pow(1 - t, 4)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
