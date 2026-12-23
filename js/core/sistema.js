// El Sistema: experiencia, nivel, rango y atributos calculados a partir de lo que registras.
// Nunca se resta experiencia: una recaída registrada con honestidad también suma.
import { E, PILARES, actividadesDe, diasActivos, resumen } from './estado.js';
import { clave, sumar } from './fechas.js';
import { MINIMO } from '../data/preguntas.js';

export const ATRIBUTOS = { cuerpo: ['FUE', 'Fuerza'], mente: ['INT', 'Intelecto'], espiritu: ['FE', 'Fe'], disciplina: ['VOL', 'Voluntad'], identidad: ['IDE', 'Identidad'], proposito: ['PRO', 'Propósito'] };
export const RANGOS = [[1, 'E', 'Despertado'], [6, 'D', 'Aprendiz'], [13, 'C', 'Constante'], [23, 'B', 'Templado'], [35, 'A', 'Forjado'], [50, 'S', 'Ermitaño']];

// Experiencia para pasar del nivel n al n + 1.
const paso = n => 150 + 50 * n, pasoAtributo = n => 60 + 20 * n;
function nivelDe(xp, f) { let n = 1, resto = xp; while (resto >= f(n)) { resto -= f(n); n++; } return { nivel: n, resto, falta: f(n) }; }

export function experiencia() {
  const x = Object.fromEntries(Object.keys(PILARES).map(p => [p, 0]));
  for (const [k, d] of Object.entries(E.dias)) {
    const plan = actividadesDe(k);
    for (const [id, h] of Object.entries(d.hechas || {})) { const a = plan.find(y => y.id === id) || E.actividades.find(y => y.id === id); if (a && a.pilar in x) x[a.pilar] += h.corta ? 6 : 10; }
    x.disciplina += Object.values(d.habitos || {}).filter(Boolean).length * 5;
    x.disciplina += Object.values(d.reducir || {}).filter(v => v === 'limpio').length * 10;
    if ((d.nota || '').trim().length >= MINIMO) x.identidad += 20;
    if (d.animo != null) x.identidad += 3;
    if (d.sueno) x.cuerpo += 3;
    if (d.objetivoHecho) x.proposito += 10;
  }
  for (const r of E.registros) {
    if (r.tipo === 'impulso') x.disciplina += 15;
    else if (r.aprendi || r.siguiente) x.identidad += 8;
  }
  x.cuerpo += E.cuerpo.sesiones.length * 25 + E.cuerpo.pesos.length * 2;
  const total = Object.values(x).reduce((a, b) => a + b, 0), g = nivelDe(total, paso);
  const rango = [...RANGOS].reverse().find(([n]) => g.nivel >= n);
  return { total, ...g, rango: rango[1], titulo: rango[2], atributos: Object.fromEntries(Object.entries(x).map(([p, v]) => [p, { xp: v, ...nivelDe(v, pasoAtributo) }])) };
}

// Informe de los últimos 7 días, hecho con reglas en el teléfono. No lee el contenido de tus notas.
export function informe(hoy = clave()) {
  const dias = Array.from({ length: 7 }, (_, i) => sumar(hoy, i - 6)), activos = dias.filter(k => diasActivos().includes(k));
  const r = dias.map(resumen), media = Math.round(r.reduce((a, b) => a + b.pct, 0) / 7);
  const por = Object.keys(PILARES).map(p => { const t = r.reduce((a, b) => a + b.pilares[p].total, 0), h = r.reduce((a, b) => a + b.pilares[p].hechas, 0); return [p, t ? h / t : null]; }).filter(([, v]) => v != null).sort((a, b) => b[1] - a[1]);
  const reg = E.registros.filter(x => x.t.slice(0, 10) >= dias[0]), imp = reg.filter(x => x.tipo === 'impulso').length, rec = reg.length - imp;
  const ses = E.cuerpo.sesiones.filter(s => s.f >= dias[0]).length, sue = dias.map(k => E.dias[k]?.sueno?.h).filter(Boolean), diario = dias.filter(k => (E.dias[k]?.nota || '').trim().length >= MINIMO).length;
  const obs = [];
  if (activos.length === 0) return { media, obs: ['No hay registros esta semana. El Sistema no juzga la ausencia: empieza con una sola misión hoy.'], mision: 'Marca tres actividades de tu rutina, aunque sean las cortas.' };
  obs.push(`Estuviste activo ${activos.length} de 7 días, con un ${media}% de cumplimiento promedio.`);
  if (por.length > 1) obs.push(`Tu atributo más trabajado fue ${PILARES[por[0][0]]} (${Math.round(por[0][1] * 100)}%). El que más necesita atención es ${PILARES[por.at(-1)[0]]} (${Math.round(por.at(-1)[1] * 100)}%).`);
  if (imp || rec) obs.push(imp >= rec ? `Superaste ${imp} ${imp === 1 ? 'impulso' : 'impulsos'} y registraste ${rec} ${rec === 1 ? 'recaída' : 'recaídas'}. Registrar con honestidad es parte del progreso.` : `Registraste ${rec} ${rec === 1 ? 'recaída' : 'recaídas'}. Revisa qué tuvieron en común: ahí está la próxima estrategia.`);
  obs.push(ses ? `Entrenaste ${ses} ${ses === 1 ? 'vez' : 'veces'}.` : 'No registraste entrenamientos. Una sesión corta de 15 minutos cuenta.');
  if (sue.length) { const m = sue.reduce((a, b) => a + b) / sue.length; obs.push(`Dormiste ${String(Math.round(m * 10) / 10).replace('.', ',')} h de promedio${m < 7 ? ', menos de lo que tu cuerpo necesita para recuperarse' : ''}.`); }
  obs.push(diario ? `Escribiste ${diario} ${diario === 1 ? 'entrada completa' : 'entradas completas'} en tu diario.` : 'Esta semana no completaste ninguna entrada del diario.');
  const debil = por.at(-1)?.[0];
  const mision = sue.length && sue.reduce((a, b) => a + b) / sue.length < 7 ? 'Acuéstate a tu hora tres noches seguidas, con el celular fuera del cuarto.'
    : rec > imp ? 'Elige tu detonante más frecuente y cambia una cosa del entorno antes de que aparezca.'
    : debil === 'espiritu' ? 'Lee el estudio ampliado del versículo tres días esta semana.' : debil === 'mente' ? 'Haz dos sesiones de estudio de 25 minutos.'
    : debil === 'cuerpo' ? 'Completa dos entrenamientos, aunque sean versión corta.' : !diario ? `Escribe dos entradas de diario de al menos ${MINIMO} caracteres.` : 'Mantén lo que estás haciendo y sube una actividad del modo reducido al completo.';
  return { media, obs, mision };
}
