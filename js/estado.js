/* =============================================================================
   ESTADO DE LECTURA (lógica pura, sin DOM)
   -----------------------------------------------------------------------------
   estado = {
     ruta: ['lago-llegada', 'lago-orilla', 'hielo-centro'],  // pliegos recorridos
     pos: 2,                                                 // pliego abierto ahora
     elecciones: { 1: 0 }   // índice en la ruta → opción elegida en ese pliego
   }
   Las elecciones se guardan por posición en la ruta (no por id) para que la
   historia pueda tener bucles (volver a un pliego ya visitado) sin romperse.
   Las marcas no se guardan: se recalculan recorriendo la ruta, así siempre
   cuadran con el camino que de verdad ha seguido el lector.
   ============================================================================= */

import { LIBRO, PLIEGOS } from './historia.js';

export function crearEstado() {
  return { ruta: [LIBRO.inicio], pos: 0, elecciones: {} };
}

export const idActual = (e) => e.ruta[e.pos];
export const pliegoActual = (e) => PLIEGOS[idActual(e)];

/** ¿Tiene el lector todas las marcas pedidas? Acepta 'marca' o ['a', 'b']. */
export function cumple(condicion, marcas) {
  return [].concat(condicion).every((m) => Boolean(marcas[m]));
}

/** Marcas acumuladas hasta el pliego abierto (incluidas las de alEntrar de este). */
export function marcasHasta(e, hasta = e.pos) {
  const marcas = {};
  for (let i = 0; i <= hasta; i++) {
    const pliego = PLIEGOS[e.ruta[i]];
    Object.assign(marcas, pliego.alEntrar);
    const elegida = e.elecciones[i];
    // La marca de una opción cuenta a partir del pliego siguiente
    if (i < hasta && pliego.eleccion && elegida != null) {
      Object.assign(marcas, pliego.eleccion.opciones[elegida]?.marcas);
    }
  }
  return marcas;
}

/** Por qué no se puede pasar de página: null | 'eleccion' | 'final' */
export function motivoBloqueo(e) {
  if (e.pos < e.ruta.length - 1) return null;   // ya hay camino leído por delante
  const pliego = pliegoActual(e);
  if (pliego.siguiente) return null;
  if (pliego.eleccion) return 'eleccion';
  return 'final';
}

/* ---------- Acciones: devuelven true si el libro cambia de pliego ---------- */

export function avanzar(e) {
  if (e.pos < e.ruta.length - 1) { e.pos++; return true; }
  const { siguiente } = pliegoActual(e);
  if (!siguiente) return false;
  e.ruta.push(siguiente);
  e.pos++;
  return true;
}

export function retroceder(e) {
  if (e.pos === 0) return false;
  e.pos--;
  return true;
}

export function elegir(e, indice) {
  const opcion = pliegoActual(e).eleccion?.opciones[indice];
  if (!opcion) return false;
  if (opcion.requiere && !cumple(opcion.requiere, marcasHasta(e))) return false;

  // Misma opción que ya se eligió antes: solo avanzamos por el camino conocido
  if (e.elecciones[e.pos] === indice && e.ruta[e.pos + 1] === opcion.destino) {
    e.pos++;
    return true;
  }

  // Camino nuevo: se descarta lo que se había leído por delante
  e.ruta = e.ruta.slice(0, e.pos + 1);
  for (const clave of Object.keys(e.elecciones)) {
    if (Number(clave) > e.pos) delete e.elecciones[clave];
  }
  e.elecciones[e.pos] = indice;
  e.ruta.push(opcion.destino);
  e.pos++;
  return true;
}

export function reiniciar(e) {
  Object.assign(e, crearEstado());
  return true;
}

export function hayEleccionPrevia(e) {
  return e.ruta.slice(0, e.pos).some((id) => PLIEGOS[id].eleccion);
}

/** Vuelve al último pliego con elección para probar otro camino. */
export function volverAUltimaEleccion(e) {
  for (let i = e.pos - 1; i >= 0; i--) {
    if (PLIEGOS[e.ruta[i]].eleccion) { e.pos = i; return true; }
  }
  return false;
}

/* ---------- Datos para la interfaz ---------- */

export function paginas(e) {
  const izq = LIBRO.paginaInicial + e.pos * 2;
  return { izq, der: izq + 1 };
}

const hijosDe = (pliego) =>
  pliego.siguiente ? [pliego.siguiente] : (pliego.eleccion?.opciones ?? []).map((o) => o.destino);

const cacheRestantes = new Map();
/** Pliegos que quedan, como máximo, desde un pliego hasta un final. */
function restantes(id, visitando = new Set()) {
  if (cacheRestantes.has(id)) return cacheRestantes.get(id);
  if (visitando.has(id) || !PLIEGOS[id]) return 0;   // evita bucles infinitos
  visitando.add(id);
  const hijos = hijosDe(PLIEGOS[id]);
  const valor = hijos.length ? 1 + Math.max(...hijos.map((h) => restantes(h, visitando))) : 0;
  visitando.delete(id);
  cacheRestantes.set(id, valor);
  return valor;
}

/** Total estimado de pliegos del camino actual (el camino más largo posible). */
export function totalPliegos(e) {
  return e.ruta.length + restantes(e.ruta[e.ruta.length - 1]);
}

/* ---------- Comprobación de la historia (avisa en la consola) ---------- */

export function validarHistoria() {
  const avisos = [];
  if (!PLIEGOS[LIBRO.inicio]) avisos.push(`El pliego de inicio «${LIBRO.inicio}» no existe.`);

  for (const [id, pliego] of Object.entries(PLIEGOS)) {
    const salidas = [pliego.siguiente, pliego.eleccion, pliego.final].filter(Boolean).length;
    if (salidas === 0) avisos.push(`«${id}» no tiene siguiente, eleccion ni final.`);
    if (salidas > 1) avisos.push(`«${id}» tiene más de una salida (usa solo siguiente, eleccion o final).`);
    for (const destino of hijosDe(pliego)) {
      if (!PLIEGOS[destino]) avisos.push(`«${id}» lleva a «${destino}», que no existe.`);
    }
  }

  // Pliegos a los que no se puede llegar nunca
  const alcanzables = new Set();
  const pendientes = [LIBRO.inicio];
  while (pendientes.length) {
    const id = pendientes.pop();
    if (alcanzables.has(id) || !PLIEGOS[id]) continue;
    alcanzables.add(id);
    pendientes.push(...hijosDe(PLIEGOS[id]));
  }
  for (const id of Object.keys(PLIEGOS)) {
    if (!alcanzables.has(id)) avisos.push(`«${id}» no es alcanzable desde el inicio.`);
  }

  if (avisos.length) console.warn('Revisa js/historia.js:\n- ' + avisos.join('\n- '));
  return avisos;
}
