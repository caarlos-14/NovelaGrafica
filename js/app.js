/* =============================================================================
   APP: une el estado, el render y el marcapáginas con la interfaz
   ============================================================================= */

import { LIBRO, PLIEGOS } from './historia.js';
import * as Estado from './estado.js';
import * as Marca from './marcapaginas.js';
import { pintarPagina } from './render.js';

const $ = (id) => document.getElementById(id);
const dom = {
  titulo: $('titulo-libro'),
  capitulo: $('capitulo'),
  insignia: $('insignia-pagina'),
  irMarca: $('ir-marca'),
  btnMarca: $('btn-marca'),
  btnMarcaTexto: $('btn-marca-texto'),
  libro: $('libro'),
  izq: $('pagina-izq'),
  der: $('pagina-der'),
  hoja: $('hoja-volteo'),
  cinta: $('cinta'),
  btnAnterior: $('btn-anterior'),
  btnSiguiente: $('btn-siguiente'),
  flechaAnterior: $('flecha-anterior'),
  flechaSiguiente: $('flecha-siguiente'),
  estadoPliego: $('estado-pliego'),
  aviso: $('aviso'),
  modal: $('modal'),
  modalTexto: $('modal-texto'),
  modalContinuar: $('modal-continuar'),
  modalEmpezar: $('modal-empezar'),
};

const DURACION_HOJA = 700;   // igual que --duracion-hoja en el CSS
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
const pantallaEstrecha = matchMedia('(max-width: 720px)');

let estado = Estado.crearEstado();
let animando = false;
let temporizadorAviso = null;

const acciones = {
  elegir: (i) => pasar('adelante', () => Estado.elegir(estado, i)),
  reiniciar: () => pasar('atras', () => Estado.reiniciar(estado)),
  otroCamino: () => pasar('atras', () => Estado.volverAUltimaEleccion(estado)),
};

/* ---------- Pintado ---------- */

function pintar(contenedor, lado) {
  const { izq, der } = Estado.paginas(estado);
  pintarPagina(contenedor, lado, {
    pliego: Estado.pliegoActual(estado),
    marcas: Estado.marcasHasta(estado),
    elegida: estado.elecciones[estado.pos],
    hayEleccionPrevia: Estado.hayEleccionPrevia(estado),
    numero: lado === 'izq' ? izq : der,
    acciones,
  });
}

function actualizarInterfaz() {
  const pliego = Estado.pliegoActual(estado);
  const { izq, der } = Estado.paginas(estado);

  dom.capitulo.textContent = [pliego.capitulo, pliego.seccion].filter(Boolean).join(' · ');
  dom.insignia.textContent = `Pág. ${izq} – ${der}`;
  dom.estadoPliego.textContent = `Pliego ${estado.pos + 1} de ${Estado.totalPliegos(estado)}`;

  const enInicio = estado.pos === 0;
  dom.btnAnterior.disabled = enInicio;
  dom.flechaAnterior.disabled = enInicio;

  const bloqueo = Estado.motivoBloqueo(estado);
  dom.btnSiguiente.textContent =
    bloqueo === 'eleccion' ? 'Elige un camino ↓' :
    bloqueo === 'final' ? 'Fin de este camino' : 'Página siguiente →';
  dom.btnSiguiente.classList.toggle('barra__btn--espera', bloqueo === 'eleccion');
  dom.btnSiguiente.disabled = bloqueo === 'final';
  dom.flechaSiguiente.disabled = bloqueo === 'final';

  const marca = Marca.leer();
  const aqui = Marca.estaEn(marca, estado);
  dom.cinta.classList.toggle('cinta--puesta', aqui);
  dom.cinta.setAttribute('aria-pressed', String(aqui));
  dom.cinta.title = aqui ? 'Quitar marcapáginas (B)' : 'Poner marcapáginas aquí (B)';
  dom.btnMarca.setAttribute('aria-pressed', String(aqui));
  dom.btnMarcaTexto.textContent = aqui ? 'Quitar marcapáginas' : 'Poner marcapáginas';
  dom.irMarca.hidden = !marca || aqui;
}

function render() {
  pintar(dom.izq, 'izq');
  pintar(dom.der, 'der');
  actualizarInterfaz();
}

/* ---------- Pasar página (con hoja que se voltea) ---------- */

/** Ejecuta una acción que cambia el estado y, si cambia de pliego, anima el paso. */
function pasar(direccion, accion) {
  if (animando) return false;
  if (!accion()) return false;
  if (sinMovimiento.matches || pantallaEstrecha.matches) render();
  else voltear(direccion);
  return true;
}

