import { E, PILARES, dia, actividadesDe, detalle, resumen } from '../core/estado.js';
import { clave, sumar, fechaLarga, aMinutos, horaActual, deClave, DIAS, INICIALES, TIPOS } from '../core/fechas.js';
import { esc, ICONO } from '../core/ui.js';
import { SEMANA, ENTRENOS, REGLAS, pasosEntreno } from '../data/entrenos.js';

const FRANJAS = [['Mañana', 0, 720], ['Mediodía', 720, 900], ['Tarde', 900, 1110], ['Noche', 1110, 1440]];

export function estadoDe(d, id) {
  if (d.hechas[id]) return d.hechas[id].corta ? 'Versión corta' : 'Completada';
  if (d.omitidas[id]) return 'Hoy no';
  return d.pospuestas[id] ? 'Pospuesta' : 'Pendiente';
}
export const pasosDe = (a, k) => a.id === 'entreno' ? pasosEntreno(SEMANA[deClave(k).getDay()] || 'A') : a.pasos;

export function vistaRutina(k) {
  const hoy = clave(), d = dia(k), lista = actividadesDe(k), r = resumen(k), ahora = aMinutos(horaActual());
  const fila = a => { const est = estadoDe(d, a.id);
    return `<li class="${d.hechas[a.id] ? 'hecha' : d.omitidas[a.id] ? 'omitida' : ''}"><button class="casilla" data-a="marcar" data-id="${esc(a.id)}" aria-pressed="${!!d.hechas[a.id]}" aria-label="Marcar ${esc(a.titulo)}">${ICONO.ok}</button>
      <button class="cuerpo" data-a="detalle" data-id="${esc(a.id)}"><b>${esc(a.titulo)}</b><span>${a.hora}, ${a.min} min${est === 'Pendiente' ? '' : '. ' + est}</span></button></li>`; };
  return `<header class="cab"><h1>Rutina</h1></header>
    <div class="fecha"><button class="ico" data-a="dia" data-v="${sumar(k, -1)}" aria-label="Día anterior">${ICONO.atras}</button>
      <p><b>${k === hoy ? 'Hoy' : esc(fechaLarga(k))}</b><span>${r.hechas} de ${r.total} hechos</span></p>
      <button class="ico" data-a="dia" data-v="${sumar(k, 1)}" aria-label="Día siguiente" ${k >= hoy ? 'disabled' : ''}>${ICONO.adelante}</button></div>
    ${lista.length ? FRANJAS.map(([n, a, b]) => { const l = lista.filter(x => { const m = aMinutos(x.hora); return m >= a && m < b; });
      return l.length ? `<section class="franja"><h2>${n}${k === hoy && ahora >= a && ahora < b ? '<small>Ahora</small>' : ''}</h2><ul>${l.map(fila).join('')}</ul></section>` : ''; }).join('') : '<p class="vacio">No hay actividades para este día.</p>'}
    <div class="dos"><button class="bot sec" data-a="lista-editar">Editar rutina</button><button class="bot sec" data-a="nueva">Añadir actividad</button></div>`;
}

