// Recorre todas las combinaciones del recomendador y comprueba las reglas.
// Uso: node pruebas/prueba-recomendador.mjs
import { construirSesion, todosLosNombres, sugerirDia, conflicto48h } from '../js/recomendador.js';
import { DIAS, PROHIBIDOS, CATALOGO, NOTA_ESPALDA } from '../js/datos-rutina.js';

let fallos = 0;
const mal = (msg) => { fallos++; console.error('FALLO:', msg); };

for (const c of CATALOGO) if (PROHIBIDOS.some((re) => re.test(c.nombre))) mal(`catálogo con prohibido: ${c.nombre}`);

let n = 0;
for (const dia of DIAS) {
  for (const minutos of [15, 30, 45, 60]) {
    for (const energia of ['baja', 'normal', 'alta']) {
      for (const espaldaCargada of [false, true]) {
        n++;
        const s = construirSesion({ diaId: dia.id, minutos, energia, espaldaCargada });
        const etiqueta = `${dia.id}/${minutos}/${energia}/${espaldaCargada}`;
        for (const nombre of todosLosNombres(s)) if (PROHIBIDOS.some((re) => re.test(nombre))) mal(`${etiqueta}: prohibido ${nombre}`);
        const b = Object.fromEntries(s.bloques.map((x) => [x.id, x]));
        if (b.calentamiento.items.length !== 4) mal(`${etiqueta}: falta calentamiento`);
        if (b.core.items.length !== 2) mal(`${etiqueta}: core debe ser 2 de 3`);
        if (!s.notas.includes(NOTA_ESPALDA)) mal(`${etiqueta}: falta la nota de espalda`);
        const p = b.principal.items;
        const base = dia.ejercicios;
        if (minutos === 45 && energia !== 'baja') {
          if (p.length !== base.length) mal(`${etiqueta}: 45 min debe tener todos los ejercicios`);
          p.forEach((e, i) => { if (e.series !== base[i].series) mal(`${etiqueta}: series cambiadas en 45 min`); });
        }
        if (minutos === 30) {
          if (p.length !== base.length - 1) mal(`${etiqueta}: 30 min debe quitar el último`);
          if (energia === 'normal') p.forEach((e, i) => { if (e.series !== Math.max(1, base[i].series - 1)) mal(`${etiqueta}: 30 min debe quitar una serie`); });
        }
        if (minutos === 15) {
          if (p.length < 1 || p.length > 2) mal(`${etiqueta}: 15 min debe tener 1 o 2 principales`);
          if (p.some((e) => e.series > 2)) mal(`${etiqueta}: 15 min con series sin reducir`);
          if (p[0].ref !== base.find((e) => e.prioridad === 1).id && !espaldaCargada) mal(`${etiqueta}: 15 min sin el principal`);
        }
        if (minutos === 60 && !b.extras) mal(`${etiqueta}: 60 min sin extras`);
        if (minutos !== 60 && b.extras) mal(`${etiqueta}: extras fuera de 60 min`);
        if (energia === 'baja' && p.some((e) => e.conPeso && !/peso menor/i.test(e.nota))) mal(`${etiqueta}: energía baja sin «peso menor»`);
        if (p.some((e) => e.tipo === 'compuesto' && /fallo/i.test(e.nota) && !/no llegues/i.test(e.nota))) mal(`${etiqueta}: compuesto al fallo`);
      }
    }
  }
}

// Sugerencias y 48 h
const ahora = new Date('2026-11-27T12:00:00+01:00');
const hist = [{ diaId: 'd2', fin: '2026-11-26T18:00:00+01:00' }];
if (sugerirDia(hist, ahora).diaId !== 'd3') mal('tras el Día 2 debe tocar el Día 3');
if (!conflicto48h('d4', hist, ahora)) mal('Día 4 tras Día 2 en <48 h debe avisar (glúteo/gemelo)');
if (conflicto48h('d3', hist, ahora)) mal('Día 3 tras Día 2 no comparte grupos');

console.log(fallos ? `${fallos} fallos en ${n} combinaciones` : `OK: ${n} combinaciones del recomendador cumplen las reglas`);
process.exit(fallos ? 1 : 0);
