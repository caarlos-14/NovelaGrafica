/* =============================================================================
   HISTORIA DEL LIBRO
   -----------------------------------------------------------------------------
   Este es el único archivo que necesitas tocar para escribir tu historia.
   El resto (estado.js, render.js, app.js) es el "motor" del libro.

   ▸ Un PLIEGO es una doble página (izquierda + derecha).
   ▸ Cada página es una rejilla de 3 columnas × 3 filas. Cada viñeta ocupa
     "ancho" columnas y "alto" filas (por defecto 1 × 1). Intenta que cada
     página sume 9 celdas para que no queden huecos.
   ▸ Un pliego termina de UNA de estas tres formas:
       siguiente: 'id'          → se pasa de página sin preguntar
       eleccion: { ... }        → el lector elige por dónde sigue la historia
       final: { ... }           → fin de ese camino

   VIÑETA
     {
       ancho: 2, alto: 1,                    // celdas que ocupa (1–3)
       escena: 'Descripción de la escena',   // se ve mientras no haya imagen
       imagen: 'img/cabana.jpg',             // opcional
       cartela: 'Texto del narrador',        // opcional
       cartelaAbajo: true,                   // opcional: cartela abajo
       bocadillos: [                         // opcional
         { texto: 'Hola', x: 50, y: 40, tipo: 'dialogo' }  // x/y en % · tipo: dialogo | pensamiento | grito
       ],
       si: 'marca',        // opcional: solo se ve si el lector tiene esa marca
       siNo: 'marca',      // opcional: solo se ve si NO la tiene
     }

   MARCAS (para que las decisiones tengan consecuencias más adelante)
     alEntrar: { colgante: true }              // en un pliego: se gana al llegar
     opciones: [{ ..., marcas: { valiente: true } }]   // se gana al elegir
     opciones: [{ ..., requiere: 'colgante', pista: 'Texto si no la tienes' }]
     opciones: [{ ..., requiere: 'colgante', oculta: true }]  // ni se muestra sin la marca
   ============================================================================= */

export const LIBRO = {
  titulo: 'La Dueña y el Gato',
  inicio: 'inicio',     // id del primer pliego
  paginaInicial: 1,          // número de la página izquierda del primer pliego
  pieIzquierdo: 'Novela Gráfica',
};

/* -----------------------------------------------------------------------------
   HISTORIA DE EJEMPLO (sustitúyela por la tuya)

   lago-llegada → lago-orilla ─┬─ Seguir al martín pescador → hielo-centro ─┬─ Correr → cabana-puerta
                               │                                            └─ Quedarse quieta → final-hielo
                               └─ Ir hacia la cabaña ──────────────────────────→ cabana-puerta
   cabana-puerta ─┬─ Llamar a la puerta → final-cabana
                  └─ Usar el colgante (requiere «colgante») → final-secreto
   ----------------------------------------------------------------------------- */

