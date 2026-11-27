// Construye sesiones aplicando las reglas del PDF. No depende del DOM (se puede probar con Node).
import {
  DIAS, CALENTAMIENTO, CORE, CORE_POR_DIA, CATALOGO, NOTA_ESPALDA, diaPorId, esSeguro,
} from './datos-rutina.js';

export const MINUTOS = [15, 30, 45, 60];
export const ENERGIAS = { baja: 'Baja', normal: 'Normal', alta: 'Alta' };

// Sustitutos cuando la espalda está cargada (siempre sin carga axial ni bisagra).
const SUSTITUTOS_ESPALDA = {
  goblet: { nombre: 'Sentarse y levantarse de una silla', reps: '10–12', pose: 'sentadilla', tipo: 'compuesto',
    desc: 'Siéntate con control y levántate sin impulso, espalda recta. Sin peso o con una mancuerna ligera al pecho.' },
  'zancada-inversa': { nombre: 'Step-ups a un escalón bajo', reps: '8–10 por pierna', pose: 'zancada', tipo: 'compuesto',
    desc: 'Sube a un escalón estable empujando con la pierna de arriba. Tronco erguido, sin peso o con poco.' },
  'press-hombro': { nombre: 'Press de hombro sentado con respaldo', reps: '8–10', pose: 'press-hombro', tipo: 'compuesto',
    desc: 'Sentado con la espalda apoyada en el respaldo. Empuja sobre la cabeza sin arquear la lumbar. Peso moderado.' },
  'remo-cara': { nombre: 'Pájaros apoyando la frente en la mesa', reps: '12–15', pose: 'pajaros', tipo: 'aislamiento',
    desc: 'Frente sobre la mesa y espalda recta. Abre los brazos hasta la altura de los hombros.' },
};

let contador = 0;
const uid = (base) => `${base}-${Date.now().toString(36)}-${(contador++).toString(36)}`;

function notaIntensidad(ej, energia) {
  const alFallo = /fallo/.test(ej.reps);
  if (ej.tipo === 'compuesto') {
    if (energia === 'baja') return 'Usa un peso menor (un 10–20 % menos) y deja 2 repeticiones en reserva.';
    if (energia === 'alta') return 'Aunque te sientas fuerte: 1–2 repeticiones en reserva, espalda neutra.';
    return 'Para con 1–2 repeticiones en reserva.';
  }
  if (energia === 'baja') return alFallo ? 'Usa un peso menor y no llegues al fallo: deja 2 en reserva.' : 'Usa un peso menor.';
  if (energia === 'alta') return 'Puedes llegar al fallo en la última serie, con buena técnica.';
  return alFallo ? 'Puedes llegar al fallo con buena técnica.' : 'Técnica limpia; sube peso cuando completes todas las repeticiones.';
}

function elegirExtras(dia, energia, coreIds) {
  const idsDia = new Set(dia.ejercicios.map((e) => e.id));
  const rot = (lista) => lista[(dia.num - 1) % lista.length];
  const movilidad = rot(CATALOGO.filter((c) => c.cat === 'movilidad'));
  const coreUsados = new Set(coreIds.map((id) => `x-${id}`));
  const coreExtra = rot(CATALOGO.filter((c) => c.cat === 'core' && !coreUsados.has(c.id) && c.id !== 'x-plancha-lateral'));
  let accesorio;
  if (energia === 'baja') accesorio = CATALOGO.find((c) => c.id === 'x-caminar');
  else {
    const opciones = CATALOGO.filter((c) => c.cat === 'mancuernas' && (c.dias || []).includes(dia.id) && !idsDia.has(c.id.slice(2)));
    accesorio = rot(opciones) || CATALOGO.find((c) => c.id === 'x-farmer');
  }
  const vuelta = CATALOGO.find((c) => c.id === 'x-marcha');
  return [movilidad, coreExtra, accesorio, vuelta].filter(Boolean);
}

/**
 * @param {{diaId?:string, minutos?:number, energia?:'baja'|'normal'|'alta', espaldaCargada?:boolean, coreIds?:string[]}} op
 */
