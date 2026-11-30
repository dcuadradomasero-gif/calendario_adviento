(function () {
  "use strict";

  // Configuracion central: cambia aqui el anio y opciones globales.
  const ADVENT_CONFIG = {
    // Usa automÃ¡ticamente el aÃ±o actual para que el calendario funcione cada diciembre.
    year: new Date().getFullYear(),
    monthIndex: 11,
    totalDays: 24,
    adminMode: false,
    adminUnlockDay: 24,
    // [PERSONALIZAR] AÃ±ade tu collage aqui, por ejemplo: assets/images/advent-collage.jpg
    mosaicImage: "",
    // [PERSONALIZAR] 24 fotos locales, una por dia. El dia 24 puede sustituirse cuando indiques la foto final.
    dayImages: [
      "assets/images/IMG-20260523-WA0006.jpg",
      "assets/images/IMG-20261105-WA0080.jpg",
      "assets/images/IMG-20260514-WA0026.jpg",
      "assets/images/IMG-20260708-WA0025.jpg",
      "assets/images/IMG-20251228-WA0003.jpg",
      "assets/images/IMG-20260705-WA0010.jpg",
      "assets/images/IMG-20251221-WA0011.jpg",
      "assets/images/IMG_20260913_134238.jpg",
      "assets/images/IMG-20260614-WA0007.jpg",
      "assets/images/IMG_20260424_165959.jpg",
      "assets/images/IMG_20260130_200112.jpg",
      "assets/images/IMG_20251222_211256.jpg",
      "assets/images/IMG_20250826_004722.jpg",
      "assets/images/IMG_20260720_011830_2.jpg",
      "assets/images/IMG_20260705_193223.jpg",
      "assets/images/IMG_20260514_213652.jpg",
      "assets/images/IMG_20260828_172641.jpg",
      "assets/images/IMG_20260811_215517.jpg",
      "assets/images/IMG_20260908_201345.jpg",
      "assets/images/IMG_20260908_220407.jpg",
      "assets/images/IMG_20261101_162901.jpg",
      "assets/images/IMG_20261101_005950.jpg",
      "assets/images/IMG_20261031_144831.jpg",
      "assets/images/IMG-20251123-WA0010.jpg"
    ],
    snow: {
      enabled: true,
      flakes: 70,
      minSize: 1,
      maxSize: 3.2,
      speedMin: 0.3,
      speedMax: 1.2
    },
    audio: {
      // [PERSONALIZAR] Ruta del audio ambiental local, por ejemplo: assets/audio/ambient.mp3
      ambientTrack: "",
      // Playlist local: los cuatro MP3 ya estan configurados y se reproducen sin conexion.
      playlist: [
        { title: "Ambiental 01", url: "assets/audio/ambient_01.mp3" },
        { title: "Ambiental 02", url: "assets/audio/ambient_02.mp3" },
        { title: "Ambiental 03", url: "assets/audio/ambient_03.mp3" },
        { title: "Ambiental 04", url: "assets/audio/ambient_04.mp3" }
      ],
      // Pega aqui una URL de Spotify playlist, album o track.
      // Spotify se muestra únicamente dentro de la tarjeta del día 2.
      spotifyUrl: ""
    }
  };

  function getAdventStart(config) {
    return new Date(config.year, config.monthIndex, 1, 0, 0, 0, 0);
  }

  function getAdventEnd(config) {
    return new Date(config.year, config.monthIndex, config.totalDays, 23, 59, 59, 999);
  }

  function getUnlockedDay(today, config) {
    if (config.adminMode) {
      return Math.max(0, Math.min(config.totalDays, config.adminUnlockDay));
    }

    const start = getAdventStart(config);
    const end = getAdventEnd(config);

    if (today < start) {
      return 0;
    }

    if (today > end) {
      return config.totalDays;
    }

    return Math.max(0, Math.min(config.totalDays, today.getDate()));
  }

  function getDaysUntilChristmas(today, config) {
    const christmas = new Date(config.year, config.monthIndex, 25, 0, 0, 0, 0);
    const msPerDay = 24 * 60 * 60 * 1000;
    const delta = christmas.getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

    if (delta <= 0) {
      return 0;
    }

    return Math.ceil(delta / msPerDay);
  }

  const DATE_PHRASES = {
    "11-29": "La cuenta atras ya tiene nombre, y empieza con una sonrisa.",
    "11-30": "MaÃ±ana damos el primer paso hacia este diciembre contigo.",
    "12-01": "Hoy empieza una historia hecha de pequeÃ±as sorpresas.",
    "12-02": "Esta melodÃ­a lleva escrito tu nombre.",
    "12-03": "Tu recuerdo favorito tambiÃ©n puede ser una respuesta.",
    "12-04": "Una cita contigo siempre merece una velada especial.",
    "12-05": "A veces una pista pequeÃ±a abre el mayor secreto.",
    "12-06": "La noche ideal empieza con una pelÃ­cula pendiente.",
    "12-07": "Mil razones no alcanzarÃ­an para explicar lo bonito de estar contigo.",
    "12-08": "Mi voz tambiÃ©n puede viajar hasta tu Navidad.",
    "12-09": "Cada lugar guarda una versiÃ³n distinta de nosotros.",
    "12-10": "Hoy eliges una nueva forma de hacerte sonreÃ­r.",
    "12-11": "Las mejores preguntas tienen respuestas llenas de recuerdos.",
    "12-12": "Una fotografÃ­a puede conservar este instante entero.",
    "12-13": "El futuro comienza a verse bonito desde aquÃ­.",
    "12-14": "Cinco aÃ±os pasan, pero quiero seguir eligiÃ©ndote.",
    "12-15": "Hay deseos que solo cobran sentido cuando los soÃ±amos juntos.",
    "12-16": "Tu sorpresa tiene un detalle que solo tÃº entenderÃ­as.",
    "12-17": "El aroma de una cena hecha con amor se queda para siempre.",
    "12-18": "A veces decidir juntos es la mejor aventura.",
    "12-19": "Esta carta guarda una parte grande de lo que siento.",
    "12-20": "Hay regalos que cuentan una historia propia.",
    "12-21": "El invierno se vuelve cÃ¡lido cuando compartimos detalles.",
    "12-22": "Lo prÃ¡ctico tambiÃ©n puede ser profundamente personal.",
    "12-23": "Una caja pequeÃ±a puede guardar una vida entera de recuerdos.",
    "12-24": "Hoy no termina el calendario: empieza nuestro mejor regalo."
  };

  function getPhraseByDay(day) {
    if (day <= 0) {
      return "La espera tambiÃ©n tiene su encanto.";
    }

    const date = new Date(ADVENT_CONFIG.year, ADVENT_CONFIG.monthIndex, day);
    return getPhraseForDate(date);
  }

  function getPhraseForDate(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const key = `${month}-${day}`;

    if (date.getFullYear() === ADVENT_CONFIG.year && DATE_PHRASES[key]) {
      return DATE_PHRASES[key];
    }

    return "Cada dÃ­a contigo tiene su propia magia.";
  }

  function getDayState(day, unlockedDay, openedSet) {
    if (day <= unlockedDay && openedSet.has(day)) {
      return "discovered";
    }

    if (day <= unlockedDay) {
      return "available";
    }

    return "locked";
  }

  window.AdventCalendar = {
    ADVENT_CONFIG,
    DATE_PHRASES,
    getAdventStart,
    getAdventEnd,
    getUnlockedDay,
    getDaysUntilChristmas,
    getPhraseByDay,
    getPhraseForDate,
    getDayState
  };
})();


