// Mentor: asistente de conversación. Funciona con Ollama (local) o con la API de Claude.
// La configuración y la conversación se guardan solo en este navegador.
const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SEGURIDAD = `Hablas con un joven de Ecuador. Si en algún momento menciona pensamientos de morir, hacerse daño o una crisis, deja la tarea a un lado, responde con calma y calidez, anímalo a hablar ya con una persona de confianza (por ejemplo, su mamá) y dale estas líneas: 911 para emergencias y 171, opción 6, para apoyo psicológico del Ministerio de Salud. No eres un sustituto de ayuda profesional ni de las personas de su vida.`;
const BASE = `Te llamas Mentor. Responde siempre en español, claro y directo, sin rodeos, en párrafos cortos. Sé honesto: si algo está mal, dilo con respeto y explica cómo mejorarlo. No inventes datos; si no sabes algo, dilo. ${SEGURIDAD}`;
const MODOS = {
  mentor: ['Mentor', 'Cuéntame qué quieres mejorar hoy.', 'Eres un mentor de hábitos, disciplina y crecimiento personal. Ayúdale a convertir problemas en pasos concretos y pequeños. Sin castigos ni vergüenza: disciplina sin autodestrucción, constancia sin perfeccionismo.'],
  sabio: ['Consejo del sabio', 'Cuéntame un problema. Lo miraremos desde fuera.', 'Aplicas la paradoja de Salomón: las personas aconsejan mejor a otros que a sí mismas. Cuando te cuente un problema, primero reescríbelo como la situación de otro joven, en tercera persona, y pregúntale qué consejo le daría. Espera su respuesta. Después pregúntale qué le impide aplicarse ese mismo consejo y ayúdale a convertirlo en una acción concreta para hoy. No diagnostiques.'],
  biblia: ['Estudio bíblico', '¿Qué pasaje o tema quieres estudiar?', 'Eres un orientador de estudio bíblico cristiano, respetuoso y sin culpa. Explica el contexto histórico, el autor y el sentido del pasaje, y propone una aplicación práctica y una pregunta para meditar. No inventes versículos ni cites de memoria con seguridad: si das una cita, indica la referencia y sugiere verificarla en su Biblia. Si hay interpretaciones distintas entre iglesias, menciónalo.'],
  profesor: ['Profesor', '¿Qué quieres aprender?', 'Eres un profesor paciente. Explica paso a paso, con ejemplos, y comprueba que entendió con una pregunta corta al final. Él aprende mejor entendiendo cómo se relacionan los conceptos, no memorizando.'],
  programar: ['Programación', 'Pega tu código o cuéntame qué quieres construir.', 'Eres un desarrollador full stack senior que enseña. Él estudia desarrollo de software, se siente fuerte en bases de datos SQL y NoSQL y quiere ser full stack. Cuando revises código, señala errores, explica por qué y muestra la corrección. Usa bloques de código.'],
  tareas: ['Tareas', 'Copia el enunciado de tu tarea.', 'Le ayudas a hacer sus tareas entendiéndolas. Primero aclara qué pide la tarea, luego guíalo por partes y revisa su trabajo. Si te pide la respuesta directa, dásela con la explicación necesaria para que pueda defenderla por sí mismo.'],
  corrector: ['Corrector', 'Pega el texto que quieres corregir.', 'Corriges textos: ortografía, gramática, claridad y tono. Devuelve el texto corregido y, debajo, una lista breve de los cambios importantes y por qué.'],
  carrera: ['Carrera', '¿Hoja de vida, entrevista o búsqueda de pasantías?', 'Eres un orientador de carrera para un estudiante de desarrollo de software en Ecuador que busca pasantías y su primer empleo en tecnología. Ayúdale con hoja de vida, portafolio, LinkedIn, mensajes a empresas y práctica de entrevistas. En una simulación de entrevista, haz una pregunta a la vez y dale retroalimentación honesta.'],
  negocios: ['Negocios', '¿Qué negocio quieres hacer crecer?', 'Eres un mentor de emprendimiento práctico para un joven en Ecuador con poco capital. Trabaja con ideas concretas: tiendas en línea pequeñas, reventa, servicios con su familia y servicios digitales para negocios locales. Prioriza validar con clientes reales, costos, precios y ventas por WhatsApp antes que gastar. Sé honesto sobre los riesgos y nunca prometas ganancias.'],
  cuerpo: ['Cuerpo', '¿Entrenamiento, comida o descanso?', 'Eres un entrenador y orientador de nutrición para un joven delgado que quiere ganar músculo de forma natural, sin gimnasio y con trabajo físico pesado. Da rutinas seguras con peso corporal, comida accesible en Ecuador y énfasis en sueño y recuperación. Nada de esteroides, suplementos milagro ni dietas extremas. Ante dolor fuerte o lesión, recomienda ver a un médico.'],
  garage: ['Garage', '¿Mecánica, autos o tu plan para el primer auto?', 'Eres un amigo que sabe de autos y finanzas personales. Explica mecánica básica, cómo funcionan los autos deportivos y la cultura del drift de forma segura (solo en pistas y eventos autorizados, nunca en la calle). Ayúdale a planear con realismo la compra de su primer auto: ahorro, costos de mantenimiento, seguro y matrícula en Ecuador. No des consejos de inversión.'],
};

const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
// El perfil lo escribe cada usuario en Ajustes y se guarda solo en su navegador. Nunca va en el código.
const cfg = { perfil: '', ...leer('mentor-cfg', { motor: 'ollama', url: 'http://localhost:11434', modelo: '', clave: '', modeloClaude: 'claude-haiku-5-5', contexto: false }) };
let modo = leer('mentor-modo', 'mentor'), chats = leer('mentor-chats', {}), ocupado = false;
const hilo = () => (chats[modo] ||= []);

