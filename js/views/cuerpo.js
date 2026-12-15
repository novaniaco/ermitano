import { E, dia } from '../core/estado.js';
import { clave, sumar, deClave, fechaLarga, INICIALES, DIAS } from '../core/fechas.js';
import { objetivoDe, necesidades, ritmo, ultimo, rango } from '../core/calculo.js';
import { esc, ICONO } from '../core/ui.js';
import { linea, columnas, barras, figura } from '../core/graficas.js';
import { EJERCICIOS, MOVILIDAD } from '../data/ejercicios.js';
import { ENTRENOS, SEMANA, REGLAS } from '../data/entrenos.js';
import { MENU, COMIDAS, CAMBIOS, RECETAS, COMPRAS } from '../data/comida.js';

const cerrar = `<button class="ico cerrar" data-a="cerrar" aria-label="Cerrar">${ICONO.cerrar}</button>`;
const n1 = v => String(Math.round(v * 10) / 10).replace('.', ',');
const dinero = v => '$' + v.toFixed(2);
export const MEDIDAS = { brazo: 'Brazo', pecho: 'Pecho', cintura: 'Cintura', muslo: 'Muslo' };

export const vistaCuerpo = v => `<header class="cab"><h1>Cuerpo</h1></header><div class="seg sep" role="group" aria-label="Apartado">${[['entrenar', 'Entrenar'], ['comer', 'Comer'], ['evolucion', 'Evolución']].map(([k, t]) => `<button data-a="apartado" data-v="${k}" aria-pressed="${v.cuerpo === k}">${t}</button>`).join('')}</div>
  ${{ entrenar, comer, evolucion }[v.cuerpo](v)}`;

// ---------- Entrenar ----------
const meta = (e, o) => `${o.meta} ${e.unidad === 's' ? 'segundos' : 'repeticiones'}${e.porLado ? ' por lado' : ''}`;
function entrenar() {
  const k = clave(), n = deClave(k).getDay(), b = E.cuerpo.borrador, hecha = E.cuerpo.sesiones.find(s => s.f === k), toca = SEMANA[n];
  const inicio = b ? `<h2>${ENTRENOS[b.plan].nombre} en curso</h2><p class="baja">Empezaste ${b.f === k ? 'hoy' : 'el ' + fechaLarga(b.f).toLowerCase()}.</p><button class="bot" data-a="sesion">Continuar sesión</button>`
    : hecha ? `<h2>${ENTRENOS[hecha.plan].nombre}, hecha</h2><p class="baja">Hoy ya cumpliste. Come, toma agua y duerme bien.</p>`
    : `<h2>${toca ? 'Hoy toca ' + ENTRENOS[toca].nombre : 'Hoy toca recuperar'}</h2><p class="baja">${toca ? '¿Cómo viene tu cuerpo después del trabajo?' : 'La movilidad de abajo basta.'}</p>${toca ? `<div class="tres"><button class="bot" data-a="empezar" data-v="${toca}">Bien</button><button class="bot sec" data-a="empezar" data-v="${toca}" data-c="1">Muy cargado</button><button class="bot sec" data-a="dolor">Con dolor</button></div><p class="baja">«Muy cargado» abre la versión de 15 a 20 minutos.</p>` : ''}`;
  return `<section class="accion">${inicio}</section>
  <section><h2>Tu semana</h2><ul class="plan">${[1, 2, 3, 4, 5, 6, 0].map(d => `<li ${d === n ? 'class="ahora"' : ''}><span>${DIAS[d]}</span><b>${SEMANA[d] ? ENTRENOS[SEMANA[d]].nombre : d === 6 ? 'Descanso, día de clases' : 'Movilidad y recuperación'}</b></li>`).join('')}</ul>
    ${b || hecha ? '' : `<details><summary>Hacer otra sesión hoy</summary><div class="tres">${Object.entries(ENTRENOS).map(([p, x]) => `<button class="bot sec" data-a="empezar" data-v="${p}">${x.nombre}</button>`).join('')}</div><p class="nota">Deja al menos un día entre sesiones de fuerza.</p></details>`}</section>
  <section><h2>Ejercicios</h2><ul class="lista">${Object.entries(EJERCICIOS).map(([i, e]) => { const o = objetivoDe(i); return `<li><button data-a="ejercicio" data-id="${i}"><b>${e.nombre}</b><span>${e.zona}. Próximo: ${e.series} de ${meta(e, o)}</span></button></li>`; }).join('')}</ul></section>
  <section><h2>Movilidad</h2>${MOVILIDAD.map(x => `<article class="movil">${figura(x.poses)}<h3>${x.nombre}</h3><p class="nota">${x.dosis}</p></article>`).join('')}</section>
  <section><h2>Reglas para progresar</h2><ul class="puntos">${REGLAS.map(x => `<li>${x}</li>`).join('')}</ul></section>`;
}

