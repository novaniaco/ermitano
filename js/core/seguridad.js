// Detección de señales de riesgo en cualquier texto libre. Se ejecuta en el teléfono; nada se envía.
// Prefiere avisar de más: un falso positivo cuesta un toque, un falso negativo puede costar mucho.
// Es una ayuda, no una evaluación: no reconoce todas las formas de expresar un riesgo.
const limpiar = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zñ\s]/g, ' ').replace(/\s+/g, ' ');

const SENALES = [
  /\b(quiero|quisiera|deseo|prefiero|preferiria|ganas de) (morir|morirme|matarme|estar muerto|desaparecer|no despertar|no existir|irme con dios)\b/,
  /\b(me|yo) (quiero|quisiera) (morir|matar|suicidar|ir con (dios|el senor)|quitar la vida)\b/,
  /\bojala (me muera|me muriera|no despierte|no despertara|estuviera muerto)\b/,
  // «no quiero seguir» avisa siempre, salvo que siga una actividad concreta («seguir usando TikTok»).
  /\bno (quiero|puedo|aguanto|deseo) (mas )?seguir(?! (el ritmo|(?!viviendo|sufriendo|luchando|existiendo|intentando)\w+(ando|iendo|yendo)\b))\b/,
  /\bno (quiero|deseo) (mas )?(vivir|despertar|existir|estar vivo|estar aqui)\b/, /\bno (puedo|aguanto) (mas )?(vivir|(con )?(esta|la|mi) vida)\b/,
  /\b(dios|senor|jesus|el) (ya )?me lleve\b/, /\bme lleve (ya )?(dios|el senor)\b/, /\bllevame (ya )?(dios|senor|contigo)\b/,
  /\b(suicid\w*|matarme|me mato|me voy a matar|quitarme la vida|acabar con (todo|mi vida)|terminar con mi vida)\b/,
  /\b(hacerme dano|lastimarme|cortarme|autolesion\w*)\b/,
  /\b(no vale la pena (vivir|seguir)|no tengo razones para vivir|mejor (si )?no (existiera|hubiera nacido)|(estarian|estaran) mejor sin mi)\b/,
];
export const hayRiesgo = texto => { const t = limpiar(texto || ''); return SENALES.some(r => r.test(t)); };
