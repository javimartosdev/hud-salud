// HUD Salud · Javier Martos. App de una sola página con vistas por hash (#/hoy, #/rutina, #/recomendador, #/sesion, #/salud).
import {
  DIAS, CALENTAMIENTO, CORE, CORE_POR_DIA, GRUPOS, REGLAS, MEJOR_HORA, NOTA_ESPALDA, AVISO_MEDICO,
  LISTA_PROHIBIDOS, CATALOGO, diaPorId,
} from './datos-rutina.js';
import { construirSesion, sugerirDia, conflicto48h, ENERGIAS, MINUTOS } from './recomendador.js';
import { leer, guardar, borrar, fechaLocal } from './almacen.js';
import { figura } from './figuras.js';
import { cargarSalud, pintarHUD, pintarBloqueo, desbloquear, olvidarFrase, datosRapidos } from './salud.js';

const URL_GUIA = 'guia-atajo.html';
const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const es = (v, d = 0) => (v == null ? '—' : Number(v).toLocaleString('es-ES', { maximumFractionDigits: d }));

// ---------- Estado persistente ----------
const historial = () => leer('historial', []);
const sesionActiva = () => leer('sesion-activa', null);

function toast(texto) {
  const t = $('#toast');
  t.textContent = texto;
  t.hidden = false;
  clearTimeout(toast.temp);
  toast.temp = setTimeout(() => { t.hidden = true; }, 2600);
}

function notaEspalda() {
  return `<aside class="nota-espalda" role="note"><strong>Cuida la espalda.</strong> ${esc(NOTA_ESPALDA)} <span>${esc(AVISO_MEDICO)}</span></aside>`;
}

function progreso(s) {
  let hechas = 0; let total = 0;
  for (const b of s.bloques) for (const it of b.items) {
    total += it.series;
    hechas += (s.hechas[it.uid] || []).filter(Boolean).length;
  }
  return { hechas, total, pct: total ? Math.round((hechas / total) * 100) : 0 };
}

function empezarSesion(sesion) {
  const actual = sesionActiva();
  if (actual && progreso(actual).hechas > 0
    && !confirm(`Tienes «${actual.titulo}» a medias. ¿La cambias por la nueva? Lo tachado de la anterior se perderá.`)) return;
  guardar('sesion-activa', { ...sesion, inicio: new Date().toISOString(), fecha: fechaLocal(), hechas: {} });
  location.hash = '#/sesion';
}

// ---------- Vista: Hoy ----------
function saludo() {
  const h = new Date().getHours();
  return h < 6 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
}

