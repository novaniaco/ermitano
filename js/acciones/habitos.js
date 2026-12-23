import { E, guardarGeneral, cambiarDia } from '../core/estado.js';
import { clave } from '../core/fechas.js';
import { habitoHecho } from '../core/calculo.js';
import { abrirHoja, cerrarHoja, aviso } from '../core/ui.js';
import * as V from '../views/habitos.js';

const texto = (d, n) => (d.get(n) || '').trim();
const dosToques = (b, t) => { if (b.dataset.seguro) return true; b.dataset.seguro = 1; b.textContent = t; return false; };
export const accionesHabitos = ({ pintar, seguro, ver, ir, pararReloj }) => ({
  impulso: () => abrirHoja(V.hojaImpulso()), pausa: b => abrirHoja(V.hojaPausa(b.dataset.id), 'guia'),
  registrar: b => { pararReloj(); abrirHoja(V.hojaRegistrar({ id: b.dataset.id, tipo: b.dataset.v, hab: b.dataset.h })); },
  'ver-registro': b => abrirHoja(V.hojaRegistro(b.dataset.id)),
  'borrar-registro': b => { if (!dosToques(b, 'Toca otra vez para borrarlo')) return; E.registros = E.registros.filter(r => r.id !== b.dataset.id); seguro(guardarGeneral('registros')); cerrarHoja(); pintar(); },
  habito: b => { const h = E.habitos.find(x => x.id === b.dataset.id), k = b.dataset.v, ok = !habitoHecho(h, k); seguro(cambiarDia(k, d => { d.habitos[h.id] = ok; })); pintar(); },
  calendario: b => abrirHoja(V.hojaCalendario(b.dataset.id, clave().slice(0, 7))), mes: b => abrirHoja(V.hojaCalendario(b.dataset.id, b.dataset.v)),
  'marcar-dia': b => {
    const h = E.habitos.find(x => x.id === b.dataset.id), k = b.dataset.v;
    if (h.tipo === 'construir') seguro(cambiarDia(k, d => { d.habitos[h.id] = !habitoHecho(h, k); }));
    else seguro(cambiarDia(k, d => { const m = d.reducir[h.id]; if (!m) d.reducir[h.id] = 'limpio'; else if (m === 'limpio') d.reducir[h.id] = 'recaida'; else delete d.reducir[h.id]; }));
    abrirHoja(V.hojaCalendario(h.id, k.slice(0, 7))); pintar();
  },
  periodo: b => { ver.periodo = +b.dataset.v; pintar(); },
  'editar-habitos': () => abrirHoja(V.hojaHabitos()),
  'quitar-habito': b => { E.habitos = E.habitos.filter(h => h.id !== b.dataset.id); seguro(guardarGeneral('habitos')); abrirHoja(V.hojaHabitos()); pintar(); },
  'ir-ayuda': () => { cerrarHoja(); ir('ayuda'); },
});
export const formulariosHabitos = ({ pintar, revisar }) => ({
  registro: async f => {
    const d = new FormData(f), t = d.get('t').slice(0, 16), hab = d.get('hab');
    if (t.slice(0, 10) > clave()) throw Error('La fecha no puede ser futura.');
    const previo = E.registros.find(r => r.id === f.dataset.id);
    const r = { ...previo, id: previo?.id || 'r' + Date.now().toString(36), tipo: f.dataset.tipo, hab, nombre: E.habitos.find(h => h.id === hab)?.nombre || previo?.nombre, t, intensidad: +d.get('intensidad'),
      detonantes: d.getAll('detonantes'), emociones: d.getAll('emociones'), que: texto(d, 'que'), aprendi: texto(d, 'aprendi'), siguiente: texto(d, 'siguiente') };
    if (previo) E.registros[E.registros.indexOf(previo)] = r; else E.registros.push(r);
    await guardarGeneral('registros'); cerrarHoja(); pintar();
    if (!revisar([r.que, r.aprendi, r.siguiente].join('\n'))) aviso(r.tipo === 'impulso' ? 'Guardado. Esa decisión fue tuya.' : 'Guardado. Tus avances siguen aquí.');
  },
  habito: async f => { const nombre = f.nombre.value.trim(); if (!nombre) throw Error('Escribe un nombre.'); E.habitos.push({ id: 'h' + Date.now().toString(36), nombre, tipo: f.tipo.value, vinculos: [] }); await guardarGeneral('habitos'); abrirHoja(V.hojaHabitos()); pintar(); },
});
