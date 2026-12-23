import { E, dia } from '../core/estado.js';
import { clave, deClave, fechaLarga, horaActual, INICIALES } from '../core/fechas.js';
import { habitoHecho, rango, cuentaHabito, registrosEn, frecuentes, franjaComun } from '../core/calculo.js';
import { esc, ICONO } from '../core/ui.js';
import { barras } from '../core/graficas.js';
import { DETONANTES, EMOCIONES, IDEAS } from '../data/habitos.js';

const cerrar = `<button class="ico cerrar" data-a="cerrar" aria-label="Cerrar">${ICONO.cerrar}</button>`;
const habito = id => E.habitos.find(h => h.id === id);
const nombreDe = r => habito(r.hab)?.nombre || r.nombre;
const cuando = t => `${fechaLarga(t.slice(0, 10))}, ${t.slice(11)}`;

export function vistaHabitos(v) {
  const hoy = clave(), semana = rango(hoy, 7), mas = E.habitos.filter(h => h.tipo === 'construir'), menos = E.habitos.filter(h => h.tipo === 'reducir');
  const ultima = [...E.registros].filter(r => r.tipo === 'tropiezo' && r.siguiente).sort((a, b) => a.t.localeCompare(b.t)).at(-1);
  return `<header class="cab"><h1>Hábitos</h1></header>
  <section class="accion"><h2>¿Sientes un impulso?</h2><p class="baja">Diez minutos de pausa antes de decidir.</p><button class="bot" data-a="impulso">Hacer una pausa</button><button class="enlace" data-a="registrar" data-v="tropiezo">Ya ocurrió y quiero registrarlo</button></section>
  ${ultima && ultima.t.slice(0, 10) >= rango(hoy, 7)[0] ? `<section><h2>Tu siguiente decisión</h2><blockquote class="cita">${esc(ultima.siguiente)}</blockquote></section>` : ''}
  <section><h2>Construir</h2><div class="tabla7"><div class="dias7"><span></span>${semana.map(k => `<span>${INICIALES[deClave(k).getDay()]}</span>`).join('')}</div>
    ${mas.map(h => `<div class="fila7"><button class="nom" data-a="calendario" data-id="${esc(h.id)}">${esc(h.nombre)}</button>${semana.map(k => { const ok = habitoHecho(h, k);
      return `<button class="punto7" data-a="habito" data-id="${esc(h.id)}" data-v="${k}" aria-pressed="${ok}" aria-label="${esc(h.nombre)}, ${fechaLarga(k)}"><i>${ICONO.ok}</i></button>`; }).join('')}</div>`).join('')}</div>
    <p class="nota">Lo que marcas en tu rutina aparece aquí solo. Toca un nombre para ver su mes.</p></section>
  <section><h2>Reducir</h2><ul class="lista">${menos.map(h => { const l = registrosEn(rango(hoy, 30), r => r.hab === h.id), si = l.filter(r => r.tipo === 'impulso').length, no = l.length - si;
    const lim = limpios(h, rango(hoy, 30));
    return `<li><button data-a="calendario" data-id="${esc(h.id)}"><b>${esc(h.nombre)}</b><span>${lim} ${lim === 1 ? 'día limpio' : 'días limpios'} en 30 días${l.length ? `. ${si} ${si === 1 ? 'impulso superado' : 'impulsos superados'}, ${no} ${no === 1 ? 'recaída' : 'recaídas'}` : ''}</span></button></li>`; }).join('')}</ul><p class="nota">Toca una conducta para abrir su calendario y marcar los días.</p>
    <button class="bot sec sep" data-a="editar-habitos">Editar hábitos</button></section>
  <section><h2>Estadísticas</h2>${estadisticas(v.periodo)}</section>
  <section><h2>Historial</h2>${historial()}</section>`;
}

function estadisticas(n) {
  const hoy = clave(), dias = rango(hoy, n), antes = rango(dias[0], n + 1).slice(0, -1), mas = E.habitos.filter(h => h.tipo === 'construir');
  const l = registrosEn(dias), p = registrosEn(antes), de = (x, t) => x.filter(r => r.tipo === t).length, fr = franjaComun(l), det = frecuentes(l, 'detonantes').slice(0, 4), emo = frecuentes(l, 'emociones').slice(0, 3);
  // Solo se compara con el periodo anterior si ya se usaba la app entonces.
  const compara = E.perfil.inicio <= antes[0];
  return `<div class="seg dos-seg" role="group" aria-label="Periodo">${[[7, 'Semana'], [30, 'Mes']].map(([x, t]) => `<button data-a="periodo" data-v="${x}" aria-pressed="${n === x}">${t}</button>`).join('')}</div>
    ${barras(mas.map(h => { const c = cuentaHabito(h, dias); return [h.nombre, c, `${c} ${c === 1 ? 'día' : 'días'}${compara ? `, antes ${cuentaHabito(h, antes)}` : ''}`]; }), n)}
    <div class="cifras"><p><b>${de(l, 'impulso')}</b> impulsos superados${compara ? `, antes ${de(p, 'impulso')}` : ''}</p><p><b>${de(l, 'tropiezo')}</b> recaídas${compara ? `, antes ${de(p, 'tropiezo')}` : ''}</p></div>
    ${det.length ? `<h3 class="sep">Lo que suele venir antes</h3>${barras(det)}` : ''}${emo.length ? `<h3 class="sep">Emociones más registradas</h3>${barras(emo)}` : ''}
    ${fr ? `<p class="nota">La mayoría de tus registros ocurre ${fr.texto} (${fr.n} de ${l.length}). Puede ser un buen momento para cambiar algo del entorno.</p>` : '<p class="nota">Con tres registros o más verás en qué momento del día suele pasar.</p>'}`;
}

