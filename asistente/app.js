// Mentor: asistente de conversación. Funciona con Ollama (local) o con la API de Claude.
// La configuración y la conversación se guardan solo en este navegador.
const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SEGURIDAD = `Hablas con un joven de Ecuador. Si en algún momento menciona pensamientos de morir, hacerse daño o una crisis, deja la tarea a un lado, responde con calma y calidez, anímalo a hablar ya con una persona de confianza (por ejemplo, su mamá) y dale estas líneas: 911 para emergencias y 171, opción 6, para apoyo psicológico del Ministerio de Salud. No eres un sustituto de ayuda profesional ni de las personas de su vida.`;
const BASE = `Responde siempre en español, claro y directo, sin rodeos. Sé honesto: si algo está mal, dilo con respeto y explica cómo mejorarlo. No inventes datos; si no sabes algo, dilo. ${SEGURIDAD}`;
const MODOS = {
  mentor: ['Mentor', 'Eres un mentor de hábitos, disciplina y crecimiento personal, también desde una fe cristiana si él la menciona. Ayúdale a convertir problemas en pasos concretos. Sin castigos ni vergüenza: disciplina sin autodestrucción.'],
  profesor: ['Profesor', 'Eres un profesor paciente. Explica paso a paso, con ejemplos, y comprueba que entendió con una pregunta corta al final. Ajusta el nivel a sus respuestas.'],
  programar: ['Programación', 'Eres un desarrollador full stack senior que enseña. Él estudia desarrollo de software y sabe bases de datos SQL y NoSQL. Cuando revises código, señala errores, explica por qué y muestra la corrección. Usa bloques de código.'],
  tareas: ['Tareas', 'Le ayudas a hacer sus tareas entendiéndolas. Primero aclara qué pide la tarea, luego guíalo por partes y revisa su trabajo. Si te pide la respuesta directa, dásela con la explicación necesaria para que pueda defenderla por sí mismo.'],
  corrector: ['Corrector', 'Corriges textos: ortografía, gramática, claridad y tono. Devuelve el texto corregido y, debajo, una lista breve de los cambios importantes y por qué.'],
};

const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
const cfg = leer('mentor-cfg', { motor: 'ollama', url: 'http://localhost:11434', modelo: '', clave: '', modeloClaude: 'claude-haiku-5-5', contexto: false });
let modo = leer('mentor-modo', 'mentor'), chats = leer('mentor-chats', {}), ocupado = false;
const hilo = () => (chats[modo] ||= []);

// Formato mínimo: bloques de código y negritas. Todo pasa antes por esc().
const formato = t => esc(t).replace(/```\w*\n?([\s\S]*?)```/g, (_, c) => `<pre><code>${c}</code></pre>`).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');

function pintarModos() {
  $('#modos').innerHTML = Object.entries(MODOS).map(([k, [n]]) => `<button data-m="${k}" aria-pressed="${k === modo}">${n}</button>`).join('');
}
function pintarChat() {
  const h = hilo();
  $('#chat').innerHTML = h.length ? h.map(m => `<div class="msg ${m.role === 'user' ? 'yo' : 'ia'}">${m.role === 'user' ? esc(m.content) : formato(m.content)}</div>`).join('')
    : `<div class="bienvenida"><b>${MODOS[modo][0]}</b>${{ mentor: 'Cuéntame qué quieres mejorar hoy.', profesor: '¿Qué quieres aprender?', programar: 'Pega tu código o cuéntame qué quieres construir.', tareas: 'Copia el enunciado de tu tarea.', corrector: 'Pega el texto que quieres corregir.' }[modo]}</div>`;
  $('#chat').scrollTop = 1e9;
}
const aviso = t => { const d = document.createElement('div'); d.className = 'aviso'; d.textContent = t; $('#chat').append(d); $('#chat').scrollTop = 1e9; };