export function hojaDetalle(id, k) {
  const a = detalle(id), p = actividadesDe(k).find(x => x.id === id), d = dia(k);
  if (!a) return `<h2>${esc(p?.titulo)}</h2><p>Esta actividad ya no está en tu rutina, pero su registro se conserva.</p><button class="bot sec" data-a="cerrar">Cerrar</button>`;
  const entreno = id === 'entreno' ? ENTRENOS[SEMANA[deClave(k).getDay()] || 'A'] : null, pasos = pasosDe(a, k);
  return `<button class="ico cerrar" data-a="cerrar" aria-label="Cerrar">${ICONO.cerrar}</button>
    <p>${PILARES[a.pilar]}. ${p ? p.hora : ''}, ${a.min} min</p><h2>${esc(a.titulo)}${entreno ? ': ' + entreno.nombre : ''}</h2><p>${esc(a.desc)}</p>
    ${pasos.length ? `<ol>${pasos.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}
    ${entreno && k === clave() ? '<button class="bot sec" data-a="ir-entreno">Ver ejercicios y registrar series</button>' : ''}
    ${entreno ? `<h3>Reglas para progresar</h3><ul class="puntos">${REGLAS.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    ${a.corta ? `<div class="corta"><h3>Versión corta</h3><p>${esc(a.corta)}</p></div>` : ''}
    <p class="estado">Estado: <b>${estadoDe(d, id).toLowerCase()}</b></p>
    <div class="dos"><button class="bot" data-a="hecha" data-id="${esc(id)}">${d.hechas[id] ? 'Quitar marca' : 'Completada'}</button>
    <button class="bot sec" data-a="corta" data-id="${esc(id)}">Hice la corta</button></div>
    ${k === clave() ? `<h3>Cambiar solo por hoy</h3><div class="dos"><input type="time" id="nueva-hora" value="${p?.hora || ''}" aria-label="Nueva hora"><button class="bot sec" data-a="posponer" data-id="${esc(id)}">Mover</button></div>` : ''}
    <div class="dos"><button class="bot sec" data-a="omitir" data-id="${esc(id)}">${d.omitidas[id] ? 'Sí la haré' : 'Hoy no'}</button><button class="bot sec" data-a="editar" data-id="${esc(id)}">Editar siempre</button></div>`;
}

export const hojaLista = () => `<button class="ico cerrar" data-a="cerrar" aria-label="Cerrar">${ICONO.cerrar}</button><h2>Editar rutina</h2><p>Los cambios se aplican desde hoy. Tu historial no cambia.</p>
  <ul class="lista">${E.actividades.map(a => `<li><button data-a="editar" data-id="${esc(a.id)}"><b>${esc(a.titulo)}</b><span>${a.dias.length === 7 ? 'Todos los días' : a.dias.map(n => DIAS[n]).join(', ') || 'Sin días'}</span></button></li>`).join('')}</ul>
  <button class="bot sec" data-a="nueva">Añadir actividad</button>`;

export function hojaEditar(a) {
  const nueva = !a; a ||= { id: '', titulo: '', pilar: 'disciplina', min: 15, modos: ['completo'], dias: [1, 2, 3, 4, 5], horas: { lv: '18:30', mar: '19:30', sab: '19:00', dom: '10:00' }, desc: '', pasos: [], corta: '' };
  const marca = (n, v, t, on) => `<label class="chip"><input type="checkbox" name="${n}" value="${v}" ${on ? 'checked' : ''}><span>${t}</span></label>`;
  return `<button class="ico cerrar" data-a="cerrar" aria-label="Cerrar">${ICONO.cerrar}</button><h2>${nueva ? 'Nueva actividad' : 'Editar actividad'}</h2>
  <form data-f="actividad" data-id="${esc(a.id)}"><label>Nombre<input name="titulo" required maxlength="60" value="${esc(a.titulo)}"></label>
  <div class="dos"><label>Pilar<select name="pilar">${Object.entries(PILARES).map(([p, n]) => `<option value="${p}" ${p === a.pilar ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <label>Minutos<input name="min" type="number" min="1" max="480" required value="${a.min}"></label></div>
  <fieldset><legend>Días</legend><div class="chips">${[1, 2, 3, 4, 5, 6, 0].map(n => marca('dias', n, INICIALES[n], a.dias.includes(n))).join('')}</div></fieldset>
  <fieldset><legend>Hora según el día</legend><div class="horas">${Object.entries(TIPOS).map(([t, n]) => `<label>${n}<input type="time" name="h-${t}" value="${a.horas[t] || ''}"></label>`).join('')}</div></fieldset>
  <fieldset><legend>Aparece en</legend><div class="chips">${marca('modos', 'completo', 'Día completo', a.modos.includes('completo'))}${marca('modos', 'reducido', 'Reducido', a.modos.includes('reducido'))}${marca('modos', 'dificil', 'Difícil', a.modos.includes('dificil'))}</div></fieldset>
  <label>Descripción<textarea name="desc" rows="2">${esc(a.desc)}</textarea></label>
  ${a.id === 'entreno' ? '' : `<label>Instrucciones, una por línea<textarea name="pasos" rows="4">${esc(a.pasos.join('\n'))}</textarea></label>`}
  <label>Versión corta<input name="corta" value="${esc(a.corta)}"></label><p class="error" role="alert"></p>
  <button class="bot">Guardar</button>${nueva ? '' : `<button type="button" class="bot peligro" data-a="quitar" data-id="${esc(a.id)}">Quitar de mi rutina</button>`}</form>`;
}

// Modo guiado: una actividad a la vez, con temporizador.
export function hojaGuia(a, k, quedan) {
  const x = detalle(a.id);
  return `<button class="ico cerrar" data-a="cerrar" aria-label="Salir">${ICONO.cerrar}</button><p>${a.hora}. ${quedan === 1 ? 'Es la última de hoy' : `Quedan ${quedan}`}</p><h2>${esc(a.titulo)}</h2><p>${esc(x.desc)}</p>
    <ol>${pasosDe(x, k).map(p => `<li>${esc(p)}</li>`).join('')}</ol>
    <div class="reloj"><output id="reloj">${a.min}:00</output><button class="bot sec" data-a="reloj" data-v="${a.min}">Iniciar tiempo</button></div>
    <button class="bot" data-a="guia-ok" data-id="${esc(a.id)}">Hecho, siguiente</button>
    <div class="dos"><button class="bot sec" data-a="guia-corta" data-id="${esc(a.id)}">Hice la corta</button><button class="bot sec" data-a="guia-luego" data-id="${esc(a.id)}">En 30 min</button></div>
    ${x.corta ? `<p class="nota">Versión corta: ${esc(x.corta)}</p>` : ''}`;
}
