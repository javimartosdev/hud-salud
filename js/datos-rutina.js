// Datos de la rutina de fuerza en casa de Javier Martos (del PDF «Rutina de fuerza en casa»)
// y catálogo de ejercicios extra amables con la espalda.

export const NOTA_ESPALDA =
  'Si notas un pinchazo fuerte o que se irradia, para y consulta a un fisioterapeuta.';

export const AVISO_MEDICO = 'Esto no sustituye el consejo de tu médico o fisioterapeuta.';

export const REGLAS = [
  'Cada sesión empieza con el calentamiento y el core (unos 5 min).',
  'Descanso de 60–90 s entre series.',
  'En ejercicios de pie con carga (sentadilla, zancada, remo, press): para con 1–2 repeticiones en reserva. En aislamiento (curl, gemelo, laterales) puedes llegar al fallo.',
  'Progresión: cuando llegues al máximo de repeticiones en todas las series, sube peso.',
  'Sesión de 30 min: quita el último ejercicio y una serie a cada uno.',
  'Si estás cansado, baja peso o series. Si te encuentras mal, para y ya está.',
  'Cuida la espalda: espalda siempre neutra. Nada de «buenos días», peso muerto ni bisagras de cadera con peso.',
];

export const MEJOR_HORA = {
  manana: { etiqueta: 'Semana de mañana (5:30–14:00)', hora: '17:00–18:00', nota: 'Después de la siesta.' },
  tarde: { etiqueta: 'Semana de tarde (14:00–22:30)', hora: '9:30–10:30', nota: 'Por la mañana, antes del turno.' },
  libre: { etiqueta: 'Día libre', hora: 'Cuando te venga bien', nota: 'Aprovecha para la sesión larga de 60 min.' },
};

// Lo que NUNCA debe aparecer en una sesión (comprobación defensiva en el recomendador).
export const PROHIBIDOS = [
  /buenos\s*d[ií]as/i, /good\s*morning/i, /peso\s*muerto/i, /deadlift/i, /\bswing/i,
  /bisagra/i, /abdominal(es)?\s*cl[aá]sic/i, /crunch/i, /sit[\s-]?up/i, /giro\s*ruso/i,
  /russian\s*twist/i, /le[ñn]ador/i, /woodchop/i, /jefferson/i, /flexi[oó]n\s*de\s*columna/i,
];
export const LISTA_PROHIBIDOS = [
  '«Buenos días»', 'Peso muerto rumano', 'Peso muerto convencional', 'Swing con mancuerna o kettlebell',
  'Bisagras de cadera con carga', 'Abdominales clásicos y crunch con peso', 'Giro ruso',
  'Leñador con carga', 'Flexión o giro de columna con carga', 'Jefferson curl',
];
export function esSeguro(ej) {
  const texto = `${ej.nombre} ${ej.id}`;
  return !PROHIBIDOS.some((re) => re.test(texto));
}

export const CALENTAMIENTO = [
  { id: 'gato-vaca', nombre: 'Gato-vaca', pauta: '10 repeticiones lentas', series: 1, pose: 'cuadrupedia', zona: ['torso'],
    desc: 'A cuatro apoyos. Hunde suavemente la espalda mirando al frente y luego redondéala llevando la barbilla al pecho. Sin forzar.' },
  { id: 'bird-dog-cal', nombre: 'Bird-dog', pauta: 'x8 por lado', series: 1, pose: 'birddog', zona: ['torso', 'brazo', 'pierna2'],
    desc: 'A cuatro apoyos, estira un brazo y la pierna contraria sin girar la cadera. Aguanta 2 s y vuelve con control.' },
  { id: 'rotacion-toracica', nombre: 'Rotación torácica', pauta: 'x8 por lado', series: 1, pose: 'rotacion', zona: ['torso', 'brazo2'],
    desc: 'A cuatro apoyos, mano en la nuca. Gira el pecho abriendo el codo hacia el techo, siguiéndolo con la mirada. La zona lumbar no se mueve.' },
  { id: 'sentadilla-aire', nombre: 'Sentadilla al aire', pauta: 'x10', series: 1, pose: 'sentadilla', zona: ['pierna'],
    desc: 'Sin peso. Baja como si te sentaras en una silla, espalda recta y rodillas hacia fuera. Sube empujando el suelo.' },
];

