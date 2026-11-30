# Calendario de Adviento

## Ejecutar

Abre `index.html` directamente en el navegador.

## Personalizar las 24 sorpresas

Edita `js/surprises.js`.
Cada objeto incluye `day`, `title`, `intro` y los datos propios de su actividad.
Los textos marcados con `[PERSONALIZAR]` son provisionales y se pueden sustituir directamente.

Ejemplos:

- Titulo: cambia `title`.
- Carta o mensaje: cambia `letter`, `specialLetter`, `finalMessage` o `closingLetter`.
- Preguntas: modifica `quiz` o `trivia` y conserva `answerIndex` con el indice correcto.
- Fotos: coloca imagenes en `assets/images/` y define `imageUrl`, `image`, `giftPhoto` o `mainGiftPhoto`.
- Videos: coloca el archivo en `assets/videos/` y enlaza su ruta desde el objeto correspondiente.
- Spotify: completa `spotifyUrl`.
- Audio personal del dia 8: coloca el archivo en `assets/audio/` y completa `audioUrl`.

Las casillas no usan emojis. Puedes eliminar tambien las propiedades `icon` de `js/surprises.js`; actualmente no se muestran ni afectan al diseño.

## Fotos individuales o collage

### Opcion recomendada: 24 fotos independientes

Coloca una foto por dia dentro de `assets/images/` con nombres simples:

`dia-01.jpg`, `dia-02.jpg`, ... , `dia-24.jpg`

En `ADVENT_CONFIG` dentro de `js/calendar.js`, configura:

```javascript
dayImages: [
  "assets/images/dia-01.jpg",
  "assets/images/dia-02.jpg",
  // Continua hasta dia-24.jpg
],
```

Cada casilla usa su foto con `cover` y mantiene una insignia clara con el numero del dia. No hace falta que todas tengan la misma orientación, pero conviene que sean horizontales y tengan al menos 1200 px de ancho.

### Alternativa: collage completo

Coloca una sola imagen horizontal en `assets/images/`, por ejemplo `advent-collage.jpg`, y configura:

`mosaicImage: "assets/images/advent-collage.jpg"`

Dentro de `ADVENT_CONFIG` en `js/calendar.js`.

La imagen se divide automaticamente en 24 segmentos: 6 columnas y 4 filas. Usa una imagen amplia y con buena resolución para que los recortes sean nítidos. En móvil el calendario adapta las columnas, manteniendo el diseño completo.

## Musica ambiental

Por defecto se usa una atmosfera ambiental suave generada por el navegador, iniciada solo al pulsar el boton.

Para subir una pista propia:

1. Coloca el MP3 u OGG dentro de `assets/audio/`.
2. Abre `js/calendar.js`.
3. Cambia `ambientTrack: ""` por la ruta del archivo, por ejemplo:
   `ambientTrack: "assets/audio/ambient.mp3"`

Para usar una playlist de Spotify:

1. Abre Spotify y entra en la playlist, álbum o canción que quieras compartir.
2. Pulsa Compartir > Copiar enlace al listado.
3. El enlace debe tener este formato: `https://open.spotify.com/playlist/ID_ALFANUMERICO`.
4. Abre `js/calendar.js` y pega el enlace en:

```javascript
spotifyUrl: "https://open.spotify.com/playlist/ID_ALFANUMERICO"
```

El reproductor se genera automáticamente en modo embed. La playlist puede ser pública o compartida. Spotify requiere la aplicación o sesión iniciada solo para algunas funciones avanzadas, pero el reproductor puede reproducir una vista previa según sus propias reglas.

El listado se reproduce desde Spotify y ofrece sus propios controles visibles dentro del recuadro. El reproductor muestra la canción o el contenido que está sonando y permite usar los controles nativos de Spotify. Desde JavaScript no se puede leer el tema actual de forma fiable ni activar su siguiente canción dentro del iframe; para saltar de forma externa, usa "Abrir en Spotify" o los controles del propio reproductor.

Si Spotify no aparece, comprueba que el enlace sea público y que contenga `playlist`, `album` o `track`.

Debido a la seguridad de Spotify, desde JavaScript externo no es posible controlar su volumen ni retroceder/saltar con botones personalizados. Para tener controles completamente propios, usa una playlist local:

```javascript
audio: {
  ambientTrack: "",
  playlist: [
    { title: "Cancion 1", url: "assets/audio/cancion-1.mp3" },
    { title: "Cancion 2", url: "assets/audio/cancion-2.mp3" }
  ],
  spotifyUrl: ""
}
```

La playlist local permite anterior, siguiente, pausa y volumen.

No subas pistas de autor protegidas si no tienes permiso para distribuirlas.

## Desbloqueo y prueba

El proyecto usa la fecha real del dispositivo y corresponde a diciembre de 2026.

- Antes del 1 de diciembre no hay dias disponibles.
- El dia 1 se desbloquea el 1 de diciembre.
- Los dias anteriores siguen disponibles.
- El progreso se guarda en LocalStorage.

Para previsualizar todo sin esperar:

Abre `index.html?preview=1`.

Usa el deslizador de "Dia desbloqueado" y pulsa "Restablecer progreso".
La previsualizacion solo aparece con ese parametro. Al abrir `index.html` normal vuelve al modo real.

## Frases por fecha

Las frases estan centralizadas en `DATE_PHRASES`, dentro de `js/calendar.js`.
Hay una frase distinta para cada fecha desde el 29 de noviembre hasta el 24 de diciembre de 2026.


