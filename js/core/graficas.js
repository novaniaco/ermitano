// Gráficas de una sola serie, con un único eje. Tocar un punto muestra su valor; cada una trae su tabla.
import { esc } from './ui.js';
import { deClave } from './fechas.js';
const num = v => String(Math.round(v * 100) / 100).replace('.', ',');
const corta = k => deClave(k).toLocaleDateString('es-EC', { day: 'numeric', month: 'short' });
let serie = 0;
const tabla = (filas, cab) => `<details class="datos"><summary>Ver datos</summary><table><tr><th>${cab[0]}</th><th>${cab[1]}</th></tr>${filas.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table></details>`;

export function linea(datos, unidad, titulo) {
  const d = [...datos].sort((a, b) => a.f.localeCompare(b.f));
  if (!d.length) return '';
  const ult = d.at(-1), id = 'g' + ++serie, lee = p => `${corta(p.f)}: ${num(p.v)} ${unidad}`;
  if (d.length === 1) return `<p class="lectura"><b>${num(ult.v)} ${unidad}</b> ${corta(ult.f)}. Con el segundo registro verás la línea.</p>`;
  const W = 320, H = 160, izq = 36, der = 12, arr = 14, aba = 24, vs = d.map(p => p.v);
  let a = Math.min(...vs), b = Math.max(...vs); const aire = Math.max((b - a) * .15, unidad === 'cm' ? .5 : .4); a -= aire; b += aire;
  const t0 = +deClave(d[0].f), t1 = +deClave(ult.f), x = p => izq + (W - izq - der) * (deClave(p.f) - t0) / (t1 - t0 || 1), y = v => arr + (H - arr - aba) * (b - v) / (b - a);
  const marcas = [0, .5, 1].map(q => a + aire * .5 + (b - a - aire) * q);
  return `<p class="lectura" id="${id}" aria-live="polite"><b>${num(ult.v)} ${unidad}</b> ${corta(ult.f)}</p><svg class="grafica" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}: de ${num(d[0].v)} a ${num(ult.v)} ${unidad}">
    ${marcas.map(v => `<path d="M${izq} ${y(v).toFixed(1)}H${W - der}" class="guia-y"/><text x="${izq - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${num(Math.round(v * 10) / 10)}</text>`).join('')}
    <polyline points="${d.map(p => `${x(p).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')}" class="trazo"/>
    ${d.map(p => `<g data-a="punto" data-g="${id}" data-v="${esc(lee(p))}"><circle cx="${x(p).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="13" fill="transparent"/><circle cx="${x(p).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="4.5" class="nodo"/></g>`).join('')}
    <text x="${izq}" y="${H - 5}">${corta(d[0].f)}</text><text x="${W - der}" y="${H - 5}" text-anchor="end">${corta(ult.f)}</text></svg>${tabla([...d].reverse().map(p => [corta(p.f), `${num(p.v)} ${unidad}`]), ['Fecha', titulo])}`;
}

// Columnas desde cero. datos: [{ e: etiqueta, v: número | null, t: texto completo }]
export function columnas(datos, unidad, titulo, tope) {
  const max = Math.max(tope || 0, ...datos.map(d => d.v || 0)) || 1;
  return `<div class="columnas" role="img" aria-label="${esc(titulo)}">${datos.map(d => `<div title="${esc(d.t)}"><b>${d.v == null ? '–' : num(d.v)}</b><i><u style="height:${(d.v || 0) / max * 100}%"></u></i><span>${esc(d.e)}</span></div>`).join('')}</div>${tabla(datos.map(d => [d.t, d.v == null ? 'Sin registro' : `${num(d.v)} ${unidad}`]), ['Cuándo', titulo])}`;
}
// Barras horizontales para comparar cantidades.
export const barras = (filas, tope = 1) => { const max = Math.max(tope, ...filas.map(f => f[1])); return `<ul class="barras">${filas.map(([n, v, t]) => `<li><span>${esc(n)}</span><b>${esc(t ?? v)}</b><i><u style="width:${v / max * 100}%"></u></i></li>`).join('')}</ul>`; };
export const figura = poses => `<div class="figuras">${poses.map(p => `<figure><svg viewBox="10 0 140 102" role="img" aria-label="${esc(p.t)}"><ellipse cx="80" cy="99" rx="62" ry="3" class="sombra"/><path d="M14 99H146" class="suelo"/>${p.o}${['borde', 'cuerpo'].map(c => `<g class="${c}">${p.l.map(l => `<polyline points="${l.map(q => q.join()).join(' ')}"/>`).join('')}<circle cx="${p.c[0]}" cy="${p.c[1]}" r="8.5"/></g>`).join('')}</svg><figcaption>${esc(p.t)}</figcaption></figure>`).join('')}</div>`;