export const CORE = [
  { id: 'bird-dog', nombre: 'Bird-dog', series: 2, reps: '8 por lado', pose: 'birddog', zona: ['torso', 'brazo', 'pierna2'], tipo: 'core',
    desc: 'Estira un brazo y la pierna contraria sin girar la cadera. Aguanta 2 segundos y vuelve con control.' },
  { id: 'dead-bug', nombre: 'Dead bug', series: 3, reps: '10 en total', pose: 'deadbug', zona: ['torso'], tipo: 'core',
    desc: 'Lumbar pegada al suelo. Baja un brazo y la pierna contraria sin que la zona lumbar se despegue.' },
  { id: 'plancha', nombre: 'Plancha', series: 3, reps: '30–45 s', pose: 'plancha', zona: ['torso'], tipo: 'core',
    desc: 'Antebrazos en el suelo y cuerpo recto. Aprieta abdomen y glúteos; no dejes caer la cadera.' },
];

// Combinación de core por defecto para cada día (2 de 3, rotando).
export const CORE_POR_DIA = { d1: ['bird-dog', 'dead-bug'], d2: ['dead-bug', 'plancha'], d3: ['bird-dog', 'plancha'], d4: ['bird-dog', 'dead-bug'] };

// tipo: 'compuesto' (1–2 en reserva) | 'aislamiento' (puede ir al fallo)
// prioridad: 1 = el más importante del día (se usa en la sesión de 15 min)
export const DIAS = [
  {
    id: 'd1', num: 1, nombre: 'Pecho y tríceps', cuando: 'Lunes', grupos: ['pecho', 'triceps'],
    ejercicios: [
      { id: 'press-suelo', nombre: 'Press de pecho en suelo', series: 4, reps: '8–10', tipo: 'compuesto', prioridad: 1, pose: 'press-suelo', zona: ['brazo'], grupos: ['pecho', 'triceps'],
        desc: 'Tumbado con las rodillas dobladas. Baja hasta que los codos rozan el suelo y empuja hacia arriba. Deja 1–2 repeticiones en reserva.',
        alternativa: 'Si se hace duro: flexiones inclinadas con las manos en la mesa.' },
      { id: 'aperturas-suelo', nombre: 'Aperturas en suelo', series: 3, reps: '10–12', tipo: 'aislamiento', prioridad: 3, pose: 'aperturas', zona: ['brazo'], grupos: ['pecho'],
        desc: 'Codos ligeramente flexionados. Abre hasta que los codos toquen el suelo y junta arriba como si abrazaras un árbol.',
        alternativa: 'Si molesta el hombro: abre menos o usa menos peso.' },
      { id: 'flexiones', nombre: 'Flexiones', series: 3, reps: 'al fallo', tipo: 'aislamiento', prioridad: 2, pose: 'flexion', zona: ['brazo', 'torso'], grupos: ['pecho', 'triceps'],
        desc: 'Cuerpo recto de cabeza a talones. Si se hace muy duro, apoya las manos en la mesa para hacerlas inclinadas.',
        alternativa: 'Flexiones inclinadas en la mesa o con rodillas apoyadas.' },
      { id: 'press-frances', nombre: 'Press francés en suelo', series: 3, reps: '10–12', tipo: 'aislamiento', prioridad: 4, pose: 'press-frances', zona: ['brazo'], grupos: ['triceps'],
        desc: 'Codos fijos apuntando al techo. Baja las mancuernas hacia la frente sin abrir los codos y estira de nuevo.',
        alternativa: 'Si molesta el codo: extensión de tríceps a una mano con menos peso.' },
    ],
  },
  {
    id: 'd2', num: 2, nombre: 'Pierna', cuando: 'Martes', grupos: ['pierna', 'gluteo', 'gemelo'],
    ejercicios: [
      { id: 'goblet', nombre: 'Sentadilla goblet', series: 4, reps: '8–10', tipo: 'compuesto', prioridad: 1, pose: 'goblet', zona: ['pierna'], grupos: ['pierna', 'gluteo'],
        desc: 'Mancuerna pegada al pecho. Baja con la espalda recta hasta que los muslos queden paralelos al suelo. Rodillas hacia fuera.',
        alternativa: 'Si la goblet molesta: sentarse y levantarse de una silla (con o sin mancuerna).' },
      { id: 'zancada-inversa', nombre: 'Zancada inversa', series: 3, reps: '8–10 por pierna', tipo: 'compuesto', prioridad: 2, pose: 'zancada', zona: ['pierna', 'pierna2'], grupos: ['pierna', 'gluteo'],
        desc: 'Da un paso atrás y baja la rodilla casi hasta el suelo. Tronco erguido; empuja con la pierna de delante para volver.',
        alternativa: 'Si pierdes el equilibrio: apóyate en una silla o haz step-ups a un escalón bajo.' },
      { id: 'puente-gluteo', nombre: 'Puente de glúteo con mancuerna', series: 3, reps: '10–12', tipo: 'aislamiento', prioridad: 3, pose: 'puente', zona: ['pierna'], grupos: ['gluteo'],
        desc: 'Mancuerna sobre la cadera. Sube apretando glúteos hasta formar una línea recta hombro-rodilla, sin arquear la lumbar.',
        alternativa: 'Sin mancuerna y con pausa de 2 s arriba.' },
      { id: 'gemelo-una', nombre: 'Gemelo a una pierna', series: 4, reps: '12–15 al fallo', tipo: 'aislamiento', prioridad: 4, pose: 'gemelo', zona: ['pierna'], grupos: ['gemelo'],
        desc: 'Una mano en la pared. Sube todo lo alto que puedas, pausa 1 s arriba y baja despacio.',
        alternativa: 'A dos piernas si cuesta mantener el equilibrio.' },
    ],
  },
  {
    id: 'd3', num: 3, nombre: 'Espalda y bíceps', cuando: 'Jueves', grupos: ['espalda', 'biceps'],
    ejercicios: [
      { id: 'remo-mesa', nombre: 'Remo a una mano apoyado en la mesa', series: 4, reps: '8–10 por lado', tipo: 'compuesto', prioridad: 1, pose: 'remo-mesa', zona: ['brazo', 'torso'], grupos: ['espalda', 'biceps'],
        desc: 'Mano en la mesa, espalda recta y casi paralela al suelo. Tira del codo hacia la cadera sin girar el tronco.',
        alternativa: 'Si la espalda está cargada: menos peso y más apoyo (rodilla sobre una silla).' },
      { id: 'pullover', nombre: 'Pullover en suelo', series: 3, reps: '10–12', tipo: 'aislamiento', prioridad: 3, pose: 'pullover', zona: ['brazo', 'torso'], grupos: ['espalda', 'pecho'],
        desc: 'Una mancuerna con las dos manos. Baja los brazos casi rectos por detrás de la cabeza y vuelve sobre el pecho.',
        alternativa: 'Si molesta el hombro: recorrido más corto y menos peso.' },
      { id: 'remo-cara', nombre: 'Remo a la cara con mancuernas', series: 3, reps: '12–15', tipo: 'compuesto', prioridad: 4, pose: 'remo-cara', zona: ['brazo', 'brazo2'], grupos: ['espalda', 'hombro'],
        desc: 'De pie y con peso ligero. Sube las mancuernas hacia la cara abriendo los codos a la altura de los hombros y junta los omóplatos.',
        alternativa: 'Pájaros apoyando la frente en la mesa.' },
      { id: 'curl-biceps', nombre: 'Curl de bíceps', series: 3, reps: '10–12 al fallo', tipo: 'aislamiento', prioridad: 2, pose: 'curl', zona: ['brazo'], grupos: ['biceps'],
        desc: 'Codos pegados al cuerpo. Sube sin balancear el tronco y baja despacio, contando 3 segundos.',
        alternativa: 'Sentado en una silla para no balancear.' },
      { id: 'curl-martillo', nombre: 'Curl martillo', series: 3, reps: '10–12', tipo: 'aislamiento', prioridad: 5, pose: 'curl', zona: ['brazo'], grupos: ['biceps'],
        desc: 'Palmas mirándose, mancuernas en vertical. Sube como si clavaras un martillo, con los codos quietos.',
        alternativa: 'Alterno, un brazo y luego el otro.' },
    ],
  },
  {
    id: 'd4', num: 4, nombre: 'Hombro y glúteo', cuando: 'Día libre o sábado', grupos: ['hombro', 'gluteo', 'gemelo'],
    ejercicios: [
      { id: 'press-hombro', nombre: 'Press de hombro de pie', series: 3, reps: '8–10', tipo: 'compuesto', prioridad: 1, pose: 'press-hombro', zona: ['brazo'], grupos: ['hombro', 'triceps'],
        desc: 'Abdomen y glúteos apretados. Empuja sobre la cabeza sin arquear la espalda. Usa un peso moderado.',
        alternativa: 'Si la lumbar se arquea: sentado en una silla con respaldo.' },
      { id: 'laterales', nombre: 'Elevaciones laterales', series: 4, reps: '12–15 al fallo', tipo: 'aislamiento', prioridad: 2, pose: 'laterales', zona: ['brazo', 'brazo2'], grupos: ['hombro'],
        desc: 'Codos ligeramente doblados. Sube hasta la altura de los hombros, como si vertieras agua, y baja controlado.',
        alternativa: 'Sentado o a un brazo con la otra mano en la pared.' },
      { id: 'pajaros', nombre: 'Pájaros apoyando la frente en la mesa', series: 3, reps: '12–15', tipo: 'aislamiento', prioridad: 4, pose: 'pajaros', zona: ['brazo'], grupos: ['hombro', 'espalda'],
        desc: 'Inclínate con la espalda recta y la frente sobre la mesa. Abre los brazos hasta la altura de los hombros.',
        alternativa: 'Con menos peso o solo con el peso de los brazos.' },
      { id: 'puente-una', nombre: 'Puente de glúteo a una pierna', series: 3, reps: '10–12 por pierna', tipo: 'aislamiento', prioridad: 3, pose: 'puente-una', zona: ['pierna'], grupos: ['gluteo'],
        desc: 'Una pierna estirada en el aire. Sube la cadera empujando con el talón de apoyo, con las caderas niveladas.',
        alternativa: 'A dos piernas si la cadera se inclina.' },
      { id: 'gemelo-pie', nombre: 'Gemelo de pie con mancuernas', series: 3, reps: '15 al fallo', tipo: 'aislamiento', prioridad: 5, pose: 'gemelo', zona: ['pierna'], grupos: ['gemelo'],
        desc: 'Mancuernas colgando a los lados. Sube a puntillas, aguanta 1 s arriba y baja despacio.',
        alternativa: 'Con la puntera sobre un escalón para más recorrido.' },
    ],
  },
];

