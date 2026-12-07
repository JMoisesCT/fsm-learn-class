# Turno de noche

Caso práctico para la clase **"IA aplicada al desarrollo de videojuegos: comportamiento de NPC con máquinas de estados finitos (FSM)"**.

Un intruso tiene que cruzar un museo de noche hasta la salida sin que lo atrape el guardia. El guardia no lo controla nadie: lo maneja una FSM de cinco estados, y la vista de depuración (tecla **V**) muestra esa FSM funcionando en vivo.

## Cómo abrirlo

- **Doble clic en `index.html`.** No hace falta servidor, internet ni instalar nada. Funciona en cualquier navegador moderno (Chrome, Edge o Firefox).
- **`index-solucion.html`** es el plan B del reto en vivo: el mismo juego con el sexto estado ("Investigar ruido") ya terminado.
- **`index-sin-codigo.html`** es la versión para mostrar el reto **sin escribir código**: el comportamiento ya está escrito y, con la vista V, un editor permite agregar las filas de la tabla con menús. Ver el final de `RETO.md`.

## Controles

| Tecla | Acción |
|---|---|
| WASD / flechas | Mover al jugador |
| Clic | Lanzar una moneda al punto del clic |
| V | Encender o apagar la vista de depuración |
| P | Pausa |
| R | Reiniciar |
| F | Pantalla completa |

El juego arranca con la vista de depuración apagada.

### En el celular o la tablet

Abre la página publicada (GitHub Pages) y pon el teléfono en **horizontal**; en vertical aparece un aviso para girarlo.

| Gesto | Acción |
|---|---|
| Arrastrar el dedo (en cualquier parte) | Joystick: mover al intruso |
| Toque corto sobre el mapa | Lanzar moneda a ese punto |
| Botones VISTA / PAUSA / REINICIAR | Igual que V / P / R |
| Botón PANTALLA | Pantalla completa (solo donde el navegador lo permite; el iPhone no) |

Se puede usar un dedo para el joystick y otro para lanzar monedas a la vez. Los controles táctiles se activan solos en pantallas táctiles. En el celular el panel de deslizadores no se muestra: es para la laptop del docente.

## Mapa de archivos

```
index.html                     versión base (la del reto en vivo)
index-solucion.html            plan B: igual, pero carga los dos archivos de solucion/
index-sin-codigo.html          reto sin código: estado ya escrito + editor de la tabla con menús
css/estilos.css                estilos de la página y del panel de parámetros
js/config.js                   espacio de nombres TN y TODOS los parámetros ajustables
js/main.js                     bucle del juego, teclado, mouse, tamaño de pantalla
js/tactil.js                   controles táctiles para celular (joystick, toque y botones)
js/dibujo.js                   dibujo del juego "limpio" (mapa, personajes, moneda, carteles)

js/mundo/mapa.js               el mapa como texto + consultas (¿es pared?, línea de vista)
js/mundo/colisiones.js         colisión del jugador con las paredes
js/mundo/caminos.js            búsqueda de caminos A* sobre la grilla
js/mundo/Moneda.js             la moneda (vuelo, caída y sonido)
js/jugador/Jugador.js          el intruso

js/guardia/Guardia.js          el NPC: datos + acciones básicas (caminar, girar, mirar)
js/guardia/Sensores.js         PERCIBIR: cono de visión, línea de vista, distancia, oído
js/guardia/estados/*.js        un archivo por estado; cada uno con entrar/actualizar/salir
js/guardia/condiciones.js      condiciones con nombre (preguntas de sí o no)
js/guardia/transiciones.js     LA TABLA: una fila por flecha del diagrama + posiciones de los nodos
js/guardia/MaquinaDeEstados.js DECIDIR y ACTUAR: recorre la tabla y cambia de estado

js/depuracion/overlay.js       cono, camino, etiqueta de estado y medidores sobre el mapa
js/depuracion/diagrama.js      diagrama de la FSM, generado a partir de transiciones.js
js/depuracion/registro.js      últimas cinco transiciones
js/depuracion/panel.js         deslizadores de parámetros y botón "Restablecer"
js/depuracion/editor.js        editor de la tabla (solo en index-sin-codigo.html)

solucion/InvestigarRuido.js    estado del reto, terminado
solucion/transiciones.js       tabla con las filas del reto agregadas
pruebas/fsm.test.js            prueba de lógica sin navegador (solo desarrollo)
pruebas/simulacion.test.js     simulación larga con un jugador-bot (solo desarrollo)
RETO.md                        guion del reto en vivo para el docente
```

### Cómo se relaciona con lo que se enseña

| Idea de la clase | Dónde está en el código |
|---|---|
| Ciclo percibir → decidir → actuar | `Guardia.actualizar`: `sensores.actualizar(dt)` y luego `maquina.actualizar(dt)`, que hace `decidir()` y `actuar(dt)` |
| Estados, transiciones y condiciones | `estados/`, `transiciones.js` y `condiciones.js` |
| Cada estado responde tres preguntas | Cada clase de estado tiene solo `entrar`, `actualizar` y `salir` |
| Cada flecha del diagrama es una fila de la tabla | `transiciones.js`. El diagrama de la vista V se dibuja leyendo esa tabla |

## Cómo cambiar el mapa

El mapa está escrito como texto en `js/mundo/mapa.js` (`TN.filasDelMapa`):

