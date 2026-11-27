// HUD de salud: carga data/salud.json (en claro o cifrado), lo normaliza y lo pinta.
import { estaCifrado, descifrar, ErrorFrase } from './cifrado.js';
import { leer, guardar, borrar } from './almacen.js';
import { barras, apiladas, linea, fechaCorta } from './graficos.js';

export const FASES = [
  { k: 'profundo', nombre: 'Profundo', color: '#2E5E9E' },
  { k: 'core', nombre: 'Core', color: '#1F9A7E' },
  { k: 'rem', nombre: 'REM', color: '#C45C26' },
  { k: 'indeterminado', nombre: 'Dormido', color: '#8C877E' },
  { k: 'despierto', nombre: 'Despierto', color: '#D9A02B' },
];
const TIPOS_ENTRENO = [
  { k: 'fuerza', nombre: 'Fuerza', color: '#C45C26' },
  { k: 'otros', nombre: 'Otros', color: '#2E5E9E' },
];

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : (v != null && v !== '' && !Number.isNaN(Number(String(v).replace(',', '.'))) ? Number(String(v).replace(',', '.')) : null));
const es = (v, d = 0) => (v == null ? '—' : v.toLocaleString('es-ES', { maximumFractionDigits: d, minimumFractionDigits: 0 }));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function tipoLegible(t) {
  const s = String(t || 'Entreno');
  if (/fuerza|strength|pesas/i.test(s)) return 'Fuerza';
  if (/camin|walk/i.test(s)) return 'Caminar';
  if (/corr|run/i.test(s)) return 'Correr';
  if (/bici|cycl/i.test(s)) return 'Bici';
  if (/hiit|intervalo/i.test(s)) return 'HIIT';
  if (/yoga/i.test(s)) return 'Yoga';
  if (/movilidad|flexib|estira/i.test(s)) return 'Movilidad';
  return s;
}

// ---------- Carga ----------

let cache = null;

async function bajar() {
  const r = await fetch('data/salud.json', { cache: 'no-cache' });
  if (!r.ok) throw new Error(`No se pudo leer data/salud.json (HTTP ${r.status}).`);
  return r.json();
}

/** Devuelve {estado:'ok'|'cifrado'|'error', datos?, error?} */
export async function cargarSalud({ forzar = false } = {}) {
  if (cache && !forzar && cache.estado === 'ok') return cache;
  try {
    const json = await bajar();
    if (estaCifrado(json)) {
      const frase = leer('frase');
      if (!frase) return (cache = { estado: 'cifrado', sobre: json });
      try {
        return (cache = { estado: 'ok', datos: normalizar(await descifrar(json, frase)), cifrado: true });
      } catch (e) {
        if (e instanceof ErrorFrase) borrar('frase');
        return (cache = { estado: 'cifrado', sobre: json, error: e.message });
      }
    }
    return (cache = { estado: 'ok', datos: normalizar(json), cifrado: false });
  } catch (e) {
    return (cache = { estado: 'error', error: e.message });
  }
}

export async function desbloquear(frase) {
  const json = cache?.sobre || (await bajar());
  const datos = await descifrar(json, frase); // lanza ErrorFrase si no vale
  guardar('frase', frase);
  cache = { estado: 'ok', datos: normalizar(datos), cifrado: true };
  return cache;
}

export function olvidarFrase() {
  borrar('frase');
  cache = null;
}

// ---------- Normalización ----------

const porFecha = (a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0);
const serie = (arr, campo) => (Array.isArray(arr) ? arr : [])
  .filter((x) => x && x.fecha).map((x) => ({ fecha: String(x.fecha).slice(0, 10), v: num(x[campo]) })).sort(porFecha);

export function normalizar(j) {
  const entrenos = (Array.isArray(j.entrenos) ? j.entrenos : []).filter((e) => e && e.fecha).map((e) => ({
    fecha: String(e.fecha).slice(0, 10), horaInicio: e.horaInicio || null, tipo: tipoLegible(e.tipo),
    minutos: num(e.minutos) || 0, kcal: num(e.kcal),
  })).sort(porFecha);
  const sueno = (Array.isArray(j.sueno) ? j.sueno : []).filter((s) => s && s.fecha).map((s) => {
    const f = s.fases && typeof s.fases === 'object' ? Object.fromEntries(FASES.map((x) => [x.k, num(s.fases[x.k]) || 0])) : null;
    let horas = num(s.horas);
    if (horas == null && f) horas = f.profundo + f.rem + f.core + f.indeterminado;
    return { fecha: String(s.fecha).slice(0, 10), horas, inicio: s.inicio || null, fin: s.fin || null, fases: f };
  }).sort(porFecha);
  const d = {
    ejemplo: j.ejemplo === true,
    actualizado: j.actualizado || null,
    entrenos, sueno,
    pasos: serie(j.pasos, 'pasos'),
    energia: serie(j.energiaActiva, 'kcal'),
    fc: serie(j.frecuenciaCardiacaReposo, 'lpm'),
    vfc: serie(j.vfc, 'ms'),
    peso: serie(j.peso, 'kg'),
  };
  d.ultimaFecha = [d.sueno, d.pasos, d.energia, d.fc, d.vfc, d.entrenos]
    .map((a) => (a.length ? a[a.length - 1].fecha : '')).sort().pop() || null;
  d.resumen = resumenSemana(j.resumenSemana, d);
  return d;
}