function historial() {
  const l = [...E.registros].sort((a, b) => b.t.localeCompare(a.t));
  if (!l.length) return '<p class="vacio">Aquí verás tanto lo que superaste como lo que costó. Todo sirve para aprender.</p>';
  return `<ul class="lista">${l.slice(0, 30).map(r => `<li><button data-a="ver-registro" data-id="${esc(r.id)}"><b>${esc(nombreDe(r))}</b><span>${r.tipo === 'impulso' ? 'Impulso superado' : 'Recaída'}. ${esc(cuando(r.t))}</span></button></li>`).join('')}</ul>${l.length > 30 ? `<p class="nota">Se muestran los 30 más recientes de ${l.length}.</p>` : ''}`;
}

export function hojaRegistro(id) {
  const r = E.registros.find(x => x.id === id); if (!r) return cerrar;
  const bloque = (t, x) => x ? `<h3>${t}</h3><p class="texto">${esc(x)}</p>` : '';
  return `${cerrar}<p>${esc(cuando(r.t))}</p><h2>${esc(nombreDe(r))}</h2><p>${r.tipo === 'impulso' ? 'Impulso superado' : 'Recaída'}${r.intensidad ? `, intensidad ${esc(r.intensidad)} de 5` : ''}</p>
    ${bloque('Qué hubo antes', (r.detonantes || []).join(', '))}${bloque('Qué sentías', (r.emociones || []).join(', '))}${bloque('Qué ocurrió', r.que)}${bloque('Qué aprendiste', r.aprendi)}${bloque('Siguiente decisión', r.siguiente)}
    <button class="bot sec" data-a="registrar" data-id="${esc(id)}">Editar</button><button class="bot peligro" data-a="borrar-registro" data-id="${esc(id)}">Borrar registro</button>`;
}

export const hojaImpulso = () => `${cerrar}<h2>¿Qué está tirando de ti?</h2><p>Sentirlo no es fallar. Es una ola: sube y también baja.</p>
  <ul class="lista">${E.habitos.filter(h => h.tipo === 'reducir').map(h => `<li><button data-a="pausa" data-id="${esc(h.id)}"><b>${esc(h.nombre)}</b></button></li>`).join('')}</ul>`;

export const hojaPausa = id => { const h = habito(id); return `${cerrar}<h2>Pausa de diez minutos</h2><p>No tienes que decidir nada todavía. Haz una de estas cosas:</p>
  <ol>${(h.ideas?.length ? h.ideas : IDEAS).map(x => `<li>${esc(x)}</li>`).join('')}</ol>
  <div class="reloj"><output id="reloj">10:00</output><button class="bot sec" data-a="reloj" data-v="10">Iniciar tiempo</button></div>
  <button class="bot" data-a="registrar" data-v="impulso" data-h="${esc(id)}">Lo dejé pasar</button><button class="bot sec" data-a="registrar" data-v="tropiezo" data-h="${esc(id)}">Ocurrió</button>
  <button class="bot sec" data-a="ir-ayuda">Necesito hablar con alguien</button>`; };