export function hojaEjercicio(i) {
  const e = EJERCICIOS[i], o = objetivoDe(i);
  const h = E.cuerpo.sesiones.filter(s => s.ej[i]?.reps.length).map(s => ({ f: s.f, v: Math.max(...s.ej[i].reps) }));
  return `${cerrar}<p>${e.zona}</p><h2>${e.nombre}</h2>${figura(e.poses)}<p><b>${e.series} series de ${meta(e, o)}.</b> Descansa ${e.descanso} segundos.</p>
    <h3>Técnica</h3><p>${e.tecnica}</p><h3>Errores comunes</h3><p>${e.errores}</p>
    <h3>Dificultad</h3><div class="niveles">${['Fácil', 'Media', 'Difícil'].map((t, n) => `<button data-a="nivel" data-id="${i}" data-v="${n}" aria-pressed="${o.nivel === n}"><b>${t}</b><span>${e.variantes[n]}</span></button>`).join('')}</div>
    ${h.length ? `<h3>Tu mejor serie</h3>${linea(h, e.unidad === 's' ? 's' : 'rep', e.nombre)}` : ''}`;
}

export function hojaSesion() {
  const b = E.cuerpo.borrador, p = ENTRENOS[b.plan];
  return `${cerrar}<p>${b.corta ? 'Versión corta, 15 a 20 min' : 'Unos 35 min'}</p><h2>${p.nombre}</h2><p>Calienta 4 minutos: hombros, caderas y marcha en el sitio. Escribe lo que hiciste en cada serie.</p>
    <div class="reloj fijo"><output id="reloj">Descanso</output></div>
    ${Object.entries(b.ej).map(([i, x]) => { const e = EJERCICIOS[i], o = objetivoDe(i);
      return `<article class="ejer"><h3>${e.nombre}</h3>${figura(e.poses)}<p>${e.variantes[x.nivel]}. Objetivo: <b>${x.meta} ${e.unidad === 's' ? 's' : 'rep'}${e.porLado ? ' por lado' : ''}</b>${o.previa ? `. Última vez: ${esc(o.previa.join(', '))}` : ''}</p>
      ${o.cambio ? `<p class="nota">${o.cambio === 'subir' ? 'Ya dominas esta variante. Puedes pasar a la siguiente desde Ejercicios.' : 'La última vez costó mucho. Prueba la variante más fácil desde Ejercicios.'}</p>` : ''}
      <div class="series">${x.series.map((r, n) => `<label>Serie ${n + 1}<input type="number" inputmode="numeric" min="0" max="300" data-serie="${n}" data-id="${i}" value="${r ?? ''}"></label>`).join('')}</div>
      <div class="dos"><button class="bot sec" data-a="descanso" data-v="${e.descanso}">Descanso ${e.descanso} s</button><button class="bot sec" data-a="tecnica" data-id="${i}">Técnica</button></div><p class="nota" id="t-${i}" hidden>${e.tecnica} <b>Evita:</b> ${e.errores}</p></article>`; }).join('')}
    <button class="bot" data-a="terminar-sesion">Terminar y guardar</button><button class="bot peligro" data-a="descartar-sesion">Descartar sesión</button>`;
}
export const hojaDolor = () => `${cerrar}<h2>Hoy no entrenes con dolor</h2><p>El cansancio muscular es normal. Un dolor punzante o en una articulación pide parar.</p><ul class="puntos"><li>Haz solo la movilidad que no duela.</li><li>Mañana, pide ayuda para levantar y evita girar con peso.</li><li>Si dura más de una semana o te impide trabajar, consulta a un médico.</li></ul>
  <p><b>Busca atención hoy mismo</b> si hay debilidad o adormecimiento en las piernas o la ingle, problemas para orinar, un golpe o una caída fuerte, o dolor en el pecho.</p><button class="bot" data-a="descansar">Hoy descanso</button>`;