| Letra | Significado |
|---|---|
| `#` | pared |
| `.` | piso |
| `V` | vitrina: obstáculo que también tapa la vista |
| `S` | salida |
| `J` | inicio del jugador |
| `1`…`9` | puntos de patrulla, en orden; el guardia empieza en el 1 |

Reglas: todas las filas deben tener el mismo largo; tiene que haber una `J`, una `S` y al menos dos puntos de patrulla. El mapa actual es de 22 × 18 celdas, que llenan exactamente el área de juego (celdas de 60 px). Si cambias el tamaño, ajusta `TN.pantalla` en `config.js`.

## Cómo cambiar los parámetros

Todos están en `js/config.js` (`TN.config`), con comentarios y unidades: distancias en celdas, tiempos en segundos y velocidades en celdas por segundo. Los cinco que tienen deslizador también se pueden cambiar en vivo desde el panel de la vista V; "Restablecer" vuelve a los valores del archivo. Para agregar un deslizador, suma una línea en `TN.deslizadores` (`js/depuracion/panel.js`).

## Decisiones que tomé (lo que el brief no definía)

**FSM**
- **Orden dentro del frame:** primero se percibe (sensores), luego se **decide** (se revisa la tabla) y luego se **actúa** (`actualizar` del estado activo). Es el ciclo que se enseña, escrito literalmente en `MaquinaDeEstados.actualizar`.
- **El orden de las filas importa:** si dos condiciones del mismo estado se cumplen a la vez, gana la primera fila. Las filas del reto van al final, así "ve algo a lo lejos" tiene prioridad sobre "oye un ruido".
- **"Lo ve de forma continua 0.8 s":** el contador se pone en cero si lo pierde un solo frame. El medidor de sospecha muestra ese mismo contador, así que lo que se ve coincide con la condición.
- **Atacar:** prepara la captura durante 0.5 s (`tiempoAtaque`). Al terminar, usa la misma condición `loTieneAlAlcance`; si el jugador ya no está a menos de 1 celda pero aún no se alejó a 1.5, vuelve a intentarlo.
- **Perseguir** va hacia la última posición donde vio al jugador y recalcula el camino 4 veces por segundo.
- **Volver a patrullar** (después de Buscar o de Investigar ruido): retoma la ruta hacia el punto de patrulla al que iba.
- **Ángulo de visión de 70°:** es la apertura total del cono (35° a cada lado).
- **Las vitrinas** bloquean el paso y también la vista. Así hay más lugares donde esconderse.
- **La moneda** vuela en arco hasta el punto del clic, por encima de los obstáculos. Si el clic cae sobre una pared, cae en el piso más cercano en dirección al jugador. El guardia la oye a 9 celdas o menos (las paredes no bloquean el sonido) y recuerda el ruido 0.3 s.
- **Valores que no estaban en el brief:** jugador 3.4 c/s; patrulla 1.6 c/s; persecución 3.9 c/s (un poco más rápido que el jugador, para que haya tensión); búsqueda 2.2 c/s; pausa de 0.6 s en cada punto de patrulla; giro máximo de 6 rad/s.
- **Búsqueda de caminos:** A* en 8 direcciones, sin cortar esquinas (en diagonal, las dos celdas laterales deben estar libres). Por eso el guardia nunca atraviesa paredes.

**Pantalla y vista de depuración**
- **Pantalla:** el escenario mide 1920 × 1080 px lógicos y se escala a la ventana manteniendo 16:9. Los tamaños de letra están en esos píxeles lógicos (mínimo 18 px), o sea, equivalen a una pantalla de 1920 de ancho.
- **En el juego limpio** el guardia muestra un "?" cuando sospecha y un "!" cuando persigue o ataca, además de una linterna corta decorativa. El cono real, el nombre del estado y los medidores solo aparecen con la vista V.
- **Diagrama:** para no saturarlo, las etiquetas de las flechas solo se muestran en la flecha recién recorrida (iluminada 2 s). El registro muestra siempre el texto completo.
- **Redes de seguridad para la clase en vivo:**
  - Si una fila de la tabla nombra un estado o una condición que no existe, la máquina la ignora y muestra un aviso rojo en el panel del diagrama.
  - Si un archivo tiene un error de sintaxis o un estado lanza una excepción, aparece un recuadro rojo con el archivo. El juego no se cuelga en silencio ni llena la consola.
- **Para facilitar el reto,** la última fila de la tabla termina en coma: las filas nuevas se pegan justo antes de `];`.

## Pruebas (solo para desarrollo; requieren Node)

```
node pruebas/fsm.test.js
node pruebas/fsm.test.js --reto <carpeta-con-el-reto-hecho>
node pruebas/simulacion.test.js
```

- **`fsm.test.js`** carga los mismos scripts que el HTML, en el mismo orden, con sensores simulados. Verifica las ocho transiciones de la tabla y que en la base la moneda no provoca reacción. También verifica las transiciones del reto en la solución, el deslizador de tiempo de búsqueda y que cada estado tenga menos de 40 líneas y solo los métodos `entrar`, `actualizar` y `salir`.
- **`simulacion.test.js`** usa la percepción real y un jugador-bot durante 15 minutos de juego simulado. Comprueba que las ocho transiciones ocurren jugando, que el guardia nunca pisa paredes ni se atasca, que retoma la ruta después de Buscar y que esconderse detrás de una pared funciona.
