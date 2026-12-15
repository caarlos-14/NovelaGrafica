/* =============================================================================
   RENDER: convierte los datos de un pliego en HTML
   -----------------------------------------------------------------------------
   Todo el texto de la historia se inserta con textContent (nunca innerHTML),
   así un texto con "<" o comillas no rompe la página.
   ============================================================================= */

import { LIBRO } from './historia.js';
import { cumple } from './estado.js';

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto != null) el.textContent = texto;
  return el;
}

// Icono de bocadillo (SVG fijo, no viene de la historia)
const ICONO_DIALOGO = '<svg viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3 6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>';

function ocupar(el, ancho = 1, alto = 1) {
  el.style.gridColumn = `span ${ancho}`;
  el.style.gridRow = `span ${alto}`;
}

const esVisible = (vineta, marcas) =>
  (!vineta.si || cumple(vineta.si, marcas)) && (!vineta.siNo || !cumple(vineta.siNo, marcas));

/* ---------- Símbolo de carga de las imágenes ---------- */

/** Círculo que gira + texto para lectores de pantalla. */
export function crearCargador(texto = 'Cargando…') {
  const cargador = crear('span', 'cargador');
  cargador.setAttribute('role', 'status');
  cargador.append(crear('span', 'cargador__rueda'), crear('span', 'solo-lectores', texto));
  return cargador;
}

/** Quita el símbolo de carga de la viñeta de esa imagen (o marca el error). */
function marcarImagen(img, ok) {
  const figura = img.closest('.vineta');
  if (!figura) return;
  figura.classList.remove('vineta--cargando');
  figura.classList.toggle('vineta--error', !ok);
  figura.querySelector('.cargador')?.remove();
  if (!ok && !figura.querySelector('.vineta__fallo')) {
    figura.append(crear('span', 'vineta__fallo', 'No se pudo cargar la imagen'));
  }
}

/**
 * Revisa las imágenes que ya estaban en caché (cargadas antes de poner el
 * aviso de "load"). Se llama cada vez que se pinta o se clona una viñeta.
 */
export function vigilarImagenes(raiz) {
  for (const img of raiz.querySelectorAll('.vineta--cargando .vineta__img')) {
    if (img.complete) marcarImagen(img, img.naturalWidth > 0);
  }
}

// "load" y "error" no suben por el DOM, pero sí se pueden capturar desde
// document: así sirve para las viñetas de las páginas, de la hoja que se
// voltea y del visor, aunque sean copias (cloneNode).
for (const tipo of ['load', 'error']) {
  document.addEventListener(tipo, (ev) => {
    if (ev.target instanceof HTMLImageElement && ev.target.classList.contains('vineta__img')) {
      marcarImagen(ev.target, tipo === 'load' && ev.target.naturalWidth > 0);
    }
  }, true);
}

/* ---------- Piezas ---------- */

function crearVineta(v) {
  const figura = crear('figure', 'vineta');
  ocupar(figura, v.ancho, v.alto);
  if (v.escena) figura.setAttribute('aria-label', v.escena);
  figura.tabIndex = 0;                       // se puede abrir con el teclado (Enter)
  figura.title = 'Ampliar viñeta';

  if (v.imagen) {
    const img = crear('img', 'vineta__img');
    img.alt = v.escena ?? '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = v.imagen;
    // Mientras la imagen no llega se ve el símbolo de carga (ver vigilarImagenes)
    figura.classList.add('vineta--cargando');
    figura.append(img, crearCargador('Cargando imagen…'));
  } else {
    figura.append(crear('span', 'vineta__escena', v.escena ?? ''));
  }

  if (v.cartela) {
    const cartela = crear('p', v.cartelaAbajo ? 'cartela cartela--abajo' : 'cartela', v.cartela);
    if (v.cartela.length <= 14) cartela.classList.add('cartela--corta');
    figura.append(cartela);
  }

  // Icono que avisa de que la viñeta tiene texto (se lee al ampliarla)
  if (v.cartela || v.bocadillos?.length) {
    const icono = crear('span', 'vineta__icono');
    icono.setAttribute('aria-hidden', 'true');
    icono.innerHTML = ICONO_DIALOGO;
    figura.append(icono);
    figura.title = 'Pulsa para leer el diálogo';
  }

  for (const b of v.bocadillos ?? []) {
    const bocadillo = crear('p', `bocadillo bocadillo--${b.tipo ?? 'dialogo'}`, b.texto);
    bocadillo.style.left = `${b.x ?? 50}%`;
    bocadillo.style.top = `${b.y ?? 50}%`;
    if (String(b.texto).length <= 14) bocadillo.classList.add('bocadillo--corto');
    if (b.tamano) bocadillo.style.setProperty('--escala', b.tamano);
    figura.append(bocadillo);
  }
  return figura;
}

