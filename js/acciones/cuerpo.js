import { E, guardarGeneral, cambiarDia, dia, actividadesDe } from '../core/estado.js';
import * as db from '../core/db.js';
import { clave, horaActual, fechaLarga } from '../core/fechas.js';
import { objetivoDe } from '../core/calculo.js';
import { $, esc, ICONO, abrirHoja, cerrarHoja, aviso } from '../core/ui.js';
import { ENTRENOS } from '../data/entrenos.js';
import { EJERCICIOS } from '../data/ejercicios.js';
import * as V from '../views/cuerpo.js';

const poner = (l, x) => { const i = l.findIndex(y => y.f === x.f); if (i < 0) l.push(x); else l[i] = { ...l[i], ...x }; };
const numero = (x, a, b, t) => { const v = parseFloat(String(x).replace(',', '.')); if (!(v >= a && v <= b)) throw Error(`Revisa ${t}: debe estar entre ${a} y ${b}.`); return v; };
const fechaOk = f => { if (!f || f > clave()) throw Error('Elige una fecha que no sea futura.'); return f; };

export async function pintarFotos() {
  const c = $('#fotos'); if (!c) return;
  const t = await db.todo('fotos').catch(() => ({}));
  if (!c.isConnected) return;
  c.innerHTML = Object.entries(t).sort(([a], [b]) => a.localeCompare(b)).filter(([, s]) => /^data:image\/jpeg;base64,[\w+/=]+$/.test(s)).map(([f, s]) => `<figure><img src="${s}" alt="Foto del ${fechaLarga(f)}"><figcaption>${esc(f.split('-').reverse().join('/'))}<button class="ico" data-a="borrar-foto" data-id="${esc(f)}" aria-label="Borrar foto">${ICONO.cerrar}</button></figcaption></figure>`).join('');
}
// Se reduce a 900 px y JPEG para no llenar el teléfono. También elimina la ubicación de la foto.
async function reducir(archivo) {
  const u = URL.createObjectURL(archivo);
  try { const i = new Image(); i.src = u; await i.decode(); const e = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * e; c.height = i.height * e; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8); }
  catch { throw Error('No se pudo leer esa imagen.'); } finally { URL.revokeObjectURL(u); }
}

