// Estado de la app y todas las reglas de cálculo. Las vistas solo leen y llaman a estas funciones.
import * as db from './db.js';
import { clave, sumar, diasEntre, tipoDeDia, deClave, aMinutos, horaActual } from './fechas.js';
import { RUTINA_INICIAL } from '../data/rutina.js';
import { HABITOS_INICIALES } from '../data/habitos.js';

export const PILARES = {
  cuerpo: 'Cuerpo', mente: 'Mente', espiritu: 'Espíritu',
  disciplina: 'Disciplina', identidad: 'Identidad', proposito: 'Propósito',
};
export const MODOS = {
  completo: { nombre: 'Completo', texto: 'Tu rutina habitual.' },
  reducido: { nombre: 'Reducido', texto: 'Lo esencial, para cuando hay poco tiempo.' },
  dificil: { nombre: 'Difícil', texto: 'El mínimo para cuidarte. Hoy esto es suficiente.' },
};

const VACIO = { perfil: null, actividades: [], contactos: [], habitos: HABITOS_INICIALES, registros: [],
  cuerpo: { edad: null, pesos: [], tallas: [], medidas: [], sesiones: [], niveles: {}, metas: [], borrador: null },
  comida: { presupuesto: null, precios: {}, listos: {} } };
const GENERALES = Object.keys(VACIO);
// Actividades añadidas en versiones posteriores: llegan una sola vez a quien ya usaba la app.
const RUTINA_VERSION = 2, NUEVAS = { 2: ['empleo'] };
function ponerAlDia() {
  const v = E.perfil?.rutina || 1;
  if (!E.perfil || v >= RUTINA_VERSION) return false;
  for (let n = v + 1; n <= RUTINA_VERSION; n++) for (const id of NUEVAS[n]) if (!detalle(id)) E.actividades.push(structuredClone(RUTINA_INICIAL.find(a => a.id === id)));
  E.perfil.rutina = RUTINA_VERSION; return true;
}
export const perfilNuevo = (nombre, inicio) => ({ nombre, inicio, rutina: RUTINA_VERSION });
export const E = { ...structuredClone(VACIO), dias: {} };

const copia = x => structuredClone(x);

export async function cargar() {
  await db.abrir();
  const g = await db.todo('general');
  Object.assign(E, copia(VACIO), { actividades: copia(RUTINA_INICIAL) }, g);
  E.cuerpo = { ...copia(VACIO.cuerpo), ...g.cuerpo }; E.comida = { ...copia(VACIO.comida), ...g.comida };
  E.dias = await db.todo('dias');
  if (ponerAlDia()) await Promise.all([guardarGeneral('actividades'), guardarGeneral('perfil')]);
}
export const guardarGeneral = k => db.guardar('general', k, copia(E[k]));

// ---------- Días ----------
export function dia(k = clave()) {
  return { modo: 'completo', hechas: {}, pospuestas: {}, omitidas: {}, objetivo: '', objetivoHecho: false, animo: null, nota: '', habitos: {}, reducir: {}, agua: 0, sueno: null, ...E.dias[k] };
}

// Actividades que tocan en una fecha, ordenadas por hora.
// Los días pasados usan la lista que se guardó entonces: editar la rutina no reescribe la historia.
export function actividadesDe(k) {
  const d = dia(k), n = deClave(k).getDay(), tipo = tipoDeDia(k);
  if (k < clave() && d.plan) return d.plan;
  return E.actividades
    .filter(a => a.dias.includes(n) && a.horas[tipo] && a.modos.includes(d.modo))
    .map(a => ({ id: a.id, titulo: a.titulo, pilar: a.pilar, min: a.min, hora: d.pospuestas[a.id] || a.horas[tipo] }))
    .sort((x, y) => x.hora.localeCompare(y.hora));
}
export const detalle = id => E.actividades.find(a => a.id === id);

let cola = Promise.resolve();
export function cambiarDia(k, fn) {
  const d = copia(dia(k));
  const plan = actividadesDe(k);
  fn(d);
  E.dias[k] = d;
  d.plan = k < clave() ? plan : actividadesDe(k);
  // Los guardados van en fila para que dos toques rápidos no se pisen.
  const foto = copia(d);
  cola = cola.catch(() => {}).then(() => db.guardar('dias', k, foto));
  return cola;
}

export function resumen(k) {
  const d = dia(k), lista = actividadesDe(k).filter(a => !d.omitidas[a.id]);
  const hechas = lista.filter(a => d.hechas[a.id]).length;
  const pilares = {};
  for (const p in PILARES) {
    const l = lista.filter(a => a.pilar === p);
    pilares[p] = { total: l.length, hechas: l.filter(a => d.hechas[a.id]).length };
  }
  return { total: lista.length, hechas, pct: lista.length ? Math.round(hechas / lista.length * 100) : 0, pilares };
}

// Lo que queda de hoy: si abres la app por la noche, no te devuelve a la mañana.
export const pendientes = k => { const d = dia(k); return actividadesDe(k).filter(a => !d.hechas[a.id] && !d.omitidas[a.id]); };
export const porDelante = k => { const ahora = aMinutos(horaActual()) - 45; return pendientes(k).filter(a => aMinutos(a.hora) + a.min >= ahora); };
export const siguiente = k => porDelante(k)[0];

