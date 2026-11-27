// Mini librería de gráficos SVG hecha a mano (sin dependencias).
// Barras, barras apiladas y líneas, con lectura al pasar el dedo/ratón y tabla accesible.

const W = 340;
const H = 150;
const M = { t: 12, r: 8, b: 22, l: 34 };
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function fechaCorta(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MESES[m - 1]}`;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function escalaY(max, min = 0) {
  const rango = max - min || 1;
  const paso = Math.pow(10, Math.floor(Math.log10(rango / 3)));
  const opciones = [1, 2, 2.5, 5, 10].map((k) => k * paso);
  const p = opciones.find((o) => rango / o <= 4) || opciones[opciones.length - 1];
  const lo = Math.floor(min / p) * p;
  const hi = Math.ceil(max / p) * p;
  const marcas = [];
  for (let v = lo; v <= hi + p / 2; v += p) marcas.push(+v.toFixed(6));
  return { lo, hi, marcas };
}

function ejes(lo, hi, marcas, n, xLabels, formatoEje) {
  const alto = H - M.t - M.b;
  const y = (v) => M.t + alto - ((v - lo) / (hi - lo || 1)) * alto;
  let s = '';
  for (const v of marcas) {
    s += `<line x1="${M.l}" x2="${W - M.r}" y1="${y(v)}" y2="${y(v)}" class="g-rejilla"/>`;
    s += `<text x="${M.l - 6}" y="${y(v) + 3.5}" class="g-eje" text-anchor="end">${esc(formatoEje(v))}</text>`;
  }
  const ancho = (W - M.l - M.r) / n;
  const idx = n <= 1 ? [0] : [0, Math.floor((n - 1) / 2), n - 1];
  for (const i of idx) {
    const anchor = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
    const x = i === 0 ? M.l : i === n - 1 ? W - M.r : M.l + ancho * (i + 0.5);
    s += `<text x="${x}" y="${H - 6}" class="g-eje" text-anchor="${anchor}">${esc(xLabels[i])}</text>`;
  }
  return { s, y, ancho };
}

function compactar(v) {
  if (Math.abs(v) >= 1000) return `${+(v / 1000).toFixed(1)}k`.replace('.', ',');
  return String(+v.toFixed(1)).replace('.', ',');
}

function montar(cont, svg, filas, etiqueta, columnas, lectura) {
  cont.innerHTML = `
    <div class="g-lectura" aria-live="polite"></div>
    ${svg}
    <details class="g-tabla"><summary>Ver tabla</summary>
      <table><thead><tr>${columnas.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${filas.map((f) => `<tr>${f.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
    </details>`;
  const el = cont.querySelector('svg');
  el.setAttribute('aria-label', etiqueta);
  const out = cont.querySelector('.g-lectura');
  return { el, out, pintar: (i) => { out.innerHTML = lectura(i); } };
}

function interaccion(el, n, alSeleccionar) {
  const indice = (ev) => {
    const r = el.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * W;
    return Math.max(0, Math.min(n - 1, Math.floor(((x - M.l) / (W - M.l - M.r)) * n)));
  };
  el.addEventListener('pointermove', (ev) => alSeleccionar(indice(ev)));
  el.addEventListener('pointerdown', (ev) => alSeleccionar(indice(ev)));
  el.addEventListener('pointerleave', () => alSeleccionar(n - 1, true));
}

/** Barras simples. datos: [{x:'AAAA-MM-DD', y:número|null}] */
export function barras(cont, { datos, color = 'var(--salvia)', formato = compactar, unidad = '', etiqueta = '', referencia = null }) {
  const n = datos.length;
  if (!n) { cont.innerHTML = '<p class="vacio">Sin datos todavía.</p>'; return; }
  const vals = datos.map((d) => d.y || 0);
  const { lo, hi, marcas } = escalaY(Math.max(...vals, referencia || 0));
  const { s: base, y, ancho } = ejes(lo, hi, marcas, n, datos.map((d) => fechaCorta(d.x)), compactar);
  const gap = 2;
  const bw = Math.max(2, ancho - gap);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="grafico" role="img">${base}`;
  datos.forEach((d, i) => {
    if (d.y == null || d.y <= 0) return;
    const x = M.l + i * ancho + gap / 2;
    const yt = y(d.y);
    const h = y(lo) - yt;
    const r = Math.min(4, bw / 2, h);
    s += `<path data-i="${i}" class="g-barra" fill="${d.color || color}" d="M${x},${y(lo)} V${yt + r} Q${x},${yt} ${x + r},${yt} H${x + bw - r} Q${x + bw},${yt} ${x + bw},${yt + r} V${y(lo)} Z"/>`;
  });
  if (referencia) s += `<line x1="${M.l}" x2="${W - M.r}" y1="${y(referencia)}" y2="${y(referencia)}" class="g-ref"/>`;
  s += `<line x1="${M.l}" x2="${W - M.r}" y1="${y(lo)}" y2="${y(lo)}" class="g-base"/></svg>`;
  const filas = datos.map((d) => [fechaCorta(d.x), d.y == null ? '—' : `${formato(d.y)} ${unidad}`.trim()]);
  const m = montar(cont, s, filas, etiqueta, ['Fecha', etiqueta], (i) =>
    `<strong>${datos[i].y == null ? '—' : esc(formato(datos[i].y))}</strong> ${esc(unidad)} <span>${fechaCorta(datos[i].x)}${datos[i].nota ? ` · ${esc(datos[i].nota)}` : ''}</span>`);
  const barrasEl = [...m.el.querySelectorAll('.g-barra')];
  const sel = (i, reset) => {
    barrasEl.forEach((b) => b.classList.toggle('g-tenue', !reset && Number(b.dataset.i) !== i));
    m.pintar(i);
  };
  interaccion(m.el, n, sel);
  sel(n - 1, true);
}

/** Barras apiladas. datos: [{x, partes:{clave:número}}]; claves: [{k, nombre, color}] */
export function apiladas(cont, { datos, claves, formato = compactar, unidad = '', etiqueta = '' }) {
  const n = datos.length;
  if (!n) { cont.innerHTML = '<p class="vacio">Sin datos todavía.</p>'; return; }
  const total = (d) => claves.reduce((a, c) => a + (d.partes[c.k] || 0), 0);
  const { lo, hi, marcas } = escalaY(Math.max(...datos.map(total)));
  const { s: base, y, ancho } = ejes(lo, hi, marcas, n, datos.map((d) => fechaCorta(d.x)), compactar);
  const gap = 2;
  const bw = Math.max(2, ancho - gap);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="grafico" role="img">${base}`;
  datos.forEach((d, i) => {
    const x = M.l + i * ancho + gap / 2;
    let acum = 0;
    s += `<g data-i="${i}" class="g-pila">`;
    const visibles = claves.filter((c) => (d.partes[c.k] || 0) > 0);
    visibles.forEach((c, j) => {
      const v = d.partes[c.k];
      const y0 = y(acum);
      const y1 = y(acum + v);
      const h = Math.max(0, y0 - y1 - (j < visibles.length - 1 ? 1 : 0));
      if (j === visibles.length - 1) {
        const r = Math.min(3, bw / 2, h);
        s += `<path fill="${c.color}" d="M${x},${y0} V${y0 - h + r} Q${x},${y0 - h} ${x + r},${y0 - h} H${x + bw - r} Q${x + bw},${y0 - h} ${x + bw},${y0 - h + r} V${y0} Z"/>`;
      } else {
        s += `<rect x="${x}" y="${y0 - h}" width="${bw}" height="${h}" fill="${c.color}"/>`;
      }
      acum += v;
    });
    s += '</g>';
  });
  s += `<line x1="${M.l}" x2="${W - M.r}" y1="${y(lo)}" y2="${y(lo)}" class="g-base"/></svg>`;
  const filas = datos.map((d) => [fechaCorta(d.x), ...claves.map((c) => formato(d.partes[c.k] || 0))]);
  const m = montar(cont, s, filas, etiqueta, ['Noche', ...claves.map((c) => c.nombre)], (i) => {
    const d = datos[i];
    const partes = claves.filter((c) => d.partes[c.k] > 0)
      .map((c) => `<span class="g-pieza"><i style="background:${c.color}"></i>${esc(c.nombre)} ${esc(formato(d.partes[c.k]))}</span>`).join('');
    return `<strong>${esc(formato(d.total ?? total(d)))}</strong> ${esc(unidad)} <span>${fechaCorta(d.x)}</span><div class="g-piezas">${partes}</div>`;
  });
  const grupos = [...m.el.querySelectorAll('.g-pila')];
  const sel = (i, reset) => {
    grupos.forEach((g) => g.classList.toggle('g-tenue', !reset && Number(g.dataset.i) !== i));
    m.pintar(i);
  };
  interaccion(m.el, n, sel);
  sel(n - 1, true);
}

/** Línea. datos: [{x, y|null}] */
export function linea(cont, { datos, color = 'var(--tinta)', formato = compactar, unidad = '', etiqueta = '' }) {
  const validos = datos.filter((d) => d.y != null);
  const n = datos.length;
  if (!validos.length) { cont.innerHTML = '<p class="vacio">Sin datos todavía.</p>'; return; }
  const ys = validos.map((d) => d.y);
  const margen = (Math.max(...ys) - Math.min(...ys)) * 0.15 || 1;
  const { lo, hi, marcas } = escalaY(Math.max(...ys) + margen, Math.min(...ys) - margen);
  const { s: base, y, ancho } = ejes(lo, hi, marcas, n, datos.map((d) => fechaCorta(d.x)), compactar);
  const cx = (i) => M.l + ancho * (i + 0.5);
  let s = `<svg viewBox="0 0 ${W} ${H}" class="grafico" role="img">${base}`;
  let tramo = '';
  let lapiz = false;
  datos.forEach((d, i) => {
    if (d.y == null) { lapiz = false; return; }
    tramo += `${lapiz ? 'L' : 'M'}${cx(i).toFixed(1)},${y(d.y).toFixed(1)} `;
    lapiz = true;
  });
  s += `<path d="${tramo.trim()}" fill="none" stroke="${color}" class="g-linea"/>`;
  if (validos.length < 12) datos.forEach((d, i) => { if (d.y != null) s += `<circle cx="${cx(i)}" cy="${y(d.y)}" r="3" fill="${color}" class="g-punto"/>`; });
  s += `<line class="g-cruz" x1="0" x2="0" y1="${M.t}" y2="${H - M.b}"/><circle class="g-marca" r="4.5" fill="${color}" cx="-10" cy="-10"/></svg>`;
  const filas = datos.filter((d) => d.y != null).map((d) => [fechaCorta(d.x), `${formato(d.y)} ${unidad}`.trim()]);
  const m = montar(cont, s, filas, etiqueta, ['Fecha', etiqueta], (i) =>
    `<strong>${datos[i].y == null ? '—' : esc(formato(datos[i].y))}</strong> ${esc(unidad)} <span>${fechaCorta(datos[i].x)}</span>`);
  const cruz = m.el.querySelector('.g-cruz');
  const marca = m.el.querySelector('.g-marca');
  const sel = (i) => {
    let j = i;
    while (j > 0 && datos[j].y == null) j--;
    if (datos[j].y == null) return;
    cruz.setAttribute('x1', cx(j)); cruz.setAttribute('x2', cx(j));
    marca.setAttribute('cx', cx(j)); marca.setAttribute('cy', y(datos[j].y));
    m.pintar(j);
  };
  interaccion(m.el, n, sel);
  sel(n - 1);
}
