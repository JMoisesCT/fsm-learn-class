# Turno de noche (versión web) — brief para Claude

Construye este proyecto completo en esta carpeta. Lee todo el documento antes de escribir código. Si algo no está definido, decide tú con el criterio más simple y anótalo en el README.

## 1. Para qué es

Es el caso práctico de una clase modelo universitaria de 25 minutos sobre "IA aplicada al desarrollo de videojuegos: comportamiento de NPC con máquinas de estados finitos (FSM)". El docente lo proyecta frente a un jurado, deja que alguien juegue, luego enciende una vista de depuración para mostrar la FSM funcionando y, al final, agrega un estado nuevo en vivo en menos de tres minutos.

Consecuencias de ese uso:

- Tiene que funcionar en cualquier PC con un navegador moderno, **abriendo `index.html` con doble clic** (protocolo `file://`), **sin servidor, sin internet y sin instalación**.
- El código se va a mostrar en un proyector: debe ser corto, claro y con nombres en español.
- No puede fallar en vivo: cero errores en consola, cero dependencias externas.

## 2. Restricciones técnicas

- HTML + CSS + JavaScript puro con Canvas 2D. Sin frameworks, sin bundler, sin npm para ejecutar.
- **No uses módulos ES (`import`/`export`)**: no cargan desde `file://`. Usa etiquetas `<script>` clásicas en orden y un único espacio de nombres global (por ejemplo `TN`).
- Ninguna petición de red: sin CDN, sin fuentes web, sin imágenes externas. Tipografía del sistema. Todo el arte son formas geométricas dibujadas en el canvas.
- No uses personajes, nombres ni arte de juegos existentes.
- 60 FPS en una laptop modesta. El canvas se adapta al tamaño de la ventana manteniendo la proporción 16:9. Tecla para pantalla completa.
- Usa `deltaTime` en toda la lógica (nada atado a la tasa de frames).

## 3. El juego

Vista cenital de un museo pequeño dibujado sobre una grilla de celdas (paredes, piso, vitrinas como obstáculos, una salida).

- **Jugador (intruso):** se mueve con WASD o flechas. Gana si llega a la salida. Colisiona con paredes.
- **Guardia (NPC):** nadie lo controla. Sigue una ruta de 4 o 5 puntos de patrulla y reacciona al jugador según la FSM.
- **Moneda:** con clic del mouse el jugador lanza una moneda al punto donde hizo clic. La moneda genera un evento de ruido con posición. (En la versión base el guardia lo ignora; ver sección 7.)
- **Fin de partida:** si el guardia completa un ataque, aparece "Atrapado" y se reinicia con R. Si el jugador llega a la salida, aparece "Escapaste".
- El mapa debe permitir jugar 60 segundos con tensión: pasillos, esquinas para esconderse y al menos una ruta arriesgada y otra segura.
- El guardia necesita búsqueda de caminos sobre la grilla (BFS o A*) para perseguir y volver a su ruta sin atravesar paredes.

### Controles

| Tecla | Acción |
|---|---|
| WASD / flechas | Mover al jugador |
| Clic | Lanzar moneda |
| V | Encender o apagar la vista de depuración |
| P | Pausa |
| R | Reiniciar |
| F | Pantalla completa |

El juego arranca con la vista de depuración **apagada**.

## 4. La FSM del guardia

Cinco estados. En cada momento hay exactamente uno activo.

| Estado | Qué hace |
|---|---|
| Patrullar | Recorre sus puntos de patrulla a velocidad normal. |
| Sospechar | Se detiene, gira hacia donde vio algo y llena un medidor de sospecha. |
| Perseguir | Corre hacia el jugador usando búsqueda de caminos. |
| Atacar | Se detiene y prepara la captura durante un instante; si termina con el jugador al alcance, lo atrapa. |
| Buscar | Va a la última posición conocida del jugador y mira alrededor. |

### Tabla de transiciones (exactamente estas ocho)

| Estado actual | Condición | Nuevo estado |
|---|---|---|
| Patrullar | Ve algo a lo lejos | Sospechar |
| Sospechar | Confirma al jugador | Perseguir |
| Sospechar | Falsa alarma | Patrullar |
| Perseguir | Lo tiene al alcance | Atacar |
| Perseguir | Lo pierde de vista | Buscar |
| Atacar | El jugador se aleja | Perseguir |
| Buscar | Lo vuelve a ver | Perseguir |
| Buscar | Pasan N segundos sin verlo | Patrullar |

### Definición de las condiciones (valores por defecto, todos ajustables)

