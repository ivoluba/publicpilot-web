// Šípka v úvode pokojne mieri na kurzor.
(() => {
  const arrow = document.getElementById('arrow');
  if (!arrow) return;
  let cur = 45;
  const set = deg => {
    cur += ((deg - cur + 540) % 360) - 180;
    arrow.style.transform = `rotate(${cur}deg)`;
  };
  set(45);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = arrow.getBoundingClientRect();
    set(Math.atan2(e.clientX - (r.left + r.width / 2), (r.top + r.height / 2) - e.clientY) * 180 / Math.PI);
  }, { passive: true });
})();