function sumarDias(iso, n) {
  const [y, m, dd] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, dd + n));
  return t.toISOString().slice(0, 10);
}

function resumenSemana(r, d) {
  const hasta = (r && r.hasta) || d.ultimaFecha;
  if (!hasta) return null;
  const desde = (r && r.desde) || sumarDias(hasta, -6);
  const enRango = (x) => x.fecha >= desde && x.fecha <= hasta;
  const ents = d.entrenos.filter(enRango);
  const calc = {
    desde, hasta,
    minutosEntrenados: ents.reduce((a, e) => a + e.minutos, 0),
    diasEntrenados: new Set(ents.map((e) => e.fecha)).size,
    horasSueno: +d.sueno.filter(enRango).reduce((a, s) => a + (s.horas || 0), 0).toFixed(1),
    pasosTotales: d.pasos.filter(enRango).reduce((a, s) => a + (s.v || 0), 0),
    kcalActivas: d.energia.filter(enRango).reduce((a, s) => a + (s.v || 0), 0),
  };
  if (!r) return calc;
  const out = { ...calc };
  for (const k of ['minutosEntrenados', 'diasEntrenados', 'horasSueno', 'pasosTotales', 'kcalActivas']) {
    if (num(r[k]) != null) out[k] = num(r[k]);
  }
  return out;
}

// Ventana continua de N días que termina en la última fecha con datos.
function ventana(d, n) {
  const fin = d.ultimaFecha;
  if (!fin) return [];
  return Array.from({ length: n }, (_, i) => sumarDias(fin, i - n + 1));
}

function aSerie(dias, arr) {
  const m = new Map(arr.map((x) => [x.fecha, x.v]));
  return dias.map((x) => ({ x, y: m.has(x) ? m.get(x) : null }));
}