async function vistaHoy(raiz) {
  const hist = historial();
  const sug = sugerirDia(hist);
  const dia = diaPorId(sug.diaId);
  const conf = conflicto48h(dia.id, hist);
  const act = sesionActiva();
  const turno = leer('turno', 'manana');
  const hora = MEJOR_HORA[turno];
  const hoyLargo = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  raiz.innerHTML = `
    <header class="cabecera-vista">
      <p class="sobretitulo">${esc(hoyLargo)}</p>
      <h1>${saludo()}, Javier</h1>
    </header>

    ${act ? (() => { const p = progreso(act); return `
    <section class="tarjeta tarjeta-activa">
      <p class="sobretitulo">Sesión en curso</p>
      <h2>${esc(act.titulo)}</h2>
      <div class="barra-progreso" role="progressbar" aria-valuenow="${p.pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p.pct}%"></span></div>
      <p class="meta">${p.hechas} de ${p.total} series · ${act.minutos} min</p>
      <a class="boton boton-principal" href="#/sesion">Continuar</a>
    </section>`; })() : ''}

    <section class="tarjeta tarjeta-toca">
      <p class="sobretitulo">Toca hoy</p>
      <div class="toca">
        <span class="numero-dia" aria-hidden="true">${dia.num}</span>
        <div><h2>${esc(dia.nombre)}</h2><p class="meta">${esc(sug.motivo)}</p></div>
      </div>
      ${conf ? `<p class="aviso aviso-48">Hace ${conf.horas} h hiciste el Día ${diaPorId(conf.entrada.diaId).num}, que también trabaja ${conf.comunes.map((g) => GRUPOS[g].toLowerCase()).join(' y ')}. Deja al menos 48 h: mejor espera unas ${conf.faltan} h o haz hoy una sesión suave de 15 min.</p>` : ''}
      <div class="botones">
        <button type="button" class="boton boton-principal" id="b-empezar-hoy">Empezar (45 min)</button>
        <a class="boton" href="#/recomendador">Ajustar a mi energía</a>
      </div>
    </section>

    <section class="tarjeta">
      <h3>Mejor hora para entrenar</h3>
      <div class="segmentado" role="group" aria-label="Tu turno esta semana">
        ${Object.entries(MEJOR_HORA).map(([k, v]) => `<button type="button" data-turno="${k}" aria-pressed="${k === turno}">${k === 'manana' ? 'Turno de mañana' : k === 'tarde' ? 'Turno de tarde' : 'Día libre'}</button>`).join('')}
      </div>
      <p class="hora-grande">${esc(hora.hora)}</p>
      <p class="meta">${esc(hora.etiqueta)} · ${esc(hora.nota)}</p>
    </section>

    <section class="tarjeta" id="hoy-salud"><h3>Tu cuerpo hoy</h3><p class="meta">Cargando…</p></section>

    <section class="tarjeta">
      <h3>Historial</h3>
      ${hist.length ? `<ul class="historial">${hist.slice(0, 10).map((h) => `
        <li>
          <span class="numero-dia peque" aria-hidden="true">${diaPorId(h.diaId).num}</span>
          <div><strong>${esc(h.titulo)}</strong>
          <span class="meta">${new Date(h.fin).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' })} · ${h.completadas}/${h.total} series · ${h.minutos} min${h.energia !== 'normal' ? ` · energía ${ENERGIAS[h.energia].toLowerCase()}` : ''}</span>
          <span class="meta">${h.ejercicios.filter((e) => e.hechas === e.total).map((e) => esc(e.nombre)).join(' · ') || 'Sin ejercicios completos'}</span></div>
        </li>`).join('')}</ul>
        <button type="button" class="boton boton-texto" id="b-borrar-historial">Borrar historial</button>`
    : '<p class="meta">Aún no hay sesiones guardadas. Cuando termines una, aparecerá aquí.</p>'}
    </section>
    ${notaEspalda()}
  `;

  $('#b-empezar-hoy', raiz).addEventListener('click', () => empezarSesion(construirSesion({ diaId: dia.id, minutos: 45 })));
  $$('[data-turno]', raiz).forEach((b) => b.addEventListener('click', () => { guardar('turno', b.dataset.turno); vistaHoy(raiz); }));
  const bb = $('#b-borrar-historial', raiz);
  if (bb) bb.addEventListener('click', () => { if (confirm('¿Borrar todo el historial de sesiones de este dispositivo?')) { borrar('historial'); vistaHoy(raiz); } });

  const caja = $('#hoy-salud', raiz);
  const res = await cargarSalud();
  if (!caja.isConnected) return;
  if (res.estado !== 'ok') {
    caja.innerHTML = `<h3>Tu cuerpo hoy</h3><p class="meta">${res.estado === 'cifrado' ? 'Tus datos están cifrados. Desbloquéalos en Salud.' : 'No he podido cargar los datos de salud.'}</p><a class="boton" href="#/salud">Ir a Salud</a>`;
    return;
  }
  const r = datosRapidos(res.datos);
  const mini = (t, v, u, d = 0) => (v ? `<div class="hud-num"><span class="hud-num-titulo">${t}</span><span class="hud-num-valor">${es(v.valor, d)}<small>${u}</small></span></div>` : '');
  caja.innerHTML = `<h3>Tu cuerpo hoy ${res.datos.ejemplo ? '<span class="chip">ejemplo</span>' : ''}</h3>
    <div class="hud-rejilla cuatro">${mini('Sueño', r.sueno, ' h', 1)}${mini('FC reposo', r.fc, ' lpm')}${mini('VFC', r.vfc, ' ms')}${mini('Pasos', r.pasos, '')}</div>
    ${r.sueno && r.sueno.valor < 6 ? '<p class="aviso aviso-suave">Has dormido poco: si hoy notas poca energía, usa el recomendador con energía baja.</p>' : ''}
    <a class="boton boton-texto" href="#/salud">Ver el HUD completo →</a>`;
}