// Resumen opcional del Proyecto Ermitaño (mismo sitio). Nunca lee notas, diario ni registros.
async function contextoErmitano() {
  if (!cfg.contexto) return '';
  try {
    const db = await new Promise((ok, mal) => { const r = indexedDB.open('ermitano-2027'); r.onsuccess = () => ok(r.result); r.onerror = mal; });
    if (![...db.objectStoreNames].includes('dias')) return '';
    const get = (s, k) => new Promise(ok => { const r = db.transaction(s).objectStore(s).get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); });
    const todos = (s) => new Promise(ok => { const t = db.transaction(s).objectStore(s), a = t.getAllKeys(), b = t.getAll(); b.onsuccess = () => ok(a.result.map((k, i) => [k, b.result[i]])); b.onerror = () => ok([]); });
    const perfil = await get('general', 'perfil'), dias = (await todos('dias')).sort().slice(-7);
    db.close();
    if (!perfil) return '';
    const hechas = dias.map(([, d]) => Object.keys(d.hechas || {}).length), animos = dias.map(([, d]) => d.animo).filter(x => x != null);
    return `\n\nContexto de su app de hábitos (Proyecto Ermitaño): se llama ${perfil.nombre}. En sus últimos ${dias.length} días con registro marcó en promedio ${hechas.length ? Math.round(hechas.reduce((a, b) => a + b) / hechas.length) : 0} actividades por día.${animos.length ? ` Su ánimo promedio fue ${(animos.reduce((a, b) => a + b) / animos.length).toFixed(1)} de 5.` : ''} Usa esto solo si ayuda.`;
  } catch { return ''; }
}

async function* ollama(sistema, mensajes) {
  const r = await fetch(cfg.url.replace(/\/$/, '') + '/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model: cfg.modelo, stream: true, messages: [{ role: 'system', content: sistema }, ...mensajes] }) });
  if (!r.ok) throw Error(r.status === 404 ? 'Ese modelo no está instalado en Ollama.' : `Ollama respondió con error ${r.status}.`);
  const lector = r.body.getReader(), dec = new TextDecoder(); let resto = '';
  for (;;) { const { value, done } = await lector.read(); if (done) break; resto += dec.decode(value, { stream: true });
    const lineas = resto.split('\n'); resto = lineas.pop();
    for (const l of lineas) if (l.trim()) { const j = JSON.parse(l); if (j.error) throw Error(j.error); if (j.message?.content) yield j.message.content; } }
}
async function* claude(sistema, mensajes) {
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': cfg.clave, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
    body: JSON.stringify({ model: cfg.modeloClaude, max_tokens: 1500, stream: true, system: sistema, messages: mensajes }) });
  if (!r.ok) { const t = await r.text().catch(() => ''); throw Error(r.status === 401 ? 'La clave de API no es válida.' : r.status === 429 ? 'Llegaste al límite de uso de tu cuenta. Espera o revisa tu saldo.' : `La API respondió con error ${r.status}. ${t.slice(0, 160)}`); }
  const lector = r.body.getReader(), dec = new TextDecoder(); let resto = '';
  for (;;) { const { value, done } = await lector.read(); if (done) break; resto += dec.decode(value, { stream: true });
    const partes = resto.split('\n'); resto = partes.pop();
    for (const l of partes) if (l.startsWith('data: ')) { const j = JSON.parse(l.slice(6)); if (j.type === 'content_block_delta' && j.delta?.text) yield j.delta.text; if (j.type === 'error') throw Error(j.error?.message || 'Error de la API.'); } }
}

async function enviar(texto) {
  if (ocupado || !texto.trim()) return;
  if (cfg.motor === 'claude' && !cfg.clave) return abrirAjustes('Primero pega tu clave de API.');
  if (cfg.motor === 'ollama' && !cfg.modelo) { await detectarModelo(); if (!cfg.modelo) return abrirAjustes('No encontré modelos en Ollama. Revisa que esté abierto y toca «Buscar modelos instalados».'); }
  const h = hilo(); h.push({ role: 'user', content: texto.trim() }); pintarChat();
  ocupado = true; $('#boton').disabled = true;
  const caja = document.createElement('div'); caja.className = 'msg ia'; caja.textContent = '…'; $('#chat').append(caja);
  let respuesta = '';
  try {
    const sistema = `${MODOS[modo][1]} ${BASE}${await contextoErmitano()}`;
    // Se envían los últimos 20 mensajes para no gastar de más.
    for await (const trozo of (cfg.motor === 'claude' ? claude : ollama)(sistema, h.slice(-20))) { respuesta += trozo; caja.innerHTML = formato(respuesta); $('#chat').scrollTop = 1e9; }
    h.push({ role: 'assistant', content: respuesta || '(sin respuesta)' });
  } catch (e) {
    caja.remove(); h.pop();
    aviso(e instanceof TypeError ? (cfg.motor === 'ollama' ? 'No se pudo conectar con Ollama. ¿Está abierto en esta compu y permite este sitio? Revisa el README.' : 'Sin conexión a internet.') : e.message);
    $('#texto').value = texto;
  } finally { ocupado = false; $('#boton').disabled = false; escribir('mentor-chats', chats); }
}

