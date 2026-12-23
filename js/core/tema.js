// Colores y tipografías que el usuario puede elegir. Se aplican con atributos en <html>.
export const TEMAS = { violeta: ['Violeta', '#8d6bff'], azul: ['Azul sistema', '#3d8bff'], cian: ['Cian', '#1fc2d1'], esmeralda: ['Esmeralda', '#2fbf71'], dorado: ['Dorado', '#e0a526'], carmesi: ['Carmesí', '#e5484d'], rosa: ['Rosa', '#e85aa8'] };
export const LETRAS = { grotesk: ['Moderna', 'Grotesk'], sistema: ['Sistema', 'Sistema'], legible: ['Muy legible', 'Legible'], redonda: ['Redonda', 'Redonda'] };
export function aplicarTema(p = {}) {
  const r = document.documentElement;
  r.dataset.tema = p.tema in TEMAS ? p.tema : 'violeta';
  r.dataset.letra = p.letra in LETRAS ? p.letra : 'grotesk';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#07060b');
}