// ---------- Vista: Rutina ----------
function tarjetaEjercicio(e, { etiquetaDia = '' } = {}) {
  const pauta = e.reps ? `${e.series} × ${e.reps}` : e.pauta;
  const tipo = e.tipo === 'compuesto' ? '<span class="chip">1–2 en reserva</span>'
    : e.tipo === 'aislamiento' && /fallo/.test(e.reps || '') ? '<span class="chip chip-fallo">Fallo permitido</span>' : '';
  return `<article class="ejercicio">
    <div class="ejercicio-figura">${figura(e.pose, e.zona, e.nombre)}</div>
    <div class="ejercicio-texto">
      <h4>${esc(e.nombre)}</h4>
      <p class="pauta">${esc(pauta)} ${tipo} ${etiquetaDia}</p>
      <p>${esc(e.desc)}</p>
      ${e.alternativa ? `<p class="alternativa"><strong>Alternativa:</strong> ${esc(e.alternativa.replace(/^Si se hace duro: /, ''))}</p>` : ''}
    </div>
  </article>`;
}

function vistaRutina(raiz) {
  const est = leer('rutina-vista', { modo: 'dia', dia: sugerirDia(historial()).diaId, grupo: 'pecho' });
  const pinta = () => {
    guardar('rutina-vista', est);
    const dia = diaPorId(est.dia);
    let cuerpo = '';
    if (est.modo === 'dia') {
      cuerpo = `
        <div class="selector-dias" role="tablist" aria-label="Día de la rutina">
          ${DIAS.map((d) => `<button type="button" role="tab" data-dia="${d.id}" aria-selected="${d.id === dia.id}">
            <span class="numero-dia peque">${d.num}</span><span><strong>${esc(d.nombre)}</strong><small>${esc(d.cuando)}</small></span></button>`).join('')}
        </div>
        <section class="tarjeta" role="tabpanel">
          <div class="cabecera-dia">
            <div><p class="sobretitulo">Día ${dia.num} · ${esc(dia.cuando)}</p><h2>${esc(dia.nombre)}</h2>
            <p class="meta">≈ 45 min · ${dia.ejercicios.length} ejercicios · descanso 60–90 s</p></div>
            <button type="button" class="boton boton-principal" id="b-empezar-dia">Empezar este día</button>
          </div>
          <h3 class="titulo-bloque">1 · Calentamiento <span class="meta">≈ 5 min</span></h3>
          <div class="lista-ejercicios">${CALENTAMIENTO.map((e) => tarjetaEjercicio(e)).join('')}</div>
          <h3 class="titulo-bloque">2 · Core <span class="meta">elige 2 de 3 (hoy te propongo ${CORE_POR_DIA[dia.id].map((id) => CORE.find((c) => c.id === id).nombre).join(' y ')})</span></h3>
          <div class="lista-ejercicios">${CORE.map((e) => tarjetaEjercicio(e)).join('')}</div>
          <h3 class="titulo-bloque">3 · ${esc(dia.nombre)}</h3>
          <div class="lista-ejercicios">${dia.ejercicios.map((e) => tarjetaEjercicio(e)).join('')}</div>
        </section>`;
    } else {
      const lista = est.grupo === 'core'
        ? CORE.map((e) => tarjetaEjercicio(e, { etiquetaDia: '<span class="chip">Todos los días</span>' }))
        : DIAS.flatMap((d) => d.ejercicios.filter((e) => e.grupos.includes(est.grupo))
          .map((e) => tarjetaEjercicio(e, { etiquetaDia: `<span class="chip chip-dia">Día ${d.num}</span>` })));
      const extras = CATALOGO.filter((c) => c.cat === 'mancuernas' && (c.dias || []).some((id) => diaPorId(id).grupos.includes(est.grupo))).slice(0, 4);
      cuerpo = `
        <div class="chips-grupo" role="group" aria-label="Grupo muscular">
          ${Object.entries(GRUPOS).map(([k, v]) => `<button type="button" class="chip-boton" data-grupo="${k}" aria-pressed="${k === est.grupo}">${v}</button>`).join('')}
        </div>
        <section class="tarjeta">
          <h2>${GRUPOS[est.grupo]}</h2>
          <div class="lista-ejercicios">${lista.join('') || '<p class="meta">No hay ejercicios de este grupo.</p>'}</div>
          ${extras.length ? `<h3 class="titulo-bloque">Extras amables para ${GRUPOS[est.grupo].toLowerCase()}</h3>
          <ul class="lista-simple">${extras.map((c) => `<li><strong>${esc(c.nombre)}</strong> · ${esc(c.pauta)}<br><span class="meta">${esc(c.desc)}</span></li>`).join('')}</ul>` : ''}
        </section>`;
    }
    raiz.innerHTML = `
      <header class="cabecera-vista"><p class="sobretitulo">Fuerza en casa · mancuernas de 2 a 24 kg</p><h1>Rutina</h1></header>
      <div class="segmentado ancho" role="group" aria-label="Cómo ver la rutina">
        <button type="button" data-modo="dia" aria-pressed="${est.modo === 'dia'}">Por día</button>
        <button type="button" data-modo="grupo" aria-pressed="${est.modo === 'grupo'}">Por grupo muscular</button>
      </div>
      ${cuerpo}
      <section class="tarjeta">
        <h3>Reglas de la rutina</h3>
        <ul class="lista-reglas">${REGLAS.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        <h3>Fuera de tu rutina, siempre</h3>
        <ul class="lista-prohibidos">${LISTA_PROHIBIDOS.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      </section>
      ${notaEspalda()}`;
    $$('[data-modo]', raiz).forEach((b) => b.addEventListener('click', () => { est.modo = b.dataset.modo; pinta(); }));
    $$('[data-dia]', raiz).forEach((b) => b.addEventListener('click', () => { est.dia = b.dataset.dia; pinta(); }));
    $$('[data-grupo]', raiz).forEach((b) => b.addEventListener('click', () => { est.grupo = b.dataset.grupo; pinta(); }));
    const be = $('#b-empezar-dia', raiz);
    if (be) be.addEventListener('click', () => empezarSesion(construirSesion({ diaId: dia.id, minutos: 45 })));
  };
  pinta();
}

