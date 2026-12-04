// ========================================================
// MODO HOJA DE CUADERNO (PROYECCIÓN OBLICUA SVG A 45°)
// ========================================================
function setSheet(on) {
  sheetOn = on;
  $('sheet').classList.toggle('hidden', !on);
  $('vsheet').style.background = on ? 'var(--input)' : '';
  if (on) drawSheet();
}

function drawSheet() {
  const el = $('sheet'), W = el.clientWidth, H = el.clientHeight;
  if (!W || !H) return;
  const C = add(A, B), D = cross(A, B), k = Math.SQRT1_2, vs = [['A', A], ['B', B], ['C', C], ['D', D]];
  const pr = v => [v[1] - k * v[0], v[2] - k * v[0]];
  const edges = v => {
    const r = [], c = (i, j, l) => [i * v[0], j * v[1], l * v[2]];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let l = 0; l < 2; l++) {
      if (!i) r.push([c(0, j, l), c(1, j, l)]);
      if (!j) r.push([c(i, 0, l), c(i, 1, l)]);
      if (!l) r.push([c(i, j, 0), c(i, j, 1)]);
    }
    return r;
  };
  const shown = vs.filter(([n]) => $('box' + n).checked);
  const pts = [[0, 0, 0], A, B, C, D];
  shown.forEach(([, v]) => edges(v).forEach(e => pts.push(e[0], e[1])));
  const ex = Math.ceil(Math.max(1, ...pts.map(p => Math.abs(p[0])))) + 1,
        ey = Math.ceil(Math.max(1, ...pts.map(p => Math.abs(p[1])))) + 1,
        ez = Math.ceil(Math.max(1, ...pts.map(p => Math.abs(p[2])))) + 1;
  const b = [...pts, [ex, 0, 0], [-ex, 0, 0], [0, ey, 0], [0, -ey, 0], [0, 0, ez], [0, 0, -ez]].map(pr);
  const us = b.map(p => p[0]), vv = b.map(p => p[1]);
  const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vv), v1 = Math.max(...vv);
  const s = Math.min((W - 120) / ((u1 - u0) || 1), (H - 140) / ((v1 - v0) || 1)) / zoom;
  const S = v => { const p = pr(v); return [W / 2 + (p[0] - (u0 + u1) / 2) * s, H / 2 - (p[1] - (v0 + v1) / 2) * s]; };
  const O = S([0, 0, 0]), col = { A: COL.A, B: COL.B, C: COL.C, D: COL.D, Ap: COL.Ap, Bp: COL.Bp, K: '#222' };
  let o = `<defs><pattern id='g' width='${s / 2}' height='${s / 2}' patternUnits='userSpaceOnUse' x='${O[0]}' y='${O[1]}'><path d='M${s / 2} 0H0V${s / 2}' fill='none' stroke='#dbe8f7' stroke-width='1'/></pattern><pattern id='g2' width='${s}' height='${s}' patternUnits='userSpaceOnUse' x='${O[0]}' y='${O[1]}'><path d='M${s} 0H0V${s}' fill='none' stroke='#9dbfe6' stroke-width='1.4'/></pattern>` +
    Object.entries(col).map(([n, c]) => `<marker id='m${n}' markerWidth='5' markerHeight='5' refX='4.5' refY='2.5' orient='auto'><path d='M0,0L5,2.5L0,5z' fill='${c}'/></marker>`).join('') +
    `</defs><rect width='100%' height='100%' fill='url(#g)'/><rect width='100%' height='100%' fill='url(#g2)'/>`;
  const ln = (a, c2, c, w, d, m) => { const p = S(a), q = S(c2); return `<line x1='${p[0]}' y1='${p[1]}' x2='${q[0]}' y2='${q[1]}' stroke='${c}' stroke-width='${w}'${d ? ` stroke-dasharray='${d}'` : ''}${m ? ` marker-end='url(#m${m})'` : ''}/>`; };
  const tx = (p, t, c, sz, dx = 0, dy = 0) => { const q = S(p); return `<text x='${q[0] + dx}' y='${q[1] + dy}' fill='${c}' font-size='${sz}' font-weight='700' text-anchor='middle' style='paint-order:stroke;stroke:#fffdf7;stroke-width:4px;font-family:system-ui,sans-serif'>${t}</text>`; };
  if ($('para').checked) o += `<polygon points='${[[0, 0, 0], A, C, B].map(p => S(p).join(',')).join(' ')}' fill='#22c55e' fill-opacity='.13'/>`;
  const step = Math.max(1, Math.ceil(Math.max(ex, ey, ez) / 8));
  [['X', [1, 0, 0], ex, -12, 4], ['Y', [0, 1, 0], ey, 0, 15], ['Z', [0, 0, 1], ez, -12, 4]].forEach(([n, d, e, ox, oy]) => {
    o += ln(d.map(x => -x * e), d.map(x => x * e), '#222', 1.6, '', 'K') + tx(d.map(x => x * (e + 0.7)), n, '#111', 18);
    for (let i = -e; i <= e; i += step) {
      if (!i) continue;
      const q = S(d.map(x => x * i));
      o += `<circle cx='${q[0]}' cy='${q[1]}' r='2' fill='#445'/>` + tx(d.map(x => x * i), i, '#556', 10, ox, oy);
    }
  });
  o += tx([0, 0, 0], '0', '#556', 10, -10, 14);
  shown.forEach(([n, v]) => edges(v).forEach(e => { o += ln(e[0], e[1], col[n], 1.3, '6 4'); }));
  const showP = $('shPrimes').checked, showL = $('shLetters').checked;
  if (showP) o += ln(B, C, COL.Ap, 1.8, '7 4', 'Ap') + ln(A, C, COL.Bp, 1.8, '7 4', 'Bp');
  vs.forEach(([n, v]) => { o += ln([0, 0, 0], v, col[n], 2.8, '', n); });
  const tip = (v, t, c) => { const q = S(v); let ux = q[0] - O[0], uy = q[1] - O[1]; const l = Math.hypot(ux, uy) || 1; return tx(v, t, c, 17, ux / l * 18, uy / l * 18 + 5); };
  if (showL) o += tip(A, 'A', COL.A) + tip(B, 'B', COL.B) + tip(C, 'C = A+B', COL.C) + tip(D, 'D = A×B', COL.D);
  if (showP && showL) o += tx(B.map((x, i) => x + A[i] / 2), 'A′', COL.Ap, 14, 0, -8) + tx(A.map((x, i) => x + B[i] / 2), 'B′', COL.Bp, 14, 0, -8);
  if (showL && $('para').checked && mag(D) > 1e-9) o += tx(C.map(x => x / 2), 'Área = ' + f(mag(D)) + ' u²', '#15803d', 13, 0, 18);
  const lg = [['A', A, COL.A], ['B', B, COL.B], ['C = A+B', C, COL.C], ['D = A×B', D, COL.D]];
  if (showL) o += `<rect x='10' y='10' width='230' height='${lg.length * 20 + 12}' rx='6' fill='#fffdf7' fill-opacity='.92' stroke='#bbb'/>` + lg.map(([n, v, c], i) => `<text x='20' y='${32 + i * 20}' fill='${c}' font-size='13' font-weight='700' style='font-family:system-ui,sans-serif'>${n} = ${fc(v)}</text>`).join('');
  const cu = n => { const r = Math.round(n * 10) / 10; return (r > 0 ? '+' : '') + r; };
  const tb = [['A', A, COL.A], ['B', B, COL.B], ['C', C, COL.C], ['D', D, COL.D]];
  o += `<rect x='${W - 262}' y='10' width='252' height='${tb.length * 20 + 46}' rx='6' fill='#fffdf7' fill-opacity='.95' stroke='#bbb'/><text x='${W - 252}' y='28' fill='#222' font-size='11' font-weight='700' style='font-family:system-ui,sans-serif'>Punta desde el origen (en cuadros)</text><text x='${W - 252}' y='43' fill='#555' font-size='10' style='font-family:system-ui,sans-serif'>1 cm = 2 cuadros · X: 1 cm en diagonal a 45°</text>` +
   tb.map(([n, v, c], i) => `<text x='${W - 252}' y='${64 + i * 20}' fill='${c}' font-size='12' font-weight='700' style='font-family:system-ui,sans-serif'>${n}:  →${cu(2 * v[1] - 2 * k * v[0])}   ↑${cu(2 * v[2] - 2 * k * v[0])}</text>`).join('');
  $('sh').innerHTML = o;
}
