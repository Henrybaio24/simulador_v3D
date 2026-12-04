// ========================================================
// ESTADO GLOBAL, PALETA DE COLORES Y PARÁMETROS DE CÁMARA
// ========================================================
const COL = { A: '#ef4444', B: '#3b82f6', C: '#22c55e', D: '#eab308', Ap: '#fca5a5', Bp: '#93c5fd' };
let A = [2, -4, 7], B = [-1, 3, 2];
const $ = id => document.getElementById(id);

let theta = 0.75, phi = 1.1, zoom = 1, baseDist = 16;
let drag = null;
let pd = 0;
let selPt = null;
let tapS = null;
let sheetOn = false;
let spin = false;
const openSteps = {};