// ---------- Vista: Recomendador ----------
function vistaRecomendador(raiz) {
  const hist = historial();
  const sug = sugerirDia(hist);
  const op = { energia: 'normal', minutos: 45, espaldaCargada: false, ...leer('recomendador', {}), diaId: sug.diaId };
  const pinta = () => {
    if (!op.coreIds || op.coreIds.length !== 2) op.coreIds = [...CORE_POR_DIA[op.diaId]];
    guardar('recomendador', { energia: op.energia, minutos: op.minutos, espaldaCargada: op.espaldaCargada });
    const s = construirSesion(op);
    const conf = conflicto48h(op.diaId, hist);
    raiz.innerHTML = `
      <header class="cabecera-vista"><p class="sobretitulo">Sesión a tu medida</p><h1>Recomendador</h1></header>
      <section class="tarjeta form-reco">
        <fieldset><legend>¿Cómo vas de energía?</legend>
          <div class="segmentado ancho">${Object.entries(ENERGIAS).map(([k, v]) => `<button type="button" data-energia="${k}" aria-pressed="${k === op.energia}">${v}</button>`).join('')}</div>
        </fieldset>
        <fieldset><legend>¿Cuánto tiempo tienes?</legend>
          <div class="segmentado ancho">${MINUTOS.map((m) => `<button type="button" data-minutos="${m}" aria-pressed="${m === op.minutos}">${m} min</button>`).join('')}</div>
        </fieldset>
        <fieldset><legend>¿Qué día?</legend>
          <div class="segmentado ancho dias">${DIAS.map((d) => `<button type="button" data-dia="${d.id}" aria-pressed="${d.id === op.diaId}">Día ${d.num}<small>${esc(d.nombre)}${d.id === sug.diaId ? ' · toca' : ''}</small></button>`).join('')}</div>
        </fieldset>
        <fieldset><legend>Core: elige 2 de 3</legend>
          <div class="chips-grupo">${CORE.map((c) => `<button type="button" class="chip-boton" data-core="${c.id}" aria-pressed="${op.coreIds.includes(c.id)}">${esc(c.nombre)}</button>`).join('')}</div>
        </fieldset>
        <label class="interruptor"><input type="checkbox" id="espalda" ${op.espaldaCargada ? 'checked' : ''}><span>Noto la espalda cargada hoy</span></label>
      </section>

      ${conf ? `<p class="aviso aviso-48">Hace ${conf.horas} h trabajaste ${conf.comunes.map((g) => GRUPOS[g].toLowerCase()).join(' y ')} (Día ${diaPorId(conf.entrada.diaId).num}). Deja 48 h entre sesiones que trabajen lo mismo: elige otro día o haz una de 15 min suave.</p>` : ''}

      <section class="tarjeta resultado-reco" aria-live="polite">
        <p class="sobretitulo">Tu sesión</p>
        <h2>${esc(s.titulo)}</h2>
        <p class="meta">≈ ${s.estimado} min de trabajo · ${s.minutos} min disponibles · energía ${ENERGIAS[s.energia].toLowerCase()}</p>
        <ul class="notas-reco">${s.notas.map((n) => `<li${n === NOTA_ESPALDA ? ' class="nota-roja"' : ''}>${esc(n)}</li>`).join('')}</ul>
        ${s.bloques.map((b) => `
          <h3 class="titulo-bloque">${esc(b.titulo)} <span class="meta">${esc(b.subtitulo)}</span></h3>
          <ol class="plan">${b.items.map((it) => `<li>
            <span class="plan-nombre">${esc(it.nombre)}${it.sustituye ? ` <span class="meta">(en lugar de ${esc(it.sustituye)})</span>` : ''}</span>
            <span class="plan-pauta">${b.id === 'calentamiento' ? esc(it.reps) : `${it.series} × ${esc(it.reps)}`}</span>
            ${it.nota ? `<span class="plan-nota">${esc(it.nota)}</span>` : ''}
          </li>`).join('')}</ol>`).join('')}
        <button type="button" class="boton boton-principal ancho" id="b-empezar-reco">Empezar esta sesión</button>
      </section>
      <details class="tarjeta catalogo">
        <summary><h3>Catálogo de extras amables con la espalda</h3></summary>
        ${['movilidad', 'core', 'mancuernas', 'suave'].map((cat) => `
          <h4 class="titulo-bloque">${{ movilidad: 'Movilidad', core: 'Core', mancuernas: 'Con mancuernas', suave: 'Bajo impacto' }[cat]}</h4>
          <ul class="lista-simple">${CATALOGO.filter((c) => c.cat === cat).map((c) => `<li><strong>${esc(c.nombre)}</strong> · ${esc(c.pauta)}<br><span class="meta">${esc(c.desc)}</span></li>`).join('')}</ul>`).join('')}
      </details>
      ${notaEspalda()}`;

    $$('[data-energia]', raiz).forEach((b) => b.addEventListener('click', () => { op.energia = b.dataset.energia; pinta(); }));
    $$('[data-minutos]', raiz).forEach((b) => b.addEventListener('click', () => { op.minutos = Number(b.dataset.minutos); pinta(); }));
    $$('[data-dia]', raiz).forEach((b) => b.addEventListener('click', () => { op.diaId = b.dataset.dia; op.coreIds = null; pinta(); }));
    $$('[data-core]', raiz).forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.core;
      if (op.coreIds.includes(id)) return; // siempre 2: al tocar uno nuevo, sustituye al más antiguo
      op.coreIds = [op.coreIds[1], id];
      pinta();
    }));
    $('#espalda', raiz).addEventListener('change', (ev) => { op.espaldaCargada = ev.target.checked; pinta(); });
    $('#b-empezar-reco', raiz).addEventListener('click', () => empezarSesion(s));
  };
  pinta();
}