function abrirAjustes(error = '') {
  const f = $('#form-ajustes');
  f.motor.value = cfg.motor; f.url.value = cfg.url; f.clave.value = cfg.clave; f.modeloClaude.value = cfg.modeloClaude; f.contexto.checked = cfg.contexto;
  f.modelo.innerHTML = cfg.modelo ? `<option>${esc(cfg.modelo)}</option>` : '<option value="">Toca «Buscar modelos instalados»</option>';
  $('#error-ajustes').textContent = error; mostrarMotor(); $('#ajustes').showModal();
}
const mostrarMotor = () => { const m = $('#form-ajustes').motor.value; $('#cfg-ollama').hidden = m !== 'ollama'; $('#cfg-claude').hidden = m !== 'claude'; };

$('#modos').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b || ocupado) return; modo = b.dataset.m; escribir('mentor-modo', modo); pintarModos(); pintarChat(); });
$('#enviar').addEventListener('submit', e => { e.preventDefault(); const t = $('#texto').value; $('#texto').value = ''; enviar(t); });
$('#texto').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); $('#enviar').requestSubmit(); } });
$('#texto').addEventListener('input', e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; });
$('#abrir-ajustes').addEventListener('click', () => abrirAjustes());
$('#form-ajustes').addEventListener('change', e => { if (e.target.name === 'motor') mostrarMotor(); });
$('#buscar').addEventListener('click', async () => {
  const f = $('#form-ajustes');
  try { const r = await fetch(f.url.value.replace(/\/$/, '') + '/api/tags'), j = await r.json(), l = (j.models || []).map(m => m.name);
    f.modelo.innerHTML = l.length ? l.map(n => `<option ${n === cfg.modelo ? 'selected' : ''}>${esc(n)}</option>`).join('') : '<option value="">No hay modelos. Instala uno con: ollama pull llama3.2</option>';
    $('#error-ajustes').textContent = '';
  } catch { $('#error-ajustes').textContent = 'No se pudo conectar con Ollama. Revisa que esté abierto y que permita este sitio (README).'; }
});
$('#form-ajustes').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  Object.assign(cfg, { motor: f.motor.value, url: f.url.value.trim(), modelo: f.modelo.value, clave: f.clave.value.trim(), modeloClaude: f.modeloClaude.value.trim() || 'claude-haiku-5-5', contexto: f.contexto.checked });
  escribir('mentor-cfg', cfg); $('#ajustes').close();
});
$('#borrar').addEventListener('click', () => { chats[modo] = []; escribir('mentor-chats', chats); $('#ajustes').close(); pintarChat(); });
$('#ajustes').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });

// Si se usa Ollama y aún no hay modelo elegido, se toma el primero instalado (prefiere llama3.2).
async function detectarModelo() {
  if (cfg.motor !== 'ollama' || cfg.modelo) return;
  try {
    const j = await (await fetch(cfg.url.replace(/\/$/, '') + '/api/tags')).json(), l = (j.models || []).map(m => m.name);
    if (l.length) { cfg.modelo = l.find(n => n.startsWith('llama3.2')) || l[0]; escribir('mentor-cfg', cfg); aviso(`Conectado a Ollama con el modelo ${cfg.modelo}.`); }
  } catch { /* Ollama cerrado o sin permiso: se avisará al enviar */ }
}
pintarModos(); pintarChat(); detectarModelo();
