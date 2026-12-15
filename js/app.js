/* =============================================================================
   APP: une el estado, el render y el marcapáginas con la interfaz
   ============================================================================= */

import { LIBRO, PLIEGOS, PERSONAJES } from './historia.js';
import * as Estado from './estado.js';
import * as Marca from './marcapaginas.js';
import { pintarPagina, encajarBocadillos, vigilarImagenes, crearCargador } from './render.js';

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
  btnPersonajes: $('btn-personajes'),
  personajes: $('personajes'),
  personajesLista: $('personajes-lista'),
  personajesLibro: $('personajes-libro'),
  personajesCerrar: $('personajes-cerrar'),
  portada: $('portada'),
  portadaTitulo: $('portada-titulo'),
  abrirLibro: $('abrir-libro'),
};

const DURACION_HOJA = 700;   // igual que --duracion-hoja en el CSS
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
const pantallaEstrecha = matchMedia('(max-width: 720px)');

let estado = Estado.crearEstado();
let animando = false;
let libroCerrado = Boolean(dom.portada);   // al entrar se ve la portada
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
  encajarBocadillos(contenedor);
  vigilarImagenes(contenedor);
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

  precargarSiguientes();
}

function render() {
  pintar(dom.izq, 'izq');
  pintar(dom.der, 'der');
  actualizarInterfaz();
}

/* ---------- Precarga: descargar ya las imágenes del pliego siguiente ---------- */

const precargadas = new Set();
let temporizadorPrecarga = null;

/** Ids de los pliegos que se pueden ver al pasar página desde el actual. */
function pliegosSiguientes() {
  if (estado.pos < estado.ruta.length - 1) return [estado.ruta[estado.pos + 1]];
  const pliego = Estado.pliegoActual(estado);
  if (pliego.siguiente) return [pliego.siguiente];
  return (pliego.eleccion?.opciones ?? []).map((o) => o.destino);
}

