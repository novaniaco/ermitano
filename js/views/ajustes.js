import { E } from '../core/estado.js';
import { persistente } from '../core/db.js';
import { clave } from '../core/fechas.js';
import { esc } from '../core/ui.js';

export const vistaBienvenida = () => `<div class="bienvenida"><svg viewBox="0 0 120 150" width="120" height="150" aria-hidden="true"><circle cx="60" cy="72" r="58" fill="#8d6bff" opacity=".16"/><g fill="none" stroke="#b9a3ff" stroke-width="3" stroke-linejoin="round"><path d="M44 28a16 16 0 0 1 32 0"/><path d="M34 42h52l-8-14H42z" fill="#2a2342"/><path d="M38 42l-8 70h60l-8-70"/><path d="M24 112h72v12H24z" fill="#2a2342"/></g><path d="M60 54c15 17 20 26 20 36a20 20 0 0 1-40 0c0-10 5-19 20-36z" fill="#cdb9ff"/><path d="M60 76c7 8 9 13 9 18a9 9 0 0 1-18 0c0-5 2-10 9-18z" fill="#fff"/></svg>
  <h1>Proyecto Ermitaño 2027</h1><p>No estoy huyendo de mi pasado. Estoy aprendiendo a construir mi futuro.</p>
  <form data-f="bienvenida"><label>¿Cómo quieres que te llame?<input name="nombre" required maxlength="30" autocomplete="given-name"></label><label>Primer día del proyecto<input name="inicio" type="date" required value="${clave()}"></label><p class="error" role="alert"></p><button class="bot">Empezar</button></form>
  <details><summary>Ya tengo una copia de seguridad</summary>${formCopia}</details></div>`;

const formCopia = `<form data-f="importar"><label>Elegir archivo<input type="file" name="archivo" accept=".json,application/json"></label><label>O pegar el texto<textarea name="texto" rows="3"></textarea></label><p class="error" role="alert"></p><button class="bot sec">Restaurar copia</button></form>`;

export const vistaAjustes = instalable => `<header class="cab"><h1>Ajustes</h1></header>
  ${persistente ? '' : '<p class="alerta">Este navegador no permite guardar datos. Al cerrar perderás lo que registres: usa Chrome en modo normal.</p>'}
  <section><h2>Tu proyecto</h2><form data-f="perfil"><label>Nombre<input name="nombre" required maxlength="30" value="${esc(E.perfil.nombre)}"></label><label>Primer día<input name="inicio" type="date" required value="${E.perfil.inicio}"></label><p class="error" role="alert"></p><button class="bot sec">Guardar cambios</button></form></section>
  ${instalable ? '<section><h2>Instalar</h2><p>Ponla en tu pantalla de inicio y ábrela sin conexión.</p><button class="bot" data-a="instalar">Instalar en este teléfono</button></section>' : ''}
  <section><h2>Copia de seguridad</h2><p>Tus datos están solo en este navegador. Si lo borras o cambias de teléfono, se pierden. Guarda una copia cada semana.</p>
    <p class="nota">${E.perfil.ultimaCopia ? 'Última copia: ' + esc(E.perfil.ultimaCopia) : 'Todavía no has hecho ninguna copia.'}</p>
    <div class="dos"><button class="bot" data-a="exportar">Guardar archivo</button><button class="bot sec" data-a="copiar">Copiar texto</button></div>
    <p class="nota">La copia incluye tus notas, hábitos y medidas sin cifrar. Las fotos no se incluyen. Guárdala en un lugar privado.</p>
    <details><summary>Restaurar una copia</summary><p>Reemplaza lo que hay ahora en la app.</p>${formCopia}</details></section>
  <section><h2>Privacidad</h2><p>No hay cuenta, servidor ni publicidad. Quien desbloquee tu teléfono sí puede abrir la app; el bloqueo con PIN y cifrado llega en la fase 8.</p></section>
  <section><h2>Borrar todo</h2><details><summary>Quiero borrar mis datos</summary><p>Se borran registros, notas, medidas, fotos, contactos y cambios de rutina. No se puede deshacer sin una copia.</p><button class="bot peligro" data-a="borrar">Borrar definitivamente</button></details></section>`;
