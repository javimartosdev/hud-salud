// Ilustraciones SVG sencillas (figuras de palitos). En terracota, la zona que trabaja.

const P = {
  pie: { cabeza: [60, 13], torso: [[60, 20], [60, 46]], brazo: [[60, 23], [61, 34], [62, 45]], pierna: [[60, 46], [60, 60], [60, 74]], pesas: [[62, 47]] },
  curl: { cabeza: [60, 13], torso: [[60, 20], [60, 46]], brazo: [[60, 23], [61, 35], [72, 28]], pierna: [[60, 46], [60, 60], [60, 74]], pesas: [[73, 27]] },
  'press-hombro': { cabeza: [60, 13], torso: [[60, 20], [60, 46]], brazo: [[60, 23], [69, 15], [64, 3]], pierna: [[60, 46], [60, 60], [60, 74]], pesas: [[64, 3]] },
  laterales: { cabeza: [60, 12], torso: [[60, 19], [60, 46]], hombros: [[52, 22], [68, 22]], brazo: [[52, 22], [42, 25], [31, 26]], brazo2: [[68, 22], [78, 25], [89, 26]], pierna: [[56, 46], [55, 60], [54, 74]], pierna2: [[64, 46], [65, 60], [66, 74]], pesas: [[31, 26], [89, 26]] },
  'remo-cara': { cabeza: [60, 12], torso: [[60, 19], [60, 46]], hombros: [[52, 22], [68, 22]], brazo: [[52, 22], [42, 20], [50, 10]], brazo2: [[68, 22], [78, 20], [70, 10]], pierna: [[56, 46], [55, 60], [54, 74]], pierna2: [[64, 46], [65, 60], [66, 74]], pesas: [[50, 10], [70, 10]] },
  sentadilla: { cabeza: [59, 27], torso: [[56, 34], [46, 53]], brazo: [[55, 36], [65, 42], [75, 40]], pierna: [[46, 53], [66, 55], [62, 74]] },
  goblet: { cabeza: [59, 27], torso: [[56, 34], [46, 53]], brazo: [[55, 36], [63, 45], [63, 37]], pierna: [[46, 53], [66, 55], [62, 74]], pesas: [[64, 38]] },
  zancada: { cabeza: [60, 13], torso: [[60, 20], [60, 46]], brazo: [[60, 23], [61, 34], [62, 45]], pierna: [[60, 46], [75, 54], [75, 74]], pierna2: [[60, 46], [50, 70], [36, 72]], pesas: [[62, 46]] },
  puente: { cabeza: [22, 68], torso: [[30, 70], [58, 56]], brazo: [[30, 71], [46, 73]], pierna: [[58, 56], [75, 52], [80, 74]], pesas: [[56, 51]] },
  'puente-una': { cabeza: [22, 68], torso: [[30, 70], [58, 56]], brazo: [[30, 71], [46, 73]], pierna: [[58, 56], [75, 52], [80, 74]], pierna2: [[58, 56], [77, 51], [98, 45]] },
  tumbado: { cabeza: [22, 68], torso: [[30, 70], [60, 70]], brazo: [[32, 71], [48, 73]], pierna: [[60, 70], [74, 56], [86, 74]] },
  curlup: { cabeza: [25, 63], torso: [[32, 66], [60, 71]], brazo: [[36, 68], [50, 72]], pierna: [[60, 71], [74, 56], [86, 74]], pierna2: [[60, 71], [94, 72]] },
  'press-suelo': { cabeza: [22, 68], torso: [[30, 70], [60, 70]], brazo: [[33, 70], [37, 56], [34, 42]], pierna: [[60, 70], [74, 56], [86, 74]], pesas: [[34, 41]] },
  aperturas: { cabeza: [22, 68], torso: [[30, 70], [60, 70]], brazo: [[33, 70], [44, 60], [40, 46]], pierna: [[60, 70], [74, 56], [86, 74]], pesas: [[40, 45]] },
  'press-frances': { cabeza: [22, 68], torso: [[30, 70], [60, 70]], brazo: [[33, 70], [38, 50], [26, 56]], pierna: [[60, 70], [74, 56], [86, 74]], pesas: [[25, 57]] },
  pullover: { cabeza: [26, 68], torso: [[34, 70], [62, 70]], brazo: [[36, 70], [20, 62], [6, 60]], pierna: [[62, 70], [76, 56], [88, 74]], pesas: [[5, 60]] },
  deadbug: { cabeza: [22, 68], torso: [[30, 70], [60, 70]], brazo: [[34, 70], [34, 48]], brazo2: [[34, 70], [14, 58]], pierna: [[60, 70], [60, 54], [76, 54]], pierna2: [[60, 70], [92, 66]] },
  plancha: { cabeza: [97, 50], torso: [[89, 55], [50, 63]], brazo: [[88, 56], [88, 74], [100, 74]], pierna: [[50, 63], [32, 68], [14, 74]] },
  flexion: { cabeza: [98, 43], torso: [[90, 48], [50, 61]], brazo: [[88, 50], [91, 62], [90, 74]], pierna: [[50, 61], [32, 68], [14, 74]] },
  cuadrupedia: { cabeza: [92, 40], torso: [[84, 46], [48, 46]], brazo: [[82, 47], [82, 60], [82, 74]], pierna: [[48, 46], [48, 74], [30, 74]] },
  birddog: { cabeza: [92, 40], torso: [[84, 46], [48, 46]], brazo: [[82, 47], [82, 60], [82, 74]], brazo2: [[84, 46], [106, 40]], pierna: [[48, 46], [48, 74], [30, 74]], pierna2: [[48, 46], [20, 42]] },
  rotacion: { cabeza: [92, 40], torso: [[84, 46], [48, 46]], brazo: [[82, 47], [82, 60], [82, 74]], brazo2: [[80, 45], [76, 28], [86, 24]], pierna: [[48, 46], [48, 74], [30, 74]] },
  'remo-mesa': { mesa: true, cabeza: [87, 35], torso: [[79, 40], [46, 45]], brazo2: [[78, 41], [90, 44]], brazo: [[70, 42], [58, 34], [64, 47]], pierna: [[46, 45], [45, 60], [44, 74]], pesas: [[64, 48]] },
  pajaros: { mesa: true, cabeza: [87, 39], torso: [[79, 44], [48, 48]], brazo: [[72, 45], [64, 30]], pierna: [[48, 48], [48, 61], [48, 74]], pesas: [[64, 29]] },
  gemelo: { pared: true, cabeza: [60, 9], torso: [[60, 16], [60, 42]], brazo: [[60, 19], [74, 26], [88, 28]], pierna: [[60, 42], [60, 57], [60, 69], [67, 74]] },
  sentado: { cabeza: [56, 40], torso: [[56, 47], [56, 71]], brazo: [[56, 50], [46, 62], [42, 74]], pierna: [[56, 72], [78, 64], [92, 74]], pierna2: [[56, 72], [38, 66], [30, 74]] },
  caminar: { cabeza: [60, 12], torso: [[60, 19], [60, 45]], brazo: [[60, 22], [54, 32], [52, 42]], brazo2: [[60, 22], [67, 32], [70, 40]], pierna: [[60, 45], [68, 58], [72, 74]], pierna2: [[60, 45], [54, 60], [46, 73]] },
};