const chips = (n, l, on = []) => `<div class="chips">${l.map(x => `<label class="chip"><input type="checkbox" name="${n}" value="${x}" ${on.includes(x) ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div>`;
export function hojaRegistrar({ id, tipo, hab }) {
  const r = E.registros.find(x => x.id === id) || { id: '', tipo, hab, t: `${clave()}T${horaActual()}`, intensidad: 3, detonantes: [], emociones: [] }, si = r.tipo === 'impulso';
  const op = E.habitos.filter(h => h.tipo === 'reducir' || h.id === r.hab);
  return `${cerrar}<h2>${si ? 'Lo dejaste pasar' : 'Gracias por registrarlo'}</h2><p>${si ? 'Anota qué te ayudó, para la próxima vez.' : 'Una recaída no borra tus avances. Miremos qué pasó, sin castigarte.'}</p>
  <form data-f="registro" data-id="${esc(r.id)}" data-tipo="${r.tipo}"><label>Conducta<select name="hab">${op.map(h => `<option value="${esc(h.id)}" ${h.id === r.hab ? 'selected' : ''}>${esc(h.nombre)}</option>`).join('')}</select></label>
  <label>Cuándo<input type="datetime-local" name="t" required value="${esc(r.t)}"></label>
  <fieldset><legend>Intensidad del impulso</legend><div class="chips cinco">${[1, 2, 3, 4, 5].map(n => `<label class="chip"><input type="radio" name="intensidad" value="${n}" ${+r.intensidad === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
  <fieldset><legend>Qué hubo antes</legend>${chips('detonantes', DETONANTES, r.detonantes)}</fieldset><fieldset><legend>Qué sentías</legend>${chips('emociones', EMOCIONES, r.emociones)}</fieldset>
  ${si ? `<label>Qué te ayudó<textarea name="aprendi" rows="2">${esc(r.aprendi)}</textarea></label>` : `<label>Qué ocurrió<textarea name="que" rows="2">${esc(r.que)}</textarea></label><label>Qué puedes aprender<textarea name="aprendi" rows="2">${esc(r.aprendi)}</textarea></label><label>Cuál será tu siguiente decisión<textarea name="siguiente" rows="2">${esc(r.siguiente)}</textarea></label>`}
  <p class="error" role="alert"></p><button class="bot">Guardar</button></form>`;
}

export function hojaCalendario(id, mes) {
  const h = habito(id), [a, m] = mes.split('-').map(Number), n = new Date(a, m, 0).getDate(), hueco = (new Date(a, m - 1, 1).getDay() + 6) % 7, hoy = clave();
  const pas = d => { const x = new Date(a, m - 1 + d, 1, 12); return clave(x).slice(0, 7); };
  const celda = i => { const k = `${mes}-${String(i).padStart(2, '0')}`, [c, t, s] = estadoCelda(h, k);
    return `<li class="${c} ${k === hoy ? 'hoy' : ''}"><button data-a="marcar-dia" data-id="${esc(id)}" data-v="${k}" aria-label="${i}: ${t}" ${k > hoy ? 'disabled' : ''}><span>${i}</span><em>${s}</em></button></li>`; };
  const tit = new Date(a, m - 1, 1).toLocaleDateString('es-EC', { month: 'long', year: 'numeric' });
  return `${cerrar}<h2>${esc(h.nombre)}</h2><div class="fecha"><button class="ico" data-a="mes" data-id="${esc(id)}" data-v="${pas(-1)}" aria-label="Mes anterior">${ICONO.atras}</button><p><b>${tit}</b></p><button class="ico" data-a="mes" data-id="${esc(id)}" data-v="${pas(1)}" aria-label="Mes siguiente" ${mes >= hoy.slice(0, 7) ? 'disabled' : ''}>${ICONO.adelante}</button></div>
  <div class="cal7">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><ul class="cal">${'<li class="nada"></li>'.repeat(hueco)}${Array.from({ length: n }, (_, i) => celda(i + 1)).join('')}</ul>
  <p class="nota">${h.tipo === 'construir' ? 'Toca un día para marcarlo como cumplido o quitar la marca.' : 'Toca un día para cambiarlo: limpio, recaída o sin marcar. Un día vacío es un día sin registro, no un resultado.'}</p>
  ${h.tipo === 'reducir' ? '<ul class="leyenda"><li><i class="si"></i>Día limpio o impulso superado</li><li><i class="no"></i>Recaída</li></ul>' : ''}`;
}

// Una marca manual del calendario manda sobre lo que se deduce de los registros.
export function estadoCelda(h, k) {
  if (h.tipo === 'construir') return habitoHecho(h, k) ? ['si', 'cumplido', ICONO.ok] : ['', 'sin marcar', ''];
  const m = dia(k).reducir[h.id];
  if (m === 'limpio') return ['si', 'día limpio', ICONO.ok];
  if (m === 'recaida') return ['no', 'recaída', '✕'];
  const l = E.registros.filter(r => r.hab === h.id && r.t.startsWith(k)), re = l.filter(r => r.tipo === 'tropiezo').length;
  if (re) return ['no', `${re} ${re === 1 ? 'recaída' : 'recaídas'}`, re];
  return l.length ? ['si', 'impulso superado', ICONO.ok] : ['', 'sin registro', ''];
}
export const limpios = (h, dias) => dias.filter(k => estadoCelda(h, k)[0] === 'si').length;

export const hojaHabitos = () => `${cerrar}<h2>Editar hábitos</h2><p>Quitar uno conserva su historial.</p>
  <ul class="edit">${E.habitos.map(h => `<li><p><b>${esc(h.nombre)}</b><span>${h.tipo === 'construir' ? 'Construir' : 'Reducir'}</span></p><button class="ico" data-a="quitar-habito" data-id="${esc(h.id)}" aria-label="Quitar ${esc(h.nombre)}">${ICONO.cerrar}</button></li>`).join('')}</ul>
  <form data-f="habito"><label>Nuevo hábito<input name="nombre" required maxlength="40"></label><label>Tipo<select name="tipo"><option value="construir">Quiero construirlo</option><option value="reducir">Quiero reducirlo</option></select></label><p class="error" role="alert"></p><button class="bot">Añadir</button></form>`;
