// Arranque, navegación y acciones. Cada botón usa data-a="…" y cada formulario data-f="…".
import { E, cargar, guardarGeneral, dia, cambiarDia, actividadesDe, siguiente, porDelante, detalle, perfilNuevo, exportar, validar, restaurar, borrarTodo } from './core/estado.js';
import { clave, horaActual, aMinutos, aHora, TIPOS } from './core/fechas.js';
import { hayRiesgo } from './core/seguridad.js';
import { $, aviso, abrirHoja, cerrarHoja, ICONO, apilar, alVolver, vigilarHoja } from './core/ui.js';
import { aplicarTema } from './core/tema.js';
import { experiencia } from './core/sistema.js';
import { MINIMO } from './data/preguntas.js';
import { hojaSistema, hojaEstudio, hojaMotivacion } from './views/sistema.js';
import { vistaHoy, versiculoDe, contador } from './views/hoy.js';
import { vistaRutina, hojaDetalle, hojaLista, hojaEditar, hojaGuia } from './views/rutina.js';
import { vistaAyuda, hojaCrisis } from './views/ayuda.js';
import { vistaAjustes, vistaBienvenida } from './views/ajustes.js';
import { vistaHabitos } from './views/habitos.js';
import { vistaCuerpo } from './views/cuerpo.js';
import { accionesHabitos, formulariosHabitos } from './acciones/habitos.js';
import { accionesCuerpo, formulariosCuerpo, alCambiar, pintarFotos } from './acciones/cuerpo.js';

const TABS = { hoy: 'Hoy', rutina: 'Rutina', habitos: 'Hábitos', cuerpo: 'Cuerpo', ayuda: 'Ayuda' };
// Opciones de vista: no se guardan, solo duran mientras la app está abierta.
const ver = { periodo: 7, cuerpo: 'entrenar', diaMenu: new Date().getDay(), medida: 'brazo' };
let tab = 'hoy', fecha = clave(), hoyVisto = clave(), instalador = null, tic = null;

function pintar(arriba = false) {
  const listo = !!E.perfil;
  document.body.classList.toggle('inicio', !listo);
  $('#vista').innerHTML = !listo ? vistaBienvenida() : { hoy: vistaHoy, rutina: () => vistaRutina(fecha), habitos: () => vistaHabitos(ver), cuerpo: () => vistaCuerpo(ver), ayuda: vistaAyuda, ajustes: () => vistaAjustes(!!instalador) }[tab]();
  $('#nav').innerHTML = listo ? Object.entries(TABS).map(([t, n]) => `<button data-a="tab" data-v="${t}" ${t === tab ? 'aria-current="page"' : ''}>${ICONO[t]}<span>${n}</span></button>`).join('') : '';
  if (arriba) scrollTo(0, 0);
  pintarFotos();
  if (listo) subirNivel();
}
const ir = t => { if (t === tab) return pintar(true); tab = t; apilar({ tab: t }); pintar(true); };
// El botón «atrás» vuelve a la sección anterior. ui.js ya cerró la hoja si había una abierta.
alVolver(s => { const t = s.tab || 'hoy'; if (t !== tab && E.perfil) { tab = t; pintar(true); } });
vigilarHoja();

// Aviso al subir de nivel. El nivel visto se guarda para no repetirlo.
let nivelPrevio = null;
function subirNivel() {
  const n = experiencia().nivel;
  if (nivelPrevio == null) { nivelPrevio = Math.max(n, E.perfil.nivelVisto || 1); if (n > (E.perfil.nivelVisto || 1)) { E.perfil.nivelVisto = n; seguro(guardarGeneral('perfil')); } return; }
  if (n > nivelPrevio) { nivelPrevio = n; E.perfil.nivelVisto = n; seguro(guardarGeneral('perfil')); aviso(`Sistema: subiste al nivel ${n}.`, 'nivel'); }
}

