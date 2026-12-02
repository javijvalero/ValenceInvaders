# Valence Invaders

PWA arcade vertical en español para estudiar números de oxidación. MVP construido con Canvas y JavaScript modular, sin librerías, descargas externas ni servidor de datos. Compatible con alojamiento en una subcarpeta de GitHub Pages.

## Jugar localmente

Requiere Node.js 24. Dentro de esta carpeta:

```sh
npm test
npm run build
npm start
```

Abrir http://127.0.0.1:4173. No abrir index.html con doble clic: los módulos y el servicio offline requieren HTTP o HTTPS. `dist/` contiene la versión publicable.

## GitHub Pages

El juego se sirve en https://javijvalero.github.io/ValenceInvaders/. El flujo de GitHub Actions ejecuta las pruebas, construye la versión estática y publica el contenido al actualizar `main`.

## Instalar y funcionar sin conexión

En iPhone/iPad abrir la URL HTTPS publicada en Safari, pulsar Compartir y Añadir a pantalla de inicio. En Android abrir en Chrome y elegir Instalar aplicación/Añadir a pantalla de inicio. Los nombres pueden variar según versión. No es una IPA ni una APK.

Abrir una vez con conexión y esperar a que el juego termine de cargar; después volver a abrir y comprobar con modo avión. El service worker guarda todos los recursos del juego. En una actualización cambiar `CACHE` en `sw.js`; cerrar las ventanas anteriores y volver a abrir permite activar la nueva versión. HTTPS es necesario fuera de localhost.

## Controles y progreso

Seleccionar todos los números de la ficha y pulsar CARGAR BALA. Mover el cañón bajo el elemento arrastrando sobre el laboratorio, usando el deslizador o manteniendo los botones laterales; después pulsar DISPARAR. La bala viaja en vertical y puede pasar de largo: en ese caso se consume y se puede volver a cargar sin perder una vida, mientras el elemento sigue cayendo. Una carga incorrecta explota en el cañón al disparar y resta una vida, con salpicaduras verdes y violetas sobre toda la pantalla y la respuesta correcta visible durante 3,8 segundos. Cambiar la selección vacía la carga. En ordenador: teclas 1–9 eligen las posiciones de los botones; Enter carga, flechas izquierda/derecha mueven, espacio dispara y Escape pausa. Los números con signo son números de oxidación, aunque el nombre del juego use «valencias».

Tres vidas por nivel o intento. Un error o impacto resta una vida y muestra la respuesta; los aciertos dan puntos, bonus de rapidez y multiplicador hasta ×5. El siguiente nivel conserva la puntuación y recupera las vidas. Se puede volver a cualquier nivel desbloqueado. El récord y los niveles persisten, pero una partida a medias no se restaura tras cerrar la aplicación.

Cada ronda garantiza todos los elementos nuevos y al menos un elemento de cada nivel anterior que introduce fichas. Se mezclan en orden aleatorio desde el inicio. Después se eligen elementos de toda la lista acumulada, con mayor probabilidad para los que acumulan errores. Repaso también garantiza la cobertura acumulativa. El nivel 11 no introduce elementos, sino que revisa todos los de ESO. Se registran aciertos, errores y tiempo medio por ficha. El examen ESO presenta los 34 elementos al menos una vez. Los niveles se superan al alcanzar el objetivo de aciertos y agotar la presentación inicial; es un desbloqueo arcade, no una certificación de dominio individual.

## Contenido configurable

Editar `data/chemistry.json`: `elements` contiene id, símbolo, nombre y `states`; `levels` contiene elementos nuevos, objetivo y segundos de caída. Los 11 primeros niveles siguen la distribución acordada; 12–16 son PRO y 17+ supervivencia con velocidad creciente. La duración habitual de los niveles es corta, pero el examen ESO es más largo.

La tabla es una selección didáctica inicial, no un currículo oficial ni un catálogo exhaustivo. Debe revisarse con la tabla del profesor. El oxígeno ordinario pide −2; la ficha PRO O* añade excepciones de peróxidos y fluoruros. Los estados de un elemento no se dan todos simultáneamente en un compuesto. La ficha pide recordar la lista configurada, no calcular la oxidación en una molécula. El nivel 15 incluye ejemplos de lantánidos y actínidos, no todas las series. `scripts/setup-data.mjs` generó la tabla inicial: no volver a ejecutarlo si se ha personalizado el JSON.

## Decisiones y límites del MVP

- Canvas con controles HTML para mantener un juego pequeño, táctil y sin dependencias externas. Sonido sintetizado por Web Audio; comienza tras una interacción y se puede silenciar.
- Gráficos originales geométricos, partículas, reactor y sacudida. Se respeta reducción de movimiento para la sacudida. No se incluyen jefes ni escenarios desbloqueables en este MVP.
- Datos exclusivamente locales; sin cuentas, analítica, anuncios o sincronización. Borrar datos del navegador borra el progreso. Si el almacenamiento está bloqueado, se puede jugar pero no conservar el progreso.
- La interfaz de botones tiene etiquetas accesibles, pero la caída dibujada en Canvas no ofrece una experiencia equivalente para lectores de pantalla.
- Se ha probado en el navegador de escritorio integrado; no se ha probado físicamente en iPhone/Android ni en modo avión de esos dispositivos.

## Validación realizada

`npm test`: 7 pruebas de igualdad exacta de respuestas, progresión/datos, peso adaptativo, carga tolerante de progreso y estadísticas, cobertura de todas las etapas anteriores y colisión de proyectiles con alineación y cruce vertical. `node --check src/game.js`: correcto. `npm run build`: correcto, copia los 9 recursos y `.nojekyll` a `dist`.

Prueba manual de la nueva versión en navegador: enseñanza, carga de +1 y +2, explosión al disparar contra K, pérdida de una vida y pantalla salpicada con +1; continuación con Ag, carga de +1, desplazamiento del cañón al 24%, proyectil que alcanza el elemento y suma 122 puntos, pausa visible y consola sin errores. No se ha recorrido manualmente toda la campaña. El caché se incluye y se comprueba su lista de recursos en la construcción; el funcionamiento offline real queda pendiente de prueba en dispositivo.


