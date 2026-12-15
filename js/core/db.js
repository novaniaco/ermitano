// Capa mínima sobre IndexedDB. Si el navegador la bloquea, la app sigue en memoria
// y avisa al usuario con `persistente === false`.
const NOMBRE = 'ermitano-2027', VERSION = 2, ALMACENES = ['general', 'dias', 'fotos'];
let base = null;
const memoria = { general: new Map(), dias: new Map(), fotos: new Map() };
export let persistente = true;

const pedir = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });

export async function abrir() {
  try {
    const r = indexedDB.open(NOMBRE, VERSION);
    r.onupgradeneeded = () => {
      for (const a of ALMACENES) if (!r.result.objectStoreNames.contains(a)) r.result.createObjectStore(a);
    };
    base = await pedir(r);
    // Si otra pestaña actualiza la versión, se libera la conexión para no bloquearla.
    base.onversionchange = () => base.close();
  } catch { persistente = false; }
}

export async function leer(almacen, k) {
  if (!base) return memoria[almacen].get(k);
  return pedir(base.transaction(almacen).objectStore(almacen).get(k));
}

export async function guardar(almacen, k, valor) {
  if (!base) { memoria[almacen].set(k, valor); return; }
  const t = base.transaction(almacen, 'readwrite');
  t.objectStore(almacen).put(valor, k);
  await new Promise((ok, mal) => { t.oncomplete = ok; t.onerror = t.onabort = () => mal(t.error); });
}

export async function todo(almacen) {
  if (!base) return Object.fromEntries(memoria[almacen]);
  const s = base.transaction(almacen).objectStore(almacen);
  const [k, v] = await Promise.all([pedir(s.getAllKeys()), pedir(s.getAll())]);
  return Object.fromEntries(k.map((x, i) => [x, v[i]]));
}

export async function quitar(almacen, k) {
  if (!base) { memoria[almacen].delete(k); return; }
  const t = base.transaction(almacen, 'readwrite'); t.objectStore(almacen).delete(k);
  await new Promise((ok, mal) => { t.oncomplete = ok; t.onerror = t.onabort = () => mal(t.error); });
}

// Solo toca los almacenes incluidos en `datos`. Reemplaza todo en una sola transacción: o se restaura completo, o no cambia nada.
export async function reemplazar(datos) {
  if (!base) { for (const a of Object.keys(datos)) memoria[a] = new Map(Object.entries(datos[a])); return; }
  const t = base.transaction(ALMACENES, 'readwrite');
  for (const a of Object.keys(datos)) {
    const s = t.objectStore(a); s.clear();
    for (const [k, v] of Object.entries(datos[a])) s.put(v, k);
  }
  await new Promise((ok, mal) => { t.oncomplete = ok; t.onerror = t.onabort = () => mal(t.error); });
}