const media = (arr) => {
  const v = arr.filter((x) => x != null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};

// ---------- Resúmenes para «Hoy» ----------

export function datosRapidos(d) {
  const ult = (a) => (a.length ? a[a.length - 1] : null);
  const media7 = (a) => media(a.slice(-7).map((x) => x.v));
  const noche = ult(d.sueno);
  return {
    sueno: noche ? { valor: noche.horas, fecha: noche.fecha, media: media(d.sueno.slice(-7).map((s) => s.horas)) } : null,
    fc: ult(d.fc) ? { valor: ult(d.fc).v, fecha: ult(d.fc).fecha, media: media7(d.fc) } : null,
    vfc: ult(d.vfc) ? { valor: ult(d.vfc).v, fecha: ult(d.vfc).fecha, media: media7(d.vfc) } : null,
    pasos: ult(d.pasos) ? { valor: ult(d.pasos).v, fecha: ult(d.pasos).fecha, media: media7(d.pasos) } : null,
  };
}

// ---------- Vista ----------

function tarjetaNumero({ titulo, valor, unidad, dec = 0, sub = '', clase = '' }) {
  return `<div class="hud-num ${clase}">
    <span class="hud-num-titulo">${esc(titulo)}</span>
    <span class="hud-num-valor">${es(valor, dec)}<small>${esc(unidad)}</small></span>
    ${sub ? `<span class="hud-num-sub">${sub}</span>` : ''}
  </div>`;
}

function comparativa(actual, med, { dec = 0, mejorAlto = true, unidad = '' } = {}) {
  if (actual == null || med == null) return '';
  const dif = actual - med;
  if (Math.abs(dif) < (dec ? 0.05 : 0.5)) return `≈ tu media 7 d (${es(med, dec)}${unidad})`;
  const sube = dif > 0;
  const bien = sube === mejorAlto;
  return `<span class="tendencia ${bien ? 'bien' : 'ojo'}">${sube ? '▲' : '▼'} ${es(Math.abs(dif), dec)}${unidad}</span> vs media 7 d`;
}

function leyenda(items) {
  return `<ul class="leyenda">${items.map((c) => `<li><i style="background:${c.color}"></i>${esc(c.nombre)}</li>`).join('')}</ul>`;
}

export function pintarHUD(raiz, d, { dias = 30, onRango } = {}) {
  const r = d.resumen;
  const rap = datosRapidos(d);
  const vent = ventana(d, dias);
  const ultimoPeso = d.peso.length ? d.peso[d.peso.length - 1] : null;
  const act = d.actualizado ? new Date(d.actualizado) : null;

  raiz.innerHTML = `
    ${d.ejemplo ? `<div class="aviso aviso-ejemplo" role="status"><strong>Datos de ejemplo.</strong> Cuando conectes el Atajo de iPhone, aquí verás los tuyos.</div>` : ''}
    <div class="hud-cabecera">
      <p class="meta">${act && !Number.isNaN(+act) ? `Actualizado el ${act.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })} a las ${act.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}` : ''}</p>
      <div class="segmentado" role="group" aria-label="Periodo de los gráficos">
        <button type="button" data-rango="7" aria-pressed="${dias === 7}">7 días</button>
        <button type="button" data-rango="30" aria-pressed="${dias === 30}">30 días</button>
      </div>
    </div>

    ${r ? `<section class="tarjeta resumen-semana" aria-labelledby="t-semana">
      <h3 id="t-semana">Resumen semanal <span class="meta">${fechaCorta(r.desde)} – ${fechaCorta(r.hasta)}</span></h3>
      <div class="hud-rejilla tres">
        ${tarjetaNumero({ titulo: 'Minutos entrenados', valor: r.minutosEntrenados, unidad: ' min', clase: 'grande' })}
        ${tarjetaNumero({ titulo: 'Días entrenados', valor: r.diasEntrenados, unidad: ' / 7', clase: 'grande' })}
        ${tarjetaNumero({ titulo: 'Horas de sueño', valor: r.horasSueno, unidad: ' h', dec: 1, sub: `≈ ${es(r.horasSueno / 7, 1)} h por noche`, clase: 'grande' })}
      </div>
      <div class="hud-rejilla dos">
        ${tarjetaNumero({ titulo: 'Pasos', valor: r.pasosTotales, unidad: '' })}
        ${tarjetaNumero({ titulo: 'Energía activa', valor: r.kcalActivas, unidad: ' kcal' })}
      </div>
    </section>` : ''}

    <section class="hud-rejilla cuatro" aria-label="Últimos valores">
      ${rap.sueno ? tarjetaNumero({ titulo: 'Sueño última noche', valor: rap.sueno.valor, unidad: ' h', dec: 1, sub: comparativa(rap.sueno.valor, rap.sueno.media, { dec: 1, unidad: ' h' }) }) : ''}
      ${rap.fc ? tarjetaNumero({ titulo: 'FC en reposo', valor: rap.fc.valor, unidad: ' lpm', sub: comparativa(rap.fc.valor, rap.fc.media, { mejorAlto: false }) }) : ''}
      ${rap.vfc ? tarjetaNumero({ titulo: 'VFC', valor: rap.vfc.valor, unidad: ' ms', sub: comparativa(rap.vfc.valor, rap.vfc.media, { unidad: ' ms' }) }) : ''}
      ${ultimoPeso ? tarjetaNumero({ titulo: 'Peso', valor: ultimoPeso.v, unidad: ' kg', dec: 1, sub: fechaCorta(ultimoPeso.fecha) }) : ''}
    </section>

    <section class="tarjeta"><h3>Sueño <span class="meta">horas por noche y fases</span></h3>${leyenda(FASES.filter((f) => d.sueno.some((s) => s.fases && s.fases[f.k] > 0)))}<div id="g-sueno"></div></section>
    <section class="tarjeta"><h3>Entrenamientos <span class="meta">minutos por día</span></h3>${leyenda(TIPOS_ENTRENO)}<div id="g-entrenos"></div>
      <ul class="lista-entrenos">${[...d.entrenos].reverse().slice(0, 6).map((e) => `
        <li><span class="chip ${e.tipo === 'Fuerza' ? 'chip-fuerza' : ''}">${esc(e.tipo)}</span>
        <span>${fechaCorta(e.fecha)}${e.horaInicio ? ` · ${esc(e.horaInicio)}` : ''}</span>
        <span class="num">${es(e.minutos)} min</span><span class="num">${e.kcal == null ? '—' : `${es(e.kcal)} kcal`}</span></li>`).join('') || '<li class="vacio">Sin entrenos registrados.</li>'}</ul>
    </section>
    <section class="tarjeta"><h3>Pasos</h3><div id="g-pasos"></div></section>
    <section class="tarjeta"><h3>Energía activa <span class="meta">kcal</span></h3><div id="g-energia"></div></section>
    <section class="tarjeta"><h3>Frecuencia cardíaca en reposo <span class="meta">lpm</span></h3><div id="g-fc"></div></section>
    <section class="tarjeta"><h3>VFC <span class="meta">HRV, ms</span></h3><div id="g-vfc"></div></section>
    ${d.peso.length ? '<section class="tarjeta"><h3>Peso <span class="meta">kg</span></h3><div id="g-peso"></div></section>' : ''}
  `;

  raiz.querySelectorAll('[data-rango]').forEach((b) => b.addEventListener('click', () => onRango && onRango(Number(b.dataset.rango))));

  const nochePorFecha = new Map(d.sueno.map((s) => [s.fecha, s]));
  apiladas(raiz.querySelector('#g-sueno'), {
    etiqueta: 'Horas de sueño por noche, por fases',
    unidad: 'h dormido',
    formato: (v) => es(v, 1),
    claves: FASES,
    datos: vent.map((x) => {
      const s = nochePorFecha.get(x);
      if (!s) return { x, partes: {}, total: null };
      const partes = s.fases ? { ...s.fases } : { indeterminado: s.horas || 0 };
      return { x, partes, total: s.horas };
    }),
  });

  const entPorDia = new Map();
  for (const e of d.entrenos) {
    const p = entPorDia.get(e.fecha) || { fuerza: 0, otros: 0 };
    p[e.tipo === 'Fuerza' ? 'fuerza' : 'otros'] += e.minutos;
    entPorDia.set(e.fecha, p);
  }
  apiladas(raiz.querySelector('#g-entrenos'), {
    etiqueta: 'Minutos de entrenamiento por día', unidad: 'min', formato: (v) => es(v),
    claves: TIPOS_ENTRENO, datos: vent.map((x) => ({ x, partes: entPorDia.get(x) || {} })),
  });

  const pasos = aSerie(vent, d.pasos);
  barras(raiz.querySelector('#g-pasos'), { datos: pasos, color: '#3F6F64', etiqueta: 'Pasos por día', unidad: 'pasos', formato: (v) => es(v), referencia: media(pasos.map((p) => p.y)) });
  barras(raiz.querySelector('#g-energia'), { datos: aSerie(vent, d.energia), color: '#C45C26', etiqueta: 'Energía activa por día', unidad: 'kcal', formato: (v) => es(v) });
  linea(raiz.querySelector('#g-fc'), { datos: aSerie(vent, d.fc), color: '#B23A3A', etiqueta: 'Frecuencia cardíaca en reposo', unidad: 'lpm', formato: (v) => es(v, 1) });
  linea(raiz.querySelector('#g-vfc'), { datos: aSerie(vent, d.vfc), color: '#2E5E9E', etiqueta: 'Variabilidad de la frecuencia cardíaca', unidad: 'ms', formato: (v) => es(v, 1) });
  if (d.peso.length) linea(raiz.querySelector('#g-peso'), { datos: aSerie(vent, d.peso), color: '#1A2332', etiqueta: 'Peso', unidad: 'kg', formato: (v) => es(v, 1) });
}