// ---------- Texto libre: guarda y revisa señales de riesgo ----------
const avisadas = new Set();
function revisar(texto) {
  if (!hayRiesgo(texto) || avisadas.has(texto)) return false;
  avisadas.add(texto); pararReloj(); abrirHoja(hojaCrisis(), 'crisis'); return true;
}
// El día queda fijado al escribir: si pasa la medianoche, el texto no salta al día nuevo.
const borrador = {};
function escribir(el) {
  const c = el.dataset.c, b = borrador[c] ||= { k: hoyVisto };
  b.v = el.value; clearTimeout(b.t); b.t = setTimeout(() => fijar(c), 500);
  if (c === 'nota') {
    const o = $('#contador'), listo = el.value.trim().length >= MINIMO;
    if (o) { o.textContent = contador(el.value); o.classList.toggle('listo', listo); }
    // Al completar la entrada se marca sola la actividad de cierre del día, si toca.
    if (listo && !dia(b.k).hechas.cierre && actividadesDe(b.k).some(a => a.id === 'cierre')) seguro(cambiarDia(b.k, d => { d.hechas.cierre = { hora: horaActual(), corta: false }; }));
  }
}
function fijar(c) {
  const b = borrador[c]; if (!b) return; clearTimeout(b.t); delete borrador[c];
  const antes = dia(b.k)[c];
  if (antes === b.v) return;
  seguro(cambiarDia(b.k, d => { d[c] = b.v; if (c === 'objetivo' && !b.v) d.objetivoHecho = false; }));
  if (c === 'objetivo') { const o = $('[data-a="objetivo-hecho"]'); if (o) { o.disabled = !b.v; if (!b.v) o.setAttribute('aria-pressed', 'false'); } }
}
const fijarTodo = () => Object.keys(borrador).forEach(fijar);
const seguro = p => p.catch(() => aviso('No se pudo guardar. Revisa el espacio del teléfono.'));

// ---------- Rutina ----------
const cambiar = (k, fn) => { seguro(cambiarDia(k, fn)); pintar(); };
// El aviso va antes de repintar: si se sube de nivel, ese aviso lo reemplaza.
const marcar = (k, id, corta = false) => { aviso(`Misión cumplida. +${corta ? 6 : 10} XP`); cambiar(k, d => { d.hechas[id] = { hora: horaActual(), corta }; delete d.omitidas[id]; }); };
function guia() {
  pararReloj(); const a = siguiente(hoyVisto);
  if (!a) { cerrarHoja(); aviso('No queda nada más por hoy.'); return; }
  abrirHoja(hojaGuia(a, hoyVisto, porDelante(hoyVisto).length), 'guia');
}
function pararReloj() { clearInterval(tic); tic = null; }
function iniciarReloj(b) {
  if (tic) { pararReloj(); b.textContent = 'Iniciar tiempo'; return; }
  b.textContent = 'Detener'; cuenta(b.dataset.v * 60, 'Tiempo cumplido.', () => { b.textContent = 'Iniciar tiempo'; });
}
function cuenta(segundos, mensaje, alFin) {
  pararReloj();
  // Se calcula contra la hora de fin: sigue exacto aunque la pantalla se apague.
  const fin = Date.now() + segundos * 1000;
  const ver = () => { const s = Math.max(0, Math.ceil((fin - Date.now()) / 1000)), o = $('#reloj');
    if (!o) return pararReloj();
    o.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    if (!s) { pararReloj(); alFin?.(); navigator.vibrate?.([200, 100, 200]); aviso(mensaje); } };
  tic = setInterval(ver, 500); ver();
}

// ---------- Copias ----------
const fechaCopia = () => { E.perfil.ultimaCopia = new Date().toLocaleString('es-EC', { dateStyle: 'medium', timeStyle: 'short' }); return seguro(guardarGeneral('perfil')); };
async function descargar() {
  const data = await exportar(), filename = `ermitano-copia-${clave()}.json`;
  try {
    if (window.claude?.use) {
      const d = await window.claude.use('downloads');
      if (!d) throw 0;
      await d.save({ filename, data });
    } else {
      const u = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
      Object.assign(document.createElement('a'), { href: u, download: filename }).click();
      setTimeout(() => URL.revokeObjectURL(u), 1e4);
    }
    await fechaCopia(); pintar(); aviso('Copia lista. Comprueba que quedó en tus descargas.');
  } catch { aviso('No se guardó el archivo. Prueba con «Copiar texto».'); }
}
const alPortapapeles = async (t, ok) => { try { await navigator.clipboard.writeText(t); aviso(ok); return true; } catch { aviso('No se pudo copiar.'); return false; } };