// ---------- Constancia ----------
export const diaActivo = k => { const d = E.dias[k]; return (!!d && (Object.keys(d.hechas).length > 0 || d.animo != null || d.objetivoHecho || Object.values(d.habitos || {}).some(Boolean) || Object.keys(d.reducir || {}).length > 0 || !!d.sueno || !!(d.nota || '').trim())) || E.registros.some(r => r.t.startsWith(k)); };
export const diasActivos = () => [...new Set([...Object.keys(E.dias), ...E.registros.map(r => r.t.slice(0, 10))])].filter(diaActivo).sort();

// La racha perdona un día suelto. Solo termina tras dos días seguidos sin registro.
export function racha(hoy = clave()) {
  let k = diaActivo(hoy) ? hoy : sumar(hoy, -1), n = 0, huecos = 0;
  while (huecos < 2) {
    if (diaActivo(k)) { n++; huecos = 0; } else huecos++;
    k = sumar(k, -1);
  }
  return n;
}
// Días completos sin registro antes de hoy (0 si nunca empezó o si ya hay algo hoy).
export function ausencia(hoy = clave()) {
  if (diaActivo(hoy)) return 0;
  const previos = diasActivos().filter(k => k < hoy);
  return previos.length ? diasEntre(previos.at(-1), hoy) - 1 : 0;
}
export const diaDelProyecto = k => diasEntre(E.perfil.inicio, k) + 1;

// ---------- Copias de seguridad ----------
export async function exportar() {
  await cola.catch(() => {});
  return JSON.stringify({ app: 'ermitano-2027', version: 2, creado: new Date().toString(),
    general: Object.fromEntries(GENERALES.map(k => [k, E[k]])), dias: E.dias }, null, 1);
}

const esObjeto = x => !!x && typeof x === 'object' && !Array.isArray(x);
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
export function validar(texto) {
  let c;
  try { c = JSON.parse(texto); } catch { throw Error('Ese texto no es una copia válida.'); }
  const g = c?.general;
  const actOk = a => esObjeto(a) && typeof a.id === 'string' && typeof a.titulo === 'string' && a.pilar in PILARES &&
    Array.isArray(a.dias) && Array.isArray(a.modos) && Array.isArray(a.pasos) && esObjeto(a.horas) &&
    Object.values(a.horas).every(h => !h || HORA.test(h));
  const diaOk = ([k, d]) => /^\d{4}-\d\d-\d\d$/.test(k) && esObjeto(d) && d.modo in MODOS && esObjeto(d.hechas) &&
    esObjeto(d.pospuestas) && esObjeto(d.omitidas) && (d.habitos === undefined || esObjeto(d.habitos)) && (d.reducir === undefined || esObjeto(d.reducir)) && (!d.plan || Array.isArray(d.plan));
  if (c?.app !== 'ermitano-2027' || !esObjeto(g) || !esObjeto(g.perfil) || !/^\d{4}-\d\d-\d\d$/.test(g.perfil.inicio) ||
    !Array.isArray(g.actividades) || !g.actividades.every(actOk) || !Array.isArray(g.contactos) ||
    !esObjeto(c.dias) || !Object.entries(c.dias).every(diaOk)) throw Error('Esa copia no es de esta app o está incompleta.');
  // Estas partes no existían en las copias de la versión 1.
  const FECHA = /^\d{4}-\d\d-\d\d$/, medida = x => esObjeto(x) && FECHA.test(x.f), serie = x => medida(x) && typeof x.v === 'number';
  const { habitos: hb, registros: rg, cuerpo: cu, comida: co } = g;
  if ((hb && !(Array.isArray(hb) && hb.every(h => esObjeto(h) && typeof h.id === 'string' && Array.isArray(h.vinculos)))) ||
    (rg && !(Array.isArray(rg) && rg.every(r => esObjeto(r) && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(r.t) && ['impulso', 'tropiezo'].includes(r.tipo)))) ||
    (cu && !(esObjeto(cu) && cu.pesos?.every(serie) && cu.tallas?.every(serie) && cu.medidas?.every(medida) && cu.sesiones?.every(s => medida(s) && esObjeto(s.ej)) && Array.isArray(cu.metas) && esObjeto(cu.niveles))) ||
    (co && !(esObjeto(co) && esObjeto(co.precios) && esObjeto(co.listos)))) throw Error('Esa copia está dañada.');
  return c;
}
export async function restaurar(c) {
  // Solo se guardan las partes conocidas.
  const g = { ...copia(VACIO), ...Object.fromEntries(GENERALES.filter(k => c.general[k] != null).map(k => [k, copia(c.general[k])])) };
  await db.reemplazar({ general: g, dias: c.dias });
  Object.assign(E, copia(g), { dias: copia(c.dias) });
  if (ponerAlDia()) await Promise.all([guardarGeneral('actividades'), guardarGeneral('perfil')]);
}
export async function borrarTodo() {
  await db.reemplazar({ general: {}, dias: {}, fotos: {} });
  Object.assign(E, copia(VACIO), { actividades: copia(RUTINA_INICIAL), dias: {} });
}