// ---------- Comer ----------
export function totalCompras() {
  const c = E.comida, gasto = COMPRAS.reduce((s, [i]) => s + (c.precios[i] || 0), 0);
  return `<b>${dinero(gasto)}</b> ${!c.presupuesto ? 'según los precios que anotes.' : gasto > c.presupuesto ? `Te pasas por ${dinero(gasto - c.presupuesto)}. Recorta primero yogur y queso; conserva huevos, leche, avena y lenteja.` : `Te quedan ${dinero(c.presupuesto - gasto)}.`}`;
}
function comer(v) {
  const k = clave(), d = dia(k), m = MENU[v.diaMenu], x = necesidades(), r = ritmo(), c = E.comida, vasos = d.agua || 0;
  const ajuste = r == null ? 'Con dos pesos separados por dos semanas, la app te dirá si conviene comer más.' : r < .1 ? `Tu peso casi no sube (${n1(r)} kg por semana). Añade una merienda más al día.` : r <= .5 ? `Vas bien: ${n1(r)} kg por semana. Mantén lo que haces.` : `Subes ${n1(r)} kg por semana. Es más rápido de lo necesario: quita una merienda pequeña.`;
  return `<section>${x ? `<div class="cifras"><p><b>${x.prot[0]}–${x.prot[1]} g</b> de proteína al día</p><p><b>${x.kcal[0]}–${x.kcal[1]}</b> kilocalorías, punto de partida</p></div><p class="nota">${ajuste} No hace falta contar calorías: sigue el menú y mira la balanza.</p>`
    : `<h2>Calcula tu punto de partida</h2><form data-f="datos"><div class="tresc"><label>Edad<input name="edad" type="number" min="18" max="90" required value="${esc(E.cuerpo.edad)}"></label><label>Peso, kg<input name="peso" type="number" step="0.1" min="30" max="200" required value="${esc(ultimo(E.cuerpo.pesos)?.v)}"></label><label>Talla, cm<input name="talla" type="number" step="0.1" min="120" max="220" required value="${esc(ultimo(E.cuerpo.tallas)?.v)}"></label></div><p class="error" role="alert"></p><button class="bot">Calcular</button></form>`}</section>
  <section><h2>Agua de hoy</h2><div class="agua"><button class="ico" data-a="agua" data-v="-1" aria-label="Quitar un vaso" ${vasos ? '' : 'disabled'}>−</button><p><b>${vasos}</b> ${vasos === 1 ? 'vaso' : 'vasos'}</p><button class="ico" data-a="agua" data-v="1" aria-label="Añadir un vaso">+</button></div><p class="nota">Apunta a 8 o más. En días de sol y carga, bebe seguido y no esperes a tener sed.</p></section>
  <section><h2>Menú</h2><div class="chips siete">${[1, 2, 3, 4, 5, 6, 0].map(n => `<button class="chipb" data-a="dia-menu" data-v="${n}" aria-pressed="${v.diaMenu === n}" aria-label="${DIAS[n]}">${INICIALES[n]}</button>`).join('')}</div>
    <ul class="menu">${Object.entries(COMIDAS).map(([i, t]) => { const hoy = v.diaMenu === deClave(k).getDay(), ok = d.hechas[i];
      return `<li><div><b>${t}</b><p>${esc(m[i])}</p><details><summary>Cambiar por</summary><ul class="puntos">${CAMBIOS[i].map(y => `<li>${y}</li>`).join('')}</ul></details></div>${hoy ? `<button class="casilla" data-a="comida" data-id="${i}" aria-pressed="${!!ok}" aria-label="Marcar ${t}">${ICONO.ok}</button>` : ''}</li>`; }).join('')}</ul>
    <p class="nota">Son cantidades orientativas. Si llenas rápido, come menos por vez y añade una toma. Huevo, queso y chochos van en bolso térmico, a la sombra.</p></section>
  <section><h2>Recetas</h2>${RECETAS.map(([t, min, ing, p]) => `<details><summary>${t}, ${min}</summary><p>${ing}</p><p class="nota">${p}</p></details>`).join('')}</section>
  <section><h2>Compras de la semana</h2><form data-f="presupuesto" class="enlinea"><label>Presupuesto semanal, $<input name="p" type="number" min="0" step="0.5" value="${esc(c.presupuesto)}"></label><button class="bot sec">Guardar</button><p class="error" role="alert"></p></form>
    <p class="total" id="total">${totalCompras()}</p>
    <ul class="compras">${COMPRAS.map(([i, t, q]) => `<li><button class="casilla" data-a="comprado" data-id="${i}" aria-pressed="${!!c.listos[i]}" aria-label="Marcar ${t}">${ICONO.ok}</button><p><b>${t}</b><span>${q}</span></p><input type="number" inputmode="decimal" min="0" step="0.05" data-precio="${i}" value="${esc(c.precios[i])}" placeholder="$" aria-label="Precio de ${t}"></li>`).join('')}</ul>
    <button class="bot sec sep" data-a="nueva-lista">Empezar otra semana</button><p class="nota">Anota lo que pagas en tu tienda o mercado. Es para una persona; si tu familia ya compra algo, déjalo sin precio.</p></section>`;
}

