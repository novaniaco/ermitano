import { E } from '../core/estado.js';
import { persistente } from '../core/db.js';
import { clave } from '../core/fechas.js';
import { esc } from '../core/ui.js';
import { TEMAS, LETRAS } from '../core/tema.js';
import { LOGO } from '../core/logo.js';

export const vistaBienvenida = () => `<div class="bienvenida">${LOGO}
  <h1>Proyecto Ermitaño 2027</h1><p>No estoy huyendo de mi pasado. Estoy aprendiendo a construir mi futuro.</p>
  <form data-f="bienvenida"><label>¿Cómo quieres que te llame?<input name="nombre" required maxlength="30" autocomplete="given-name"></label><label>Primer día del proyecto<input name="inicio" type="date" required value="${clave()}"></label><p class="error" role="alert"></p><button class="bot">Empezar</button></form>
  <details><summary>Ya tengo una copia de seguridad</summary>${formCopia}</details></div>`;

const formCopia = `<form data-f="importar"><label>Elegir archivo<input type="file" name="archivo" accept=".json,application/json"></label><label>O pegar el texto<textarea name="texto" rows="3"></textarea></label><p class="error" role="alert"></p><button class="bot sec">Restaurar copia</button></form>`;

export const vistaAjustes = instalable => `<header class="cab"><h1>Ajustes</h1></header>
  ${persistente ? '' : '<p class="alerta">Este navegador no permite guardar datos. Al cerrar perderás lo que registres: usa Chrome en modo normal.</p>'}
  <section><h2>Tu proyecto</h2><form data-f="perfil"><label>Nombre<input name="nombre" required maxlength="30" value="${esc(E.perfil.nombre)}"></label><label>Primer día<input name="inicio" type="date" required value="${E.perfil.inicio}"></label><p class="error" role="alert"></p><button class="bot sec">Guardar cambios</button></form></section>
  ${instalable ? '<section><h2>Instalar</h2><p>Ponla en tu pantalla de inicio y ábrela sin conexión.</p><button class="bot" data-a="instalar">Instalar en este teléfono</button></section>' : ''}
  <section><h2>Mentor IA</h2><p>Tu asistente para aprender, programar, hacer tareas y corregirte. Funciona con Ollama en tu PC o con tu clave de la API de Claude.</p><a class="bot sep" href="https://novaniaco.github.io/ermitano/asistente/" target="_blank" rel="noopener">Abrir Mentor</a><p class="nota">Se abre en tu página de GitHub. Dentro de la versión de prueba de Claude no puede conectarse a Ollama.</p></section>
  <section><h2>Apariencia</h2><h3 class="sep">Color</h3><div class="temas" role="group" aria-label="Color de la app">${Object.entries(TEMAS).map(([t, [n, c]]) => `<button data-a="tema" data-v="${t}" aria-pressed="${(E.perfil.tema || 'violeta') === t}"><i style="background:${c}"></i><span>${n}</span></button>`).join('')}</div>
    <h3 class="sep">Tipografía</h3><div class="letras" role="group" aria-label="Tipografía">${Object.entries(LETRAS).map(([t, [n, f]]) => `<button data-a="letra" data-v="${t}" aria-pressed="${(E.perfil.letra || 'grotesk') === t}" style="font-family:${f},system-ui"><b>${n}</b><span>Disciplina sin autodestrucción</span></button>`).join('')}</div></section>
  <section><h2>Copia de seguridad</h2><p>Tus datos están solo en este navegador. Si lo borras o cambias de teléfono, se pierden. Guarda una copia cada semana.</p>
    <p class="nota">${E.perfil.ultimaCopia ? 'Última copia: ' + esc(E.perfil.ultimaCopia) : 'Todavía no has hecho ninguna copia.'}</p>
    <div class="dos"><button class="bot" data-a="exportar">Guardar archivo</button><button class="bot sec" data-a="copiar">Copiar texto</button></div>
    <p class="nota">La copia incluye tus notas, hábitos y medidas sin cifrar. Las fotos no se incluyen. Guárdala en un lugar privado.</p>
    <details><summary>Restaurar una copia</summary><p>Reemplaza lo que hay ahora en la app.</p>${formCopia}</details></section>
  <section><h2>Privacidad</h2><p>No hay cuenta, servidor ni publicidad. Quien desbloquee tu teléfono sí puede abrir la app; el bloqueo con PIN y cifrado llega en la fase 8.</p></section>
  <section><h2>Borrar todo</h2><details><summary>Quiero borrar mis datos</summary><p>Se borran registros, notas, medidas, fotos, contactos y cambios de rutina. No se puede deshacer sin una copia.</p><button class="bot peligro" data-a="borrar">Borrar definitivamente</button></details></section>`;