const ctx = { pintar: a => pintar(a), seguro: p => seguro(p), revisar: t => revisar(t), ver, ir: t => ir(t), cuenta, pararReloj };
const ACCIONES = {
  ...accionesHabitos(ctx), ...accionesCuerpo(ctx),
  'ir-entreno': () => { ver.cuerpo = 'entrenar'; cerrarHoja(); ir('cuerpo'); },
  punto: b => { const o = document.getElementById(b.dataset.g); if (o) o.textContent = b.dataset.v; },
  tab: b => { if (b.dataset.v === 'rutina') fecha = hoyVisto; ir(b.dataset.v); },
  modo: b => cambiar(hoyVisto, d => { d.modo = b.dataset.v; }),
  animo: b => cambiar(hoyVisto, d => { d.animo = d.animo === +b.dataset.v ? null : +b.dataset.v; }),
  'objetivo-hecho': () => cambiar(hoyVisto, d => { d.objetivoHecho = !d.objetivoHecho; }),
  'ver-dia': b => { fecha = b.dataset.v; ir('rutina'); },
  dia: b => { fecha = b.dataset.v; pintar(true); },
  marcar: b => dia(fecha).hechas[b.dataset.id] ? cambiar(fecha, d => { delete d.hechas[b.dataset.id]; }) : marcar(fecha, b.dataset.id),
  detalle: b => abrirHoja(hojaDetalle(b.dataset.id, fecha)),
  hecha: b => { ACCIONES.marcar(b); cerrarHoja(); },
  corta: b => { marcar(fecha, b.dataset.id, true); cerrarHoja(); },
  omitir: b => { const i = b.dataset.id; cambiar(fecha, d => { if (d.omitidas[i]) delete d.omitidas[i]; else { d.omitidas[i] = true; delete d.hechas[i]; } }); cerrarHoja(); },
  posponer: b => { const h = $('#nueva-hora').value; if (!h) return aviso('Elige una hora.'); cambiar(fecha, d => { d.pospuestas[b.dataset.id] = h; }); cerrarHoja(); aviso(`Movida a las ${h}, solo por hoy.`); },
  'lista-editar': () => abrirHoja(hojaLista()), nueva: () => abrirHoja(hojaEditar()),
  editar: b => abrirHoja(hojaEditar(detalle(b.dataset.id))),
  quitar: b => { if (b.dataset.seguro) { E.actividades = E.actividades.filter(a => a.id !== b.dataset.id); seguro(guardarGeneral('actividades')); refrescarPlan(); cerrarHoja(); pintar(); aviso('Actividad quitada. Tu historial se conserva.'); } else { b.dataset.seguro = 1; b.textContent = 'Toca otra vez para quitarla'; } },
  guia, reloj: iniciarReloj,
  'guia-ok': b => { marcar(hoyVisto, b.dataset.id); guia(); }, 'guia-corta': b => { marcar(hoyVisto, b.dataset.id, true); guia(); },
  'guia-luego': b => {
    const i = b.dataset.id, actual = actividadesDe(hoyVisto).find(a => a.id === i).hora, m = Math.max(aMinutos(horaActual()), aMinutos(actual)) + 30;
    if (m > 1439) return aviso('Ya casi termina el día. Haz la versión corta o déjala por hoy.');
    cambiar(hoyVisto, d => { d.pospuestas[i] = aHora(m); }); guia(); aviso(`Movida a las ${aHora(m)}.`);
  },
  cerrar: cerrarHoja,
  sistema: () => abrirHoja(hojaSistema(), 'sis'), estudio: () => abrirHoja(hojaEstudio(versiculoDe(hoyVisto))), motivacion: () => abrirHoja(hojaMotivacion()),
  tema: b => { E.perfil.tema = b.dataset.v; aplicarTema(E.perfil); seguro(guardarGeneral('perfil')); pintar(); },
  letra: b => { E.perfil.letra = b.dataset.v; aplicarTema(E.perfil); seguro(guardarGeneral('perfil')); pintar(); },
  'quitar-contacto': b => { E.contactos.splice(+b.dataset.v, 1); seguro(guardarGeneral('contactos')); pintar(); },
  'copiar-mensaje': () => alPortapapeles($('#hoja').open ? $('#hoja #mensaje').textContent : $('#mensaje').textContent, 'Mensaje copiado. Envíaselo a alguien.'),
  exportar: descargar,
  copiar: async () => { if (await alPortapapeles(await exportar(), 'Copiado. Pégalo en un lugar privado.')) { await fechaCopia(); pintar(); } },
  instalar: async () => { instalador?.prompt(); await instalador?.userChoice; instalador = null; pintar(); },
  borrar: async b => { if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = 'Toca otra vez para confirmar'; return; } await borrarTodo(); aplicarTema({}); nivelPrevio = null; tab = 'hoy'; pintar(true); },
};
// Tras editar la rutina se vuelve a guardar el plan de hoy, si el día ya tiene registro.
const refrescarPlan = () => { if (E.dias[hoyVisto]) seguro(cambiarDia(hoyVisto, () => {})); };