// ---------- Vista: Sesión (tachar) ----------
let relojDescanso = null;

function pintarDescanso() {
  const caja = $('#descanso');
  const fin = leer('descanso-fin', 0);
  clearInterval(relojDescanso);
  const tic = () => {
    const resta = Math.round((fin - Date.now()) / 1000);
    if (resta <= 0) {
      caja.hidden = true;
      clearInterval(relojDescanso);
      if (fin && Date.now() - fin < 2000 && navigator.vibrate) navigator.vibrate([180, 80, 180]);
      return;
    }
    caja.hidden = false;
    $('#descanso-tiempo').textContent = `${Math.floor(resta / 60)}:${String(resta % 60).padStart(2, '0')}`;
    $('#descanso-barra').style.width = `${Math.min(100, (resta / leer('descanso-total', 90)) * 100)}%`;
  };
  tic();
  relojDescanso = setInterval(tic, 500);
}

function iniciarDescanso(seg) {
  guardar('descanso-fin', Date.now() + seg * 1000);
  guardar('descanso-total', seg);
  pintarDescanso();
}

function vistaSesion(raiz) {
  const s = sesionActiva();
  if (!s) {
    raiz.innerHTML = `
      <header class="cabecera-vista"><h1>Sesión</h1></header>
      <section class="tarjeta"><p>No tienes ninguna sesión en marcha.</p>
      <div class="botones"><a class="boton boton-principal" href="#/hoy">Ver qué toca hoy</a><a class="boton" href="#/recomendador">Recomendador</a></div></section>`;
    return;
  }
  const pesos = leer('pesos', {});
  const descansoSeg = leer('descanso-seg', 90);
  const p = progreso(s);

  raiz.innerHTML = `
    <header class="cabecera-vista cabecera-sesion">
      <p class="sobretitulo">${s.minutos} min · energía ${ENERGIAS[s.energia].toLowerCase()}${s.espaldaCargada ? ' · espalda cargada' : ''}</p>
      <h1>${esc(s.titulo)}</h1>
      <div class="barra-progreso grande" role="progressbar" aria-label="Progreso de la sesión" aria-valuenow="${p.pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p.pct}%"></span></div>
      <p class="meta" id="texto-progreso">${p.hechas} de ${p.total} series</p>
    </header>
    <details class="tarjeta notas-sesion"><summary>Notas para hoy</summary><ul>${s.notas.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></details>
    <div class="segmentado ancho" role="group" aria-label="Descanso entre series">
      ${[60, 90].map((sg) => `<button type="button" data-desc="${sg}" aria-pressed="${sg === descansoSeg}">Descanso ${sg} s</button>`).join('')}
      <button type="button" data-desc="0" aria-pressed="${descansoSeg === 0}">Sin temporizador</button>
    </div>
    ${s.bloques.map((b) => `
      <section class="bloque-sesion">
        <h2 class="titulo-bloque">${esc(b.titulo)} <span class="meta">${esc(b.subtitulo)}</span></h2>
        ${b.items.map((it) => {
          const h = s.hechas[it.uid] || [];
          const completo = h.filter(Boolean).length === it.series;
          return `<article class="item-sesion ${completo ? 'hecho' : ''}" data-uid="${it.uid}">
            <div class="item-cabecera">
              <div>
                <h3>${esc(it.nombre)}</h3>
                <p class="pauta">${b.id === 'calentamiento' ? esc(it.reps) : `${it.series} × ${esc(it.reps)}`}</p>
                ${it.nota ? `<p class="plan-nota">${esc(it.nota)}</p>` : ''}
              </div>
              ${it.conPeso ? `<label class="peso"><span>kg</span><input type="text" inputmode="decimal" data-peso="${esc(it.ref)}" value="${esc(pesos[it.ref] ?? '')}" placeholder="—" aria-label="Peso para ${esc(it.nombre)} en kg"></label>` : ''}
            </div>
            <div class="series" role="group" aria-label="Series de ${esc(it.nombre)}">
              ${Array.from({ length: it.series }, (_, i) => `<button type="button" class="serie" data-serie="${i}" aria-pressed="${!!h[i]}" aria-label="${b.id === 'calentamiento' ? 'Hecho' : `Serie ${i + 1}`}">${b.id === 'calentamiento' ? '✓' : i + 1}</button>`).join('')}
              ${it.series > 1 ? `<button type="button" class="boton boton-texto todo" data-todo="1">${completo ? 'Desmarcar' : 'Tachar todo'}</button>` : ''}
            </div>
            <details class="como"><summary>Cómo se hace</summary>
              <div class="como-cuerpo">${figura(it.pose, it.zona, it.nombre)}<p>${esc(it.desc)}</p>${it.alternativa ? `<p class="alternativa"><strong>Alternativa:</strong> ${esc(it.alternativa)}</p>` : ''}</div>
            </details>
          </article>`;
        }).join('')}
      </section>`).join('')}
    <section class="tarjeta fin-sesion">
      ${notaEspalda()}
      <button type="button" class="boton boton-principal ancho" id="b-terminar">Terminar y guardar</button>
      <button type="button" class="boton boton-texto ancho" id="b-descartar">Descartar sesión</button>
    </section>`;

  const guardarS = () => guardar('sesion-activa', s);
  const refrescarProgreso = () => {
    const q = progreso(s);
    $('.barra-progreso span', raiz).style.width = `${q.pct}%`;
    $('.barra-progreso', raiz).setAttribute('aria-valuenow', q.pct);
    $('#texto-progreso', raiz).textContent = `${q.hechas} de ${q.total} series`;
  };
  const itemPorUid = (uid) => s.bloques.flatMap((b) => b.items.map((it) => ({ it, b }))).find((x) => x.it.uid === uid);

  $$('.item-sesion', raiz).forEach((art) => {
    const { it, b } = itemPorUid(art.dataset.uid);
    const sincronizar = () => {
      const h = s.hechas[it.uid] || [];
      $$('.serie', art).forEach((btn, i) => btn.setAttribute('aria-pressed', !!h[i]));
      const completo = h.filter(Boolean).length === it.series;
      art.classList.toggle('hecho', completo);
      const t = $('.todo', art);
      if (t) t.textContent = completo ? 'Desmarcar' : 'Tachar todo';
      guardarS();
      refrescarProgreso();
    };
    $$('.serie', art).forEach((btn) => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.serie);
      const h = s.hechas[it.uid] || Array(it.series).fill(false);
      h[i] = !h[i];
      s.hechas[it.uid] = h;
      sincronizar();
      const segs = leer('descanso-seg', 90);
      if (h[i] && b.id !== 'calentamiento' && segs) iniciarDescanso(segs);
    }));
    const t = $('.todo', art);
    if (t) t.addEventListener('click', () => {
      const h = s.hechas[it.uid] || [];
      const completo = h.filter(Boolean).length === it.series;
      s.hechas[it.uid] = Array(it.series).fill(!completo);
      sincronizar();
    });
  });
  $$('[data-peso]', raiz).forEach((inp) => inp.addEventListener('change', () => {
    const v = inp.value.trim().replace(',', '.');
    const todos = leer('pesos', {});
    if (v && !Number.isNaN(Number(v))) todos[inp.dataset.peso] = Number(v); else delete todos[inp.dataset.peso];
    guardar('pesos', todos);
  }));
  $$('[data-desc]', raiz).forEach((btn) => btn.addEventListener('click', () => {
    guardar('descanso-seg', Number(btn.dataset.desc));
    $$('[data-desc]', raiz).forEach((x) => x.setAttribute('aria-pressed', x === btn));
  }));
  $('#b-terminar', raiz).addEventListener('click', () => {
    const q = progreso(s);
    if (q.hechas === 0 && !confirm('No has tachado ninguna serie. ¿Guardarla igualmente?')) return;
    const pesosAhora = leer('pesos', {});
    const entrada = {
      id: s.id, diaId: s.diaId, titulo: s.titulo, minutos: s.minutos, energia: s.energia,
      fecha: s.fecha, inicio: s.inicio, fin: new Date().toISOString(),
      completadas: q.hechas, total: q.total,
      ejercicios: s.bloques.filter((b) => b.id !== 'calentamiento').flatMap((b) => b.items.map((it) => ({
        nombre: it.nombre, total: it.series, hechas: (s.hechas[it.uid] || []).filter(Boolean).length,
        kg: it.conPeso ? (pesosAhora[it.ref] ?? null) : undefined,
      }))),
    };
    guardar('historial', [entrada, ...historial()].slice(0, 200));
    borrar('sesion-activa');
    borrar('descanso-fin');
    pintarDescanso();
    toast(q.hechas === q.total ? '¡Sesión completa! Guardada en el historial.' : 'Sesión guardada en el historial.');
    location.hash = '#/hoy';
  });
  $('#b-descartar', raiz).addEventListener('click', () => {
    if (!confirm('¿Descartar esta sesión sin guardarla?')) return;
    borrar('sesion-activa');
    borrar('descanso-fin');
    pintarDescanso();
    location.hash = '#/hoy';
  });
}

