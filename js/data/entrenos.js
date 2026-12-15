// Cuerpo completo, tres días. Piernas con poco volumen porque el trabajo físico ya las carga.
import { EJERCICIOS } from './ejercicios.js';
export const ENTRENOS = {
  A: { nombre: 'Fuerza A', lista: ['flexion', 'remo', 'pica', 'puente', 'plancha'], corta: ['flexion', 'remo', 'plancha'] },
  B: { nombre: 'Fuerza B', lista: ['inclinada', 'remorama', 'sentadilla', 'curl', 'lateral'], corta: ['inclinada', 'remo', 'lateral'] },
  C: { nombre: 'Fuerza C', lista: ['flexion', 'remo', 'zancada', 'perro'], corta: ['flexion', 'remo', 'perro'] },
};
export const SEMANA = { 1: 'A', 3: 'B', 5: 'C' };
export const pasosEntreno = n => ['Calienta 4 minutos: hombros, caderas y marcha en el sitio.',
  ...ENTRENOS[n].lista.map(i => { const e = EJERCICIOS[i]; return `${e.nombre}: ${e.series} series desde ${e.rango[0]} ${e.unidad === 's' ? 'segundos' : 'repeticiones'}${e.porLado ? ' por lado' : ''}.`; })];
export const REGLAS = [
  'Termina cada serie sintiendo que podías hacer 2 o 3 más.',
  'Cuando cumples el objetivo en todas las series, la app sube un poco la siguiente vez.',
  'La mochila va ligera y con cierres firmes.',
  'Si aparece dolor en la espalda, una articulación o el pecho, para. Si no mejora, consulta a un médico.',
];
