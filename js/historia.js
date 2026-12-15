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
  inicio: 'inicio',          // id del primer pliego
  paginaInicial: 1,          // número de la página izquierda del primer pliego
  pieIzquierdo: 'Novela Gráfica',
};

/* -----------------------------------------------------------------------------
   MAPA DE LA HISTORIA

   inicio → el-viaje ─┬─ Participar en el concurso → concurso-felino ─┬─ Lista de espera → lista-espera ─┬─ Aceptar → participacion (Final 2)
                      │                                                │                                 └─ Denegar → trabajo (Final 3)
                      │                                                └─ Premio reducido ─────────────────→ participacion (Final 2)
                      └─ Ir con Kevin → trabajo-gerente ─┬─ Con Kevin → estancia-italia ─┐
                                                         └─ Sola ──────→ estancia-sola ───┴→ final-italia (Final 1)

   Los bocadillos solo se ven al ampliar la viñeta. x / y son la posición en %
   (0 = izquierda / arriba, 100 = derecha / abajo): muévelos si tapan una cara.
   ----------------------------------------------------------------------------- */

const IMG = 'Imagenes/NovelaImagenes/';

/* -----------------------------------------------------------------------------
   PERSONAJES (se ven al pulsar «Personajes» en la barra superior)
     nombre, papel (etiqueta corta), imagen (retrato cuadrado) y descripcion.
     Para añadir uno nuevo basta con añadir otro objeto a la lista.
   ----------------------------------------------------------------------------- */

const RETRATO = 'Imagenes/Personajes/';

export const PERSONAJES = [
  {
    nombre: 'Manuela',
    papel: 'Protagonista',
    imagen: RETRATO + 'manuela.webp',
    descripcion: 'Vive con sus padres y con su gato Michi. Cuando el coche de su padre se estropea, '
      + 'decide buscar la forma de pagar el arreglo: el concurso felino, el puesto de gerente en Italia o un nuevo trabajo.',
  },
  {
    nombre: 'Michi',
    papel: 'El gato de Manuela',
    imagen: RETRATO + 'michi.webp',
    descripcion: 'Compañero inseparable de Manuela, la acompaña a todas partes. '
      + 'Si ella se apunta al concurso felino, él es el gran concursante.',
  },
  {
    nombre: 'Kevin',
    papel: 'Amigo de Manuela',
    imagen: RETRATO + 'kevin.webp',
    descripcion: 'Un viejo amigo con el que Manuela se reencuentra en el parque. '
      + 'La invita a acompañarle a Italia a unas pruebas para un puesto de gerente.',
  },
  {
    nombre: 'El perro de Kevin',
    papel: 'Mascota de Kevin',
    imagen: RETRATO + 'perro-kevin.webp',
    descripcion: 'Un golden retriever que va siempre con Kevin, también en el viaje a Italia.',
  },
  {
    nombre: 'El padre de Manuela',
    papel: 'Familia',
    imagen: RETRATO + 'padre.webp',
    descripcion: 'Su coche se rompe de vuelta a casa y el arreglo cuesta mucho dinero: '
      + 'ese problema es el que pone en marcha la historia. Siempre anima a su hija.',
  },
  {
    nombre: 'La madre de Manuela',
    papel: 'Familia',
    imagen: RETRATO + 'madre.webp',
    descripcion: 'Escucha y apoya a Manuela cuando le cuenta que se ha quedado en la lista de espera del concurso.',
  },
];