/** Pide al navegador las imágenes de los pliegos siguientes (quedan en caché). */
function precargarSiguientes() {
  clearTimeout(temporizadorPrecarga);
  // Se espera un poco para no quitar velocidad a las imágenes de la página actual
  temporizadorPrecarga = setTimeout(() => {
    for (const id of pliegosSiguientes()) {
      const pliego = PLIEGOS[id];
      if (!pliego) continue;
      for (const v of [...(pliego.izquierda ?? []), ...(pliego.derecha ?? [])]) {
        if (!v.imagen || precargadas.has(v.imagen)) continue;
        precargadas.add(v.imagen);
        const img = new Image();
        img.decoding = 'async';
        img.src = v.imagen;
      }
    }
  }, 1200);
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
  vigilarImagenes(dom.hoja);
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
  if (libroCerrado) return abrirLibro();      // en la portada, «siguiente» abre el libro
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
  if (libroCerrado) return;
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

/* ---------- Portada: abrir el libro ---------- */

const DURACION_PORTADA = 1100;   // igual que la transición de .portada__tapa en el CSS

function abrirLibro() {
  if (!libroCerrado) return;
  libroCerrado = false;
  document.body.classList.remove('portada-activa');

  const terminar = () => {
    if (!dom.portada.isConnected) return;
    dom.portada.remove();
    dom.libro.classList.remove('libro--cerrado', 'libro--abriendo');
    recolocar();                            // los bocadillos ya tienen su tamaño real
    dom.btnSiguiente.focus({ preventScroll: true });
    // Si había un marcapáginas, se ofrece continuar ahora que el libro está abierto
    const guardada = Marca.leer();
    if (guardada && !Marca.estaEn(guardada, estado)) ofrecerContinuar(guardada);
  };

  if (sinMovimiento.matches) return terminar();
  // La tapa gira hacia la izquierda y el libro se centra mientras aparecen las páginas
  dom.libro.classList.add('libro--abriendo');
  dom.libro.classList.remove('libro--cerrado');
  setTimeout(terminar, DURACION_PORTADA + 100);
}

dom.abrirLibro.addEventListener('click', abrirLibro);

/* ---------- Panel de personajes ---------- */

function crearTarjetaPersonaje(p) {
  const li = document.createElement('li');
  li.className = 'personaje';

  const foto = document.createElement('div');
  foto.className = 'personaje__foto vineta--cargando';   // reutiliza el brillo de carga
  if (p.imagen) {
    const img = document.createElement('img');
    img.alt = `Retrato de ${p.nombre}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    const cargador = crearCargador(`Cargando retrato de ${p.nombre}…`);
    const listo = () => { foto.classList.remove('vineta--cargando'); cargador.remove(); };
    img.addEventListener('load', listo, { once: true });
    img.addEventListener('error', () => { listo(); img.remove(); }, { once: true });
    img.src = p.imagen;
    foto.append(img, cargador);
  } else {
    foto.classList.remove('vineta--cargando');
  }

  const texto = document.createElement('div');
  texto.className = 'personaje__texto';
  const nombre = document.createElement('h3');
  nombre.className = 'personaje__nombre';
  nombre.textContent = p.nombre;
  texto.append(nombre);
  if (p.papel) {
    const papel = document.createElement('span');
    papel.className = 'personaje__papel';
    papel.textContent = p.papel;
    texto.append(papel);
  }
  if (p.descripcion) {
    const desc = document.createElement('p');
    desc.className = 'personaje__descripcion';
    desc.textContent = p.descripcion;
    texto.append(desc);
  }

  li.append(foto, texto);
  return li;
}

let personajesCreados = false;

function abrirPersonajes() {
  if (!personajesCreados) {              // las tarjetas se crean la primera vez que se abre
    dom.personajesLista.replaceChildren(...PERSONAJES.map(crearTarjetaPersonaje));
    personajesCreados = true;
  }
  dom.personajesLibro.textContent = LIBRO.titulo;
  dom.personajes.hidden = false;
  dom.btnPersonajes.setAttribute('aria-expanded', 'true');
  dom.personajesCerrar.focus();
}

function cerrarPersonajes() {
  dom.personajes.hidden = true;
  dom.btnPersonajes.setAttribute('aria-expanded', 'false');
  dom.btnPersonajes.focus({ preventScroll: true });
}

dom.btnPersonajes.addEventListener('click', abrirPersonajes);
dom.personajesCerrar.addEventListener('click', cerrarPersonajes);
dom.personajes.addEventListener('click', (ev) => {
  if (ev.target === dom.personajes) cerrarPersonajes();   // clic fuera del panel
});

/* ---------- Visor: ampliar una viñeta al hacer clic ---------- */

// El HTML del visor se crea aquí para no tener que tocar index.html
const visor = document.createElement('div');
visor.className = 'visor';
visor.hidden = true;
visor.innerHTML = `
  <div class="visor__caja" role="dialog" aria-modal="true" aria-label="Viñeta ampliada">
    <div class="visor__marco"></div>
    <div class="visor__barra">
      <button class="visor__btn" type="button" data-accion="anterior" aria-label="Viñeta anterior">‹</button>
      <span class="visor__contador"></span>
      <button class="visor__btn" type="button" data-accion="siguiente" aria-label="Viñeta siguiente">›</button>
      <button class="visor__btn" type="button" data-accion="texto" aria-pressed="false">Ocultar texto (T)</button>
      <button class="visor__btn" type="button" data-accion="cerrar">Cerrar ✕</button>
    </div>
  </div>`;
document.body.append(visor);
const visorMarco = visor.querySelector('.visor__marco');
const visorContador = visor.querySelector('.visor__contador');
const visorBoton = (accion) => visor.querySelector(`[data-accion="${accion}"]`);

let visorLista = [];
let visorIndice = 0;
let visorSinTexto = false;

function abrirVisor(figura) {
  // Todas las viñetas del pliego abierto, en orden de lectura
  visorLista = [...dom.izq.querySelectorAll('.vineta'), ...dom.der.querySelectorAll('.vineta')];
  visorIndice = Math.max(0, visorLista.indexOf(figura));
  visor.hidden = false;
  mostrarVinetaVisor();
  visorBoton('cerrar').focus();
}

function mostrarVinetaVisor() {
  const original = visorLista[visorIndice];
  const { width, height } = original.getBoundingClientRect();
  const copia = original.cloneNode(true);
  copia.removeAttribute('tabindex');
  copia.removeAttribute('title');
  copia.style.gridColumn = '';
  copia.style.gridRow = '';
  visorMarco.style.setProperty('--ratio', width && height ? width / height : 1.5);
  visorMarco.replaceChildren(copia);
  encajarBocadillos(visorMarco);
  vigilarImagenes(visorMarco);
  visorContador.textContent = `${visorIndice + 1} / ${visorLista.length}`;
  visorBoton('anterior').disabled = visorIndice === 0;
  visorBoton('siguiente').disabled = visorIndice === visorLista.length - 1;
}

function moverVisor(paso) {
  const nuevo = visorIndice + paso;
  if (nuevo < 0 || nuevo >= visorLista.length) return;
  visorIndice = nuevo;
  mostrarVinetaVisor();
}

function alternarTextoVisor() {
  visorSinTexto = !visorSinTexto;
  visor.classList.toggle('visor--sin-texto', visorSinTexto);
  visorBoton('texto').setAttribute('aria-pressed', String(visorSinTexto));
  visorBoton('texto').textContent = visorSinTexto ? 'Mostrar texto (T)' : 'Ocultar texto (T)';
  if (!visorSinTexto) encajarBocadillos(visorMarco);
}

function cerrarVisor() {
  const original = visorLista[visorIndice];
  visor.hidden = true;
  visorMarco.replaceChildren();
  original?.focus({ preventScroll: true });
}

visor.addEventListener('click', (ev) => {
  if (ev.target === visor) return cerrarVisor();          // clic fuera de la viñeta
  const accion = ev.target.closest('[data-accion]')?.dataset.accion;
  if (accion === 'anterior') moverVisor(-1);
  else if (accion === 'siguiente') moverVisor(1);
  else if (accion === 'texto') alternarTextoVisor();
  else if (accion === 'cerrar') cerrarVisor();
});

// Deslizar el dedo dentro del visor pasa de viñeta
let toqueVisorX = null;
visor.addEventListener('touchstart', (ev) => { toqueVisorX = ev.changedTouches[0].clientX; }, { passive: true });
visor.addEventListener('touchend', (ev) => {
  if (toqueVisorX === null) return;
  const dx = ev.changedTouches[0].clientX - toqueVisorX;
  toqueVisorX = null;
  if (Math.abs(dx) > 50) moverVisor(dx < 0 ? 1 : -1);
});

// Abrir con clic o con Enter sobre una viñeta de las páginas
dom.libro.addEventListener('click', (ev) => {
  const figura = ev.target.closest('.vineta');
  if (figura && figura.closest('#pagina-izq, #pagina-der')) abrirVisor(figura);
});
dom.libro.addEventListener('keydown', (ev) => {
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList?.contains('vineta')) {
    ev.preventDefault();
    abrirVisor(ev.target);
  }
});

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
  if (!dom.personajes.hidden) {
    if (ev.key === 'Escape') cerrarPersonajes();
    return;
  }
  if (!visor.hidden) {
    if (ev.key === 'Escape') cerrarVisor();
    else if (ev.key === 'ArrowRight') { ev.preventDefault(); moverVisor(1); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); moverVisor(-1); }
    else if (ev.key === 't' || ev.key === 'T') alternarTextoVisor();
    return;
  }
  if (!dom.modal.hidden) {
    if (ev.key === 'Escape') cerrarModal();
    return;
  }
  if (ev.target instanceof Element && ev.target.closest('input, textarea, select, [contenteditable]')) return;
  if (libroCerrado) {
    // En la portada: Enter, espacio o → abren el libro (salvo si el foco está en otro botón)
    const enBoton = ev.target instanceof Element && ev.target.closest('button');
    if ((ev.key === 'Enter' || ev.key === ' ') && !enBoton) { ev.preventDefault(); abrirLibro(); return; }
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); abrirLibro(); return; }
    if (ev.key !== 'p' && ev.key !== 'P') return;   // solo se permite abrir los personajes
  }
  if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { ev.preventDefault(); siguiente(); }
  else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { ev.preventDefault(); anterior(); }
  else if ((ev.key === 'b' || ev.key === 'B') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) alternarMarca();
  else if ((ev.key === 'p' || ev.key === 'P') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) abrirPersonajes();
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
if (dom.portadaTitulo) dom.portadaTitulo.textContent = LIBRO.titulo;
document.title = LIBRO.titulo;
render();

// El libro ya tiene sus páginas: fuera el símbolo de carga general
// (cada imagen sigue mostrando el suyo hasta que termina de descargarse)
dom.libro.classList.remove('libro--cargando');
dom.libro.removeAttribute('aria-busy');
document.getElementById('carga-libro')?.remove();
if (dom.portada) vigilarImagenes(dom.portada);   // por si la portada ya estaba en caché

// Recolocar bocadillos cuando cambia el tamaño de la ventana o terminan de cargar las fuentes
let temporizadorResize = null;
const recolocar = () => {
  encajarBocadillos(dom.izq);
  encajarBocadillos(dom.der);
  if (!visor.hidden) encajarBocadillos(visorMarco);
};
window.addEventListener('resize', () => {
  clearTimeout(temporizadorResize);
  temporizadorResize = setTimeout(recolocar, 120);
});
document.fonts?.ready.then(recolocar);

// Sin portada (si se quita del HTML) se ofrece el marcapáginas nada más entrar
if (!libroCerrado) {
  const guardada = Marca.leer();
  if (guardada && !Marca.estaEn(guardada, estado)) ofrecerContinuar(guardada);
}