// ---------- Evolución ----------
function evolucion(v) {
  const c = E.cuerpo, k = clave(), l14 = rango(k, 14), sueno = l14.map(f => ({ f, s: dia(f).sueno })), horas = sueno.filter(x => x.s).map(x => x.s.h);
  const lunes = sumar(k, -((deClave(k).getDay() + 6) % 7)), sem = Array.from({ length: 6 }, (_, i) => sumar(lunes, (i - 5) * 7));
  const med = c.medidas.filter(m => m[v.medida]).map(m => ({ f: m.f, v: m[v.medida] })), ut = ultimo(c.tallas), debeTalla = !ut || ut.f <= sumar(k, -28), up = ultimo(c.pesos), debePeso = !up || up.f <= sumar(k, -7);
  const bot = (t, n) => `<button class="bot sec" data-a="medir" data-v="${t}">${n}</button>`;
  return `<section><h2>Registrar</h2>${debePeso || debeTalla ? `<p class="nota pre">Esta semana toca: ${[debePeso && 'peso', debeTalla && 'estatura'].filter(Boolean).join(' y ')}.</p>` : ''}<div class="tres">${bot('peso', 'Peso')}${bot('talla', 'Estatura')}${bot('medidas', 'Medidas')}${bot('sueno', 'Sueño')}${bot('foto', 'Foto')}</div></section>
  <section><h2>Peso</h2>${linea(c.pesos, 'kg', 'Peso') || '<p class="vacio">Pésate una vez por semana, en ayunas y con poca ropa.</p>'}</section>
  <section><h2>Estatura</h2>${linea(c.tallas, 'cm', 'Estatura') || '<p class="vacio">Mídete una vez al mes: descalzo, contra la pared, siempre a la misma hora.</p>'}<p class="nota">Durante el día todos perdemos algo de estatura, hasta 1 o 2 cm. Por eso importa medirse a la misma hora. Solo un médico puede decir si tus placas de crecimiento siguen abiertas. Tu valor no está en este número.</p></section>
  <section><h2>Medidas</h2><div class="seg cuatro" role="group">${Object.entries(MEDIDAS).map(([i, t]) => `<button data-a="medida" data-v="${i}" aria-pressed="${v.medida === i}">${t}</button>`).join('')}</div>${linea(med, 'cm', MEDIDAS[v.medida]) || '<p class="vacio">Una vez al mes basta.</p>'}</section>
  <section><h2>Sueño</h2>${horas.length ? `<p class="lectura"><b>${n1(horas.reduce((a, b) => a + b) / horas.length)} h</b> de promedio en ${horas.length} ${horas.length === 1 ? 'noche registrada' : 'noches registradas'}</p>${columnas(sueno.slice(-7).map(x => ({ e: INICIALES[deClave(x.f).getDay()], v: x.s?.h ?? null, t: fechaLarga(x.f) })), 'h', 'Horas de sueño', 9)}` : '<p class="vacio">Anota cuántas horas dormiste y cómo descansaste.</p>'}</section>
  <section><h2>Entrenamientos por semana</h2>${c.sesiones.length ? columnas(sem.map(s => ({ e: deClave(s).toLocaleDateString('es-EC', { day: 'numeric', month: 'numeric' }), v: c.sesiones.filter(x => x.f >= s && x.f < sumar(s, 7)).length, t: 'Semana del ' + fechaLarga(s).split(', ').at(-1) })), 'sesiones', 'Sesiones', 3) : '<p class="vacio">Tu primera sesión aparecerá aquí.</p>'}</section>
  <section><h2>Este mes y el anterior</h2>${meses(k)}</section>
  <section><h2>Objetivos</h2>${c.metas.length ? `<ul class="compras">${c.metas.map((m, i) => `<li><button class="casilla" data-a="meta" data-v="${i}" aria-pressed="${!!m.ok}" aria-label="Marcar ${esc(m.t)}">${ICONO.ok}</button><p><b>${esc(m.t)}</b></p><button class="ico" data-a="quitar-meta" data-v="${i}" aria-label="Quitar ${esc(m.t)}">${ICONO.cerrar}</button></li>`).join('')}</ul>` : '<p class="nota pre">Ejemplos realistas: subir 1 kg en un mes, entrenar 8 veces o llegar a 12 flexiones.</p>'}<form data-f="meta" class="enlinea"><label>Nuevo objetivo<input name="t" required maxlength="80"></label><button class="bot sec">Añadir</button><p class="error" role="alert"></p></form></section>
  <section><h2>Fotos</h2><div id="fotos" class="fotos"></div><p class="nota">Opcionales. Se quedan en este teléfono y no entran en la copia de seguridad.</p></section>`;
}
function meses(k) {
  const a = k.slice(0, 7), b = sumar(a + '-01', -1).slice(0, 7), c = E.cuerpo;
  const datos = m => { const p = c.pesos.filter(x => x.f.startsWith(m)), ds = Object.entries(E.dias).filter(([f]) => f.startsWith(m)).map(([, d]) => d), s = ds.filter(d => d.sueno).map(d => d.sueno.h), w = ds.filter(d => d.agua).map(d => d.agua), pr = l => l.length ? l.reduce((x, y) => x + y) / l.length : null;
    return [[pr(p.map(x => x.v)), 'kg'], [c.sesiones.filter(x => x.f.startsWith(m)).length, ''], [pr(s), 'h'], [pr(w), 'vasos']]; };
  const A = datos(a), B = datos(b), t = ([v, u]) => v == null ? '–' : `${n1(v)} ${u === 'vasos' && n1(v) === '1' ? 'vaso' : u}`;
  return `<table class="meses"><tr><th></th><th>Antes</th><th>Este mes</th></tr>${['Peso promedio', 'Entrenamientos', 'Sueño por noche', 'Agua por día'].map((n, i) => `<tr><td>${n}</td><td>${t(B[i])}</td><td><b>${t(A[i])}</b></td></tr>`).join('')}</table>`;
}