export const accionesCuerpo = ({ pintar, seguro, ver, cuenta, pararReloj }) => {
  const guardar = () => seguro(guardarGeneral('cuerpo')), comida = () => { seguro(guardarGeneral('comida')); $('#total').innerHTML = V.totalCompras(); };
  const marcarRutina = (k, id, on) => seguro(cambiarDia(k, d => { if (on) { d.hechas[id] = { hora: horaActual(), corta: !!on.corta }; delete d.omitidas[id]; } else delete d.hechas[id]; }));
  return {
    apartado: b => { ver.cuerpo = b.dataset.v; pintar(true); },
    ejercicio: b => abrirHoja(V.hojaEjercicio(b.dataset.id)),
    nivel: b => { E.cuerpo.niveles[b.dataset.id] = +b.dataset.v; guardar(); abrirHoja(V.hojaEjercicio(b.dataset.id)); pintar(); },
    empezar: b => {
      const corta = !!b.dataset.c, p = ENTRENOS[b.dataset.v], ej = {};
      for (const i of corta ? p.corta : p.lista) { const o = objetivoDe(i); ej[i] = { nivel: o.nivel, meta: o.meta, series: Array(corta ? 2 : EJERCICIOS[i].series).fill(null) }; }
      E.cuerpo.borrador = { f: clave(), plan: b.dataset.v, corta, ej }; guardar(); pintar(); abrirHoja(V.hojaSesion(), 'guia');
    },
    sesion: () => abrirHoja(V.hojaSesion(), 'guia'),
    descanso: b => cuenta(+b.dataset.v, 'Descanso terminado.'),
    tecnica: b => { const t = $('#t-' + b.dataset.id); t.hidden = !t.hidden; },
    'terminar-sesion': () => {
      const b = E.cuerpo.borrador, ej = {};
      for (const [i, x] of Object.entries(b.ej)) { const reps = x.series.filter(r => r > 0); if (reps.length) ej[i] = { nivel: x.nivel, meta: x.meta, reps }; }
      if (!Object.keys(ej).length) return aviso('Anota al menos una serie.');
      pararReloj(); const s = { f: b.f, plan: b.plan, corta: b.corta, ej }, i = E.cuerpo.sesiones.findIndex(x => x.f === b.f);
      if (i < 0) E.cuerpo.sesiones.push(s); else E.cuerpo.sesiones[i] = s;
      E.cuerpo.borrador = null; guardar(); marcarRutina(b.f, 'entreno', { corta: b.corta }); cerrarHoja(); pintar(); aviso('Sesión guardada. Ahora come y descansa.');
    },
    'descartar-sesion': b => { if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = 'Toca otra vez para descartar'; return; } E.cuerpo.borrador = null; pararReloj(); guardar(); cerrarHoja(); pintar(); },
    dolor: () => abrirHoja(V.hojaDolor()),
    descansar: () => { if (actividadesDe(clave()).some(a => a.id === 'entreno')) seguro(cambiarDia(clave(), d => { d.omitidas.entreno = true; delete d.hechas.entreno; })); cerrarHoja(); pintar(); aviso('Descansar también es parte del plan.'); },
    agua: b => { seguro(cambiarDia(clave(), d => { d.agua = Math.max(0, (d.agua || 0) + +b.dataset.v); })); pintar(); },
    'dia-menu': b => { ver.diaMenu = +b.dataset.v; pintar(); },
    comida: b => { const i = b.dataset.id; marcarRutina(clave(), i, dia().hechas[i] ? null : {}); pintar(); },
    comprado: b => { const i = b.dataset.id; E.comida.listos[i] = !E.comida.listos[i]; comida(); },
    'nueva-lista': () => { E.comida.listos = {}; comida(); aviso('Lista lista. Conservé los precios.'); },
    medir: b => abrirHoja(V.hojaMedir(b.dataset.v)), medida: b => { ver.medida = b.dataset.v; pintar(); },
    'borrar-medida': b => { const t = b.dataset.v, c = t === 'peso' ? 'pesos' : 'tallas'; E.cuerpo[c] = E.cuerpo[c].filter(x => x.f !== b.dataset.id); guardar(); abrirHoja(V.hojaMedir(t)); pintar(); },
    meta: b => { const m = E.cuerpo.metas[+b.dataset.v]; m.ok = !m.ok; guardar(); pintar(); }, 'quitar-meta': b => { E.cuerpo.metas.splice(+b.dataset.v, 1); guardar(); pintar(); },
    'borrar-foto': b => { if (!b.dataset.seguro) { b.dataset.seguro = 1; b.classList.add('rojo'); aviso('Toca otra vez para borrar la foto.'); return; } seguro(db.quitar('fotos', b.dataset.id).then(pintarFotos)); },
  };
};
export const formulariosCuerpo = ({ pintar, revisar }) => {
  const listo = async t => { await guardarGeneral('cuerpo'); cerrarHoja(); pintar(); aviso(t); };
  return {
    datos: async f => { E.cuerpo.edad = numero(f.edad.value, 18, 90, 'la edad'); poner(E.cuerpo.pesos, { f: clave(), v: numero(f.peso.value, 30, 200, 'el peso') }); poner(E.cuerpo.tallas, { f: clave(), v: numero(f.talla.value, 120, 220, 'la talla') }); await listo('Listo. Ya tienes tu punto de partida.'); },
    peso: async f => { poner(E.cuerpo.pesos, { f: fechaOk(f.f.value), v: numero(f.v.value, 30, 200, 'el peso') }); await listo('Peso guardado.'); },
    talla: async f => { poner(E.cuerpo.tallas, { f: fechaOk(f.f.value), v: numero(f.v.value, 120, 220, 'la estatura') }); await listo('Estatura guardada.'); },
    medidas: async f => { const x = { f: fechaOk(f.f.value) }; for (const i in V.MEDIDAS) if (f[i].value) x[i] = numero(f[i].value, 10, 200, V.MEDIDAS[i].toLowerCase()); if (Object.keys(x).length < 2) throw Error('Anota al menos una medida.'); poner(E.cuerpo.medidas, x); await listo('Medidas guardadas.'); },
    sueno: async f => { const k = fechaOk(f.f.value), h = numero(f.h.value, 0, 16, 'las horas'), c = +f.c.value; await cambiarDia(k, d => { d.sueno = { h, c }; }); cerrarHoja(); pintar(); aviso('Sueño guardado.'); },
    foto: async f => { await db.guardar('fotos', fechaOk(f.f.value), await reducir(f.foto.files[0])); cerrarHoja(); pintar(); aviso('Foto guardada en tu teléfono.'); },
    presupuesto: async f => { E.comida.presupuesto = f.p.value ? numero(f.p.value, 0, 1000, 'el presupuesto') : null; await guardarGeneral('comida'); pintar(); },
    meta: async f => { const t = f.t.value.trim(); if (!t) throw Error('Escribe un objetivo.'); E.cuerpo.metas.push({ t, ok: false }); await guardarGeneral('cuerpo'); pintar(); revisar(t); },
  };
};
// Campos que se guardan mientras escribes: series y precios.
export function alCambiar(el, seguro) {
  if (el.dataset.serie) { const v = parseInt(el.value, 10); E.cuerpo.borrador.ej[el.dataset.id].series[+el.dataset.serie] = v >= 0 && v <= 300 ? v : null; seguro(guardarGeneral('cuerpo')); }
  if (el.dataset.precio) { const v = parseFloat(el.value); if (v >= 0 && v < 1000) E.comida.precios[el.dataset.precio] = v; else delete E.comida.precios[el.dataset.precio]; seguro(guardarGeneral('comida')); $('#total').innerHTML = V.totalCompras(); }
}