/*
  Hacia delante: la página derecha se levanta y cae sobre la izquierda.
    - frente de la hoja = copia de la página derecha antigua
    - dorso de la hoja  = página izquierda nueva
    - debajo queda ya la página derecha nueva
  Hacia atrás es lo mismo, en espejo.
*/
function voltear(direccion) {
  animando = true;
  const adelante = direccion === 'adelante';
  const ladoDebajo = adelante ? 'der' : 'izq';
  const ladoDestino = adelante ? 'izq' : 'der';
  const debajo = adelante ? dom.der : dom.izq;
  const destino = adelante ? dom.izq : dom.der;

  const frente = debajo.cloneNode(true);
  frente.removeAttribute('id');
  frente.classList.add('hoja__cara');

  const dorso = document.createElement('section');
  dorso.className = `pagina pagina--${ladoDestino} hoja__cara hoja__cara--dorso`;
  pintar(dorso, ladoDestino);

  pintar(debajo, ladoDebajo);
  dom.hoja.replaceChildren(frente, dorso);
  dom.hoja.className = `hoja-volteo hoja-volteo--${direccion}`;
  actualizarInterfaz();

  const terminar = () => {
    if (!animando) return;
    pintar(destino, ladoDestino);
    dom.hoja.className = 'hoja-volteo';
    dom.hoja.replaceChildren();
    animando = false;
  };
  dom.hoja.addEventListener('animationend', terminar, { once: true });
  setTimeout(terminar, DURACION_HOJA + 150);   // por si animationend no llega
}

/* ---------- Navegación ---------- */

function siguiente() {
  if (animando) return;
  if (pasar('adelante', () => Estado.avanzar(estado))) return;

  const bloqueo = Estado.motivoBloqueo(estado);
  if (bloqueo === 'eleccion') {
    const caja = dom.der.querySelector('.eleccion');
    if (caja) {
      caja.classList.remove('eleccion--atencion');
      void caja.offsetWidth;   // reinicia la animación
      caja.classList.add('eleccion--atencion');
      caja.querySelector('.opcion:not(:disabled)')?.focus({ preventScroll: true });
    }
    avisar('Elige un camino para seguir leyendo');
  } else if (bloqueo === 'final') {
    avisar('Has llegado al final de este camino');
  }
}

function anterior() {
  pasar('atras', () => Estado.retroceder(estado));
}

/* ---------- Marcapáginas ---------- */

function alternarMarca() {
  const marca = Marca.leer();
  const { izq, der } = Estado.paginas(estado);
  if (Marca.estaEn(marca, estado)) {
    Marca.borrar();
    avisar('Marcapáginas quitado');
  } else {
    Marca.guardar(estado);
    avisar(marca ? `Marcapáginas movido a las págs. ${izq}–${der}` : `Marcapáginas puesto en las págs. ${izq}–${der}`);
  }
  actualizarInterfaz();
}

function irAMarca() {
  const marca = Marca.leer();
  if (!marca) return;
  const direccion = marca.pos >= estado.pos ? 'adelante' : 'atras';
  pasar(direccion, () => { estado = Marca.aEstado(marca); return true; });
}

/* ---------- Aviso y diálogo ---------- */

function avisar(texto) {
  dom.aviso.textContent = texto;
  dom.aviso.classList.add('aviso--visible');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => dom.aviso.classList.remove('aviso--visible'), 2400);
}

function ofrecerContinuar(marca) {
  const pliego = PLIEGOS[marca.ruta[marca.pos]];
  const { izq, der } = Estado.paginas(marca);
  const donde = pliego.seccion ? `, en «${pliego.seccion}»` : '';
  dom.modalTexto.textContent = `Dejaste el marcapáginas en las páginas ${izq}–${der}${donde}. ¿Quieres seguir leyendo desde ahí?`;
  dom.modal.hidden = false;
  dom.modalContinuar.focus();
}

function cerrarModal() {
  dom.modal.hidden = true;
}

/* ---------- Eventos ---------- */

dom.btnSiguiente.addEventListener('click', siguiente);
dom.flechaSiguiente.addEventListener('click', siguiente);
dom.btnAnterior.addEventListener('click', anterior);
dom.flechaAnterior.addEventListener('click', anterior);
dom.cinta.addEventListener('click', alternarMarca);
dom.btnMarca.addEventListener('click', alternarMarca);
dom.irMarca.addEventListener('click', irAMarca);
dom.modalContinuar.addEventListener('click', () => { cerrarModal(); irAMarca(); });
dom.modalEmpezar.addEventListener('click', cerrarModal);

document.addEventListener('keydown', (ev) => {
  if (!dom.modal.hidden) {
    if (ev.key === 'Escape') cerrarModal();
    return;
  }
  if (ev.target instanceof Element && ev.target.closest('input, textarea, select, [contenteditable]')) return;
  if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); siguiente(); }
  else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); anterior(); }
  else if ((ev.key === 'b' || ev.key === 'B') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) alternarMarca();
});

// Deslizar el dedo para pasar página en móvil
let toqueX = null;
dom.libro.addEventListener('touchstart', (ev) => { toqueX = ev.changedTouches[0].clientX; }, { passive: true });
dom.libro.addEventListener('touchend', (ev) => {
  if (toqueX === null) return;
  const dx = ev.changedTouches[0].clientX - toqueX;
  toqueX = null;
  if (Math.abs(dx) > 60) (dx < 0 ? siguiente : anterior)();
});

/* ---------- Arranque ---------- */

Estado.validarHistoria();
dom.titulo.textContent = LIBRO.titulo;
document.title = LIBRO.titulo;
render();

const guardada = Marca.leer();
if (guardada && !Marca.estaEn(guardada, estado)) ofrecerContinuar(guardada);
