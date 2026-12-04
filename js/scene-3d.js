// ========================================================
// ESCENA THREE.JS, CÁMARA, RAYCASTING Y PRIMITIVAS 3D
// ========================================================
const view = $('view');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
view.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b1020);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 2000);
camera.up.set(0, 1, 0);
const dyn = new THREE.Group();
scene.add(dyn);

// physics (x,y,z) -> three (x,z,-y): conserva la mano derecha, Z hacia arriba
const P = v => new THREE.Vector3(v[0], v[2], -v[1]);

const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();

function placeCam() {
  const r = baseDist * zoom;
  camera.position.set(r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.cos(theta));
  camera.lookAt(0, 0, 0);
}

function resize() {
  const w = view.clientWidth, h = view.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function doZoom(k) {
  zoom = Math.min(4, Math.max(0.15, zoom * k));
  if (sheetOn) drawSheet();
}

function setRay(e) {
  const r = view.getBoundingClientRect();
  mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
}

function declutter() {
  const L = dyn.children.filter(o => o.userData.decl);
  const W = view.clientWidth, H = view.clientHeight;
  if (!L.length || !W || !H) return;
  camera.updateMatrixWorld();
  const k = H / (2 * Math.tan(camera.fov * Math.PI / 360));
  const it = [];
  L.forEach(o => {
    if (!o.userData.anchor) o.userData.anchor = o.position.clone();
    const a = o.userData.anchor, n = a.clone().project(camera);
    if (n.z > 1 || n.z < -1) { o.position.copy(a); return; }
    const ppu = k / camera.position.distanceTo(a);
    it.push({ o, z: n.z, x: (n.x + 1) / 2 * W, y: (1 - n.y) / 2 * H, w: o.scale.x * o.userData.frac * ppu, h: o.scale.y * (80 / 96) * ppu, ox: 0, oy: 0 });
  });
  for (let n = 0; n < 40; n++) {
    let moved = false;
    for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) {
      const p = it[i], q = it[j];
      const dx = (q.x + q.ox) - (p.x + p.ox), dy = (q.y + q.oy) - (p.y + p.oy);
      const px = (p.w + q.w) / 2 + 4 - Math.abs(dx), py = (p.h + q.h) / 2 + 3 - Math.abs(dy);
      if (px > 0 && py > 0) {
        moved = true;
        if (py <= px) { const s = (dy >= 0 ? 1 : -1) * py / 2; p.oy -= s; q.oy += s; }
        else { const s = (dx >= 0 ? 1 : -1) * px / 2; p.ox -= s; q.ox += s; }
      }
    }
    if (!moved) break;
  }
  it.forEach(e => { e.o.position.set((e.x + e.ox) / W * 2 - 1, 1 - (e.y + e.oy) / H * 2, e.z).unproject(camera); });
}

function chips() {
  const ov = $('ov'), svg = $('ovs'), W = view.clientWidth, H = view.clientHeight;
  if (!W || !H) return;
  camera.updateMatrixWorld();
  const o0 = new THREE.Vector3(0, 0, 0).project(camera), ox0 = (o0.x + 1) / 2 * W, oy0 = (1 - o0.y) / 2 * H, it = [];
  dyn.children.forEach(o => {
    const c = o.userData.chip;
    if (!c) return;
    if (!o.userData.el) {
      const el = document.createElement('div');
      el.className = 'chip chip-' + (c.kind === true ? 'tip' : c.kind);
      el.style.setProperty('--c', c.color);
      el.textContent = c.txt;
      ov.appendChild(el);
      o.userData.el = el;
      o.userData.w = el.offsetWidth;
      o.userData.h = el.offsetHeight;
    }
    const n = o.position.clone().project(camera), e = o.userData.el;
    if (n.z > 1 || n.z < -1) { e.style.display = 'none'; return; }
    e.style.display = '';
    const ax = (n.x + 1) / 2 * W, ay = (1 - n.y) / 2 * H;
    let dx = 0, dy = -28;
    if (c.kind === true || c.kind === 'val') {
      const vx = ax - ox0, vy = ay - oy0, l = Math.hypot(vx, vy);
      if (l > 8) { const d = c.kind === true ? 38 : 24; dx = vx / l * d; dy = vy / l * d; }
    }
    it.push({ e, ax, ay, w: o.userData.w, h: o.userData.h, x: ax + dx, y: ay + dy, col: c.color });
  });
  for (let n = 0; n < 60; n++) {
    let moved = false;
    for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) {
      const p = it[i], q = it[j], dx = q.x - p.x, dy = q.y - p.y;
      const px = (p.w + q.w) / 2 + 6 - Math.abs(dx), py = (p.h + q.h) / 2 + 4 - Math.abs(dy);
      if (px > 0 && py > 0) {
        moved = true;
        if (py <= px) { const s = (dy >= 0 ? 1 : -1) * (py / 2 + 0.5); p.y -= s; q.y += s; }
        else { const s = (dx >= 0 ? 1 : -1) * (px / 2 + 0.5); p.x -= s; q.x += s; }
      }
    }
    it.forEach(p => {
      p.x = Math.min(W - p.w / 2 - 4, Math.max(p.w / 2 + 4, p.x));
      p.y = Math.min(H - p.h / 2 - 4, Math.max(p.h / 2 + 4, p.y));
    });
    if (!moved) break;
  }
  let s = '';
  it.forEach(p => {
    p.e.style.transform = `translate(${p.x - p.w / 2}px,${p.y - p.h / 2}px)`;
    const dx = p.ax - p.x, dy = p.ay - p.y, t = Math.min((p.w / 2) / (Math.abs(dx) || 1e-9), (p.h / 2) / (Math.abs(dy) || 1e-9));
    if (t >= 1) return;
    const sx = p.x + dx * t, sy = p.y + dy * t, L = Math.hypot(p.ax - sx, p.ay - sy);
    if (L < 8) return;
    const ux = (p.ax - sx) / L, uy = (p.ay - sy) / L, bx = p.ax - ux * 10, by = p.ay - uy * 10;
    s += `<line x1='${sx}' y1='${sy}' x2='${bx}' y2='${by}' stroke='${p.col}' stroke-width='1.6'/><polygon points='${p.ax},${p.ay} ${bx - uy * 4.5},${by + ux * 4.5} ${bx + uy * 4.5},${by - ux * 4.5}' fill='${p.col}'/>`;
  });
  svg.innerHTML = s;
}