function crearEleccion(eleccion, { marcas, elegida, acciones }) {
  const caja = crear('div', 'eleccion');
  ocupar(caja, eleccion.ancho ?? 3, eleccion.alto ?? 1);
  caja.append(crear('p', 'eleccion__pregunta', eleccion.pregunta ?? '¿Por dónde sigue la historia?'));

  const lista = crear('div', 'eleccion__opciones');
  eleccion.opciones.forEach((opcion, i) => {
    const disponible = !opcion.requiere || cumple(opcion.requiere, marcas);
    if (!disponible && opcion.oculta) return;

    const boton = crear('button', 'opcion');
    boton.type = 'button';
    boton.append(crear('span', 'opcion__texto', opcion.texto));
    if (!disponible) {
      boton.disabled = true;
      boton.classList.add('opcion--bloqueada');
      if (opcion.pista) boton.append(crear('span', 'opcion__pista', opcion.pista));
    }
    if (elegida === i) {
      boton.classList.add('opcion--elegida');
      boton.setAttribute('aria-pressed', 'true');
    }
    boton.addEventListener('click', () => acciones.elegir(i));
    lista.append(boton);
  });

  caja.append(lista);
  return caja;
}

function crearFinal(final, { hayEleccionPrevia, acciones }) {
  const caja = crear('div', 'final');
  ocupar(caja, final.ancho ?? 3, final.alto ?? 1);
  caja.append(crear('p', 'final__titulo', final.titulo ?? 'Fin'));
  if (final.texto) caja.append(crear('p', 'final__texto', final.texto));

  const botones = crear('div', 'final__botones');
  const inicio = crear('button', null, 'Volver a empezar');
  inicio.type = 'button';
  inicio.addEventListener('click', acciones.reiniciar);
  botones.append(inicio);

  caja.append(botones);
  return caja;
}

function crearPie(lado, numero, texto) {
  const pie = crear('footer', 'pagina__pie');
  const num = crear('span', 'pagina__numero', String(numero));
  const txt = crear('span', 'pagina__texto', texto ?? '');
  if (lado === 'izq') pie.append(num, txt);
  else pie.append(txt, num);
  return pie;
}

/* ---------- Página completa ---------- */

/**
 * Pinta una página (izquierda o derecha) dentro de "contenedor".
 * ctx = { pliego, marcas, elegida, hayEleccionPrevia, numero, acciones }
 */
export function pintarPagina(contenedor, lado, ctx) {
  const { pliego, marcas, numero } = ctx;
  const vinetas = pliego[lado === 'izq' ? 'izquierda' : 'derecha'] ?? [];

  const hijos = vinetas.filter((v) => esVisible(v, marcas)).map(crearVineta);

  // La elección o el final siempre van en la página derecha, al final de la rejilla
  if (lado === 'der') {
    if (pliego.eleccion) hijos.push(crearEleccion(pliego.eleccion, ctx));
    else if (pliego.final) hijos.push(crearFinal(pliego.final, ctx));
  }

  hijos.push(crearPie(lado, numero, lado === 'izq' ? LIBRO.pieIzquierdo : pliego.seccion));
  contenedor.replaceChildren(...hijos);
}

/* ---------- Que ningún bocadillo se salga de su viñeta ---------- */

/** Mueve los bocadillos que se salen por un borde hasta que quepan dentro. */
export function encajarBocadillos(raiz) {
  const margen = 4;
  for (const bocadillo of raiz.querySelectorAll('.bocadillo')) {
    bocadillo.style.translate = '';                      // vuelve a la posición x/y original
    const v = bocadillo.parentElement.getBoundingClientRect();
    const b = bocadillo.getBoundingClientRect();
    if (!v.width || !b.width) continue;                  // aún no está en pantalla
    let dx = 0, dy = 0;
    if (b.right > v.right - margen) dx = v.right - margen - b.right;
    if (b.left + dx < v.left + margen) dx = v.left + margen - b.left;
    if (b.bottom > v.bottom - margen) dy = v.bottom - margen - b.bottom;
    if (b.top + dy < v.top + margen) dy = v.top + margen - b.top;
    if (dx || dy) bocadillo.style.translate = `${Math.round(dx)}px ${Math.round(dy)}px`;
  }
}