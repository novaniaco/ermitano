// Cada pose: cabeza [x,y], líneas del cuerpo y, si hace falta, un objeto. El suelo está en y = 98.
const mochila = (x, y) => `<rect x="${x}" y="${y}" width="18" height="16" rx="4" class="obj"/>`;
const rama = (x, y) => `<circle cx="${x}" cy="${y}" r="6" class="obj"/>`;
const pie = [[80, 96], [80, 74], [80, 52], [80, 28]];
const P = (t, c, l, o = '') => ({ t, c, l, o });

// unidad: 'rep' o 's'. variantes: más fácil, normal, más difícil.
export const EJERCICIOS = {
  flexion: { nombre: 'Flexiones', zona: 'Pecho, hombros y tríceps', series: 3, rango: [6, 12], unidad: 'rep', descanso: 90, variantes: ['Con rodillas apoyadas', 'En el suelo', 'Pies elevados en un escalón'],
    tecnica: 'Manos un poco más abiertas que los hombros. Baja en 2 segundos con el cuerpo recto y sube empujando el suelo.', errores: 'Hundir la cadera, abrir los codos en cruz o bajar solo la cabeza.',
    poses: [P('Arriba', [127, 46], [[[28, 94], [74, 72], [114, 55]], [[114, 55], [116, 76], [116, 96]]]), P('Abajo', [127, 75], [[[28, 94], [72, 86], [114, 80]], [[114, 80], [96, 72], [112, 96]]])] },
  inclinada: { nombre: 'Flexiones con manos elevadas', zona: 'Pecho y tríceps', series: 3, rango: [8, 15], unidad: 'rep', descanso: 90, variantes: ['Manos en la pared', 'Manos en una banca firme', 'Manos en un escalón bajo'],
    tecnica: 'Comprueba que el apoyo no se mueva. Lleva el pecho al borde y mantén el abdomen firme.', errores: 'Usar una silla que resbala o doblar la cadera.',
    poses: [P('Arriba', [109, 25], [[[28, 96], [66, 62], [98, 36]], [[98, 36], [110, 53], [118, 70]]], '<rect x="108" y="71" width="42" height="27" rx="3" class="obj"/>'), P('Abajo', [121, 45], [[[28, 96], [70, 74], [108, 54]], [[108, 54], [92, 52], [116, 70]]], '<rect x="108" y="71" width="42" height="27" rx="3" class="obj"/>')] },
  pica: { nombre: 'Flexiones pica', zona: 'Hombros', series: 2, rango: [5, 10], unidad: 'rep', descanso: 90, variantes: ['Recorrido corto', 'Cadera alta', 'Pies elevados'],
    tecnica: 'Forma una V invertida. Baja la cabeza un poco por delante de las manos y empuja hacia arriba.', errores: 'Convertirla en una flexión normal o apoyar peso en la cabeza.',
    poses: [P('Arriba', [106, 74], [[[40, 96], [56, 66], [72, 34], [96, 60]], [[96, 60], [110, 78], [122, 96]]]), P('Abajo', [118, 85], [[[40, 96], [58, 68], [76, 40], [104, 74]], [[104, 74], [94, 88], [122, 96]]])] },
  remo: { nombre: 'Remo con mochila', zona: 'Espalda y bíceps', series: 3, rango: [8, 15], unidad: 'rep', descanso: 90, variantes: ['Mochila de 3 a 5 kg', 'Mochila de 5 a 8 kg', 'Mochila de 8 a 12 kg'],
    tecnica: 'Cadera atrás, rodillas algo dobladas y espalda plana. Lleva los codos hacia la cadera, pausa un segundo y baja lento.', errores: 'Redondear la espalda o subir con impulso.',
    poses: [P('Abajo', [107, 35], [[[60, 96], [68, 76], [54, 56], [94, 43]], [[94, 43], [95, 62], [95, 78]]], mochila(86, 78)), P('Arriba', [107, 35], [[[60, 96], [68, 76], [54, 56], [94, 43]], [[94, 43], [74, 34], [82, 56]]], mochila(74, 56))] },
  remorama: { nombre: 'Remo bajo una rama', zona: 'Espalda y bíceps', series: 3, rango: [5, 12], unidad: 'rep', descanso: 90, variantes: ['Cuerpo casi de pie', 'Cuerpo inclinado', 'Cuerpo casi horizontal'],
    tecnica: 'Usa una rama viva, seca y más gruesa que tu antebrazo, a la altura de tu cintura o pecho, sobre suelo despejado. Cuélgate primero con los pies apoyados para probarla.', errores: 'Usar ramas secas, mojadas, con grietas o que crujen. Si dudas de la rama, haz el remo con mochila.',
    poses: [P('Abajo', [106, 60], [[[24, 96], [62, 84], [96, 70]], [[96, 70], [106, 50], [116, 30]]], rama(116, 28)), P('Arriba', [101, 33], [[[24, 96], [60, 70], [94, 46]], [[94, 46], [98, 66], [115, 32]]], rama(116, 28))] },
  negativa: { nombre: 'Dominada negativa', zona: 'Espalda y bíceps', series: 3, rango: [2, 5], unidad: 'rep', descanso: 120, variantes: ['Con un pie ayudando', 'Baja en 3 segundos', 'Baja en 6 segundos'],
    tecnica: 'Para más adelante, cuando hagas 12 remos bajo la rama. Sube con ayuda de un banco y baja muy lento. Tus pies deben quedar cerca del suelo.', errores: 'Saltar, dejarse caer o usar una rama alta. Si no hay apoyo seguro, no la hagas.',
    poses: [P('Empieza arriba', [80, 14], [[[72, 84], [84, 70], [80, 52], [80, 28]], [[80, 28], [94, 36], [92, 18]]], rama(93, 16)), P('Baja lento', [76, 30], [[[70, 97], [84, 84], [80, 66], [80, 43]], [[80, 43], [88, 30], [92, 18]]], rama(93, 16))] },
  sentadilla: { nombre: 'Sentadilla lenta', zona: 'Piernas y glúteos', series: 3, rango: [8, 15], unidad: 'rep', descanso: 90, variantes: ['Hasta tocar una silla', 'Sin peso, bajando en 3 s', 'Con mochila al pecho'],
    tecnica: 'Pies al ancho de los hombros. Baja la cadera atrás y abajo, con los talones apoyados y las rodillas hacia las puntas.', errores: 'Levantar los talones o dejar que las rodillas se junten.',
    poses: [P('Arriba', [80, 14], [pie, [[80, 28], [83, 42], [82, 55]]]), P('Abajo', [91, 33], [[[80, 96], [98, 78], [66, 70], [83, 46]], [[83, 46], [99, 49], [115, 48]]])] },
  zancada: { nombre: 'Zancada hacia atrás', zona: 'Piernas y equilibrio', series: 2, rango: [6, 12], unidad: 'rep', descanso: 75, porLado: true, variantes: ['Agarrado a la pared', 'Sin apoyo', 'Con mochila'],
    tecnica: 'Da un paso atrás y baja recto. La rodilla de atrás casi toca el suelo. Empuja con el talón de adelante.', errores: 'Inclinar el tronco o dar un paso demasiado corto.',
    poses: [P('De pie', [80, 14], [pie, [[80, 28], [83, 42], [82, 55]]]), P('Abajo', [80, 25], [[[104, 96], [104, 72], [80, 66], [80, 39]], [[80, 66], [66, 90], [44, 95]], [[80, 39], [90, 52], [82, 64]]])] },
  puente: { nombre: 'Puente de glúteos', zona: 'Glúteos y espalda baja', series: 2, rango: [10, 20], unidad: 'rep', descanso: 60, variantes: ['Recorrido corto', 'Dos piernas', 'Una pierna'],
    tecnica: 'Boca arriba, pies cerca de la cadera. Sube apretando glúteos hasta alinear rodillas, cadera y hombros.', errores: 'Arquear la espalda baja o empujar con el cuello.',
    poses: [P('Abajo', [28, 88], [[[42, 92], [74, 93], [98, 68], [106, 96]]]), P('Arriba', [28, 88], [[[42, 92], [76, 74], [101, 64], [106, 96]]])] },
  plancha: { nombre: 'Plancha', zona: 'Abdomen', series: 3, rango: [20, 45], unidad: 's', descanso: 45, variantes: ['Rodillas apoyadas', 'Sobre los pies', 'Levantando un pie'],
    tecnica: 'Codos bajo los hombros. Aprieta abdomen y glúteos, y respira sin parar.', errores: 'Hundir la cadera, subirla demasiado o aguantar el aire.',
    poses: [P('Así', [125, 62], [[[28, 94], [72, 81], [112, 70]], [[112, 70], [112, 95], [132, 95]]]), P('Evita hundirte', [125, 60], [[[28, 94], [72, 94], [112, 70]], [[112, 70], [112, 95], [132, 95]]])] },
  lateral: { nombre: 'Plancha lateral', zona: 'Abdomen lateral', series: 2, rango: [15, 40], unidad: 's', descanso: 45, porLado: true, variantes: ['Rodillas apoyadas', 'Sobre los pies', 'Levantando la pierna'],
    tecnica: 'Codo bajo el hombro y cadera arriba, en línea recta de pies a cabeza.', errores: 'Dejar caer la cadera o girar el pecho al suelo.',
    poses: [P('Empieza', [121, 59], [[[30, 94], [74, 93], [110, 69]], [[110, 69], [112, 95], [132, 95]]]), P('Sube la cadera', [124, 56], [[[30, 94], [74, 79], [112, 66]], [[112, 66], [112, 95], [132, 95]], [[112, 66], [108, 34]]])] },
  curl: { nombre: 'Curl con mochila', zona: 'Bíceps', series: 2, rango: [8, 15], unidad: 'rep', descanso: 60, variantes: ['De 3 a 5 kg', 'De 5 a 8 kg', 'De 8 a 12 kg'],
    tecnica: 'Agarra el asa con las dos manos. Codos pegados al cuerpo, sube sin balancearte y baja lento.', errores: 'Echar la espalda atrás o mover los codos.',
    poses: [P('Abajo', [80, 14], [pie, [[80, 28], [83, 46], [94, 60]]], mochila(87, 60)), P('Arriba', [80, 14], [pie, [[80, 28], [83, 46], [101, 36]]], mochila(95, 20))] },
  perro: { nombre: 'Brazo y pierna contrarios', zona: 'Espalda baja y abdomen', series: 2, rango: [6, 12], unidad: 'rep', descanso: 45, porLado: true, variantes: ['Solo la pierna', 'Brazo y pierna', 'Con pausa de 3 s'],
    tecnica: 'En cuatro apoyos, estira un brazo y la pierna contraria sin mover la cadera.', errores: 'Girar la cadera o arquear la espalda.',
    poses: [P('Inicio', [114, 54], [[[40, 95], [62, 95], [62, 62], [100, 62], [100, 96]]]), P('Estira', [113, 50], [[[40, 95], [62, 95], [62, 62], [100, 62], [100, 96]], [[62, 62], [22, 58]], [[100, 62], [140, 56]]])] },
};
export const MOVILIDAD = [
  { nombre: 'Gato y vaca', dosis: '10 repeticiones lentas', poses: [P('Redondea', [116, 70], [[[40, 95], [62, 95], [62, 64], [81, 50], [102, 62], [102, 96]]]), P('Extiende', [116, 50], [[[40, 95], [62, 95], [62, 60], [81, 72], [102, 60], [102, 96]]])] },
  { nombre: 'Flexor de cadera', dosis: '30 s por lado', poses: [P('Cadera adelante, pecho alto', [82, 24], [[[106, 96], [106, 72], [82, 66], [82, 38]], [[82, 66], [64, 93], [42, 95]], [[82, 38], [92, 52], [104, 68]]])] },
  { nombre: 'Pecho en el marco de la puerta', dosis: '30 s por lado', poses: [P('Gira el cuerpo, sin dolor', [80, 14], [pie, [[80, 28], [102, 30], [103, 10]]], '<path d="M109 4v94" class="obj marco"/>')] },
  { nombre: 'Postura del niño', dosis: '60 s respirando lento', poses: [P('Cadera hacia los talones', [104, 88], [[[44, 96], [78, 96], [50, 78], [92, 86], [138, 95]]])] },
];