export const GRUPOS = {
  pecho: 'Pecho', triceps: 'Tríceps', pierna: 'Pierna', gluteo: 'Glúteo', gemelo: 'Gemelo',
  espalda: 'Espalda', biceps: 'Bíceps', hombro: 'Hombro', core: 'Core',
};

// Catálogo amplio de extras amables con la espalda.
// cat: movilidad | core | mancuernas | suave. dias: días donde encaja como accesorio.
export const CATALOGO = [
  // Movilidad
  { id: 'x-rotacion', cat: 'movilidad', nombre: 'Rotación torácica', pauta: '2 × 8 por lado', pose: 'rotacion', zona: ['torso'],
    desc: 'A cuatro apoyos, mano en la nuca, abre el codo hacia el techo. La lumbar quieta; gira la parte alta de la espalda.' },
  { id: 'x-gato-vaca', cat: 'movilidad', nombre: 'Gato-vaca', pauta: '2 × 10 lentas', pose: 'cuadrupedia', zona: ['torso'],
    desc: 'Alterna espalda hundida y redondeada sin forzar el final del recorrido.' },
  { id: 'x-9090', cat: 'movilidad', nombre: '90/90 de cadera', pauta: '2 × 6 por lado', pose: 'sentado', zona: ['pierna'],
    desc: 'Sentado en el suelo con ambas rodillas a 90°. Gira las rodillas de un lado a otro con el tronco erguido; apóyate con las manos detrás si lo necesitas.' },
  { id: 'x-inclinacion-pelvica', cat: 'movilidad', nombre: 'Inclinación pélvica tumbado', pauta: '2 × 10', pose: 'tumbado', zona: ['torso'],
    desc: 'Boca arriba con rodillas dobladas. Aplana suavemente la lumbar contra el suelo y suelta. Movimiento pequeño y sin dolor.' },
  { id: 'x-flexor-cadera', cat: 'movilidad', nombre: 'Estiramiento de flexor de cadera', pauta: '2 × 30 s por lado', pose: 'zancada', zona: ['pierna2'],
    desc: 'Rodilla atrás apoyada en un cojín. Aprieta el glúteo de esa pierna y adelanta un poco la cadera sin arquear la lumbar.' },
  { id: 'x-pectoral-puerta', cat: 'movilidad', nombre: 'Estiramiento de pectoral en la puerta', pauta: '2 × 30 s', pose: 'pie', zona: ['brazo'],
    desc: 'Antebrazo en el marco de la puerta a la altura del hombro. Da un paso adelante suave hasta notar el pecho.' },
  { id: 'x-tobillo', cat: 'movilidad', nombre: 'Movilidad de tobillo en la pared', pauta: '2 × 10 por lado', pose: 'zancada', zona: ['pierna'],
    desc: 'Pie delante cerca de la pared; lleva la rodilla hacia la pared sin despegar el talón.' },
  // Core
  { id: 'x-bird-dog', cat: 'core', nombre: 'Bird-dog', pauta: '2 × 8 por lado', pose: 'birddog', zona: ['torso'],
    desc: 'Brazo y pierna contrarios, 2 s arriba, sin girar la cadera.' },
  { id: 'x-dead-bug', cat: 'core', nombre: 'Dead bug', pauta: '3 × 10 en total', pose: 'deadbug', zona: ['torso'],
    desc: 'Lumbar pegada al suelo mientras bajas brazo y pierna contrarios.' },
  { id: 'x-plancha', cat: 'core', nombre: 'Plancha', pauta: '3 × 30–45 s', pose: 'plancha', zona: ['torso'],
    desc: 'Antebrazos y cuerpo recto. Si molesta, apoya las rodillas.' },
  { id: 'x-plancha-lateral', cat: 'core', nombre: 'Plancha lateral (si te sienta bien)', pauta: '2 × 20–30 s por lado', pose: 'plancha', zona: ['torso'],
    desc: 'Sobre el antebrazo y el lateral del pie (o las rodillas). Cuerpo en línea. Si notas molestia lumbar, déjala.' },
  { id: 'x-mcgill', cat: 'core', nombre: 'Curl-up de McGill', pauta: '3 × 6 (aguanta 8 s)', pose: 'curlup', zona: ['torso'],
    desc: 'Boca arriba, una rodilla doblada, manos bajo la lumbar. Despega apenas cabeza y hombros como un bloque, sin doblar el cuello. Mejor que los abdominales clásicos.' },
  { id: 'x-plancha-mesa', cat: 'core', nombre: 'Plancha inclinada en la mesa', pauta: '3 × 30 s', pose: 'flexion', zona: ['torso'],
    desc: 'Manos o antebrazos en la mesa y cuerpo recto. Versión más suave de la plancha.' },
  { id: 'x-puente-marcha', cat: 'core', nombre: 'Puente con marcha', pauta: '2 × 8 por lado', pose: 'puente', zona: ['pierna', 'torso'],
    desc: 'Arriba en puente, levanta un pie y luego el otro sin que la cadera se caiga.' },
  // Mancuernas (accesorios seguros)
  { id: 'x-remo-apoyado', cat: 'mancuernas', nombre: 'Remo apoyado en la mesa', pauta: '3 × 10–12 por lado', pose: 'remo-mesa', zona: ['brazo'], dias: ['d3', 'd4'],
    desc: 'Espalda recta y apoyada; codo hacia la cadera. Peso moderado.' },
  { id: 'x-press-suelo', cat: 'mancuernas', nombre: 'Press en suelo ligero', pauta: '2 × 12', pose: 'press-suelo', zona: ['brazo'], dias: ['d1'],
    desc: 'Como el press de pecho en suelo, con un peso más ligero y ritmo controlado.' },
  { id: 'x-silla', cat: 'mancuernas', nombre: 'Sentarse y levantarse de una silla', pauta: '3 × 10–12', pose: 'sentadilla', zona: ['pierna'], dias: ['d2', 'd4'],
    desc: 'Alternativa a la goblet. Siéntate con control y levántate sin impulso, espalda recta. Añade una mancuerna al pecho si es fácil.' },
  { id: 'x-step-up', cat: 'mancuernas', nombre: 'Step-ups a un escalón', pauta: '2 × 10 por pierna', pose: 'zancada', zona: ['pierna'], dias: ['d2', 'd4'],
    desc: 'Sube a un escalón estable empujando con la pierna de arriba. Tronco erguido; mancuernas ligeras opcionales.' },
  { id: 'x-laterales', cat: 'mancuernas', nombre: 'Elevaciones laterales ligeras', pauta: '2 × 15', pose: 'laterales', zona: ['brazo'], dias: ['d1', 'd4'],
    desc: 'Peso ligero hasta la altura de los hombros.' },
  { id: 'x-pajaros', cat: 'mancuernas', nombre: 'Pájaros apoyados', pauta: '2 × 15', pose: 'pajaros', zona: ['brazo'], dias: ['d1', 'd3', 'd4'],
    desc: 'Frente en la mesa, espalda recta, abre los brazos.' },
  { id: 'x-farmer', cat: 'mancuernas', nombre: 'Paseo del granjero suave (farmer carry)', pauta: '3 × 30 m', pose: 'pie', zona: ['brazo', 'torso'], dias: ['d2', 'd3', 'd4'],
    desc: 'Una mancuerna moderada en cada mano, camina erguido y despacio. Cógelas del suelo flexionando las rodillas, no la espalda.' },
  { id: 'x-curl', cat: 'mancuernas', nombre: 'Curl de bíceps ligero', pauta: '2 × 12', pose: 'curl', zona: ['brazo'], dias: ['d3'],
    desc: 'Codos pegados, bajada en 3 s.' },
  { id: 'x-extension-triceps', cat: 'mancuernas', nombre: 'Extensión de tríceps tumbado a una mano', pauta: '2 × 12 por brazo', pose: 'press-frances', zona: ['brazo'], dias: ['d1'],
    desc: 'Tumbado, codo apuntando al techo, baja la mancuerna hacia el hombro contrario y estira.' },
  { id: 'x-sentadilla-pared', cat: 'mancuernas', nombre: 'Sentadilla isométrica en la pared', pauta: '3 × 20–30 s', pose: 'sentadilla', zona: ['pierna'], dias: ['d2'],
    desc: 'Espalda apoyada en la pared y rodillas a unos 90°. Lumbar neutra.' },
  // Suave / bajo impacto
  { id: 'x-marcha', cat: 'suave', nombre: 'Marcha en el sitio', pauta: '3–5 min', pose: 'caminar', zona: ['pierna'],
    desc: 'Rodillas a media altura, brazos sueltos. Para activar o para soltar al final.' },
  { id: 'x-caminar', cat: 'suave', nombre: 'Caminar', pauta: '10–20 min', pose: 'caminar', zona: ['pierna'],
    desc: 'Paseo a ritmo cómodo, mejor con la perra. Muy bueno para la espalda.' },
  { id: 'x-escaleras', cat: 'suave', nombre: 'Subir escaleras tranquilo', pauta: '5 min', pose: 'zancada', zona: ['pierna'],
    desc: 'Ritmo constante, sin correr, apoyando todo el pie.' },
];

export function todosLosEjercicios() {
  const lista = [];
  for (const d of DIAS) for (const e of d.ejercicios) lista.push({ ...e, dia: d });
  return lista;
}

export function diaPorId(id) {
  return DIAS.find((d) => d.id === id) || DIAS[0];
}
