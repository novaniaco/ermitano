import { E, PILARES } from '../core/estado.js';
import { clave } from '../core/fechas.js';
import { experiencia, informe, ATRIBUTOS, RANGOS } from '../core/sistema.js';
import { esc, ICONO } from '../core/ui.js';
import { ESTUDIO } from '../data/estudio.js';
import { FRASES, ARCOS } from '../data/motivacion.js';

const cerrar = `<button class="ico cerrar" data-a="cerrar" aria-label="Cerrar">${ICONO.cerrar}</button>`;
const pct = x => Math.round(x.resto / x.falta * 100);

// Ventana de estado en la pantalla Hoy.
export function ventana() {
  const s = experiencia();
  return `<section class="sistema" aria-label="Estado del Sistema"><div class="sis-cab"><span>Sistema</span><button class="enlace" data-a="sistema">Ver estado</button></div>
    <div class="sis-nivel"><p class="rango">${s.rango}</p><div><b>Nivel ${s.nivel}</b><span>${s.titulo}</span></div></div>
    <div class="sis-barra" role="progressbar" aria-valuenow="${pct(s)}" aria-valuemin="0" aria-valuemax="100" aria-label="Experiencia hacia el nivel ${s.nivel + 1}"><u style="width:${pct(s)}%"></u></div>
    <p class="sis-xp">${s.resto} / ${s.falta} XP para el nivel ${s.nivel + 1}</p>
    <ul class="sis-atr">${Object.entries(ATRIBUTOS).map(([p, [a, n]]) => `<li title="${n}"><span>${a}</span><b>${s.atributos[p].nivel}</b></li>`).join('')}</ul></section>`;
}

export function hojaSistema() {
  const s = experiencia(), inf = informe(clave());
  return `${cerrar}<p>Ventana de estado</p><h2>Nivel ${s.nivel} · Rango ${s.rango}</h2><p>${s.titulo}. Llevas ${s.total.toLocaleString('es-EC')} XP en total.</p>
    <h3>Atributos</h3><ul class="atr-lista">${Object.entries(ATRIBUTOS).map(([p, [a, n]]) => { const x = s.atributos[p];
      return `<li><p><b>${a}</b> ${n} <span>Nv. ${x.nivel}</span></p><i><u style="width:${pct(x)}%"></u></i><small>${PILARES[p]}: ${x.resto} / ${x.falta} XP</small></li>`; }).join('')}</ul>
    <h3>Informe de la semana</h3><ul class="puntos">${inf.obs.map(o => `<li>${esc(o)}</li>`).join('')}</ul>
    <div class="mision"><span>Misión sugerida</span><p>${esc(inf.mision)}</p></div>
    <p class="nota">El informe lo calcula tu teléfono con tus registros. No lee lo que escribes en el diario y no te compara con nadie.</p>
    <h3>Cómo se gana experiencia</h3><ul class="puntos"><li>Actividad de la rutina: 10 XP, o 6 en versión corta.</li><li>Entrenamiento registrado: 25 XP.</li><li>Impulso superado: 15 XP. Día limpio: 10 XP.</li><li>Diario de 300 caracteres o más: 20 XP.</li><li>Recaída registrada con lo aprendido: 8 XP, porque la honestidad también te hace avanzar.</li></ul>
    <p class="nota">El Sistema nunca resta experiencia.</p>
    <h3>Rangos</h3><ul class="rangos">${RANGOS.map(([n, r, t]) => `<li ${r === s.rango ? 'class="ahora"' : ''}><b>${r}</b><span>${t}</span><small>desde nivel ${n}</small></li>`).join('')}</ul>`;
}

export const estudioDe = ref => ESTUDIO.find(e => e.ref === ref);
export function hojaEstudio(v) {
  const e = estudioDe(v.ref);
  return `${cerrar}<p>Estudio del día</p><h2>${esc(v.ref)}</h2><blockquote class="cita">${esc(v.texto)}</blockquote>
    <h3>Lee el contexto</h3><p>${esc(e.pasaje)}. Leerlo completo ayuda a no sacar el versículo de su lugar.</p>
    <h3>Contexto</h3><p>${esc(e.contexto)}</p><h3>Qué significa</h3><p>${esc(e.significado)}</p><h3>Para hoy</h3><p>${esc(e.aplicacion)}</p>
    <h3>Para meditar</h3><ol>${e.preguntas.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
    <p class="nota">Texto bíblico: Reina-Valera 1909. Las explicaciones son de la app y pueden conversarse con alguien de tu iglesia.</p>`;
}

export const fraseDe = n => FRASES[((n - 1) % FRASES.length + FRASES.length) % FRASES.length];
export const hojaMotivacion = () => `${cerrar}<p>Motivación</p><h2>Tu arco</h2><p>Frases originales de la app, con el espíritu de los arcos de entrenamiento.</p>
  ${Object.entries(ARCOS).map(([k, t]) => `<h3>${t}</h3><ul class="frases">${FRASES.filter(f => f.arco === k).map(f => `<li>${esc(f.texto)}</li>`).join('')}</ul>`).join('')}`;
