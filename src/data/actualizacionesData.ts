// ==========================================================================
// Actualizaciones de la plataforma
//
// Alimentan el grupo «Actualizaciones» de las Historias. La más reciente va
// primero. Para anunciar un arreglo o una mejora, se añade una entrada arriba
// con un id nuevo (el id es lo que apaga el anillo cuando ya se ha visto).
// ==========================================================================

export interface ActualizacionPlataforma {
  id: string;
  version: string;
  fecha: string;
  titulo: string;
  texto: string;
  /** Captura a 1080×1920 bajo public/ (p. ej. historias/…jpg) */
  imagen?: string;
  /** Botón opcional de la historia */
  enlace?: { label: string; href: string };
}

export const CORREO_PROFESOR = 'juandiaz@go.ugr.es';

const correoTests = {
  label: `Escribir a ${CORREO_PROFESOR}`,
  href: `mailto:${CORREO_PROFESOR}?subject=${encodeURIComponent('QFDOS · No se graba la nota del test')}`
};

export const ACTUALIZACIONES: ActualizacionPlataforma[] = [
  {
    id: 'act-3.101.0-resumen-final-video',
    version: 'v3.101.0',
    fecha: '15 Diciembre 2026',
    titulo: 'Resumen final del cuatrimestre en vídeo',
    texto: 'Ya tenéis en las Historias y en Material General el vídeo resumen del cuatrimestre (1:55): vuestros tests, flashcards, podcast y actividad de la web en números.'
  },
  {
    id: 'act-3.100.3-tema8-libro3d-enlace',
    version: 'v3.100.3',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 · enlace al Libro 3D',
    texto: 'El enlace al Libro Interactivo 3D del Tema 8 ya aparece para todo el alumnado en el Temario y en la ficha del tema, como en los temas anteriores.'
  },
  {
    id: 'act-3.100.2-tema8-libro3d',
    version: 'v3.100.2',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 · Libro 3D abierto',
    texto: 'El Libro Interactivo 3D del Tema 8 (7 lecciones, 28 preguntas y las estructuras en 2D y 3D) ya se abre sin restricciones, como los de los temas anteriores.'
  },
  {
    id: 'act-3.100.1-tema8-poster-video-podcast',
    version: 'v3.100.1',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 · portada del vídeo podcast',
    texto: 'El vídeo podcast del Tema 8 ya tiene su propia portada, la del episodio 8 de la tercera temporada.'
  },
  {
    id: 'act-3.99.29-tema8-historia',
    version: 'v3.99.29',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 · Historia completa',
    texto: 'La Historia del Tema 8 ya tiene el cartel, el clip animado de 24 segundos, el podcast de audio y el resumen en vídeo del tema, como los temas anteriores.'
  },
  {
    id: 'act-3.99.28-tema8-afi',
    version: 'v3.99.28',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 · índice AFI en las cartas',
    texto: 'Las 27 cartas de fármacos del Tema 8 muestran ya el índice AFI (afinidad por su diana, escala orientativa de 0 a 99 calculada como 10 × pKi − 10). Donde no hay dato fiable, la carta indica «sin datos».'
  },
  {
    id: 'act-3.99.27-tema8-tests',
    version: 'v3.99.27',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 · ya podéis hacer los tests',
    texto: 'Abrimos los cuatro modelos de test del Tema 8 (Modelos 1, 2, 3 y D): 15 preguntas cada uno, con las estructuras en el enunciado y en las opciones. Los encontraréis en la ficha del tema, con el mismo selector de modelos que en los temas anteriores.'
  },
  {
    id: 'act-3.99.24-tema8-cartas-flashcards',
    version: 'v3.99.24',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 · cartas de fármacos y flashcards',
    texto: 'Ya están disponibles las 27 cartas de fármacos del Tema 8 (inhibidores de la anhidrasa carbónica, tiazidas, aliskirén, IECA, ARA-II y las novedades 2021-2026) y las 29 flashcards con sus estructuras, en la ficha del tema.'
  },
  {
    id: 'act-3.99.23-tema8-titulo',
    version: 'v3.99.23',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 · título unificado con el PDF',
    texto: 'El Tema 8 pasa a llamarse «Inhibidores enzimáticos farmacodinámicos I», como en las diapositivas oficiales: lo veréis así en la ficha, el temario, las Historias, el podcast de audio y el Simulador FIR.'
  },
  {
    id: 'act-3.99.22-tema8-clip',
    version: 'v3.99.22',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 · clip en las Historias',
    texto: 'El Tema 8 (Inhibidores enzimáticos farmacodinámicos I) ya tiene su cartel y un clip animado de 30 segundos en las Historias, con las estructuras del captopril, el enalapril y el losartán. La escena de cámara AR del clip es una simulación. El vídeo del podcast llegará en breve.',
    imagen: 'historias/tema-08-brag.jpg'
  },
  {
    id: 'act-3.99.19-tema8-publicado',
    version: 'v3.99.19',
    fecha: '4 Diciembre 2026',
    titulo: 'Tema 8 disponible · Inhibidores enzimáticos farmacodinámicos I',
    texto: 'Ya tenéis publicado el Tema 8 (Inhibidores enzimáticos farmacodinámicos I: IECA y ARA-II). En la ficha encontraréis los apuntes, las diapositivas oficiales, el cuaderno de NotebookLM y el podcast de audio del tema. El vídeo llegará en los próximos días.'
  },
  {
    id: 'act-3.84.0-parcial-bloques',
    version: 'v3.84.0',
    fecha: '19 Noviembre 2026',
    titulo: 'Notas del examen parcial por bloques',
    texto: 'Ya podéis ver vuestra nota del examen parcial desglosada por bloques temáticos. Para superar el examen hacen falta la nota mínima y al menos 1 punto neto en cada bloque; la página indica si lo habéis superado o no. La pregunta 15 del modelo B da por buena la respuesta A o la B, y se explica cuál es la forma activa.'
  },
  {
    id: 'act-3.80.0-libro-3d-dopamina',
    version: 'v3.80.0',
    fecha: '18 Noviembre 2026',
    titulo: 'Libro Interactivo 3D del Tema 3 · Dopamina y Neurolépticos',
    texto: 'Ya tenéis abierto el libro interactivo 3D del Tema 3 en la ficha del tema y en el acceso directo de la tarjeta. Podéis repasar las 8 lecciones con las fórmulas en 2D sin marcas, girar los modelos y complejos PDB en 3D (con efecto Pop-Out sobre la tarjeta 2D y cámara opcional) y practicar las 45 preguntas de examen de los tres modelos.',
    imagen: 'historias/tema-03-brag.jpg',
    enlace: { label: 'Abrir Libro 3D del Tema 3', href: 'libros/dopamina-3d.html' }
  },
  {
    id: 'act-3.78.0-tema6-cartas-coleccionables',
    version: 'v3.78.0',
    fecha: '13 Noviembre 2026',
    titulo: 'Baraja Coleccionable del Tema 6 · 35 Cartas de Opioides ReShiki',
    texto: 'Respecto al Tema 6 (Sistema Opioide), ya está disponible la colección completa de 35 cartas de fármacos en la Baraja oficial y en la ficha del temario, con renders químicos ReShiki, escala comparativa de afinidad e índices SAR, reverso didáctico y soporte de Modo Marino.',
    imagen: 'historias/tema-06-brag.jpg'
  },
  {
    id: 'act-3.77.3-tema6-reshiki-historias-spotify',
    version: 'v3.77.3',
    fecha: '13 Noviembre 2026',
    titulo: 'Estructuras ReShiki en tests y flashcards, e Historias completas',
    texto: 'En cuanto al Tema 6 (Sistema Opioide), los tests y las flashcards integran ahora los renders químicos oficiales ReShiki en alta fidelidad. Además, la historia del tema reúne el clip animado, el episodio en Spotify y la reproducción del podcast docente.',
    imagen: 'historias/tema-06-brag.jpg'
  },
  {
    id: 'act-3.77.2-tema6-podcast-audio',
    version: 'v3.77.2',
    fecha: '13 Noviembre 2026',
    titulo: 'Podcast del Tema 6 disponible en la web',
    texto: 'En cuanto al Tema 6 (Sistema Opioide y Manejo del Dolor), ya podéis escuchar el episodio docente completo (11 min, voces de Lucía y Javi) directamente en el reproductor integrado de la plataforma.',
  },
  {
    id: 'act-3.77.1-tema6-historias',
    version: 'v3.77.1',
    fecha: '12 Noviembre 2026',
    titulo: 'El Tema 6, en las Historias con su vídeo brag y podcast',
    texto: 'En cuanto al Tema 6 (Opioides y analgesia), ya tiene su círculo en las Historias con el cartel oficial, el clip animado vertical y el podcast. Todo el material audiovisual y los apuntes están disponibles en la plataforma.',
    imagen: 'historias/tema-06-brag.jpg'
  },
  {
    id: 'act-3.76.0-tema6-revision',
    version: 'v3.76.0',
    fecha: '12 Noviembre 2026',
    titulo: 'El Tema 6 ya está publicado con tests y flashcards',
    texto: 'Respecto al Tema 6 (Péptidos como neurotransmisores e hipnoanalgésicos / Sistema Opioide & Manejo del Dolor), ya podéis consultar las diapositivas oficiales, los apuntes magistrales, el cuaderno interactivo de estudio y el episodio oficial en Spotify. El Tema 6 ya está publicado: el test (3 modelos) y las flashcards están disponibles para todo el grupo.',
    enlace: { label: 'Escuchar en Spotify', href: 'https://open.spotify.com/episode/4rUqkxorRiMB0EefCBO4S5' }
  },
  {
    id: 'act-3.73.0-cartas-movil',
    version: 'v3.73.0',
    fecha: '2 Noviembre 2026',
    titulo: 'El visor de cartas, a medida del móvil',
    texto: 'En cuanto al visor de cartas en el móvil, hemos compactado la cabecera, los filtros y el pie para que cada carta quepa entera en la pantalla, también al darle la vuelta. Los filtros de estado y de familia ocupan ahora una sola fila que se desplaza con el dedo.'
  },
  {
    id: 'act-3.73.0-baraja-publica',
    version: 'v3.73.0',
    fecha: '2 Noviembre 2026',
    titulo: 'Las barajas, también en abierto',
    texto: 'En cuanto a las cartas de los temas, hemos añadido al visor el botón «Abrir la baraja pública», que lleva al mismo tema en la versión de acceso abierto. Esa página no pide iniciar sesión, así que podéis compartir el enlace con quien queráis.',
    enlace: { label: 'Abrir la baraja pública', href: 'https://jjdmochon.github.io/qfdos-cartas/' }
  },
  {
    id: 'act-3.72.1-tema5-historias',
    version: 'v3.72.1',
    fecha: '31 Octubre 2026',
    titulo: 'El Tema 5, en las Historias y con su podcast',
    texto: 'En cuanto al Tema 5, ya tiene su círculo en las Historias, con el cartel, el clip y un avance de 30 segundos del podcast y del vídeo resumen. El podcast completo lo escucháis en la web, desde la tarjeta del tema; el vídeo, en Spotify.'
  },
  {
    id: 'act-3.70.3-enlaces-nuevos-arriba',
    version: 'v3.70.3',
    fecha: '29 Octubre 2026',
    titulo: 'Los enlaces nuevos, arriba en Enlaces de interés',
    texto: 'En cuanto a la sección Enlaces de interés, los enlaces añadidos en las dos últimas semanas aparecen ahora los primeros, igual que en el Hub y en las Historias. Antes algunos quedaban al final de la lista.'
  },
  {
    id: 'act-3.70.0-gemini-exploracion',
    version: 'v3.70.0',
    fecha: '29 Octubre 2026',
    titulo: 'Exploraciones inmersivas de Gemini en Enlaces',
    texto: 'En cuanto a los Enlaces de interés, hemos añadido la galería de exploraciones inmersivas de Gemini (Google). Te recomendamos empezar por The Discovery of Penicillin, con la estructura 3D de la penicilina. La encontrarás destacada al principio de la sección.',
    enlace: { label: 'Abrir la exploración', href: 'https://gemini.google.com/immersive-explorations/cd2bffbf-6342-5d3c-b010-9ad5672cda84' }
  },
  {
    id: 'act-3.69.0-tema5-revision',
    version: 'v3.69.0',
    fecha: '28 Octubre 2026',
    titulo: 'El Tema 5 ya está abierto, en revisión',
    texto: 'Respecto al Tema 5 (Sistema GABAérgico), ya puedes entrar en él. Mientras está en revisión verás solo los materiales que ya se han subido, que irán apareciendo según estén listos, y la baraja de 35 cartas GABAérgicas. El test y las flashcards se abrirán cuando se publique el tema.'
  },
  {
    id: 'act-3.68.0-pildoras-audio',
    version: 'v3.68.0',
    fecha: '22 Octubre 2026',
    titulo: 'Los podcasts de audio, cada uno con su tema',
    texto: 'Respecto al reproductor de los podcasts de audio, ahora muestra el título y los contenidos clave del tema que estás escuchando; antes salían siempre los del Tema 1. Además ya puedes escuchar directamente en la web los podcasts de audio de los Temas 3 y 4, de unos nueve minutos cada uno.'
  },
  {
    id: 'act-3.63.0-revision-test',
    version: 'v3.63.0',
    fecha: '19 Octubre 2026',
    titulo: 'Al entregar el test, revisa tus aciertos y fallos',
    texto: 'Al entregar verás qué preguntas has acertado, cuáles has fallado o dejado en blanco y la respuesta correcta, con su explicación. Puedes repetir el test cuantas veces quieras: es una herramienta para preparar el examen.',
    imagen: 'historias/actualizacion-revision-test.jpg'
  },
  {
    id: 'act-3.63.1-entregar-movil',
    version: 'v3.63.1',
    fecha: '19 Octubre 2026',
    titulo: 'El botón «Entregar Examen» ya se ve entero en el móvil',
    texto: 'En el móvil, «Anterior» y «Siguiente» quedan en una fila y «Entregar Examen» va debajo, a todo el ancho, con el número de preguntas respondidas a la vista.'
  },
  {
    id: 'act-3.60.1-notas-tests',
    version: 'v3.60.1',
    fecha: '15 Octubre 2026',
    titulo: 'Las notas de los tests ya se graban',
    texto: 'Hemos solucionado el fallo que impedía registrar algunas notas de los tests de los Temas 2 y 3. Si alguno no se te grabó, recarga la página (Ctrl+F5 en el ordenador; en el móvil, cierra y vuelve a abrir la web) y repite el test. Si aun así no se graba, escríbeme indicando el tema, el modelo y el mensaje que te aparece al terminar.',
    enlace: correoTests
  },
  {
    id: 'act-3.60.1-cola-envios',
    version: 'v3.60.1',
    fecha: '15 Octubre 2026',
    titulo: 'Si falla el envío, la nota no se pierde',
    texto: 'Respecto a los envíos, si al terminar un test falla la conexión o tu sesión ha caducado, la nota queda guardada en tu navegador con la etiqueta «Pendiente de registrar» y se envía sola en cuanto es posible, sin duplicarse. Si el servidor está saturado porque entrega toda la clase a la vez, lo reintenta solo.'
  },
  {
    id: 'act-3.58.2-movil',
    version: 'v3.58.2',
    fecha: '15 Octubre 2026',
    titulo: 'Arreglos en el móvil y la tableta',
    texto: 'En cuanto al móvil, el reverso de las cartas y de las flashcards ya no sale en espejo en el iPad, las Historias se pasan con flechas y deslizando a los lados, y Android ya no agranda el texto por su cuenta.'
  },
  {
    id: 'act-3.55.0-recarga',
    version: 'v3.55.0',
    fecha: '14 Octubre 2026',
    titulo: 'La web se actualiza sola',
    texto: 'Cuando publicamos una versión nueva, la plataforma se recarga sola a los pocos segundos para que todos trabajemos con la misma. Si estás haciendo un examen, espera a que lo entregues. La versión que tienes aparece al pie de la página.'
  }
];