const PARTES = ['brazo2', 'pierna2', 'hombros', 'torso', 'pierna', 'brazo'];

export function figura(pose, zona = [], etiqueta = '') {
  const p = P[pose] || P.pie;
  const linea = (pts, resalta) =>
    `<polyline points="${pts.map((q) => q.join(',')).join(' ')}" class="${resalta ? 'fig-zona' : 'fig-cuerpo'}"/>`;
  let s = `<svg viewBox="0 0 120 80" class="figura" role="img" aria-label="${etiqueta || 'Ilustración del ejercicio'}">`;
  s += '<line x1="2" y1="76" x2="118" y2="76" class="fig-suelo"/>';
  if (p.mesa) s += '<rect x="86" y="44" width="30" height="5" rx="1.5" class="fig-mueble"/><line x1="112" y1="49" x2="112" y2="76" class="fig-mueble-l"/>';
  if (p.pared) s += '<line x1="90" y1="4" x2="90" y2="76" class="fig-mueble-l"/>';
  for (const nombre of PARTES) if (p[nombre]) s += linea(p[nombre], zona.includes(nombre));
  s += `<circle cx="${p.cabeza[0]}" cy="${p.cabeza[1]}" r="6.5" class="fig-cabeza"/>`;
  for (const [x, y] of p.pesas || []) {
    s += `<rect x="${x - 6}" y="${y - 1.5}" width="12" height="3" rx="1.5" class="fig-pesa"/><rect x="${x - 7}" y="${y - 4}" width="3.5" height="8" rx="1" class="fig-pesa"/><rect x="${x + 3.5}" y="${y - 4}" width="3.5" height="8" rx="1" class="fig-pesa"/>`;
  }
  return s + '</svg>';
}