- **Ve algo a lo lejos:** el jugador está dentro del cono de visión (alcance 7 celdas, ángulo 70°) y hay línea de vista sin paredes de por medio.
- **Confirma al jugador:** lo ve de forma continua durante 0.8 s, o lo ve a menos de 2.5 celdas.
- **Falsa alarma:** lleva 1.5 s en Sospechar sin verlo.
- **Lo tiene al alcance:** distancia menor a 1 celda con línea de vista.
- **El jugador se aleja:** distancia mayor a 1.5 celdas.
- **Lo pierde de vista:** 1 s seguido sin verlo.
- **Lo vuelve a ver:** lo ve (cono + línea de vista).
- **Pasan N segundos sin verlo:** tiempo en Buscar mayor a 5 s.

## 5. Arquitectura (esto es lo que se enseña, respétala)

La clase explica el ciclo **percibir → decidir → actuar**, que una FSM tiene **estados, transiciones y condiciones**, que cada estado responde **tres preguntas (entrar, actualizar, salir)** y que **cada flecha del diagrama es una fila de la tabla**. El código debe reflejar esas cuatro ideas literalmente:

1. **Percepción separada** (`js/guardia/Sensores.js`): cono de visión, línea de vista, distancia y oído. Los estados y las condiciones la consultan; no calculan percepción por su cuenta.
2. **Una clase por estado**, un archivo por clase, con el mismo nombre del diagrama: `Patrullar.js`, `Sospechar.js`, `Perseguir.js`, `Atacar.js`, `Buscar.js`. Cada una tiene solo tres métodos: `entrar(guardia)`, `actualizar(guardia, dt)` y `salir(guardia)`. Los estados solo describen comportamiento; **no deciden a qué estado pasar**.
3. **Transiciones como datos** (`js/guardia/transiciones.js`): un arreglo donde cada elemento es una fila `{ de, condicion, a, etiqueta }`. Las condiciones son funciones pequeñas con nombre, definidas en `js/guardia/condiciones.js`. Este archivo debe leerse como la tabla de la sección 4.
4. **La máquina** (`js/guardia/MaquinaDeEstados.js`): en cada frame actualiza el estado activo, recorre las filas del estado actual y, si una condición se cumple, llama a `salir`, cambia de estado, llama a `entrar` y registra la transición (de, a, etiqueta, hora) para el overlay.

Reglas de legibilidad:

- Cada archivo de estado, menos de 40 líneas. Comentarios breves en español.
- Identificadores en español sin tildes ni ñ.
- Nada de trucos: sin herencia profunda, sin metaprogramación.

Estructura sugerida:

```
index.html
index-solucion.html
css/estilos.css
js/main.js
js/config.js                 parámetros ajustables con sus valores por defecto
js/mundo/                    mapa, grilla, colisiones, búsqueda de caminos
js/jugador/Jugador.js
js/guardia/Guardia.js
js/guardia/Sensores.js
js/guardia/MaquinaDeEstados.js
js/guardia/condiciones.js
js/guardia/transiciones.js
js/guardia/estados/Patrullar.js ... Buscar.js
js/guardia/estados/InvestigarRuido.js     esqueleto para el reto (sección 7)
js/depuracion/               overlay, diagrama, registro, panel de parámetros
solucion/                    archivos terminados del reto
README.md
RETO.md
```

## 6. Vista de depuración (tecla V)

Es lo más importante del proyecto. Con la vista apagada el juego se ve limpio; al encenderla aparecen:

1. **Cono de visión** del guardia dibujado sobre el mapa, recortado por las paredes, con un color distinto cuando el jugador está dentro.
2. **Etiqueta de estado** flotando sobre el guardia, con el nombre del estado en texto grande. El color acompaña, pero el texto siempre dice el estado.
3. **Diagrama de la FSM en vivo** en un panel lateral: los nodos y flechas se dibujan **a partir de `transiciones.js`** (no a mano), el estado activo se resalta y la última flecha recorrida queda iluminada un par de segundos. Las posiciones de los nodos se declaran en un mapa de datos junto a la tabla.
4. **Registro de transiciones:** las últimas cinco, con el formato "Patrullar → Sospechar (ve algo a lo lejos)".
5. **Medidores:** sospecha y tiempo de búsqueda como barras pequeñas sobre el guardia.
6. **Panel de parámetros** con deslizadores que aplican al instante: alcance de visión, ángulo de visión, tiempo de búsqueda, velocidad de patrulla y velocidad de persecución. Incluye un botón "Restablecer".

Todo el texto del overlay debe leerse desde el fondo de un aula: tamaño mínimo equivalente a 18 px en una pantalla de 1920 de ancho, alto contraste.

