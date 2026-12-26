/* ============================================================
   ESTE ES EL ÚNICO ARCHIVO QUE HAY QUE TOCAR EN EL DÍA A DÍA
   Cambia los textos entre comillas y respeta las comas.
   ============================================================ */

const DATOS = {

  /* Correo del coro. Mientras esté vacío, el formulario no puede enviar nada. */
  correo: "",

  /* Redes sociales: pega la dirección completa. Las vacías no se muestran. */
  redes: {
    Instagram: "",
    Facebook: "",
    YouTube: ""
  },

  /* Conciertos. Copia un bloque por concierto, quitando las dos barras // de
     cada línea. La fecha va como año-mes-día. Los ya pasados se ocultan solos.
     "enlace" (entradas o información) puede quedarse vacío. */
  conciertos: [
    // {
    //   fecha: "2027-03-20",
    //   hora: "19:00",
    //   titulo: "Nombre del concierto",
    //   lugar: "Sala o teatro, ciudad",
    //   enlace: ""
    // },
  ],

  /* Vídeos de YouTube. Pega el enlace normal del vídeo. */
  videos: [
    // { titulo: "Nombre de la canción", enlace: "https://www.youtube.com/watch?v=XXXXXXXXXXX" },
  ]

};