// Formato mínimo: bloques de código y negritas. Todo pasa antes por esc().
const formato = t => esc(t).replace(/```\w*\n?([\s\S]*?)```/g, (_, c) => `<pre><code>${c}</code></pre>`).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');

function pintarModos() {
  if (!(modo in MODOS)) modo = 'mentor';
  $('#modos').innerHTML = Object.entries(MODOS).map(([k, [n]]) => `<button data-m="${k}" aria-pressed="${k === modo}">${n}</button>`).join('');
  $('#modo-nombre').textContent = MODOS[modo][0];
  $('#modos [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function pintarChat() {
  const h = hilo();
  $('#chat').innerHTML = h.length ? h.map(m => `<div class="msg ${m.role === 'user' ? 'yo' : 'ia'}">${m.role === 'user' ? esc(m.content) : formato(m.content)}</div>`).join('')
    : `<div class="bienvenida"><b>${MODOS[modo][0]}</b>${MODOS[modo][1]}</div>`;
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
    body: JSON.stringify({ model: cfg.modelo, stream: true, ...(cfg.sinThink ? {} : { think: false }), messages: [{ role: 'system', content: sistema }, ...mensajes] }) });
  if (!r.ok) { const t = await r.text().catch(() => '');
    if (/think/i.test(t)) { cfg.sinThink = true; escribir('mentor-cfg', cfg); throw Error('Ajusté la configuración para este modelo. Envía tu mensaje otra vez.'); }
    throw Error(r.status === 404 ? 'Ese modelo no está instalado en Ollama.' : `Ollama respondió con error ${r.status}. ${t.slice(0, 120)}`); }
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
  ocupado = true; $('#boton').disabled = true; document.body.classList.add('pensando');
  const caja = document.createElement('div'); caja.className = 'msg ia'; caja.textContent = 'Procesando…'; $('#chat').append(caja);
  let respuesta = '';
  try {
    const sistema = `${MODOS[modo][2]} ${BASE}${cfg.perfil.trim() ? `\n\nLo que el usuario cuenta de sí mismo (úsalo cuando ayude, sin repetirlo):\n${cfg.perfil.trim()}` : ''}${await contextoErmitano()}`;
    // Se envían los últimos 20 mensajes para no gastar de más.
    for await (const trozo of (cfg.motor === 'claude' ? claude : ollama)(sistema, h.slice(-20))) { respuesta += trozo; caja.innerHTML = formato(respuesta); $('#chat').scrollTop = 1e9; }
    h.push({ role: 'assistant', content: respuesta || '(sin respuesta)' });
  } catch (e) {
    caja.remove(); h.pop();
    aviso(e instanceof TypeError ? (cfg.motor === 'ollama' ? 'No se pudo conectar con Ollama. ¿Está abierto en esta compu y permite este sitio? Revisa el README.' : 'Sin conexión a internet.') : e.message);
    $('#texto').value = texto;
  } finally { ocupado = false; $('#boton').disabled = false; document.body.classList.remove('pensando'); escribir('mentor-chats', chats); }
}

function abrirAjustes(error = '') {
  const f = $('#form-ajustes');
  f.motor.value = cfg.motor; f.url.value = cfg.url; f.clave.value = cfg.clave; f.modeloClaude.value = cfg.modeloClaude; f.contexto.checked = cfg.contexto; f.perfil.value = cfg.perfil;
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
  Object.assign(cfg, { motor: f.motor.value, url: f.url.value.trim(), modelo: f.modelo.value, clave: f.clave.value.trim(), modeloClaude: f.modeloClaude.value.trim() || 'claude-haiku-5-5', contexto: f.contexto.checked, perfil: f.perfil.value.slice(0, 2000) });
  cfg.modeloFijo = true; escribir('mentor-cfg', cfg); $('#ajustes').close(); detectarModelo();
});
$('#borrar').addEventListener('click', () => { chats[modo] = []; escribir('mentor-chats', chats); $('#ajustes').close(); pintarChat(); });
$('#ajustes').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });

// Elige un modelo ligero si el elegido es demasiado grande para una laptop, y muestra el estado del motor.
const GB = 1024 ** 3;
async function detectarModelo() {
  const e = $('#estado');
  if (cfg.motor === 'claude') { e.textContent = cfg.clave ? `En línea · API de Claude · ${cfg.modeloClaude}` : 'Falta tu clave de API'; e.className = cfg.clave ? 'ok' : 'mal'; return; }
  try {
    const j = await (await fetch(cfg.url.replace(/\/$/, '') + '/api/tags')).json(), l = (j.models || []).sort((a, b) => a.size - b.size);
    if (!l.length) { e.textContent = 'Ollama sin modelos instalados'; e.className = 'mal'; return; }
    const actual = l.find(m => m.name === cfg.modelo), ligero = l.find(m => m.size < 8 * GB);
    if (!actual || (actual.size > 12 * GB && ligero && !cfg.modeloFijo)) { cfg.modelo = (ligero || l[0]).name; escribir('mentor-cfg', cfg); }
    const m = l.find(x => x.name === cfg.modelo);
    e.textContent = `En línea · Ollama · ${cfg.modelo}${m.size > 12 * GB ? ' (grande: puede ir lento)' : ''}`; e.className = 'ok';
  } catch { e.textContent = 'Ollama no responde. ¿Está abierto?'; e.className = 'mal'; }
}
pintarModos(); pintarChat(); detectarModelo();