## 7. El reto en vivo: estado "Investigar ruido"

Al final de la clase el docente agrega un sexto estado frente al jurado. El proyecto debe estar preparado para que eso tome menos de tres minutos.

**Comportamiento del estado:** al oír una moneda mientras patrulla, el guardia camina hasta el punto del ruido, mira alrededor 2 s y vuelve a patrullar.

Dos filas nuevas en la tabla:

| Estado actual | Condición | Nuevo estado |
|---|---|---|
| Patrullar | Oye un ruido | Investigar ruido |
| Investigar ruido | Llegó y no encontró nada | Patrullar |

(Mientras investiga, si ve al jugador, se agrega también Investigar ruido → Sospechar con "ve algo a lo lejos"; inclúyela en la solución y menciónala como paso opcional en `RETO.md`.)

**Cómo debe quedar preparada la versión base (`index.html`):**

- `InvestigarRuido.js` ya existe y ya está cargado con su `<script>`, pero es un **esqueleto**: los tres métodos vacíos con un comentario de una línea que dice qué va en cada uno.
- Las condiciones `oyeUnRuido` y `llegoYNoEncontroNada` ya existen en `condiciones.js` (el oído ya está en los sensores), pero ninguna fila las usa.
- La posición del nodo "Investigar ruido" ya está declarada, de modo que aparece en el diagrama en cuanto exista una fila que lo mencione.
- Resultado: en la versión base el jugador lanza la moneda, se ve y se oye la moneda, y el guardia **no reacciona**. Ese "antes" es parte de la demostración.
- El reto en vivo consiste solo en: (1) completar los tres métodos del esqueleto, unas 8 a 10 líneas en total, y (2) agregar las dos filas en `transiciones.js`. Guardar, recargar el navegador y funciona.

**Plan B:** `index-solucion.html` carga los archivos terminados desde `solucion/` y muestra el juego con el sexto estado funcionando. Debe ser idéntico en todo lo demás.

**`RETO.md`:** guion de una página para el docente con los pasos exactos, las líneas que debe escribir en cada uno y qué decir mientras tanto.

## 8. Aspecto visual

Sobrio y coherente con las diapositivas de la clase:

- Fondo `#0E1320`, texto claro `#F3F0E8`, paneles `#171E30` con borde `#2A3550`.
- Acento ámbar `#F2A93B` para los estados de alerta (Sospechar, Perseguir, Atacar) y celeste `#46C2D8` para los de calma (Patrullar, Buscar, Investigar ruido).
- Jugador y guardia como formas simples con indicador de dirección. Animaciones mínimas y suaves.
- Nombres de estado en mayúsculas y fuente monoespaciada del sistema.

## 9. Entregables

- El proyecto funcionando según lo anterior.
- `README.md`: cómo abrirlo, controles, mapa de archivos, cómo cambiar el mapa y los parámetros, y las decisiones que tomaste.
- `RETO.md`: el guion del reto en vivo.

## 10. Verificación antes de dar por terminado

Comprueba tú mismo cada punto y repórtalo:

1. `index.html` e `index-solucion.html` abren con doble clic desde `file://`, sin errores ni advertencias en consola y sin ninguna petición de red.
2. Se puede provocar cada una de las ocho transiciones jugando, y cada una aparece en el registro con su etiqueta.
3. El guardia nunca atraviesa paredes ni se queda atascado; después de Buscar retoma su ruta.
4. El cono de visión respeta las paredes: esconderse detrás de una pared funciona.
5. Los deslizadores cambian el comportamiento al instante (con tiempo de búsqueda en 1 s el guardia se rinde casi de inmediato).
6. En la versión base la moneda no provoca reacción; en la solución, sí.
7. Haz el reto tú mismo partiendo de la versión base siguiendo `RETO.md` al pie de la letra y confirma que el resultado funciona igual que la solución.
8. Prueba de lógica sin navegador: un script de Node (`pruebas/fsm.test.js`, solo para desarrollo) que cargue la máquina, las condiciones y la tabla con sensores simulados y verifique las ocho transiciones más las del reto.
9. Ningún archivo de estado pasa de 40 líneas.

## 11. Orden de trabajo sugerido

1. Mapa, jugador, colisiones y bucle del juego.
2. Guardia con patrulla y búsqueda de caminos.
3. Sensores, condiciones, tabla y máquina de estados con los cinco estados.
4. Vista de depuración completa.
5. Panel de parámetros.
6. Esqueleto del reto, solución y `RETO.md`.
7. Verificación de la sección 10 y `README.md`.