export const PLIEGOS = {

  /* ===================== CAPÍTULO 1 ===================== */
  'inicio': {
    capitulo: 'Capítulo 1',
    seccion: 'El Amor Incondicional',
    izquierda: [
      { ancho: 2, imagen: IMG + 'amanacer.jpeg',
        cartela: '¡Amanece una bonita mañana en casa de Manuela y su gato!' },
      { imagen: IMG + 'levantarse.webp',
        bocadillos: [{ texto: '¡Buenos días, Michi!', x: 50, y: 16 }] },
      { imagen: IMG + 'desayunar.webp',
        bocadillos: [{ texto: '¡Miau, miau!', x: 88, y: 46 }] },
      { ancho: 2, imagen: IMG + 'planear.webp',
        bocadillos: [
          { texto: '¿Qué hacemos hoy?', x: 58, y: 12 },
          { texto: '¡Miiiaaaauuuu!', x: 78, y: 42 },
        ] },
      { ancho: 3, imagen: IMG + 'salir.webp', cartelaAbajo: true,
        cartela: 'Manuela decidió salir a dar una vuelta con Michi para aprovechar el día.' },
    ],
    derecha: [
      { imagen: IMG + 'paseo.webp',
        bocadillos: [{ texto: '¡Qué buen día hace!', x: 50, y: 14 }] },
      { imagen: IMG + 'cordones.webp',
        bocadillos: [{ texto: 'Vaya… el cordón.', x: 62, y: 12 }] },
      { imagen: IMG + 'BuenaFe.webp',
        bocadillos: [{ texto: '¡Gracias, Michi!', x: 62, y: 12 }] },
      { imagen: IMG + 'parque.webp',
        cartela: 'En el parque, alguien conocido se acercaba.' },
      { ancho: 2, imagen: IMG + 'encuentro.webp',
        bocadillos: [
          { texto: '¡Hola, Kevin!', x: 37, y: 20 },
          { texto: '¡Hola, Manuela! ¡Cuánto tiempo!', x: 80, y: 5 },
        ] },
      { imagen: IMG + 'PropuestaComida.webp',
        cartela:'Ambos decidieron ir a comer juntos para ponerse al día sobre sus vidas.', cartelaAbajo:true},
      { ancho: 2, imagen: IMG + 'comida.webp',
        bocadillos: [
          { texto: '¿Qué vamos a pedir?', x: 39, y: 16 },
          { texto: 'Lo que más te apetezca', x: 72, y: 10 },
        ] },
    ],
    siguiente: 'el-viaje',
  },

  /* ===================== CAPÍTULO 2 ===================== */
  'el-viaje': {
    capitulo: 'Capítulo 2',
    seccion: 'La Decisión',
    izquierda: [
      { ancho: 2, imagen: IMG + 'invitacionViaje.webp',
        bocadillos: [{ texto: '¿Quieres acompañarme a las pruebas? Ofrecen un puesto de gerente.', x: 96, y: 4, tamano:'0.8'}] },
      { imagen: IMG + 'PensandoManuela.webp',
        bocadillos: [
          { texto: 'Umm... no se', x: 20, y: 14,tipo:'pensamiento'},
        ] },
      { imagen: IMG + 'despedida.webp',
        bocadillos: [{ texto: 'Ya te confirmo lo que decida, ¿vale? ¡Adiós, Kevin!', x: 35, y: 10 }] },
      { ancho: 2, imagen: IMG + 'cocheRoto.webp',
        cartela: 'De vuelta a casa, el coche empezó a echar humo.',
        bocadillos: [{ texto: '¡No, no, no! ¡Ahora no!', x: 80, y: 25, tipo: 'grito',tamano:'0.8'}] },
      { ancho: 2, imagen: IMG + 'manuelaConsolando.webp',
        bocadillos: [{ texto: 'Tranquilo Papá,lo arreglaremos.', x: 45, y: 13 },{ texto: 'Y ahora como iré al trabajo...', x: 95, y: 20, tipo:'pensamiento'}] },
      { imagen: IMG + 'costoArregloCoche.webp',
        bocadillos: [{ texto: '¿¡Tanto cuesta el arreglo!?', x: 50, y: 14 }] },
    ],
    derecha: [
      { alto: 2, imagen: IMG + 'pensandoArreglo.webp',
        bocadillos: [{ texto: 'Tengo que ayudarlo ¿De dónde voy a sacar ese dinero…?', x: 50, y: 14, tipo: 'pensamiento',tamano:0.8 }] },
      { ancho: 2, imagen: IMG + 'concursoFelino.webp',
        cartela: 'Entonces vio un cartel: concurso felino, con un buen premio en metálico.' },
      { ancho: 2, imagen: IMG + 'posibleTrabajo.webp',
        bocadillos: [{ texto: 'Manuela te decidiste ya que vas a hacer?', x: 90, y: 16,tamano:'0.8' },{ texto: 'Y si voy de gerente...', x: 25, y: 16,tipo:'pensamiento' }] },
    ],
    eleccion: {
      pregunta: '¿Qué hace Manuela?',
      opciones: [
        { texto: 'Participar en el concurso', destino: 'concurso-felino' },
        { texto: 'Ir con Kevin para intentar conseguir el puesto de gerente', destino: 'trabajo-gerente' },
      ],
    },
  },

  /* ===================== CAPÍTULO 3 · Camino del trabajo ===================== */
  'trabajo-gerente': {
    capitulo: 'Capítulo 3',
    seccion: 'La Oportunidad',
    izquierda: [
      { ancho: 2, imagen: IMG + 'mensajeQuedada.webp',},
      { imagen: IMG + 'maleta.webp',
        bocadillos: [{ texto: '¡Miau!', x: 90, y: 40 }] },
      { ancho: 3, imagen: IMG + 'dormir.webp',
        cartela: 'Al terminar de hacerse la maleta, fue a dormise de inmediato para madrugar la mañana siguiente.' },
      { imagen: IMG + 'caminoAeropuerto.webp',
        bocadillos: [{ texto: '¡Allá vamos!', x: 45, y: 18 }] },
      { ancho: 2, imagen: IMG + 'viajeItalia.webp',
        cartela: 'Destino: Italia, vayan pasando para acceder al avión.',bocadillos: [{ texto: 'Vamos Manuela, que va a salir ya el avión.', x: 75, y: 10, tamano:'0.8' }], cartelaAbajo: true },
    ],
    derecha: [
      { ancho: 3, imagen: IMG + 'Viajando.webp',
        bocadillos: [
          { texto: '¿Nerviosa?', x: 60, y: 5 },
          { texto: 'Un poco… pero con ganas.', x: 45, y: 10,tamano:'0.8' },
        ] },
      { imagen: IMG + 'Italia.webp',
        cartela: '¡Benvenuti in Italia!' },
      { ancho: 2, imagen: IMG + 'DecisionEstancia.webp',
        bocadillos: [{ texto: 'Podemos compartir alojamiento, si quieres.', x: 70, y: 9,tamano:'0.8' }] },
    ],
    eleccion: {
      pregunta: '¿Dónde se aloja Manuela?',
      opciones: [
        { texto: 'Estancia con Kevin', destino: 'estancia-italia' },
        { texto: 'Estancia sola', destino: 'estancia-sola' },
      ],
    },
  },

  /* ===================== CAPÍTULO 3 · Camino del concurso ===================== */
  'concurso-felino': {
    capitulo: 'Capítulo 3',
    seccion: 'La Inscripción',
    izquierda: [
      { imagen: IMG + 'emocionConcurso.webp',
        bocadillos: [{ texto: '¡Michi, vamos a participar!', x: 80, y: 22,tamano:'0.8' }] },
      { ancho: 2, imagen: IMG + 'esperanzaConcurso.webp',
        bocadillos: [{ texto: 'Mirar! Con este premio podríamos arreglar el coche…', x: 50, y: 20, tamano:'0.8' }] },
      { imagen: IMG + 'inscripcionConcurso.webp',
        cartela: 'Manuela decidió rellenar el formulario y llevarlo para la inscripción.'},
      { ancho: 2, imagen: IMG + 'imprimiendoFormulario.webp',
        bocadillos: [{ texto: 'Formulario impreso. ¡Llevémoslo Michi!', x: 40, y: 26,tamano:'0.8'}] },
      { imagen: IMG + 'lugarConcurso.webp',
        cartela: 'Cuando llegaron al lugar estaba lleno de gente, pero Manuela no sabía verdaderamente lo que le iba a pasar nada mas entrar...' },
      { ancho: 2, imagen: IMG + 'concursoFila.webp',
        bocadillos: [{ texto: '¿¡Toda esta gente viene al concurso!?', x: 40, y: 16 }] },
    ],
    derecha: [
      { imagen: IMG + 'mitadCola.webp',
        bocadillos: [{ texto: 'Ánimo, Michi, ya queda menos.', x: 50, y: 34 }] },
      { ancho: 2, imagen: IMG + 'casiInscripcion.webp',
        bocadillos: [{ texto: '¡Siguiente, por favor!', x: 90, y: 47, tamano:'0.7' },{ texto: 'No vamos a conseguir la plaza...', x: 30, y: 30,tamano:'0.8' }] },
      { ancho: 3, imagen: IMG + 'ultimaPlaza.webp',
        bocadillos: [
          { texto: 'Lo siento, no quedan plazas...', x: 80, y: 23,tamano:'0.7' },
          { texto: '¿Y ahora qué hago?', x: 35, y: 18, tipo: 'pensamiento' },
        ] },
    ],
    eleccion: {
      pregunta: '¿Qué hace?',
      opciones: [
        { texto: 'Apuntarse a la Lista de Espera', destino: 'lista-espera' },
        { texto: 'Otra Alternativa', destino: 'alternativa' },
      ],
    },
  },

  /* ===================== CAPÍTULO 4 · Lista de espera ===================== */
  'lista-espera': {
    capitulo: 'Capítulo 4',
    seccion: 'Lista de Espera',
    izquierda: [
      { imagen: IMG + 'listaEspera.webp',
        cartela: 'Manuela al llegar al puesto no consiguio la inscripción al concurso principal y la invitaron a apuntarse a la lista de espera y esperar a que apareciera una oportunidad.' },
      { ancho: 2, imagen: IMG + 'volviendoCasa.webp',
        cartela: 'Manuela volvió a casa con la esperanza de que la llamaran para poder acceder al concurso.' },
      { imagen: IMG + 'comentandoPadres.webp',
        bocadillos: [{ texto: 'Mamá, papá… estoy en lista de espera.', x: 50, y: 34 }], cartela:'La pena era el tema presente de Manuela, pero estaba decidida de que de alguna manera tenia que ayudar a sus padres.' },
      { ancho: 2, imagen: IMG + 'centrandoseManuela.webp',
        bocadillos: [{ texto: 'No puedo quedarme de brazos cruzados.', x: 60, y: 30, tipo: 'pensamiento', tamano:'0.8' }] },
      { imagen: IMG + 'BusquedaTrabajo.webp',
        cartela: 'Mientras esperaba, empezó a buscar trabajo para poder tener una via de escape al problema que tanto le preocupaba.' },
      { ancho: 2, imagen: IMG + 'PadreRevisando.webp',
        bocadillos: [{ texto: 'A ver… ese currículum está muy bien.', x: 30, y: 14 }] },
    ],
    derecha: [
      { imagen: IMG + 'padreAbrazando.webp',
        bocadillos: [{ texto: 'Saldrá bien, hija.', x: 60, y: 30 }] },
      { ancho: 2, imagen: IMG + 'llamadaConcurso.webp',cartela:'Al final acabaron llamando a Manuela del concurso para apuntarse.'},
      { ancho: 3, imagen: IMG + 'decisionAccion.webp',
        bocadillos: [{ texto: '¿Que hago al final?', x: 65, y: 40, tipo: 'pensamiento', tamano:'0.8'}] },
    ],
    eleccion: {
      pregunta: '¿Acepta la plaza del concurso?',
      opciones: [
        { texto: 'Aceptar el concurso', destino: 'participacion' },
        { texto: 'Rechazar el concurso', destino: 'trabajo' },
      ],
    },
  },

    'trabajo': {
    capitulo: 'Capítulo 4',
    seccion: 'El Trabajo',
    izquierda: [
      { imagen: IMG + 'cv.webp',
        bocadillos: [{ texto: 'Imprimiré CV, para buscar trabajo', x: 53, y: 14 }] },
      { ancho: 2, imagen: IMG + 'paseoCV.webp',
        cartela: 'Camino al centro comercial con varios CV dispuesta a entregarlos todo en busca del trabajo que le permita ayudar a sus padres.' },
      { imagen: IMG + 'echandoCV.webp',bocadillos: [{ texto: 'Aquí tiene mi CV', x: 66, y: 20 }] },
      { ancho: 2,imagen: IMG + 'otroTrabajo.webp',
        bocadillos: [{ texto: 'Tome mi CV', x: 60, y: 20 }] },
      { imagen: IMG + 'echandoCVOnline.webp', cartela:'Manuela estaba muy decidida y se puso a echar también por los portales y páginas de las tiendas de la zona.'},
      { ancho: 2, imagen: IMG + 'buzonesTiendas.webp',cartela:'Y para terminar y no irse con sus CV en la mano los echo a varios buzones de tiendas del centro comercial.',},
    ],
    derecha: [
      { imagen: IMG + 'volviendoCasaCV.webp',bocadillos: [{ texto: 'Ya llegué a casa', x: 75, y: 20 }] },
      { ancho: 2, imagen: IMG + 'EsperandoLLamada.webp',
        cartela: 'Cuando llegó a casa, estuvo esperando un buen rato para ver si le llegaba alguna notificación hasta qué...' },
      { ancho: 3, imagen: IMG + 'seleccion.webp',
        cartela: 'No obtuvo suerte y no la llamaron para ninguna entrevista ni nada, y su esperanza se quedo en nada y no obtuvo su ansiado trabajo.' },
    ],
    final: { titulo: 'Fin', texto: 'Final 3 de 3 · «El trabajo»' },
  },

    'alternativa': {
    capitulo: 'Capítulo 4',
    seccion: 'La Otra Opción',
    izquierda: [
      { imagen: IMG + 'NoAceptada.webp',
        bocadillos: [{ texto: 'No me cogieron para el concurso al final...', x: 55, y: 34 }] },
      { ancho: 2, imagen: IMG + 'OfertaComida.webp',
        cartela: 'La madre le propuso a Manuela ayudarla con su trabajo de comida a domicilio y para generar algo más de ingresos, y así ayudar al padre a pagar la reparación del coche.' },
      { imagen: IMG + 'pensandoTrabajo.webp',bocadillos: [{ texto: '¿Pero cuál sería mi función?', x: 55, y: 34 }],cartela: 'Manuela no sabía cuál iba a ser su rol, pero lo que no era consciente era de que lo unico que importaba era la unión que iba a conseguir con su familia después de esto.' },
      { ancho: 2,imagen: IMG + 'preparandoPedidos.webp',
        cartela: 'Ambas trabajaron juntas para conseguir acabar con todos los pedidos en el menor tiempo posible y lo acabaron consiguiendo.' },
      { imagen: IMG + 'terminandoPedidos.webp',cartela: 'Antes de pasar a enviar los platos preparados, se encargaron de empaquetar y prepararlos todos para luego hacer los repartos.' },
      { ancho: 2, imagen: IMG + 'llevandoPedidos.webp',cartela: 'Cuando terminaron Manuela se hizo cargo de que los platos llegaran cada uno a su destino.',
        bocadillos: [{ texto: 'Ten cuidado hija!', x: 43, y: 26 }] },
    ],
    derecha: [
      { imagen: IMG + 'limpiandoCocina.webp', cartela: 'Mientras la madre se quedo limpiando la cocina para poder terminar antes, ya que al ir Manuela a entregar los pedidos la hizo ganar mucho tiempo para terminar.' },
      { ancho: 2, imagen: IMG + 'finRepartos.webp',
        cartela: 'Y fue una alegría cuando terminó Manuela los repartos por que por primera vez habian batido record de ventas en un solo día y ganaron más de lo normal. Pero aún así necesitaban seguir trabajando para poder llegar a pagar la reparación del coche.' },
      { ancho: 3, imagen: IMG + 'unionFamiliar.webp',cartela: 'Y gracias al trabajo de todos se puede decir que aunque no todas las cosas salgan bien, siempre quedará la familia que siempre te va a apoyar.'  },
    ],
    final: { titulo: 'Fin', texto: 'Final 3 de 3 · «El trabajo»' },
  },

  /* ===================== CAPÍTULO 4 · Italia con Kevin ===================== */
  'estancia-italia': {
    capitulo: 'Capítulo 4',
    seccion: 'El Trabajo',
    izquierda: [
      { ancho: 2, imagen: IMG + 'taxi.webp',
        bocadillos: [{ texto: 'Al hotel, por favor.', x: 40, y: 22 }] },
      { imagen: IMG + 'vistasTaxi.webp',
        bocadillos: [{ texto: '¡Qué bonito es Roma!', x: 50, y: 32 }] },
      { ancho: 3, imagen: IMG + 'estanciaConjunta.webp',
        cartela: 'Manuela y Kevin compartirían alojamiento durante las pruebas.' },
      { imagen: IMG + 'checkinRoma.webp',
        bocadillos: [{ texto: 'Buongiorno! Tenemos una reserva.', x: 20, y: 20 }] },
      { ancho: 2, imagen: IMG + 'habitacionRoma.webp',
        bocadillos: [{ texto: '¡Que chula la habitacion!', x: 47, y: 25,tamano:'0.7' },{ texto: 'Es verdad! Ahora a prepararse para las pruebas...', x: 85, y: 18,tamano:'0.8' }] },
    ],
    derecha: [
      { ancho: 3, imagen: IMG + 'preparandosePrueba.webp',
        bocadillos: [
          { texto: '¿Repasamos juntos una vez más?', x: 45, y: 18 },
          { texto: '¡Vamos allá!', x: 65, y: 22 },
        ] },
      { ancho: 2, imagen: IMG + 'entrenamiento.webp',
        cartela: 'Días de practica y entrenamiento antes de las pruebas, ambos se dejan la piel para conseguir el puesto y poder quedarse en el club, además de optar por un puesto el cuál les ayudara a tener una carrera profesional en el mundo del deporte.' },
      { imagen: IMG + 'comidaprePruebas.webp',
        bocadillos: [{ texto: 'Mañana es el gran día.', x: 20, y: 28 }] },
    ],
    eleccion: {
      pregunta: '¡Descubre el final!',
      opciones: [
        { texto: 'Pruebas de acceso', destino: 'final-italia' },
      ],
    },
  },

  /* ===================== CAPÍTULO 4 · Italia sola ===================== */
  'estancia-sola': {
    capitulo: 'Capítulo 4',
    seccion: 'El Trabajo',
    izquierda: [
      { ancho: 2, imagen: IMG + 'caminoManuela.webp',
        cartela: 'Manuela prefirió alojarse por su cuenta.' },
      { imagen: IMG + 'hotelManuela.webp',
        bocadillos: [{ texto: 'Aquí estaré tranquila.', x: 50, y: 30 }] },
      { ancho: 3, imagen: IMG + 'checinManuela.webp',
        bocadillos: [{ texto: 'Buongiorno! Una habitación a nombre de Manuela.', x: 55, y: 16, tamano:'0.8' }] },
      { imagen: IMG + 'habitacionManuela.webp',
        bocadillos: [{ texto: '¡Miau!', x: 70, y: 50 }] },
      { ancho: 2, imagen: IMG + 'ManuelaGerente.webp',
        bocadillos: [{ texto: 'Tengo que demostrar que puedo ser gerente.', x: 40, y: 16, tipo: 'pensamiento' }] },
    ],
    derecha: [
      { ancho: 3, imagen: IMG + 'caminoPruebas.webp',
        cartela: 'Camino de la preparación al lugar donde se realizaran las pruebas junto a Kevin.' },
      { ancho: 2, imagen: IMG + 'entrenamiento.webp',
        cartela: 'Días de practica y entrenamiento antes de las pruebas, ambos se dejan la piel para conseguir el puesto y poder quedarse en el club, además de optar por un puesto el cuál les ayudara a tener una carrera profesional en el mundo del deporte.' },
      { imagen: IMG + 'comidaprePruebas.webp',
        bocadillos: [{ texto: 'Mañana es el gran día.',  x: 20, y: 28  }] },
    ],
    eleccion: {
      pregunta: '¡Descubre el final!',
      opciones: [
        { texto: 'Pruebas de acceso', destino: 'final-italia' },
      ],
    },
  },

  /* ===================== CAPÍTULO 5 · Final 1 ===================== */
  'final-italia': {
    capitulo: 'Capítulo 5',
    seccion: 'Las Pruebas',
    izquierda: [
      { ancho: 3, alto: 2, imagen: IMG + 'pruebasGerente.webp',
        cartela: 'Llegó el día de las pruebas de acceso.',
        bocadillos: [{ texto: 'Puede empezar cuando quiera.', x: 15, y: 40,tamano:'0.5' }] },
      { ancho: 3, imagen: IMG + 'pruebasKevin.webp',
        bocadillos: [{ texto: 'Estaré haciendolo bien...', x: 50, y: 12,tipo:'pensamiento' }] },
    ],
    derecha: [
      { ancho: 3, imagen: IMG + 'confirmacion.webp',
        cartela: 'Finalmente a ambos los acabaron cogiendo y entraron al club' },
      { ancho: 3, imagen: IMG + 'notificacion.webp',
        cartela: 'Gracias al puesto de gerente Manuela pudo ir enviando dinero al padre y pagaron el arreglo del coche que tanto daño les hizo desde que se rompió.',bocadillos: [{ texto: '¡Lo he conseguido! ¡Soy la nueva gerente!', x: 30, y: 25,tamano:'0.6' }] },
    ],
    final: { titulo: 'Fin', texto: 'Final 1 de 3 · «Las pruebas de acceso»' },
  },

  /* ===================== CAPÍTULO 5 · Final 2 ===================== */
  'participacion': {
    capitulo: 'Capítulo 5',
    seccion: 'La Participación',
    izquierda: [
      { imagen: IMG + 'gatoConcurso.webp',
        bocadillos: [{ texto: '¡Vas a ser el más guapo, Michi!', x: 80, y: 38, tamano:'0.8' }] },
      { ancho: 2, imagen: IMG + 'peluqueriaCanina.webp',
        cartela: 'Para preparar al gato para el concurso, decidieron llevarlo a la peluqueria para dejarlo con un buen look.' },
      { imagen: IMG + 'gatoBonito.webp',
        bocadillos: [{ texto: '¡Miau!', x: 70, y: 48 }] , cartela:'Después se pusieron a practicar para el concurso' },
      { ancho: 2, imagen: IMG + 'otroEjercicioGato.webp',
        bocadillos: [{ texto: '¡Muy bien, Michi! Otra vez.', x: 40, y: 16 }] },
      { imagen: IMG + 'llegadaConcurso.webp',
        cartela: 'Por fin llegó el día del concurso.' },
      { ancho: 2, imagen: IMG + 'comienzoConcurso.webp',
        bocadillos: [{ texto: 'Cuantos gatos y cuanta gente ¡Como mola!', x: 35, y: 16,tamano:0.7 }] },
    ],
    derecha: [
      { imagen: IMG + 'pruebaConcurso.webp',
        bocadillos: [{ texto: '¡Tú puedes, Michi!', x: 45, y: 14 }] },
      { ancho: 2, imagen: IMG + 'premioTres.webp',
        bocadillos: [{ texto: '¡Y el tercer premio es para… Michi!', x: 60, y: 86, tipo:'grito', tamano:'0.7' }] },
      { ancho: 3, imagen: IMG + 'agradecimiento.webp', cartela:'Gracias al premio, pudieron pagar gran parte del arreglo del coche. Lo suficiente para que el padre pudiera seguir yendo a trabajar sin ningún problema.', cartelaAbajo:true,
        bocadillos: [{ texto: 'Gracias a los dos, os quiero.', x: 50, y: 0, tamano:'0.7' }] },
    ],
    final: { titulo: 'Fin', texto: 'Final 2 de 3 · «Participación en el concurso»' },
  },
};