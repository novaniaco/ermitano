import { E, PILARES, MODOS, dia, resumen, siguiente, pendientes, porDelante, racha, ausencia, diasActivos, diaDelProyecto } from '../core/estado.js';
import { clave, sumar, deClave, fechaLarga, INICIALES } from '../core/fechas.js';
import { esc, ICONO } from '../core/ui.js';
import { VERSICULOS } from '../data/versiculos.js';
import { PREGUNTAS, MINIMO } from '../data/preguntas.js';
import { ARCOS } from '../data/motivacion.js';
import { ventana, fraseDe } from './sistema.js';

const saludo = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };
export const versiculoDe = k => VERSICULOS[((diaDelProyecto(k) - 1) % VERSICULOS.length + VERSICULOS.length) % VERSICULOS.length];
export const preguntaDe = n => PREGUNTAS[((n - 1) % PREGUNTAS.length + PREGUNTAS.length) % PREGUNTAS.length];
export const contador = t => { const n = (t || '').trim().length; return n >= MINIMO ? `${n} caracteres. Entrada completa.` : `${n} de ${MINIMO} caracteres para completar la entrada.`; };
export const ANIMOS = { 1: 'Muy mal', 2: 'Mal', 3: 'Regular', 4: 'Bien', 5: 'Muy bien' };

// Lámpara con seis arcos, uno por pilar. El arco crece con lo hecho y la llama se enciende con el total.
function lampara(r) {
  const R = 130, arco = (a0, a1) => {
    const p = g => { const t = (g - 90) * Math.PI / 180; return `${(160 + R * Math.cos(t)).toFixed(2)} ${(160 + R * Math.sin(t)).toFixed(2)}`; };
    return `M${p(a0)}A${R} ${R} 0 0 1 ${p(a1)}`;
  };
  const arcos = Object.keys(PILARES).map((p, i) => {
    const { total, hechas } = r.pilares[p], a0 = i * 60 + 5, a1 = a0 + 50;
    return `<path d="${arco(a0, a1)}" class="pista"/>` + (hechas ? `<path d="${arco(a0, a0 + 50 * hechas / total)}" class="lleno"/>` : '');
  }).join('');
  const luz = .16 + r.pct / 100 * .84;
  return `<svg class="lampara" viewBox="0 0 320 320" role="img" aria-label="${r.pct} por ciento de hoy completado">
    <defs><radialGradient id="halo"><stop offset="0" style="stop-color:var(--lila)" stop-opacity=".55"/><stop offset="1" style="stop-color:var(--lila)" stop-opacity="0"/></radialGradient></defs>
    <circle cx="160" cy="118" r="${70 + r.pct * .4}" fill="url(#halo)" opacity="${luz}"/>${arcos}
    <g class="farol"><path d="M146 72a14 14 0 0 1 28 0"/><path d="M142 82h36l-5-10h-26z" class="metal"/><path d="M144 82l-7 58h46l-7-58"/><path d="M132 140h56v8h-56z" class="metal"/></g>
    <path d="M160 92c11 13 15 20 15 28a15 15 0 0 1-30 0c0-8 4-15 15-28z" style="fill:var(--lila)" opacity="${luz}"/>
    <path d="M160 110c5 6 7 10 7 14a7 7 0 0 1-14 0c0-4 2-8 7-14z" fill="#fff" opacity="${luz}"/>
    <text x="160" y="205" class="pct">${r.pct}%</text><text x="160" y="232" class="sub">${r.hechas} de ${r.total} hechos</text></svg>`;
}

