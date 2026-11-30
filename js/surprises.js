(function () {
  "use strict";

  const voucher = (title, intro, memory) => ({ title, intro, memory });
  const ADVENT_SURPRISES = [
    { day: 1, icon: "\ud83c\udf1f", ...voucher("Vale por elegir la primera pelÃ­cula", "TÃº eliges el inicio del calendario.", "Puedes escoger una pelÃ­cula romÃ¡ntica, Marvel, Los Juegos del Hambre, Insidious o Saw para verla con manta y algo de picar.") },
    { day: 2, icon: "\ud83c\udfb5", title: "Vale por una playlist navideÃ±a", intro: "Una selecciÃ³n para escuchar durante estas fiestas.", spotifyUrl: "https://open.spotify.com/playlist/5pylC67YoQ1LhSl9nUc1tg?si=03a4bf885990489c", secretMessageHint: "Incluye Silver Springs, All Too Well (10 Minute Version), All of Me, Olivia Rodrigo, Gracie Abrams, Lana del Rey, The Weeknd y Chappell Roan." },
    { day: 3, icon: "\ud83c\udfac", ...voucher("Vale por una noche de 10 razones para odiarte", "PelÃ­cula romÃ¡ntica y plan de sofÃ¡.", "Incluye pelÃ­cula, manta, bebida y algo para picar. La pelÃ­cula la eliges tÃº.") },
    { day: 4, icon: "\ud83c\udf7f", ...voucher("Vale por una sesiÃ³n de cine en casa", "Una pelÃ­cula elegida de vuestra lista.", "Puedes escoger entre una pelÃ­cula de Marvel, Los Juegos del Hambre, Insidious o Saw y preparar el ambiente a tu gusto.") },
    { day: 5, icon: "\ud83c\udf6b", ...voucher("Vale por una merienda navideÃ±a", "Una pausa con algo dulce o caliente.", "Chocolate caliente, postre o lo que te apetezca para acompaÃ±ar una pelÃ­cula o una serie.") },
    { day: 6, icon: "\ud83c\udfac", ...voucher("Vale por una noche de pelÃ­cula a elecciÃ³n", "TÃº escoges el gÃ©nero y el tÃ­tulo.", "RomÃ¡ntica, Marvel, distÃ³pica, terror o sangrienta. Se prepara la manta y empieza la sesiÃ³n.") },
    { day: 7, icon: "\ud83d\udcfa", ...voucher("Vale por una tarde de AnatomÃ­a de Grey", "CapÃ­tulos elegidos por ti.", "Una tarde de serie, sofÃ¡, manta y algo para comer. Puedes cambiar a Tell Me Lies cuando quieras.") },
    { day: 8, icon: "\ud83c\udf7d\ufe0f", ...voucher("Vale por elegir la cena", "La cena se adapta a tus gustos.", "Puedes elegir huevos rotos con patatas y jamÃ³n, tortilla, carne o cualquier otra opciÃ³n sencilla que te apetezca.") },
    { day: 9, icon: "\ud83c\udf84", ...voucher("Vale por una tarde de luces de Navidad", "Un paseo para ver la decoraciÃ³n navideÃ±a.", "Incluye paseo, luces y una parada para tomar algo caliente o comprar un dulce.") },
    { day: 10, icon: "\ud83c\udf81", ...voucher("Vale por elegir el plan de la noche", "Tres planes sencillos para escoger.", "Puedes elegir pelÃ­cula, serie o partido. El resto de la noche se organiza alrededor de tu elecciÃ³n.") },
    { day: 11, icon: "\ud83d\udd5a", ...voucher("Vale por un plan especial de 11", "Un vale basado en vuestro nÃºmero.", "Puedes elegir 11 canciones para una playlist, 11 capÃ­tulos para una maratÃ³n o 11 cosas para probar durante una tarde.") },
    { day: 12, icon: "\ud83c\udf7f", ...voucher("Vale por una sesiÃ³n de terror", "Una noche de terror con la pelÃ­cula que elijas.", "Puedes escoger Insidious o Saw, apagar las luces y preparar algo de picar.") },
    { day: 13, icon: "\ud83c\udf7d\ufe0f", ...voucher("Vale por una cena de huevos rotos", "Un plato inspirado en uno de tus favoritos.", "Huevos rotos con patatas y jamÃ³n, con la opciÃ³n de aÃ±adir carne o el acompaÃ±amiento que prefieras.") },
    { day: 14, icon: "\ud83c\udfbc", ...voucher("Vale por elegir la mÃºsica de la tarde", "TÃº decides la banda sonora.", "Puedes preparar una selecciÃ³n con Olivia Rodrigo, Gracie Abrams, Lana del Rey, The Weeknd o Chappell Roan.") },
    { day: 15, icon: "\ud83c\udf7f", ...voucher("Vale por una tarde de sofÃ¡ y manta", "Plan sencillo y sin horarios.", "Incluye pelÃ­cula o serie, bebida, algo de picar y una tarde sin tener que organizar nada mÃ¡s.") },
    { day: 16, icon: "\ud83d\udeb2", ...voucher("Vale por una ruta de BiciMAD", "Un paseo en bici por la tarde o la noche.", "Se elige una ruta cÃ³moda, se hace una parada para tomar algo y se termina viendo las luces de la ciudad.") },
    { day: 17, icon: "\ud83e\udea9", ...voucher("Vale por una tarde de patines", "Una actividad para salir de la rutina.", "Incluye paseo en patines y una parada para merendar o tomar algo despuÃ©s.") },
    { day: 18, icon: "\ud83c\udfc6", ...voucher("Vale por ver un partido", "TÃº eliges el deporte y el encuentro.", "Se prepara algo de comer y se ve el partido completo, con comentarios y descanso cuando haga falta.") },
    { day: 19, icon: "\ud83c\udf74", ...voucher("Vale por preparar una cena juntos", "Una receta sencilla para hacer en casa.", "Se elige el plato, se compran solo los ingredientes necesarios y despuÃ©s se acompaÃ±a con una pelÃ­cula.") },
    { day: 20, icon: "\ud83c\udf7d\ufe0f", ...voucher("Vale por una cena especial", "Una comida preparada con mÃ¡s calma.", "Puedes elegir entre carne buena, huevos rotos con jamÃ³n, tortilla o el plato que te apetezca.") },
    { day: 21, icon: "\ud83d\udc86", ...voucher("Vale por un masaje de espalda y brazos", "Un rato de relax en casa.", "Diez o quince minutos de masaje, con mÃºsica tranquila y sin tener que hacer nada mÃ¡s.") },
    { day: 22, icon: "\ud83d\udec1", ...voucher("Vale por una tarde de relax", "Un plan de descanso en casa.", "Manta, bebida caliente, pelÃ­cula y que te toquen el pelo mientras desconectas.") },
    { day: 23, icon: "\ud83c\udf7d\ufe0f", ...voucher("Vale por una sobremesa larga", "Una comida sin prisas.", "Incluye una comida, sobremesa y tiempo para estar con la familia o alargar la charla todo lo que apetezca.") },
    { day: 24, icon: "\ud83c\udf84", title: "El regalo principal", intro: "El cierre del calendario y el vale del dÃ­a 25.", voucherText: "Vale por pasar el dÃ­a juntos por Madrid centro: pasear, mirar las luces de Navidad y comprar algo que tÃº quieras. TÃº eliges quÃ©; yo invito dentro del presupuesto acordado.", finalMessage: "El regalo principal se entregarÃ¡ el dÃ­a 25.", closingLetter: "DÃ­a 24: se cierra el calendario. DÃ­a 25: se entrega el regalo principal.", mainGiftPhoto: "", mainGiftDescription: "El regalo principal se entregarÃ¡ el dÃ­a 25." }
  ];

  const overrides = {
    1: ["Vale por elegir la primera pelÃ­cula", "TÃº eliges el inicio del calendario.", "Puedes escoger una pelÃ­cula romÃ¡ntica, Marvel, Los Juegos del Hambre, Insidious o Saw para verla con manta y algo de picar."],
    9: ["Vale por una tarde de luces de Navidad", "Un paseo para ver la decoraciÃ³n navideÃ±a.", "Canjeable durante todo el aÃ±o: incluye paseo, luces y una parada para tomar algo caliente o comprar un dulce."],
    10: ["Vale por elegir el plan de la noche", "Una elecciÃ³n sencilla para organizar la velada.", "Puedes elegir pelÃ­cula, serie o partido. El resto de la noche se organiza alrededor de tu elecciÃ³n."],
    14: ["Vale por elegir la mÃºsica de la tarde", "TÃº decides la banda sonora.", "Puedes preparar una selecciÃ³n con Olivia Rodrigo, Gracie Abrams, Lana del Rey, The Weeknd o Chappell Roan."],
    13: ["Vale por una cena de huevos rotos", "Un plato inspirado en uno de tus favoritos.", "Canjeable durante todo el aÃ±o: huevos rotos con patatas y jamÃ³n, con la opciÃ³n de aÃ±adir carne o el acompaÃ±amiento que prefieras."],
    15: ["Vale por una tarde de sofÃ¡ y manta", "Plan sencillo y sin horarios.", "Canjeable durante todo el aÃ±o: incluye pelÃ­cula o serie, bebida y algo de picar."],
    16: ["Vale por una ruta de BiciMAD", "Un paseo en bici por la tarde o la noche.", "Canjeable durante todo el aÃ±o: se elige una ruta cÃ³moda, se hace una parada para tomar algo y se termina viendo las luces de la ciudad."],
    17: ["Vale por una tarde de patines", "Una actividad para salir de la rutina.", "Canjeable durante todo el aÃ±o: incluye paseo en patines y una parada para merendar o tomar algo despuÃ©s."],
    18: ["Vale por ver un partido", "TÃº eliges el deporte y el encuentro.", "Canjeable durante todo el aÃ±o: se prepara algo de comer y se ve el partido completo."],
    19: ["Vale por preparar una cena juntos", "Una receta sencilla para hacer en casa.", "Canjeable durante todo el aÃ±o: se elige el plato, se compran solo los ingredientes necesarios y despuÃ©s se acompaÃ±a con una pelÃ­cula."],
    23: ["Vale por una sobremesa larga", "Una comida sin prisas.", "Canjeable durante todo el aÃ±o: incluye una comida, sobremesa y tiempo para estar con la familia."],
    20: ["Vale por una cena especial", "Una comida preparada con mÃ¡s calma.", "Canjeable durante todo el aÃ±o: puedes elegir entre carne buena, huevos rotos con jamÃ³n, tortilla o el plato que te apetezca."],
    21: ["Vale por un masaje de espalda y brazos", "Un rato de relax en casa.", "Canjeable durante todo el aÃ±o: diez o quince minutos de masaje, con mÃºsica tranquila."],
    22: ["Vale por una tarde de relax", "Un plan de descanso en casa.", "Canjeable durante todo el aÃ±o: manta, bebida caliente, pelÃ­cula y que te toquen el pelo."],
    24: ["El regalo principal", "El cierre del calendario y el vale del dÃ­a 25.", "Canjeable durante todo el aÃ±o: vale por pasar el dÃ­a juntos por Madrid centro, ver las luces y comprar algo que tÃº quieras. El regalo principal se entregarÃ¡ el dÃ­a 25."]
  };

  Object.keys(overrides).forEach((day) => {
    const item = ADVENT_SURPRISES.find((entry) => entry.day === Number(day));
    if (item) {
      [item.title, item.intro, item.memory] = overrides[day];
      if (item.day === 24) {
        item.voucherText = item.memory;
      }
    }
  });

  const requestedChanges = {
    1: ["Vale por una noche Marvel", "Una sesiÃ³n dedicada a tus pelÃ­culas de Marvel.", "TÃº eliges la pelÃ­cula, preparamos algo de picar y vemos la sesiÃ³n completa."],
    9: ["Vale por una tarde de luces de Navidad", "Un paseo para ver la decoraciÃ³n navideÃ±a.", "Canjeable durante todo el aÃ±o: incluye paseo por el centro, luces y una parada para tomar algo caliente."],
    10: ["Vale por una noche de juegos", "Una noche para jugar y competir.", "Canjeable durante todo el aÃ±o: se puede elegir un juego de mesa, cartas o un juego online sencillo."],
    14: ["Vale por un maratÃ³n musical", "TÃº eliges la mÃºsica de principio a fin.", "Puedes preparar una selecciÃ³n con Olivia Rodrigo, Gracie Abrams, Lana del Rey, The Weeknd y Chappell Roan para escucharla completa."],
    17: ["Vale por una tarde de patines", "Una actividad para salir de la rutina.", "Canjeable durante todo el aÃ±o: incluye paseo en patines y una parada para merendar."],
    18: ["Vale por una comida en un restaurante", "Una comida fuera elegida por ti.", "Canjeable durante todo el aÃ±o: tÃº eliges el restaurante y el plato. Puede ser Buey o un sitio nuevo."],
    19: ["Vale por cocinar una tortilla", "Una receta sencilla para preparar en casa.", "Canjeable durante todo el aÃ±o: se prepara una tortilla, se aÃ±ade el acompaÃ±amiento que prefieras y despuÃ©s se elige una pelÃ­cula."],
    23: ["Vale por una sobremesa familiar", "Una comida y una tarde sin prisas.", "Canjeable durante todo el aÃ±o: incluye comida, sobremesa y tiempo para estar con la familia."]
  };

  Object.keys(requestedChanges).forEach((day) => {
    const item = ADVENT_SURPRISES.find((entry) => entry.day === Number(day));
    if (item) {
      [item.title, item.intro, item.memory] = requestedChanges[day];
    }
  });

  const latestChanges = {
    9: ["Vale por elegir un postre navideÃ±o", "TÃº eliges el dulce de la tarde.", "Canjeable durante todo el aÃ±o: puedes escoger chocolate caliente, tarta, churros o cualquier postre que te apetezca."],
    10: ["Vale por una noche de juegos de cartas", "Una noche para jugar a cartas.", "Canjeable durante todo el aÃ±o: se puede elegir entre baraja espaÃ±ola, UNO, pÃ³ker o cualquier otro juego de cartas."],
    14: ["Vale por una tarde de compras", "Un paseo para mirar tiendas y elegir algo.", "Canjeable durante todo el aÃ±o: puedes escoger la tienda y comprar una prenda o un detalle dentro del presupuesto acordado."],
    17: ["Vale por una tarde de paseo por Madrid", "Un paseo sin prisas por la zona que elijas.", "Canjeable durante todo el aÃ±o: puedes escoger la zona, hacer una parada para comer algo y terminar con un paseo tranquilo."],
    23: ["Vale por una sesiÃ³n de spa en casa", "Una tarde dedicada al descanso.", "Canjeable durante todo el aÃ±o: incluye baÃ±o relajante, crema, mÃºsica tranquila, manta y tiempo para descansar."]
  };

  Object.keys(latestChanges).forEach((day) => {
    const item = ADVENT_SURPRISES.find((entry) => entry.day === Number(day));
    if (item) {
      [item.title, item.intro, item.memory] = latestChanges[day];
    }
  });

  const dayOneChange = ADVENT_SURPRISES.find((entry) => entry.day === 1);
  if (dayOneChange) {
    dayOneChange.title = "Vale por elegir una noche de series";
    dayOneChange.intro = "TÃº eliges la serie y el nÃºmero de capÃ­tulos.";
    dayOneChange.memory = "Canjeable durante todo el aÃ±o: puedes escoger AnatomÃ­a de Grey, Tell Me Lies o cualquier otra serie para ver con manta y algo de picar.";
  }

  const finalDay = ADVENT_SURPRISES.find((entry) => entry.day === 24);
  if (finalDay) {
    finalDay.voucherText = "Vale por pasar el dÃ­a juntos por Madrid centro, ver las luces y comprar algo que tÃº quieras. El regalo principal se entregarÃ¡ el dÃ­a 25.";
    finalDay.memory = finalDay.voucherText;
  }

  ADVENT_SURPRISES.forEach((item) => {
    if (item.day !== 24) {
      item.redeemNote = "Canjeable durante todo el aÃ±o.";
    }
  });

  window.AdventSurprises = ADVENT_SURPRISES;
})();


