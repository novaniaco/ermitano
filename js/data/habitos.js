// vinculos: actividades de la rutina que cumplen el hábito solas. modo 'todas' exige completarlas todas.
const c = (id, nombre, vinculos = [], modo = 'una') => ({ id, nombre, tipo: 'construir', vinculos, modo });
const r = (id, nombre, ideas) => ({ id, nombre, tipo: 'reducir', vinculos: [], ideas });
export const HABITOS_INICIALES = [
  c('leer', 'Leer', ['lectura']), c('entrenar', 'Entrenar', ['entreno', 'movilidad']), c('orar', 'Orar', ['oracion-manana', 'oracion-noche']),
  c('estudiar', 'Estudiar', ['programacion', 'instituto']), c('dormir-h', 'Dormir a tiempo', ['dormir']), c('comer', 'Comer bien', ['desayuno', 'almuerzo', 'cena'], 'todas'),
  c('higiene', 'Cuidar mi higiene', ['higiene-manana', 'ducha'], 'todas'), c('familia-h', 'Tiempo con mi familia', ['familia']), c('aprender', 'Aprender algo nuevo'),
  r('porno', 'Pornografía', ['Sal del cuarto y deja el celular en otra parte.', 'Lávate la cara y ponte de pie.', 'Escríbele a alguien, aunque sea de otro tema.']),
  r('redes', 'Uso compulsivo de redes', ['Cierra la app y deja el celular en otra habitación.', 'Haz algo con las manos: dibujar, cocinar, ordenar.', 'Si quieres compañía, llama a alguien en vez de deslizar.']),
  r('perfiles', 'Revisar perfiles de mi ex', ['Pregúntate qué esperas encontrar y cómo te dejó la última vez.', 'Silencia o bloquea el perfil por hoy.', 'Escribe lo que querías decirle, aquí, sin enviarlo.']),
  r('procrastinar', 'Procrastinar', ['Haz solo los primeros 5 minutos.', 'Escribe el siguiente paso, muy pequeño.', 'Quita de la mesa lo que te distrae.']),
  r('desvelo', 'Desvelarme', ['Deja el celular cargando fuera del cuarto.', 'Apaga la luz y respira lento.', 'Anota en papel lo que te da vueltas.']),
];
export const IDEAS = ['Cambia de lugar.', 'Toma un vaso de agua.', 'Escríbele o llama a alguien.'];
export const DETONANTES = ['Soledad', 'Aburrimiento', 'Cansancio', 'Estrés', 'Celular en la cama', 'Redes', 'Recuerdos', 'Discusión', 'Alcohol', 'Otro'];
export const EMOCIONES = ['Tristeza', 'Ansiedad', 'Enojo', 'Culpa', 'Vacío', 'Nostalgia', 'Calma', 'Otra'];
