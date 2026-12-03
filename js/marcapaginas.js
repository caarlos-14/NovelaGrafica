/* =============================================================================
   MARCAPÁGINAS
   -----------------------------------------------------------------------------
   Guarda en el navegador (localStorage) el punto exacto de lectura: el camino
   recorrido, el pliego abierto y las elecciones hechas. Así, al volver, el
   lector continúa en la misma rama de la historia.
   Si el navegador no deja usar localStorage (modo privado estricto, etc.),
   se guarda solo en memoria mientras la página siga abierta.
   ============================================================================= */

import { PLIEGOS } from './historia.js';

const CLAVE = 'cronicas-invierno-azul:marcapaginas:v1';   // cambia "v1" si rehaces la historia
let enMemoria = null;

function esValida(marca) {
  return Boolean(marca)
    && Array.isArray(marca.ruta) && marca.ruta.length > 0
    && marca.ruta.every((id) => PLIEGOS[id])          // por si borraste pliegos de la historia
    && Number.isInteger(marca.pos) && marca.pos >= 0 && marca.pos < marca.ruta.length
    && typeof marca.elecciones === 'object' && marca.elecciones !== null;
}

export function leer() {
  try {
    const texto = localStorage.getItem(CLAVE);
    if (texto === null) return esValida(enMemoria) ? enMemoria : null;
    const marca = JSON.parse(texto);
    return esValida(marca) ? marca : null;
  } catch {
    return esValida(enMemoria) ? enMemoria : null;
  }
}

export function guardar(estado) {
  const marca = {
    ruta: [...estado.ruta],
    pos: estado.pos,
    elecciones: { ...estado.elecciones },
    fecha: Date.now(),
  };
  enMemoria = marca;
  try { localStorage.setItem(CLAVE, JSON.stringify(marca)); } catch { /* se queda en memoria */ }
  return marca;
}

export function borrar() {
  enMemoria = null;
  try { localStorage.removeItem(CLAVE); } catch { /* nada que hacer */ }
}

/** ¿El marcapáginas está en el pliego que se ve ahora (y por el mismo camino)? */
export function estaEn(marca, estado) {
  if (!marca || marca.pos !== estado.pos) return false;
  const camino = (e) => e.ruta.slice(0, e.pos + 1).join('|');
  return camino(marca) === camino(estado);
}

/** Convierte un marcapáginas en un estado de lectura nuevo. */
export function aEstado(marca) {
  return { ruta: [...marca.ruta], pos: marca.pos, elecciones: { ...marca.elecciones } };
}