export const PLIEGOS = {

  'inicio': {
    capitulo: 'Capítulo 1',
    seccion: 'El Amor Incondicional',
    izquierda: [
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/amanacer.jpeg', cartela: 'Amanece una bonita mañana en casa de Manuela y su gato!' },
      {imagen:'Imagenes/NovelaImagenes/levantarse.webp' },
      {imagen:'Imagenes/NovelaImagenes/desayunar.webp' },
      { ancho: 2, bocadillos: [{ texto: '¿Qué hacemos hoy?', x: 58, y: 12 },
        {texto: 'Miiiaaaauuuu!', x: 78, y: 42}
      ],imagen:'Imagenes/NovelaImagenes/planear.webp' },
      { ancho: 3, cartela: 'Manuela decidio salir a dar una vuelta con Michi para apovechar el día',imagen:'Imagenes/NovelaImagenes/salir.webp', cartelaAbajo: true },
    ],
    derecha: [
      { imagen:'Imagenes/NovelaImagenes/paseo.webp' },
      { imagen:'Imagenes/NovelaImagenes/cordones.webp', bocadillos: [{ texto: 'Vaya... El cordón', x: 62, y: 12 }] },
      { imagen:'Imagenes/NovelaImagenes/BuenaFe.webp', bocadillos: [{ texto: 'Gracias Michi!', x: 62, y: 12 }] },
      { imagen:'Imagenes/NovelaImagenes/parque.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/encuentro.webp',bocadillos: [{ texto: 'Hola Kevin', x: 35, y: 22 },{texto: 'Hola Manuela',x: 70, y: 5 }]},
      { imagen:'Imagenes/NovelaImagenes/PropuestaComida.webp'},
      { ancho:2 ,imagen:'Imagenes/NovelaImagenes/comida.webp',bocadillos: [{ texto: '¿Que vamos a pedir?', x: 35, y: 22 }]},
    ],
    siguiente: 'el-viaje',
  },

  'el-viaje': {
    capitulo: 'Capítulo 2',
    seccion: 'La Decisión',
    izquierda: [
      { ancho: 2, imagen:'Imagenes/NovelaImagenes/invitacionViaje.webp' },
      { imagen:'Imagenes/NovelaImagenes/PensandoManuela.webp' },
      { imagen:'Imagenes/NovelaImagenes/despedida.webp'},
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/cocheRoto.webp'},
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/manuelaConsolando.webp'},
      { imagen:'Imagenes/NovelaImagenes/costoArregloCoche.webp'},
    ],
    derecha: [
      { alto:2,imagen:'Imagenes/NovelaImagenes/pensandoArreglo.webp'   },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/concursoFelino.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/posibleTrabajo.webp' },
    ],
    eleccion: {
      pregunta: '¿Por dónde sigue la historia?',
      opciones: [
        { texto: 'Participar en el concurso', destino: 'concurso-felino' },
        { texto: 'Ir con Kevin para intentar conseguir el puesto de gerente', destino: 'trabajo-gerente' },
      ],
    },
  },

  'trabajo-gerente': {
    capitulo: 'Capítulo 3',
    seccion: 'La Oportunidad',
    izquierda: [
      { ancho: 2, imagen:'Imagenes/NovelaImagenes/mensajeQuedada.webp' },
      { imagen:'Imagenes/NovelaImagenes/maleta.webp' },
      { ancho: 3,imagen:'Imagenes/NovelaImagenes/dormir.webp' },
      { imagen:'Imagenes/NovelaImagenes/caminoAeropuerto.webp' },
      { ancho: 2, imagen:'Imagenes/NovelaImagenes/viajeItalia.webp'},
    ],
    derecha: [
      { ancho: 3, imagen:'Imagenes/NovelaImagenes/Viajando.webp'},
      { imagen:'Imagenes/NovelaImagenes/Italia.webp' },
      { ancho: 2, imagen:'Imagenes/NovelaImagenes/DecisionEstancia.webp' },
    ],
    eleccion: {
      pregunta: '¿Qué hace?',
      opciones: [
        { texto: 'Estancia con Kevin', destino: 'estancia-italia'},
        { texto: 'Estancia sola', destino: 'estancia-sola'},
      ],
    },
  },

  'concurso-felino': {
    capitulo: 'Capítulo 3',
    seccion: 'La Inscripción',
    izquierda: [
      { imagen:'Imagenes/NovelaImagenes/emocionConcurso.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/esperanzaConcurso.webp' },
      { imagen:'Imagenes/NovelaImagenes/inscripcionConcurso.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/imprimiendoFormulario.webp' },
      { imagen:'Imagenes/NovelaImagenes/lugarConcurso.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/concursoFila.webp' }
    ],
    derecha: [
      { imagen:'Imagenes/NovelaImagenes/mitadCola.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/casiInscripcion.webp' },
      { ancho:3,imagen:'Imagenes/NovelaImagenes/ultimaPlaza.webp'  },
    ],
    eleccion: {
      opciones: [
        { texto: 'Lista de Espera', destino: 'lista-espera' },
        { texto: 'Aceptar Concurso Premio Reducido', destino: 'participacion' },
      ],
    },
  },

    'lista-espera': {
    capitulo: 'Capítulo 4',
    seccion: 'Lista de Espera',
    izquierda: [
      { imagen:'Imagenes/NovelaImagenes/listaEspera.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/volviendoCasa.webp' },
      { imagen:'Imagenes/NovelaImagenes/comentandoPadres.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/centrandoseManuela.webp' },
      { imagen:'Imagenes/NovelaImagenes/BusquedaTrabajo.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/PadreRevisando.webp' }
    ],
    derecha: [
      { imagen:'Imagenes/NovelaImagenes/padreAbrazando.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/llamadaConcurso.webp' },
      { ancho:3,imagen:'Imagenes/NovelaImagenes/decisionAccion.webp'  },
    ],
    eleccion: {
      opciones: [
        { texto: 'Aceptar Concurso', destino: 'participacion' },
        { texto: 'Denegar Concurso', destino: 'trabajo'},
      ],
    },
  },

    'estancia-italia': {
    capitulo: 'Capítulo 4',
    seccion: 'El trabajo',
    izquierda: [
      { ancho: 2, imagen:'Imagenes/NovelaImagenes/taxi.webp' },
      { imagen:'Imagenes/NovelaImagenes/vistasTaxi.webp' },
      { ancho: 3,imagen:'Imagenes/NovelaImagenes/estanciaConjunta.webp' },
      { imagen:'Imagenes/NovelaImagenes/checkinRoma.webp' },
      { ancho: 2, imagen:'Imagenes/NovelaImagenes/habitacionRoma.webp'},
    ],
    derecha: [
      { ancho: 3, imagen:'Imagenes/NovelaImagenes/preparandosePrueba.webp'},
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/entrenamiento.webp' },
      { imagen:'Imagenes/NovelaImagenes/comidaprePruebas.webp' },
    ],
    eleccion: {
      pregunta: 'Descrube el final!',
      opciones: [
        { texto: 'Pruebas de Acceso', destino: 'final-italia'},
      ],
    },
  },

    'estancia-sola': {
    capitulo: 'Capítulo 4',
    seccion: 'El trabajo',
    izquierda: [
      { ancho: 2, imagen:'Imagenes/NovelaImagenes/caminoManuela.webp' },
      { imagen:'Imagenes/NovelaImagenes/hotelManuela.webp' },
      { ancho: 3,imagen:'Imagenes/NovelaImagenes/checinManuela.webp' },
      { imagen:'Imagenes/NovelaImagenes/habitacionManuela.webp' },
      { ancho: 2, imagen:'Imagenes/NovelaImagenes/ManuelaGerente.webp'},
    ],
    derecha: [
      { ancho: 3, imagen:'Imagenes/NovelaImagenes/caminoPruebas.webp'},
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/entrenamiento.webp' },
      { imagen:'Imagenes/NovelaImagenes/comidaprePruebas.webp' },
    ],
    eleccion: {
      pregunta: 'Descrube el final!',
      opciones: [
        { texto: 'Pruebas de Acceso', destino: 'final-italia'},
      ],
    },
  },

  'final-italia': {
    capitulo: 'Capítulo 5',
    seccion: 'Las Pruebas',
    izquierda: [
      { ancho: 3, alto: 2,imagen:'Imagenes/NovelaImagenes/pruebasGerente.webp' },
      { ancho: 3, imagen:'Imagenes/NovelaImagenes/pruebasKevin.webp' },
    ],
    derecha: [
      { ancho: 3,imagen:'Imagenes/NovelaImagenes/confirmacion.webp' },
      { ancho: 3,imagen:'Imagenes/NovelaImagenes/notificacion.webp' }
    ],
    final: { titulo: 'Fin', texto: 'Final 1 de 3 · «Las Pruebas de Acceso»' },
  },

    'participacion': {
    capitulo: 'Capítulo 5',
    seccion: 'La Participacion',
    izquierda: [
      { imagen:'Imagenes/NovelaImagenes/gatoConcurso.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/peluqueriaCanina.webp' },
      { imagen:'Imagenes/NovelaImagenes/gatoBonito.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/otroEjercicioGato.webp' },
      { imagen:'Imagenes/NovelaImagenes/llegadaConcurso.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/comienzoConcurso.webp' }
    ],
    derecha: [
      { imagen:'Imagenes/NovelaImagenes/pruebaConcurso.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/premioTres.webp' },
      { ancho:3,imagen:'Imagenes/NovelaImagenes/agradecimiento.webp'  },
    ],
    final: { titulo: 'Fin', texto: 'Final 2 de 3 · «Participacion en el Concurso»' },
  },

    'trabajo': {
    capitulo: 'Capítulo 5',
    seccion: 'La Participacion',
    izquierda: [
      { imagen:'Imagenes/NovelaImagenes/.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/.webp' },
      { imagen:'Imagenes/NovelaImagenes/.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/.webp' },
      { imagen:'Imagenes/NovelaImagenes/.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/.webp' }
    ],
    derecha: [
      { imagen:'Imagenes/NovelaImagenes/.webp' },
      { ancho: 2,imagen:'Imagenes/NovelaImagenes/.webp' },
      { ancho:3,imagen:'Imagenes/NovelaImagenes/.webp'  },
    ],
  final: { titulo: 'Fin', texto: 'Final 3 de 3 · «El trabajo»' },
  },

  'final-secreto': {
    capitulo: 'Capítulo V',
    seccion: 'La Cabaña',
    izquierda: [
      { ancho: 3, escena: 'La cerradura se funde como nieve al sol', cartela: 'El hielo de la cerradura se deshizo al tocar la pluma.' },
      { ancho: 2, escena: 'Dentro: cientos de plumas de plata colgadas del techo' },
      { escena: 'El martín pescador entra por la ventana' },
      { ancho: 3, escena: 'Las plumas brillan todas a la vez' },
    ],
    derecha: [
      { ancho: 3, alto: 2, escena: 'Plano final: la cabaña ilumina todo el lago de azul', bocadillos: [{ texto: 'Así que este era el camino de vuelta.', x: 50, y: 72, tipo: 'pensamiento' }] },
    ],
    final: { titulo: 'Fin', texto: 'Final secreto · «La pluma de plata»' },
  },
};
