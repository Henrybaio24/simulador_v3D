// ========================================================
// OPERACIONES VECTORIALES Y UTILIDADES DE FORMATO
// ========================================================
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mag = a => Math.hypot(a[0], a[1], a[2]);
const f = (n, d = 2) => (Math.abs(n) < 1e-9 ? 0 : n).toFixed(d);
const fv = v => `(${v.map(x => f(x)).join(', ')})`;
const fc = v => '(' + v.map(x => +x.toFixed(2)).join(', ') + ')';
const n2 = x => String(+Number(x).toFixed(2));
const sub = (a, b) => b < 0 ? `${n2(a)} + ${n2(-b)}` : `${n2(a)} − ${n2(b)}`;
const sg = x => (x < 0 ? '− ' : '+ ') + n2(Math.abs(x));
