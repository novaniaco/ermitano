// Cálculos de hábitos y cuerpo. Sin HTML.
import { E, dia } from './estado.js';
import { clave, sumar, diasEntre } from './fechas.js';
import { EJERCICIOS } from '../data/ejercicios.js';

// ---------- Hábitos ----------
export function habitoHecho(h, k) {
  const d = dia(k);
  if (h.id in d.habitos) return d.habitos[h.id];
  // «todas» mira las que tocaban ese día: un día corto también puede cumplirse entero.
  const v = h.vinculos.filter(i => !d.plan || d.plan.some(a => a.id === i));
  if (!v.length) return false;
  return h.modo === 'todas' ? v.every(i => d.hechas[i]) : v.some(i => d.hechas[i]);
}
export const rango = (hasta, n) => Array.from({ length: n }, (_, i) => sumar(hasta, i - n + 1));
export const cuentaHabito = (h, dias) => dias.filter(k => habitoHecho(h, k)).length;
export const registrosEn = (dias, f = () => true) => E.registros.filter(r => r.t.slice(0, 10) >= dias[0] && r.t.slice(0, 10) <= dias.at(-1) && f(r));
export const frecuentes = (l, campo) => { const n = {}; for (const r of l) for (const x of r[campo] || []) n[x] = (n[x] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1]); };
export function franjaComun(l) {
  if (l.length < 3) return null;
  const n = [0, 0, 0, 0]; for (const r of l) n[Math.floor(+r.t.slice(11, 13) / 6)]++;
  const i = n.indexOf(Math.max(...n)); return { texto: ['de madrugada', 'por la mañana', 'por la tarde', 'por la noche'][i], n: n[i] };
}

// ---------- Cuerpo ----------
export const ultimo = l => [...l].sort((a, b) => a.f.localeCompare(b.f)).at(-1);

// Objetivo del día a partir del último registro del mismo ejercicio y variante.
export function objetivoDe(id) {
  const e = EJERCICIOS[id], nivel = E.cuerpo.niveles[id] ?? 1, paso = e.unidad === 's' ? 5 : 1;
  const previas = E.cuerpo.sesiones.filter(s => s.ej[id]?.reps.length && s.ej[id].nivel === nivel).sort((a, b) => a.f.localeCompare(b.f));
  const u = previas.at(-1)?.ej[id], r = { nivel, meta: e.rango[0], previa: u?.reps, cambio: null };
  if (!u) return r;
  const peor = Math.min(...u.reps), cumplio = peor >= u.meta && u.reps.length >= 2;
  r.meta = Math.min(e.rango[1], Math.max(e.rango[0], cumplio ? u.meta + paso : u.meta));
  const antes = previas.at(-2)?.ej[id];
  if (cumplio && u.meta >= e.rango[1] && antes && Math.min(...antes.reps) >= e.rango[1] && nivel < 2) r.cambio = 'subir';
  if (peor < e.rango[0] * .7 && nivel > 0) r.cambio = 'bajar';
  return r;
}

// Punto de partida: Mifflin-St Jeor para hombre × 1,8 (trabajo físico) + 250 kcal. Se corrige con la balanza.
export function necesidades() {
  const p = ultimo(E.cuerpo.pesos)?.v, t = ultimo(E.cuerpo.tallas)?.v, edad = E.cuerpo.edad;
  if (!p || !t || !edad) return null;
  const kcal = (10 * p + 6.25 * t - 5 * edad + 5) * 1.8 + 250, r50 = x => Math.round(x / 50) * 50;
  return { kcal: [r50(kcal - 100), r50(kcal + 100)], prot: [Math.round(p * 1.6 / 5) * 5, Math.round(p * 2 / 5) * 5] };
}
// Ritmo en kg por semana con los registros de los últimos 35 días. Exige dos semanas de distancia.
export function ritmo() {
  const l = E.cuerpo.pesos.filter(p => p.f >= sumar(clave(), -35)).sort((a, b) => a.f.localeCompare(b.f));
  if (l.length < 2) return null;
  const n = diasEntre(l[0].f, l.at(-1).f); return n < 14 ? null : (l.at(-1).v - l[0].v) / n * 7;
}