// ---------- Vista: Salud ----------
async function vistaSalud(raiz) {
  raiz.innerHTML = `
    <header class="cabecera-vista"><p class="sobretitulo">Apple Salud · últimos 30 días</p><h1>Mi HUD de salud</h1></header>
    <div id="hud"><p class="meta">Cargando datos…</p></div>
    <section class="tarjeta conectar">
      <h3>Conecta tu iPhone</h3>
      <p>Un Atajo de iPhone envía cada noche tus datos de Salud a tu repositorio privado. Desde allí se cifran y llegan aquí.</p>
      <div class="botones">
        <a class="boton boton-principal" id="b-instalar-atajo" href="atajos/HUD-Salud.shortcut">Instalar el Atajo (un toque)</a>
        <a class="boton" href="${URL_GUIA}">Guía fácil (con dibujos)</a>
        <a class="boton" href="guia-atajo.pdf">Guía en PDF</a>
      </div>
      <p class="meta" id="pie-frase"></p>
    </section>
    <p class="meta pie-legal">Estos datos son orientativos y no sustituyen el consejo médico.</p>`;

  fetch('atajos/HUD-Salud.shortcut', { method: 'HEAD' }).then((r) => {
    if (r.ok) $('#b-instalar-atajo', raiz)?.classList.remove('oculto');
  }).catch(() => {});

  const hud = $('#hud', raiz);
  const pintar = (res) => {
    if (res.estado === 'cifrado') {
      pintarBloqueo(hud, {
        error: res.error,
        alDesbloquear: async (frase) => { pintar(await desbloquear(frase)); },
      });
      return;
    }
    if (res.estado === 'error') {
      hud.innerHTML = `<section class="tarjeta"><p class="error">${esc(res.error)}</p><button type="button" class="boton" id="b-reintentar">Reintentar</button></section>`;
      $('#b-reintentar', hud).addEventListener('click', async () => pintar(await cargarSalud({ forzar: true })));
      return;
    }
    const dibujar = (dias) => pintarHUD(hud, res.datos, { dias, onRango: (n) => { guardar('rango', n); dibujar(n); } });
    dibujar(leer('rango', 30));
    if (res.cifrado) {
      const pie = $('#pie-frase', raiz);
      pie.innerHTML = 'Tus datos se descifran en este dispositivo. <button type="button" class="boton boton-texto" id="b-olvidar">Olvidar la frase en este dispositivo</button>';
      $('#b-olvidar', pie).addEventListener('click', () => { olvidarFrase(); toast('Frase olvidada en este dispositivo.'); vistaSalud(raiz); });
    }
  };
  pintar(await cargarSalud());
}