export function hojaMedir(t) {
  const c = E.cuerpo, f = `<label>Fecha<input type="date" name="f" required max="${clave()}" value="${clave()}"></label>`, fin = '<p class="error" role="alert"></p><button class="bot">Guardar</button></form>';
  const num = (n, l, v, a, b, s = .1) => `<label>${l}<input type="number" inputmode="decimal" name="${n}" step="${s}" min="${a}" max="${b}" value="${esc(v)}"></label>`;
  if (t === 'foto') return `${cerrar}<h2>Añadir foto</h2><p>Misma luz, misma distancia y misma postura cada mes.</p><form data-f="foto">${f}<label>Foto<input type="file" name="foto" accept="image/*" required></label>${fin}`;
  if (t === 'sueno') { const s = dia().sueno; return `${cerrar}<h2>¿Cómo dormiste?</h2><form data-f="sueno"><label>Día en que despertaste<input type="date" name="f" required max="${clave()}" value="${clave()}"></label>${num('h', 'Horas', s?.h ?? '', 0, 16, .25)}<fieldset><legend>Descanso, de 1 a 5</legend><div class="chips cinco">${[1, 2, 3, 4, 5].map(n => `<label class="chip"><input type="radio" name="c" value="${n}" ${(s?.c || 3) === n ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>${fin}`; }
  if (t === 'medidas') { const u = ultimo(c.medidas) || {}; return `${cerrar}<h2>Medidas, en cm</h2><p>Cinta firme, sin apretar, y siempre del mismo lado. Deja vacía la que no tomes.</p><form data-f="medidas">${f}<div class="horas">${Object.entries(MEDIDAS).map(([i, n]) => num(i, n, '', 10, 200) + '').join('')}</div>${u.f ? `<p class="nota">Última vez: ${esc(Object.entries(MEDIDAS).filter(([i]) => u[i]).map(([i, n]) => `${n.toLowerCase()} ${u[i]}`).join(', '))}</p>` : ''}${fin}`; }
  const p = t === 'peso', l = [...(p ? c.pesos : c.tallas)].sort((a, b) => b.f.localeCompare(a.f));
  return `${cerrar}<h2>${p ? 'Peso' : 'Estatura'}</h2><p>${p ? 'En ayunas, después de ir al baño y con poca ropa.' : 'Descalzo, talones y espalda contra la pared, mirada al frente. Usa una escuadra o un libro y repite tres veces.'}</p><form data-f="${t}">${f}${num('v', p ? 'Kilogramos' : 'Centímetros', '', p ? 30 : 120, p ? 200 : 220)}${fin}
    ${l.length ? `<h3>Registros</h3><ul class="edit">${l.slice(0, 12).map(x => `<li><p><b>${n1(x.v)} ${p ? 'kg' : 'cm'}</b><span>${fechaLarga(x.f)}</span></p><button class="ico" data-a="borrar-medida" data-v="${t}" data-id="${esc(x.f)}" aria-label="Borrar">${ICONO.cerrar}</button></li>`).join('')}</ul>` : ''}`;
}
