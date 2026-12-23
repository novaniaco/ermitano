// Utilidades de interfaz compartidas.
export const $ = s => document.querySelector(s);
// Todo texto que escribe el usuario pasa por aquí antes de entrar al HTML.
export const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const trazo = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONO = {
  hoy: trazo('<path d="M9 5a3 3 0 0 1 6 0M8 8h8l1.5 10h-11zM6 21h12M12 11.5c1.6 1.6 1.6 3.6 0 4-1.6-.4-1.6-2.4 0-4z"/>'),
  rutina: trazo('<path d="M10 6h10M10 12h10M10 18h10M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>'),
  ayuda: trazo('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.5 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>'),
  habitos: trazo('<path d="M12 21a8 8 0 0 1-8-8c0-3 2-5 3-7 1 2 2 2.5 3 2.5C10 6 11 4 13.5 3c0 4 6.5 5 6.5 10a8 8 0 0 1-8 8z"/><path d="M9 14.5l2.2 2.2 4-4"/>'),
  cuerpo: trazo('<path d="M3 10v4M6.5 7v10M17.5 7v10M21 10v4M6.5 12h11"/>'),
  ajustes: trazo('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  ok: trazo('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  atras: trazo('<path d="M15 5l-7 7 7 7"/>'), adelante: trazo('<path d="M9 5l7 7-7 7"/>'),
  cerrar: trazo('<path d="M6 6l12 12M18 6L6 18"/>'),
};

let reloj;
export function aviso(t, tipo = '') {
  const a = $('#aviso'); a.textContent = t; a.className = 'ver ' + tipo;
  clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('ver'), tipo ? 4500 : 3200);
}

// ---------- Historial: el botón «atrás» del teléfono cierra la hoja abierta o vuelve a la sección anterior.
// history.back() es asíncrono: mientras espera, las entradas nuevas se guardan en cola.
let pendiente = false;
const cola = [];
export function apilar(estado) {
  try { if (pendiente) cola.push(estado); else history.pushState(estado, ''); } catch { /* el marco no permite historial */ }
}
function retroceder() {
  try { if (history.state?.hoja && !pendiente) { pendiente = true; history.back(); } } catch { /* sin historial */ }
}
export function alVolver(fn) {
  addEventListener('popstate', e => {
    const h = $('#hoja');
    if (pendiente) { pendiente = false; for (const s of cola.splice(0)) if (!s.hoja || h.open) history.pushState(s, ''); return; }
    const s = e.state || {};
    if (h.open) h.close();
    else if (s.hoja) history.replaceState({ ...s, hoja: false }, '');
    fn(s);
  });
}

// Hoja inferior única (elemento <dialog>): una a la vez.
export function abrirHoja(html, clase = '') {
  const h = $('#hoja'); h.className = clase; h.innerHTML = html;
  if (!h.open) { h.showModal(); apilar({ ...(history.state || {}), hoja: true }); }
  h.scrollTop = 0;
}
export const cerrarHoja = () => { const h = $('#hoja'); if (h.open) { h.close(); retroceder(); } };
// Si la hoja se cierra por otra vía (gesto del sistema, tecla Esc), también se limpia el historial.
export const vigilarHoja = () => $('#hoja').addEventListener('close', retroceder);
