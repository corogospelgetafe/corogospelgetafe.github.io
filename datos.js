/* ============================================================
   ESTE ES EL ÚNICO ARCHIVO QUE HAY QUE TOCAR EN EL DÍA A DÍA
   Cambia los textos entre comillas y respeta las comas.
   ============================================================ */

const DATOS = {

  /* Correo del coro: aquí llegan los mensajes del formulario. */
  correo: "corosfmf@gmail.com",

  /* Conciertos. Copia un bloque por concierto. La fecha va como año-mes-día.
     Al pasar la fecha, cada uno baja solo a "Conciertos anteriores".
     "enlace" (venta de entradas o información) puede quedarse vacío.
     Si se agotan las entradas, añade agotado: true, como en el de Pinto. */
  conciertos: [
    {
      fecha: "2026-12-13",
      hora: "17:30",
      titulo: "Parroquia Santa Maravillas de Jesús",
      lugar: "C/ Medina Azahara, 2, Getafe",
      entrada: "Concierto benéfico: donación para Paita, Perú",
      enlace: ""
    },
    {
      fecha: "2026-12-19",
      hora: "12:00",
      titulo: "Centro Cívico Juan de la Cierva",
      lugar: "Plaza de las Provincias, s/n, Getafe",
      entrada: "Entrada gratuita",
      enlace: ""
    },
    {
      fecha: "2026-12-20",
      hora: "12:00",
      titulo: "Real Casa de Correos, Sol",
      lugar: "Entrada por C/ San Ricardo, Madrid",
      entrada: "Entrada gratuita",
      enlace: ""
    },
    {
      fecha: "2027-01-03",
      hora: "19:00",
      titulo: "Teatro Francisco Rabal de Pinto",
      lugar: "C/ Alpujarras, s/n, Pinto",
      entrada: "Entrada: 6 € en taquilla (4 € reducida)",
      agotado: true,
      enlace: ""
    },
    {
      fecha: "2027-01-05",
      hora: "17:00",
      titulo: "Serranillos del Valle",
      lugar: "Plaza del Puente, s/n, Serranillos del Valle",
      entrada: "Entrada gratuita",
      enlace: ""
    }
  ],

  /* Cartel que acompaña a la agenda. Se oculta solo después del día "hasta". */
  cartel: {
    imagen: "cartel-navidad.webp",
    texto: "Cartel de los conciertos de Navidad 26/27 de Song For My Father",
    hasta: "2027-01-05"
  },

  /* Historia de la portada. Cada bloque es una pantalla, con "video" o "foto".
     Vídeos verticales, cortos y de menos de 25 MB. "imagen" es lo que se ve
     mientras carga. Con proximo: true se añade el siguiente concierto. */
  historia: [
    { video: "historia-1.mp4", imagen: "historia-1.webp", texto: "Así se ve un concierto desde dentro" },
    { video: "historia-2.mp4", imagen: "historia-2.webp", texto: "Unas treinta voces a la vez" },
    { video: "historia-3.mp4", imagen: "historia-3.webp", texto: "Dirige Marta Morales" },
    { foto: "concierto-gospel.webp", texto: "Ven a escucharnos", proximo: true, boton: "Ver fechas", enlace: "conciertos.html" }
  ],

  /* Vídeos de la página Escúchanos. Dos formas de añadirlos:
     - De YouTube: { titulo: "...", enlace: "https://www.youtube.com/watch?v=..." }
     - Subido aquí: { titulo: "...", archivo: "video.mp4", imagen: "video.webp" }
       (GitHub no admite archivos de más de 25 MB desde el navegador) */
  videos: [
    { titulo: "Muestra del concierto de junio de 2025", enlace: "https://www.youtube.com/watch?v=F-D0XCwR_ss" },
    { titulo: "En concierto, grabado en 360 grados", archivo: "video-concierto.mp4", imagen: "video-concierto.webp" },
    { titulo: "Un día con el coro en Villancicos en Sol", archivo: "video-navidad-sol.mp4", imagen: "video-navidad-sol.webp" }
  ]

};