export function pintarBloqueo(raiz, { error, alDesbloquear }) {
  raiz.innerHTML = `
    <section class="tarjeta bloqueo">
      <div class="candado" aria-hidden="true">🔒</div>
      <h3>Tus datos están cifrados</h3>
      <p>Escribe tu frase de paso (la misma que pusiste en el secret <code>CLAVE_SALUD</code> de GitHub). Se guarda solo en este navegador.</p>
      <form class="form-frase">
        <label for="frase">Frase de paso</label>
        <input id="frase" name="frase" type="password" autocomplete="current-password" required minlength="1">
        <button type="submit" class="boton boton-principal">Desbloquear</button>
        <p class="error" role="alert">${error ? esc(error) : ''}</p>
      </form>
      <p class="meta">El descifrado se hace aquí, en tu móvil u ordenador. La frase no se envía a ningún sitio.</p>
    </section>`;
  const form = raiz.querySelector('form');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const boton = form.querySelector('button');
    const err = form.querySelector('.error');
    boton.disabled = true; boton.textContent = 'Descifrando…'; err.textContent = '';
    try {
      await alDesbloquear(form.frase.value);
    } catch (e) {
      err.textContent = e.message;
      boton.disabled = false; boton.textContent = 'Desbloquear';
    }
  });
}