export function construirSesion(op = {}) {
  const dia = diaPorId(op.diaId || 'd1');
  const minutos = MINUTOS.includes(Number(op.minutos)) ? Number(op.minutos) : 45;
  const energia = ENERGIAS[op.energia] ? op.energia : 'normal';
  const coreIds = (op.coreIds && op.coreIds.length === 2 ? op.coreIds : CORE_POR_DIA[dia.id]);
  const notas = [];

  // Principales
  let principales = dia.ejercicios.map((e) => ({ ...e }));
  if (op.espaldaCargada) {
    principales = principales.map((e) => (SUSTITUTOS_ESPALDA[e.id]
      ? { ...e, ...SUSTITUTOS_ESPALDA[e.id], sustituye: e.nombre }
      : e));
    notas.push('Espalda cargada: he cambiado los ejercicios de pie con más carga por versiones con apoyo. Baja el peso.');
  }

  if (minutos === 15) {
    const n = energia === 'baja' ? 1 : 2;
    principales = [...principales].sort((a, b) => a.prioridad - b.prioridad).slice(0, n)
      .map((e) => ({ ...e, series: Math.min(e.series, 2) }));
    notas.push(`Sesión exprés: calentamiento, core y ${n === 1 ? 'el ejercicio principal' : 'los 2 ejercicios principales'} del día con series reducidas.`);
  } else if (minutos === 30) {
    principales = principales.slice(0, -1).map((e) => ({ ...e, series: Math.max(1, e.series - 1) }));
    notas.push('Sesión de 30 min: quito el último ejercicio y una serie a cada uno.');
  } else if (minutos === 60) {
    notas.push('Sesión larga de día libre: la del día más extras suaves del catálogo.');
  }

  if (energia === 'baja') {
    if (minutos !== 15) principales = principales.map((e) => ({ ...e, series: Math.max(2, e.series - 1) }));
    principales = principales.map((e) => (e.id === 'flexiones'
      ? { ...e, nombre: 'Flexiones inclinadas en la mesa', reps: '8–12', tipo: 'aislamiento', sustituye: 'Flexiones' } : e));
    notas.push('Energía baja: usa un peso menor y una serie menos. Si te encuentras mal, para y ya está.');
  } else if (energia === 'alta') {
    notas.push('Energía alta: mantén la sesión; en aislamiento puedes llegar al fallo. No añadas peso de golpe en los ejercicios de pie.');
  }

  principales = principales.map((e) => ({
    uid: uid(e.id), ref: e.id, nombre: e.nombre, series: e.series, reps: e.reps, tipo: e.tipo,
    desc: e.desc, pose: e.pose, zona: e.zona, alternativa: e.alternativa, sustituye: e.sustituye,
    nota: notaIntensidad(e, energia), conPeso: true,
  }));

  // Core (2 de 3)
  let core = CORE.filter((c) => coreIds.includes(c.id)).map((c) => ({
    uid: uid(c.id), ref: c.id, nombre: c.nombre, reps: c.reps, desc: c.desc, pose: c.pose, zona: c.zona, tipo: 'core',
    series: minutos === 15 || energia === 'baja' ? Math.min(c.series, 2) : c.series,
  }));

  const calentamiento = CALENTAMIENTO.map((c) => ({
    uid: uid(c.id), ref: c.id, nombre: c.nombre, reps: c.pauta, desc: c.desc, pose: c.pose, zona: c.zona, tipo: 'calentamiento', series: 1,
  }));

  let extras = [];
  if (minutos === 60) {
    extras = elegirExtras(dia, energia, coreIds).map((c) => ({
      uid: uid(c.id), ref: c.id, nombre: c.nombre, reps: c.pauta, desc: c.desc, pose: c.pose, zona: c.zona, tipo: 'extra',
      series: (c.pauta.match(/^(\d+)\s*×/) || [0, 1])[1] * 1,
      conPeso: c.cat === 'mancuernas',
    }));
  }

  // Comprobación defensiva: nada prohibido pasa nunca.
  const limpiar = (lista) => lista.filter(esSeguro);
  const bloques = [
    { id: 'calentamiento', titulo: 'Calentamiento', subtitulo: '≈ 5 min · 1 vuelta', items: limpiar(calentamiento) },
    { id: 'core', titulo: 'Core', subtitulo: '2 de 3', items: limpiar(core) },
    { id: 'principal', titulo: `Día ${dia.num} · ${dia.nombre}`, subtitulo: 'Descanso 60–90 s entre series', items: limpiar(principales) },
  ];
  if (extras.length) bloques.push({ id: 'extras', titulo: 'Extras suaves', subtitulo: 'Movilidad, core y accesorios', items: limpiar(extras) });

  notas.push(NOTA_ESPALDA);

  return {
    id: uid('sesion'),
    diaId: dia.id,
    titulo: `Día ${dia.num} · ${dia.nombre}`,
    minutos, energia, espaldaCargada: !!op.espaldaCargada,
    notas, bloques,
    estimado: estimarMinutos(bloques),
  };
}

export function estimarMinutos(bloques) {
  let min = 0;
  for (const b of bloques) {
    for (const it of b.items) {
      if (b.id === 'calentamiento') min += 1.2;
      else if (b.id === 'core' || b.id === 'extras') min += it.series * 1.2;
      else min += it.series * 2.2; // ~45 s de serie + 60–90 s de descanso
    }
  }
  return Math.round(min);
}

export function todosLosNombres(sesion) {
  return sesion.bloques.flatMap((b) => b.items.map((i) => i.nombre));
}

// --- Sugerencia de día y regla de las 48 h ---

const MAPA_SEMANA = { 1: 'd1', 2: 'd2', 4: 'd3', 6: 'd4' };

export function sugerirDia(historial = [], hoy = new Date()) {
  const ultimo = historial.find((h) => h.diaId);
  if (ultimo) {
    const d = diaPorId(ultimo.diaId);
    return { diaId: DIAS[d.num % DIAS.length].id, motivo: `La última fue el Día ${d.num} (${d.nombre}); toca la siguiente en orden.` };
  }
  const id = MAPA_SEMANA[hoy.getDay()];
  if (id) return { diaId: id, motivo: 'Según tu semana tipo.' };
  return { diaId: 'd1', motivo: 'Aún no hay sesiones guardadas: empieza por el Día 1.' };
}

export function conflicto48h(diaId, historial = [], ahora = new Date()) {
  const dia = diaPorId(diaId);
  for (const h of historial) {
    if (!h.diaId || !h.fin) continue;
    const horas = (ahora - new Date(h.fin)) / 36e5;
    if (horas < 0 || horas >= 48) continue;
    const otro = diaPorId(h.diaId);
    const comunes = dia.grupos.filter((g) => otro.grupos.includes(g));
    if (comunes.length) return { entrada: h, horas: Math.round(horas), comunes, faltan: Math.ceil(48 - horas) };
  }
  return null;
}