function clearGroup(g) {
  while (g.children.length) {
    const o = g.children[0];
    g.remove(o);
    o.traverse(n => {
      n.geometry && n.geometry.dispose();
      if (n.material) { n.material.map && n.material.map.dispose(); n.material.dispose(); }
    });
  }
}

function label(txt, color, h, bg) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 96;
  const x = c.getContext('2d');
  x.font = 'bold 54px system-ui,sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  if (bg) {
    const w = x.measureText(txt).width;
    x.fillStyle = 'rgba(11,16,32,0.85)';
    x.fillRect(320 - w / 2 - 14, 8, w + 28, 80);
    x.strokeStyle = color;
    x.lineWidth = 4;
    x.strokeRect(320 - w / 2 - 14, 8, w + 28, 80);
  }
  x.fillStyle = color;
  x.fillText(txt, 320, 48);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
  s.scale.set(h * 640 / 96, h, 1);
  s.renderOrder = 10;
  s.userData.tw = x.measureText(txt).width / 640;
  if (bg) {
    s.userData.decl = true;
    s.userData.frac = (x.measureText(txt).width + 28) / 640;
  }
  return s;
}

function arrow(a, b, color, r) {
  const p = P(a), q = P(b), d = q.clone().sub(p), L = d.length();
  if (L < 1e-6) return;
  const dir = d.clone().normalize(), head = Math.min(r * 14, L * 0.45);
  const q0 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const m = new THREE.MeshBasicMaterial({ color });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L - head, 10), m);
  shaft.position.copy(p).addScaledVector(dir, (L - head) / 2);
  shaft.quaternion.copy(q0);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(r * 3.4, head, 14), m);
  cone.position.copy(p).addScaledVector(dir, L - head / 2);
  cone.quaternion.copy(q0);
  dyn.add(shaft, cone);
}

function dashed(pts, color, dash, opacity = 0.9) {
  const g = new THREE.BufferGeometry().setFromPoints(pts.map(P));
  const l = new THREE.LineSegments(g, new THREE.LineDashedMaterial({ color, dashSize: dash, gapSize: dash * 0.7, transparent: true, opacity }));
  l.computeLineDistances();
  dyn.add(l);
}

function box(v, color, R) {
  const [x, y, z] = v, c = (i, j, k) => [i * x, j * y, k * z], pts = [];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
    if (!i) pts.push(c(0, j, k), c(1, j, k));
    if (!j) pts.push(c(i, 0, k), c(i, 1, k));
    if (!k) pts.push(c(i, j, 0), c(i, j, 1));
  }
  dashed(pts, color, R * 0.025);
  [[x, 0, 0], [0, y, 0], [0, 0, z]].forEach(p => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(R * 0.014, 10, 10), new THREE.MeshBasicMaterial({ color }));
    s.position.copy(P(p));
    dyn.add(s);
  });
}

