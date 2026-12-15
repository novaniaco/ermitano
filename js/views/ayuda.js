import { E } from '../core/estado.js';
import { esc, ICONO } from '../core/ui.js';

const internacional = t => { const n = t.replace(/\D/g, ''); return n.length === 10 && n[0] === '0' ? '593' + n.slice(1) : n; };
const lineas = `<a class="linea" href="tel:911"><b>911</b><span>Emergencia o peligro inmediato</span></a>
  <a class="linea" href="tel:171"><b>171</b><span>Opción 6: apoyo psicológico gratuito del Ministerio de Salud. Si no contestan, llama al 911</span></a>`;
const personas = editar => E.contactos.length ? `<ul class="contactos">${E.contactos.map((c, i) => `<li><p><b>${esc(c.nombre)}</b><span>${esc(c.telefono)}</span></p>
  <a class="bot sec" href="tel:${esc(c.telefono.replace(/[^\d+]/g, ''))}">Llamar</a><a class="bot sec" href="https://wa.me/${internacional(c.telefono)}" target="_blank" rel="noopener">WhatsApp</a>${editar ? `<button class="ico" data-a="quitar-contacto" data-v="${i}" aria-label="Quitar a ${esc(c.nombre)}">${ICONO.cerrar}</button>` : ''}</li>`).join('')}</ul>`
  : '<p class="vacio">Todavía no hay nadie aquí. Añade a un familiar, un amigo o alguien de tu iglesia.</p>';
const MENSAJE = 'Hola. Estoy pasando por un momento difícil y no quiero estar solo con esto. ¿Puedes hablar conmigo o venir?';
const pedir = `<blockquote id="mensaje">${MENSAJE}</blockquote><button class="bot sec" data-a="copiar-mensaje">Copiar mensaje</button>`;

export const vistaAyuda = () => `<header class="cab"><h1>Ayuda</h1><p>Esta app te acompaña, pero no reemplaza a las personas ni a un profesional.</p></header>
  <section><h2>Si estás en peligro o piensas en morir</h2><p>Llama ahora y pide a alguien que se quede contigo.</p>${lineas}</section>
  <section><h2>Mis personas de confianza</h2>${personas(true)}
    <form data-f="contacto"><label>Nombre<input name="nombre" required maxlength="40" autocomplete="off"></label><label>Teléfono<input name="telefono" type="tel" required maxlength="20" autocomplete="off" placeholder="09…"></label><p class="error" role="alert"></p><button class="bot">Guardar contacto</button></form></section>
  <section><h2>Si no sabes cómo pedirlo</h2>${pedir}</section>
  <section><h2>Señales para buscar apoyo pronto</h2><ul class="puntos"><li>Pensar que sería mejor no estar, o en hacerte daño.</li><li>Dos semanas o más de tristeza casi todos los días.</li><li>Dejar de comer, dormir muy mal o no poder trabajar o estudiar.</li><li>Alejarte de todos, o sentir que eres una carga.</li><li>Beber o consumir algo para no sentir.</li></ul></section>
  <section><h2>Cómo encontrar a un profesional</h2><ul class="puntos"><li>En el 171 puedes pedir cita para psicología en un centro de salud público.</li><li>Pregunta en tu instituto por Bienestar Estudiantil.</li><li>Si es por videollamada o teléfono, no necesitas viajar. Pregunta por teleconsulta.</li></ul></section>`;

export const hojaCrisis = () => `<h2>Paremos un momento</h2><p>Lo que escribiste me hace pensar que puedes estar sufriendo mucho. La rutina puede esperar. Tú no tienes que pasar por esto solo.</p>
  <p><b>Si piensas en morir o en hacerte daño, llama ahora.</b> Aléjate de cualquier cosa con la que podrías lastimarte y ve donde haya alguien.</p>${lineas}
  <h3>Llama a alguien de confianza</h3>${personas(false)}<h3>Puedes enviar esto</h3>${pedir}
  <button class="bot sec" data-a="cerrar">Volver a la app</button><p class="nota">Lo que escribiste quedó guardado solo en tu teléfono. La app no avisa a nadie por ti.</p>`;