// ---------- Enrutado ----------
const VISTAS = { hoy: vistaHoy, rutina: vistaRutina, recomendador: vistaRecomendador, sesion: vistaSesion, salud: vistaSalud };
const TITULOS = { hoy: 'Hoy', rutina: 'Rutina', recomendador: 'Recomendador', sesion: 'Sesión', salud: 'Salud' };

function enrutar() {
  const ruta = (location.hash.replace(/^#\/?/, '') || 'hoy').split('?')[0];
  const nombre = VISTAS[ruta] ? ruta : 'hoy';
  const raiz = $('#vista');
  raiz.dataset.vista = nombre;
  document.title = `${TITULOS[nombre]} · HUD Salud`;
  $$('.nav a').forEach((a) => {
    const activa = a.dataset.ruta === nombre || (nombre === 'sesion' && a.dataset.ruta === 'hoy');
    if (activa) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  VISTAS[nombre](raiz);
  window.scrollTo({ top: 0 });
  raiz.focus({ preventScroll: true });
}

window.addEventListener('hashchange', enrutar);
$('#descanso-saltar').addEventListener('click', () => { borrar('descanso-fin'); $('#descanso').hidden = true; clearInterval(relojDescanso); });
$('#descanso-mas').addEventListener('click', () => { guardar('descanso-fin', Math.max(Date.now(), leer('descanso-fin', 0)) + 15000); guardar('descanso-total', leer('descanso-total', 90) + 15); pintarDescanso(); });
enrutar();
pintarDescanso();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
