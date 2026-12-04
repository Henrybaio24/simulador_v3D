// ========================================================
// ENTRADAS, SELECCIÓN DE PUNTOS, CONTROLES Y BUCLE DE RENDER
// ========================================================
$('inputs').innerHTML = ['A', 'B'].map(n => `
 <div><div class="text-sm font-semibold mb-1"><span class="dot" style="background:${COL[n]}"></span>Vector ${n}</div>
 <div class="grid grid-cols-3 gap-2">${['x', 'y', 'z'].map((c, i) => `
  <label class="text-xs muted">${c.toUpperCase()}<input type="number" step="0.5" id="${n}${c}" class="inp" value="${(n == 'A' ? A : B)[i]}"></label>`).join('')}
 </div></div>`).join('');

function readInputs() {
  ['x', 'y', 'z'].forEach((c, i) => {
    A[i] = parseFloat($('A' + c).value) || 0;
    B[i] = parseFloat($('B' + c).value) || 0;
  });
  update();
}
document.querySelectorAll('input').forEach(e => e.addEventListener('input', readInputs));

new ResizeObserver(() => {
  resize();
  if (sheetOn) drawSheet();
}).observe(view);

// Orbit control propio (sin dependencias)
view.addEventListener('pointerdown', e => {
  drag = [e.clientX, e.clientY];
  view.setPointerCapture(e.pointerId);
  view.style.cursor = 'grabbing';
});
view.addEventListener('pointermove', e => {
  if (!drag) return;
  theta -= (e.clientX - drag[0]) * 0.008;
  phi = Math.min(Math.PI - 0.05, Math.max(0.05, phi - (e.clientY - drag[1]) * 0.008));
  drag = [e.clientX, e.clientY];
});
view.addEventListener('pointerup', () => {
  drag = null;
  view.style.cursor = 'grab';
});
view.addEventListener('wheel', e => {
  e.preventDefault();
  doZoom(e.deltaY > 0 ? 1.1 : 0.9);
}, { passive: false });

const pdist = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
view.addEventListener('touchstart', e => {
  if (e.touches.length == 2) { drag = null; pd = pdist(e); }
}, { passive: true });
view.addEventListener('touchmove', e => {
  if (e.touches.length == 2 && pd) { const d = pdist(e); doZoom(pd / d); pd = d; }
}, { passive: true });
view.addEventListener('touchend', () => { pd = 0; });

// Botones de zoom y vistas
$('zin').onclick = () => doZoom(0.85);
$('zout').onclick = () => doZoom(1 / 0.85);

function infoFor(k) {
  const C = add(A, B), D = cross(A, B), O = 'O(0, 0, 0)';
  const m = {
    A: ['Punto A = ' + fc(A), 'Punta del vector A, que sale del origen ' + O + '. |A| = ' + f(mag(A)), COL.A],
    B: ['Punto B = ' + fc(B), 'Punta del vector B, que sale del origen ' + O + '. |B| = ' + f(mag(B)), COL.B],
    C: ['Punto C = A + B = ' + fc(C), 'Punta de la suma; es la esquina opuesta del paralelogramo. |C| = ' + f(mag(C)), COL.C],
    D: ['Punto D = A × B = ' + fc(D), 'Punta del producto cruz; es perpendicular a A y a B. |D| = ' + f(mag(D)) + ' (área del paralelogramo)', COL.D],
    Ap: ['A′ (paralelo a A)', 'Sale de B ' + fc(B) + ' y llega a C ' + fc(C), COL.Ap],
    Bp: ['B′ (paralelo a B)', 'Sale de A ' + fc(A) + ' y llega a C ' + fc(C), COL.Bp],
    axX: ['Eje X', 'Sus puntos son (x, 0, 0). El punto (1, 0, 0) está a 1 unidad del origen sobre este eje.', '#ff6b6b'],
    axY: ['Eje Y', 'Sus puntos son (0, y, 0). El punto (0, 1, 0) está a 1 unidad del origen sobre este eje.', '#6bff8a'],
    axZ: ['Eje Z', 'Sus puntos son (0, 0, z). El punto (0, 0, 1) está a 1 unidad del origen sobre este eje.', '#6ba8ff']
  };
  return m[k];
}

function showInfo() {
  const box = $('ptinfo'), i = selPt && infoFor(selPt);
  if (!i) { box.style.display = 'none'; return; }
  $('pttitle').textContent = i[0];
  $('ptdesc').textContent = i[1];
  box.style.setProperty('--c', i[2]);
  box.style.display = 'block';
}

function selectPt(k) {
  selPt = k;
  update();
}

$('ptclose').onclick = () => selectPt(null);
$('ptclose').addEventListener('pointerdown', e => e.stopPropagation());

view.addEventListener('pointerdown', e => { tapS = { x: e.clientX, y: e.clientY }; });
view.addEventListener('pointerup', e => {
  if (!tapS) return;
  const moved = Math.hypot(e.clientX - tapS.x, e.clientY - tapS.y);
  tapS = null;
  if (moved > 6) return;
  setRay(e);
  const hits = ray.intersectObjects(dyn.children.filter(o => o.userData.pt), false);
  const h = hits.find(h => h.uv && Math.abs(h.uv.x - 0.5) < (h.object.userData.tw / 2 + 0.03) && Math.abs(h.uv.y - 0.5) < 0.42);
  selectPt(h ? h.object.userData.pt : null);
});

$('reset').onclick = () => { setSheet(false); theta = 0.75; phi = 1.1; zoom = 1; };
$('vtop').onclick = () => { setSheet(false); theta = 0; phi = 0.05; };
$('vfront').onclick = () => { setSheet(false); theta = 0; phi = Math.PI / 2; };
$('vside').onclick = () => { setSheet(false); theta = Math.PI / 2; phi = Math.PI / 2; };
$('vhand').onclick = () => { setSheet(false); theta = 1.95; phi = 1.3; };
$('vsheet').onclick = () => setSheet(!sheetOn);
$('shPrimes').onchange = $('shLetters').onchange = () => { if (sheetOn) drawSheet(); };
$('vspin').onclick = () => { spin = !spin; $('vspin').style.background = spin ? 'var(--input)' : ''; };

$('results').addEventListener('toggle', e => {
  const k = e.target.dataset && e.target.dataset.k;
  if (k) openSteps[k] = e.target.open;
}, true);

['open', 'close'].forEach(m => $(m + 'All').onclick = () => {
  document.querySelectorAll('#results details').forEach(d => { d.open = (m === 'open'); });
});

document.querySelectorAll('input[type=checkbox]').forEach(e => e.addEventListener('change', update));

resize();
update();

let lastT = performance.now();
(function loop(t) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, ((t || lastT) - lastT) / 1000);
  lastT = t || lastT;
  if (spin && !drag) theta += 0.5 * dt;
  placeCam();
  renderer.render(scene, camera);
})(performance.now());