const FORMULARIOS = {
  ...formulariosHabitos(ctx), ...formulariosCuerpo(ctx),
  bienvenida: async f => { E.perfil = perfilNuevo(f.nombre.value.trim(), f.inicio.value); if (!E.perfil.nombre) { E.perfil = null; throw Error('Escribe un nombre.'); } await Promise.all(['perfil', 'actividades', 'contactos'].map(guardarGeneral)); navigator.storage?.persist?.().catch(() => {}); ir('hoy'); },
  perfil: async f => { const n = f.nombre.value.trim(); if (!n) throw Error('Escribe un nombre.'); Object.assign(E.perfil, { nombre: n, inicio: f.inicio.value }); await guardarGeneral('perfil'); aviso('Cambios guardados.'); },
  contacto: async f => { const telefono = f.telefono.value.trim(), nombre = f.nombre.value.trim(); if (!nombre || telefono.replace(/\D/g, '').length < 7) throw Error('Revisa el nombre y el número.'); E.contactos.push({ nombre, telefono }); await guardarGeneral('contactos'); pintar(); aviso('Contacto guardado.'); },
  importar: async f => { const texto = f.archivo.files[0] ? await f.archivo.files[0].text() : f.texto.value; if (!texto.trim()) throw Error('Elige un archivo o pega el texto.'); await restaurar(validar(texto)); aplicarTema(E.perfil); nivelPrevio = null; fecha = clave(); ir('hoy'); aviso('Copia restaurada.'); },
  actividad: async f => {
    const d = new FormData(f), dias = d.getAll('dias').map(Number), modos = d.getAll('modos'), titulo = d.get('titulo').trim(), horas = {};
    for (const t in TIPOS) horas[t] = d.get('h-' + t) || null;
    if (!titulo) throw Error('Escribe un nombre.');
    if (!dias.length || !modos.length) throw Error('Elige al menos un día y una modalidad.');
    const falta = dias.map(n => ['dom', 'lv', 'mar', 'lv', 'lv', 'lv', 'sab'][n]).find(t => !horas[t]);
    if (falta) throw Error(`Falta la hora de: ${TIPOS[falta].toLowerCase()}.`);
    const previa = detalle(f.dataset.id);
    const a = { id: previa?.id || 'mia-' + Date.now().toString(36), titulo, pilar: d.get('pilar'), min: +d.get('min'), modos, dias, horas, desc: d.get('desc').trim(), pasos: d.has('pasos') ? d.get('pasos').split('\n').map(x => x.trim()).filter(Boolean) : previa?.pasos || [], corta: d.get('corta').trim() };
    if (previa) E.actividades[E.actividades.indexOf(previa)] = a; else E.actividades.push(a);
    await guardarGeneral('actividades'); refrescarPlan(); cerrarHoja(); pintar(); aviso('Rutina actualizada.');
    revisar([titulo, a.desc, ...a.pasos, a.corta].join('\n'));
  },
};

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) { fijarTodo(); ACCIONES[b.dataset.a]?.(b); }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault();
  const er = f.querySelector('.error'); er.textContent = '';
  try { await FORMULARIOS[f.dataset.f](f); } catch (x) { er.textContent = x?.message || 'No se pudo guardar.'; }
});
document.addEventListener('input', e => { if (e.target.dataset.c) escribir(e.target); });
// Al salir del campo se guarda y se revisa. La nota también se revisa al hacer una pausa larga.
document.addEventListener('focusout', e => { const c = e.target.dataset?.c; if (c) { fijar(c); revisar(e.target.value); } });
let pausa;
document.addEventListener('input', e => { if (e.target.dataset.c) { clearTimeout(pausa); pausa = setTimeout(() => revisar(e.target.value), 2500); } });
document.addEventListener('change', e => alCambiar(e.target, seguro));
$('#hoja').addEventListener('close', pararReloj);
$('#hoja').addEventListener('click', e => { if (e.target === e.currentTarget && e.currentTarget.className !== 'crisis') cerrarHoja(); });

// Cambio de día con la app abierta.
function comprobarDia() {
  const k = clave(); if (k === hoyVisto) return;
  fijarTodo(); if (fecha === hoyVisto) fecha = k; hoyVisto = k; ver.diaMenu = new Date().getDay(); if (E.perfil && !$('#hoja').open) pintar();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) fijarTodo(); else comprobarDia(); });
addEventListener('pagehide', fijarTodo);
setInterval(comprobarDia, 3e4);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalador = e; if (tab === 'ajustes' && E.perfil) pintar(); });

arrancar();
async function arrancar() {
  try { await cargar(); } catch { aviso('No se pudieron leer tus datos. Cierra la app y vuelve a abrirla.'); return; }
  aplicarTema(E.perfil || {});
  try { history.replaceState({ tab }, ''); } catch { /* sin historial */ }
  pintar();
  if ('serviceWorker' in navigator && !window.claude && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
}