export function vistaHoy() {
  const k = clave(), d = dia(k), r = resumen(k), sig = siguiente(k), n = diaDelProyecto(k), atras = pendientes(k).length - porDelante(k).length, fuera = ausencia(k), v = versiculoDe(k);
  const semana = Array.from({ length: 7 }, (_, i) => sumar(k, i - 6));
  const vuelta = fuera >= 1 && r.hechas === 0 ? `<section class="vuelta"><h2>Volviste, y eso cuenta</h2>
    <p>Tus ${diasActivos().length} días anteriores siguen aquí. ${fuera >= 3 ? 'Retomemos con lo mínimo hoy y sumamos mañana.' : 'Puedes retomar con una versión más corta.'}</p>
    <button class="bot" data-a="modo" data-v="${fuera >= 3 ? 'dificil' : 'reducido'}">Empezar con un día ${fuera >= 3 ? 'mínimo' : 'reducido'}</button></section>` : '';
  return `<header class="cab"><button class="ico cerrar" data-a="tab" data-v="ajustes" aria-label="Ajustes">${ICONO.ajustes}</button><p>${esc(fechaLarga(k))}</p><h1>${saludo()}, ${esc(E.perfil.nombre)}</h1>
      <p>${n > 0 ? `Día ${n} del proyecto` : `El proyecto empieza en ${1 - n} día${n === 0 ? '' : 's'}`}</p></header>
    ${vuelta}
    ${ventana()}
    <section class="luz">${lampara(r)}
      <ul class="pilares">${Object.entries(PILARES).map(([p, nombre]) => { const x = r.pilares[p];
        return `<li><span>${nombre}</span><b>${x.total ? `${x.hechas}/${x.total}` : 'Hoy no'}</b><i><u style="width:${x.total ? x.hechas / x.total * 100 : 0}%"></u></i></li>`; }).join('')}</ul></section>
    <section class="accion">${sig ? `<p>Sigue a las ${sig.hora}</p><h2>${esc(sig.titulo)}</h2><button class="bot" data-a="guia">${r.hechas ? 'Continuar mi rutina' : 'Comenzar mi rutina'}</button>`
      : `<h2>${r.total ? 'No queda nada más por hoy' : 'No hay actividades para hoy'}</h2><p>${r.total ? 'Ahora toca descansar.' : 'Puedes añadirlas en Rutina.'}</p>`}
      ${atras ? `<button class="enlace" data-a="tab" data-v="rutina">${atras} de antes sin marcar. Si ${atras === 1 ? 'la' : 'las'} hiciste, márca${atras === 1 ? 'la' : 'las'}</button>` : ''}</section>
    <button class="bot sec sep" data-a="impulso">Siento un impulso</button>
    <section class="frase"><span>${ARCOS[fraseDe(n).arco]}</span><p>${esc(fraseDe(n).texto)}</p><button class="enlace" data-a="motivacion">Más motivación</button></section>
    <section><h2>¿Cómo viene tu día?</h2><div class="seg" role="group" aria-label="Modalidad del día">${Object.entries(MODOS).map(([m, x]) =>
      `<button data-a="modo" data-v="${m}" aria-pressed="${d.modo === m}">${x.nombre}</button>`).join('')}</div><p class="nota">${MODOS[d.modo].texto}</p></section>
    <section><h2>Objetivo principal</h2><div class="objetivo"><button class="casilla" data-a="objetivo-hecho" aria-pressed="${d.objetivoHecho}" aria-label="Marcar objetivo como cumplido" ${d.objetivo ? '' : 'disabled'}>${ICONO.ok}</button>
      <input id="objetivo" data-c="objetivo" maxlength="140" value="${esc(d.objetivo)}" placeholder="Una sola cosa importante" aria-label="Objetivo principal de hoy"></div></section>
    <section><h2>¿Cómo estás?</h2><div class="animos" role="group" aria-label="Estado de ánimo">${Object.entries(ANIMOS).map(([i, t]) =>
      `<button data-a="animo" data-v="${i}" aria-pressed="${d.animo === +i}"><svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M11.5 13v.1M20.5 13v.1M10.5 20.5q5.5 ${[0, -6, -3, 0, 3, 6][i]} 11 0"/></svg><span>${t}</span></button>`).join('')}</div>
      <label class="pregunta" for="nota"><span>Pregunta de hoy</span>${esc(preguntaDe(n))}</label>
      <textarea id="nota" data-c="nota" rows="7" placeholder="Responde la pregunta o escribe qué pasó hoy y qué necesitas">${esc(d.nota)}</textarea>
      <p class="nota contador ${(d.nota || '').trim().length >= MINIMO ? 'listo' : ''}" id="contador" aria-live="polite">${contador(d.nota)}</p><p class="nota">Se guarda solo, en este teléfono. Al llegar a ${MINIMO} caracteres cuenta como entrada completa.</p></section>
    <section><h2>Tus últimos siete días</h2><div class="semana">${semana.map(x => { const q = resumen(x), hay = !!E.dias[x];
      return `<button data-a="ver-dia" data-v="${x}" aria-label="${fechaLarga(x)}: ${hay ? q.pct + ' por ciento' : 'sin registro'}"><b>${hay ? q.pct : '–'}</b><i><u style="height:${hay ? q.pct : 0}%"></u></i><span>${INICIALES[deClave(x).getDay()]}</span></button>`; }).join('')}</div>
      <div class="cifras"><p><b>${racha(k)}</b> ${racha(k) === 1 ? "día" : "días"} de constancia</p><p><b>${diasActivos().length}</b> ${diasActivos().length === 1 ? "día" : "días"} con registro en total</p></div>
      <p class="nota">Un día sin registro no corta tu constancia, y el total nunca baja por fallar.</p></section>
    <section class="verso"><h2>${v.ref}</h2><blockquote>${esc(v.texto)}</blockquote><p>${esc(v.contexto)}</p><button class="bot sec" data-a="estudio">Leer el estudio completo</button><p class="nota">Reina-Valera 1909. Las notas son de la app.</p></section>`;
}
