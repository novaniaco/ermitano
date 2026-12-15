// Fechas en hora local. Nunca se usa toISOString: en Ecuador cambiaría de día a las 19:00.
const dos = n => String(n).padStart(2, '0');

export const clave = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
export const deClave = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d, 12); };
export const sumar = (k, n) => { const d = deClave(k); d.setDate(d.getDate() + n); return clave(d); };
export const diasEntre = (a, b) => Math.round((deClave(b) - deClave(a)) / 864e5);
export const horaActual = (d = new Date()) => `${dos(d.getHours())}:${dos(d.getMinutes())}`;
export const aMinutos = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
export const aHora = m => { const t = Math.min(Math.max(m, 0), 1439); return `${dos(Math.floor(t / 60))}:${dos(t % 60)}`; };
export const fechaLarga = k => {
  const t = deClave(k).toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });
  return t[0].toUpperCase() + t.slice(1);
};
export const INICIALES = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// Cuatro tipos de día, cada uno con su propia hora para cada actividad.
export const TIPOS = { lv: 'Lun, mié, jue y vie', mar: 'Martes', sab: 'Sábado', dom: 'Domingo' };
export const tipoDeDia = k => ['dom', 'lv', 'mar', 'lv', 'lv', 'lv', 'sab'][deClave(k).getDay()];
