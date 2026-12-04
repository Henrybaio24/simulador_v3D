// ========================================================
// PROCEDIMIENTO ANALÍTICO PASO A PASO EN R³
// ========================================================
function panel(C, D) {
  const ang = mag(A) * mag(B) > 0 ? Math.acos(Math.max(-1, Math.min(1, dot(A, B) / (mag(A) * mag(B))))) * 180 / Math.PI : 0;
  const nA = mag(A), nB = mag(B), nC = mag(C), nD = mag(D), dp = dot(A, B), ok = nA * nB > 1e-9;
  const cosv = ok ? Math.max(-1, Math.min(1, dp / (nA * nB))) : 0, sinv = Math.sin(ang * Math.PI / 180);
  const p = x => x < 0 ? `(${n2(x)})` : n2(x);
  const lb = t => `<span class="lbl">${t}</span>`, eq = (...l) => `<div class="eq">${l.join('<br>')}</div>`, rs = t => `<div class="res">${t}</div>`, tp = t => `<div class="tip">${t}</div>`;
  const dt = (c, t) => `<span class="dot" style="background:${c}"></span>${t}`;
  const magSteps = (nm, v, c) => eq(`|${nm}| = √(${p(v[0])}² + ${p(v[1])}² + ${p(v[2])}²)`, `= √(${n2(v[0] * v[0])} + ${n2(v[1] * v[1])} + ${n2(v[2] * v[2])})`, `= √${n2(dot(v, v))}`) + rs(`${dt(c, '')}|${nm}| = ${f(mag(v))} u`);
  const stp = (k, num, title, c, body) => `<details data-k="${k}" ${openSteps[k] === false ? '' : 'open'} class="stp" style="--c:${c}"><summary><span class="num">${num}</span>${title}</summary><div class="stb">${body}</div></details>`;
  const kind = Math.abs(dp) < 1e-9 ? 'son <b>perpendiculares</b> (forman 90°)' : dp > 0 ? 'forman un ángulo <b>agudo</b> (menor que 90°): apuntan más o menos hacia el mismo lado' : 'forman un ángulo <b>obtuso</b> (mayor que 90°): apuntan más o menos hacia lados opuestos';
  const parallel = nD < 1e-9;
  const sumary = `<div class="sum">
    <div style="--c:${COL.C}"><small>Suma C = A + B</small><b>${fv(C)}</b></div>
    <div style="--c:${COL.D}"><small>Producto cruz D = A × B</small><b>${fv(D)}</b></div>
    <div style="--c:#a78bfa"><small>Producto punto A · B</small><b>${f(dp)}</b></div>
    <div style="--c:#f59e0b"><small>Ángulo entre A y B</small><b>${ok ? f(ang, 1) + '°' : '—'}</b></div>
    <div style="--c:#22c55e;grid-column:1/-1"><small>Área del paralelogramo</small><b>${f(nD)} u²</b></div></div>`;
  $('results').innerHTML = sumary +
  stp('1', '1', 'Los datos: A y B', '#94a3b8',
    `${lb('Idea')}Cada vector se escribe con 3 números <b>(x, y, z)</b>: cuánto avanza en el eje X, en el eje Y y en el eje Z, partiendo del origen O(0, 0, 0).` +
    `${eq(dt(COL.A, '<b>A</b> = ' + fv(A)), dt(COL.B, '<b>B</b> = ' + fv(B)))}` +
    tp(`Estos son los números que escribes arriba. Todo lo que sigue sale de ellos. <b>u</b> significa «unidades».`)) +
  stp('2', '2', 'Suma de vectores: C = A + B', COL.C,
    `${lb('Idea')}Para sumar dos vectores se suman las componentes que están en el mismo lugar: x con x, y con y, z con z.` +
    `${lb('Fórmula')}${eq('C = (Ax + Bx, Ay + By, Az + Bz)')}` +
    `${lb('Sustituimos')}${eq(`C = (${p(A[0])} + ${p(B[0])}, ${p(A[1])} + ${p(B[1])}, ${p(A[2])} + ${p(B[2])})`)}` +
    `${lb('Resultado')}${rs(dt(COL.C, '') + 'C = ' + fv(C))}` +
    tp(`En el dibujo, <b>C</b> es la diagonal del paralelogramo. <b>A′</b> es una copia de A que empieza en la punta de B, y <b>B′</b> es una copia de B que empieza en la punta de A. Las dos terminan justo en C.`)) +
  stp('3', '3', 'Magnitud (longitud) de un vector', COL.A,
    `${lb('Idea')}La magnitud es el largo de la flecha. Se calcula con el teorema de Pitágoras, pero en 3 dimensiones.` +
    `${lb('Fórmula')}${eq('|V| = √(x² + y² + z²)')}` +
    `${lb('Sustituimos')}${magSteps('A', A, COL.A)}${magSteps('B', B, COL.B)}${magSteps('C', C, COL.C)}` +
    tp(`Estas longitudes están en unidades (u).`)) +
  stp('4', '4', 'Producto punto: A · B', '#a78bfa',
    `${lb('Idea')}Se multiplican las componentes que están en el mismo lugar y se suman los resultados. El resultado es <b>un número</b>, no un vector.` +
    `${lb('Fórmula')}${eq('A · B = Ax·Bx + Ay·By + Az·Bz')}` +
    `${lb('Sustituimos')}${eq(`A · B = ${p(A[0])}·${p(B[0])} + ${p(A[1])}·${p(B[1])} + ${p(A[2])}·${p(B[2])}`, `= ${p(A[0] * B[0])} + ${p(A[1] * B[1])} + ${p(A[2] * B[2])}`)}` +
    `${lb('Resultado')}${rs('A · B = ' + f(dp))}` +
    tp(`Cómo leerlo: si da <b>positivo</b>, el ángulo es agudo; si da <b>negativo</b>, es obtuso; si da <b>0</b>, los vectores son perpendiculares. Aquí A y B ${kind}.`)) +
  stp('5', '5', 'Ángulo entre A y B', '#f59e0b',
    ok ?
    `${lb('Idea')}El producto punto también cumple A · B = |A|·|B|·cosθ. Despejamos θ para saber qué tan abiertos están los vectores.` +
    `${lb('Fórmula')}${eq('cosθ = (A · B) / (|A| · |B|)', 'θ = cos⁻¹( cosθ )')}` +
    `${lb('Sustituimos')}${eq(`cosθ = ${n2(dp)} / (${f(nA, 3)} · ${f(nB, 3)})`, `= ${n2(dp)} / ${f(nA * nB, 3)}`, `= ${f(cosv, 4)}`, `θ = cos⁻¹(${f(cosv, 4)})`)}` +
    `${lb('Resultado')}${rs('θ = ' + f(ang, 1) + '°')}` +
    tp(`Comprobación: |A|·|B|·cosθ = ${f(nA * nB * Math.cos(ang * Math.PI / 180))}, que coincide con A · B = ${f(dp)}.`)
    : tp('No se puede calcular el ángulo porque uno de los vectores es el vector cero (0, 0, 0) y no tiene dirección.')) +
  stp('6', '6', 'Producto cruz: D = A × B', COL.D,
    `${lb('Idea')}El producto cruz da <b>un vector nuevo, D</b>, perpendicular a A y a B a la vez. Se arma con un determinante: se «tapa» una columna y se calcula un mini-determinante 2×2 con lo que queda.` +
    `${lb('Se arma así')}<div style="display:inline-grid;grid-template-columns:repeat(3,auto);gap:2px 18px;border-left:2px solid var(--text);border-right:2px solid var(--text);padding:2px 10px;margin:4px 0;font-variant-numeric:tabular-nums"><b>i</b><b>j</b><b>k</b><span>${n2(A[0])}</span><span>${n2(A[1])}</span><span>${n2(A[2])}</span><span>${n2(B[0])}</span><span>${n2(B[1])}</span><span>${n2(B[2])}</span></div><div class="muted">(la fila de arriba son los ejes X, Y, Z; luego va A; luego B)</div>` +
    `${lb('Fórmulas de cada componente')}${eq('Dx = Ay·Bz − Az·By', 'Dy = Az·Bx − Ax·Bz', 'Dz = Ax·By − Ay·Bx')}` +
    `${lb('Sustituimos')}${eq(`Dx = ${p(A[1])}·${p(B[2])} − ${p(A[2])}·${p(B[1])} = ${p(A[1] * B[2])} − ${p(A[2] * B[1])} = ${n2(D[0])}`, `Dy = ${p(A[2])}·${p(B[0])} − ${p(A[0])}·${p(B[2])} = ${p(A[2] * B[0])} − ${p(A[0] * B[2])} = ${n2(D[1])}`, `Dz = ${p(A[0])}·${p(B[1])} − ${p(A[1])}·${p(B[0])} = ${p(A[0] * B[1])} − ${p(A[1] * B[0])} = ${n2(D[2])}`)}` +
    `${lb('Resultado')}${rs(dt(COL.D, '') + 'D = ' + fv(D))}` +
    tp(`<b>Nota:</b> en el determinante la componente j lleva un signo menos; aquí ya lo dejamos aplicado (por eso Dy se escribe Az·Bx − Ax·Bz).<br><b>Comprobación:</b> D debe ser perpendicular a A y a B, o sea D·A = ${f(dot(D, A))} y D·B = ${f(dot(D, B))} (ambos deben dar 0).<br><b>Regla de la mano derecha:</b> curva los dedos de A hacia B y el pulgar apunta hacia D.`)) +
  stp('7', '7', 'Área del paralelogramo', '#22c55e',
    `${lb('Idea')}El paralelogramo formado por A y B tiene un área igual a la <b>longitud del vector D</b> = A × B.` +
    `${lb('Fórmula')}${eq('Área = |D| = √(Dx² + Dy² + Dz²)')}` +
    `${lb('Sustituimos')}${eq(`Área = √(${p(D[0])}² + ${p(D[1])}² + ${p(D[2])}²)`, `= √(${n2(D[0] * D[0])} + ${n2(D[1] * D[1])} + ${n2(D[2] * D[2])})`, `= √${n2(dot(D, D))}`)}` +
    `${lb('Resultado')}${rs('Área = ' + f(nD) + ' u²')}` +
    tp(`<b>Triángulo</b> formado por A y B: la mitad del paralelogramo, ½·|D| = <b>${f(nD / 2)} u²</b>.<br><b>Segunda forma de comprobarlo:</b> Área = |A|·|B|·senθ = ${f(nA, 3)} · ${f(nB, 3)} · sen(${f(ang, 1)}°) = ${f(nA * nB * sinv)} u².${parallel ? '<br><b>Aquí A y B son paralelos</b>: el paralelogramo se aplana y su área es 0.' : ''}<br><span class="muted">u² = unidades cuadradas.</span>`));
}