function update() {
  const C = add(A, B), D = cross(A, B);
  const all = [A, B, C, D, $('prism').checked ? add(C, D) : [0, 0, 0]];
  const R = Math.max(3, Math.ceil(Math.max(...all.flat().map(Math.abs))) + 1);
  baseDist = R * 3.1;
  document.querySelectorAll('#ov .chip').forEach(e => e.remove());
  clearGroup(dyn);
  const rad = R * 0.009, lh = R * 0.075;

  // cuadrícula
  if ($('grid').checked) {
    const g = new THREE.GridHelper(2 * R, 2 * R, 0x3a4560, 0x1e273d);
    g.material.transparent = true;
    g.material.opacity = 0.6;
    dyn.add(g);
  }
  // ejes
  const axCol = [0xff6b6b, 0x6bff8a, 0x6ba8ff], ends = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], names = ['X', 'Y', 'Z'];
  ends.forEach((e, i) => {
    const a = e.map(v => -v * R), b = e.map(v => v * R);
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([P(a), P(b)]), new THREE.LineBasicMaterial({ color: axCol[i] }));
    dyn.add(l);
    const t = label(names[i], '#' + axCol[i].toString(16).padStart(6, '0'), lh * 1.4);
    t.userData.pt = 'ax' + names[i];
    t.position.copy(P(e.map(v => v * (R + 0.9))));
    dyn.add(t);
  });
  const step = R <= 7 ? 1 : R <= 14 ? 2 : 5, off = R * 0.045, th = R * 0.05;
  for (let i = -R; i <= R; i++) {
    if (i === 0 || i % step) continue;
    const tx = label(String(i), '#ff9b9b', th);
    tx.position.copy(P([i, 0, -off]));
    const ty = label(String(i), '#9bffb0', th);
    ty.position.copy(P([off, i, 0]));
    const tz = label(String(i), '#9bc2ff', th);
    tz.position.copy(P([off, 0, i]));
    dyn.add(tx, ty, tz);
    [[i, 0, 0], [0, i, 0], [0, 0, i]].forEach(p => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(R * 0.01, 8, 8), new THREE.MeshBasicMaterial({ color: 0x8893a8 }));
      s.position.copy(P(p));
      dyn.add(s);
    });
  }
  const o = label('0', '#c9d1dd', th);
  o.position.copy(P([off, off, -off]));
  dyn.add(o);

  // paralelogramo
  if ($('para').checked) {
    const g = new THREE.BufferGeometry().setFromPoints([P([0, 0, 0]), P(A), P(C), P([0, 0, 0]), P(C), P(B)]);
    dyn.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false })));
  }
  // cajas de proyección
  if ($('boxA').checked) box(A, COL.A, R);
  if ($('boxB').checked) box(B, COL.B, R);
  if ($('boxC').checked) box(C, COL.C, R);
  if ($('boxD').checked) box(D, COL.D, R);
  if ($('prism').checked) {
    const pts = [], c = (i, j, k) => [0, 1, 2].map(t => i * A[t] + j * B[t] + k * D[t]);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
      if (!i) pts.push(c(0, j, k), c(1, j, k));
      if (!j) pts.push(c(i, 0, k), c(i, 1, k));
      if (!k) pts.push(c(i, j, 0), c(i, j, 1));
    }
    dashed(pts, 0xc084fc, R * 0.03);
  }

  // vectores
  const O = [0, 0, 0];
  arrow(B, C, COL.Ap, rad * 0.7);
  arrow(A, C, COL.Bp, rad * 0.7);
  arrow(O, A, COL.A, rad);
  arrow(O, B, COL.B, rad);
  arrow(O, C, COL.C, rad * 1.1);
  arrow(O, D, COL.D, rad * 1.1);
  [[A, 'A', COL.A, 'A'], [B, 'B', COL.B, 'B'], [C, 'C = A+B', COL.C, 'C'], [D, 'D = A×B', COL.D, 'D']].forEach(([v, t, c, key]) => {
    const s = label(t, c, lh);
    s.userData.pt = key;
    s.position.copy(P(v)).add(new THREE.Vector3(0, R * 0.07, 0));
    dyn.add(s);
  });

  const mid1 = B.map((b, i) => b + A[i] / 2), mid2 = A.map((a, i) => a + B[i] / 2);
  const l1 = label('A′', COL.Ap, lh * 0.9);
  l1.position.copy(P(mid1)).add(new THREE.Vector3(0, R * 0.06, 0));
  const l2 = label('B′', COL.Bp, lh * 0.9);
  l2.position.copy(P(mid2)).add(new THREE.Vector3(0, R * 0.06, 0));
  l1.userData.pt = 'Ap';
  l2.userData.pt = 'Bp';
  dyn.add(l1, l2);
  if ($('para').checked && mag(D) > 1e-9) {
    const ar = label('Área = ' + f(mag(D)) + ' u²', '#86efac', lh * 0.9);
    ar.position.copy(P(C.map(v => v / 2))).add(new THREE.Vector3(0, -R * 0.07, 0));
    dyn.add(ar);
  }

  if (selPt) {
    const hp = { A: [A], B: [B], C: [C], D: [D], Ap: [B, C], Bp: [A, C] }[selPt] || [];
    hp.forEach(v => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(R * 0.075, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthTest: false }));
      m.position.copy(P(v));
      m.renderOrder = 9;
      dyn.add(m);
    });
  }
  showInfo();
  panel(C, D);
  if (sheetOn) drawSheet();
}
