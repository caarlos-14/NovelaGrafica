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
  inicio: 'lago-llegada',     // id del primer pliego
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

  'lago-llegada': {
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
    siguiente: 'lago-orilla',
  },

  'lago-orilla': {
    capitulo: 'Capítulo 2',
    seccion: 'El Viaje',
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
      ancho: 3, alto: 1,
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
    seccion: 'La Cabaña',
    izquierda: [
      { ancho: 3, escena: 'La cabaña entre los pinos, el farol encendido', cartela: 'De cerca, la cabaña parecía más vieja que el propio bosque.' },
      // Estas dos viñetas son alternativas: solo se ve una según lo que hizo el lector
      { ancho: 2, si: 'huyoDelHielo', escena: 'Botas empapadas, respiración agitada', bocadillos: [{ texto: 'Por poco…', x: 62, y: 45 }] },
      { ancho: 2, siNo: 'huyoDelHielo', escena: 'Llega caminando despacio por la nieve' },
      { escena: 'Huellas que no son suyas' },
      { ancho: 3, escena: 'La puerta: madera oscura y escarcha' },
    ],
    derecha: [
      { ancho: 2, si: 'colgante', escena: 'El colgante brilla en su mano', cartela: 'La pluma de plata se había vuelto tibia.' },
      { ancho: 2, siNo: 'colgante', escena: 'Una cerradura cubierta de hielo', cartela: 'En la cerradura había grabada una pluma.' },
      { escena: 'El farol, visto desde abajo' },
      { ancho: 3, escena: 'Una sombra se mueve detrás de la ventana', bocadillos: [{ texto: '¿Quién anda ahí?', x: 66, y: 42 }] },
    ],
    eleccion: {
      pregunta: '¿Cómo entra en la cabaña?',
      opciones: [
        { texto: 'Llamar a la puerta', destino: 'final-cabana' },
        { texto: 'Acercar el colgante a la cerradura', destino: 'final-secreto', requiere: 'colgante', pista: 'Necesitas algo que está en el centro del lago.' },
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
    seccion: 'El Lago Helado',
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

  'final-concurso': {
    capitulo: 'Capítulo 4',
    seccion: 'La Cabaña',
    izquierda: [
      { ancho: 2, escena: 'La puerta se abre con un crujido' },
      { escena: 'Un anciano con un farol' },
      { ancho: 3, escena: 'Interior cálido, chimenea encendida', bocadillos: [{ texto: 'Llevaba todo el invierno esperando a alguien.', x: 50, y: 42 }] },
      { ancho: 3, escena: 'Dos tazas humeantes sobre la mesa' },
    ],
    derecha: [
      { ancho: 3, alto: 2, escena: 'Ventana con nieve cayendo; dentro, dos siluetas', cartela: 'Aquella noche, por fin, alguien escuchó la historia del lago.' },
    ],
    final: { titulo: 'Fin', texto: 'Final 2 de 3 · «La cabaña encendida»' },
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
