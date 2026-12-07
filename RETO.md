# Reto en vivo: agregar el estado "Investigar ruido" (menos de 3 minutos)

**Objetivo:** cuando el guardia oye una moneda mientras patrulla, camina hasta el ruido, mira alrededor 2 s y vuelve a patrullar.
**Idea que se demuestra:** un comportamiento nuevo = **un estado** (3 métodos) + **dos filas** en la tabla. No se toca nada más.

## Antes de la clase (preparación)

- `index.html` abierto en el navegador. Ten **`index-solucion.html`** abierto en otra pestaña (es el plan B).
- En el editor, deja abiertas dos pestañas: **`js/guardia/estados/InvestigarRuido.js`** y **`js/guardia/transiciones.js`**.
- Aumenta el tamaño de letra del editor para el proyector.

## Paso 0: el "antes" (20 s)

1. Pulsa **V** para encender la vista de depuración. Espera a que el guardia patrulle por el centro.
2. Haz **clic** cerca del guardia para lanzar una moneda: se ve, suena y aparece el círculo de alcance del oído.

> **Decir:** "El guardia *oye* la moneda: el sensor de oído ya existe. Pero no reacciona, porque ninguna fila de la tabla dice qué hacer cuando oye algo. Vamos a enseñárselo."

## Paso 1: el comportamiento, en `InvestigarRuido.js` (90 s)

Reemplaza el comentario de cada método por estas líneas:

```js
  entrar(guardia) {
    guardia.irA(guardia.sensores.ruido);
    guardia.tiempoMirando = 0;
  }

  actualizar(guardia, dt) {
    const llego = guardia.avanzar(dt, TN.config.velocidadPatrulla);
    if (llego) {
      guardia.mirarAlrededor(dt);
      guardia.tiempoMirando += dt;
    }
  }

  salir(guardia) {
    guardia.detener();
  }
```

> **Decir:** "Las tres preguntas de siempre. ¿Qué hago al **entrar**? Voy hacia el ruido. ¿Qué hago en cada frame (**actualizar**)? Camino y, al llegar, miro alrededor y cuento el tiempo. ¿Qué hago al **salir**? Me detengo. Fíjense en que el estado **no dice a qué estado pasa después**: eso no le corresponde."

## Paso 2: las flechas, en `transiciones.js` (40 s)

Pega estas dos filas **al final de la tabla, justo antes de `];`** (cada fila termina en coma):

```js
  { de: 'Patrullar', condicion: C.oyeUnRuido, a: 'InvestigarRuido', etiqueta: 'oye un ruido' },
  { de: 'InvestigarRuido', condicion: C.llegoYNoEncontroNada, a: 'Patrullar', etiqueta: 'llegó y no encontró nada' },
```

> **Decir:** "Cada flecha del diagrama es una fila de esta tabla. Dos flechas nuevas, dos filas nuevas. Las condiciones `oyeUnRuido` y `llegoYNoEncontroNada` ya estaban escritas en `condiciones.js`: son preguntas de sí o no que leen los sensores."

## Paso 3: guardar, recargar y probar (30 s)

1. Guarda los dos archivos y recarga el navegador con **F5**. Pulsa **V** otra vez (el juego arranca con la vista apagada).
2. **Señala el diagrama:** apareció el nodo **INVESTIGAR RUIDO** con sus dos flechas, sin dibujar nada a mano.
3. Lanza una moneda cerca del guardia mientras patrulla. En el registro verás:
   - `Patrullar → Investigar ruido (oye un ruido)`
   - (camina al punto, gira la cabeza y se llena la barra "mirando")
   - `Investigar ruido → Patrullar (llegó y no encontró nada)`

> **Decir:** "Ahora sí reacciona. Y no tocamos Patrullar, ni la máquina, ni los demás estados."

## Paso opcional: si mientras investiga te ve (20 s)

Agrega una fila más, también antes de `];`:

```js
  { de: 'InvestigarRuido', condicion: C.veAlgoALoLejos, a: 'Sospechar', etiqueta: 've algo a lo lejos' },
```

Guarda, recarga con F5, pulsa V, lanza la moneda y ponte a la vista del guardia mientras investiga: pasará a **Sospechar**.

> **Decir:** "Reutilizamos una condición que ya existía. Una línea más y el guardia es más listo."

## Si algo sale mal

- **Recuadro rojo de error sobre el mapa:** suele ser un error de tipeo: una coma olvidada entre filas, un `];` borrado, un paréntesis o una llave. El recuadro indica **en qué archivo** está; la línea exacta aparece en la consola (F12). Corrige, guarda y recarga con F5.
- **Aviso rojo "Fila ignorada…" en el panel del diagrama:** el nombre del estado o de la condición está mal escrito en `transiciones.js`. Deben ser exactamente `'InvestigarRuido'`, `C.oyeUnRuido` y `C.llegoYNoEncontroNada`. El juego sigue funcionando sin esa fila.
- **El guardia oye la moneda pero no se mueve:** revisa que `entrar` tenga `guardia.irA(guardia.sensores.ruido);`.
- **Plan B:** cambia a la pestaña de **`index-solucion.html`**. Es el mismo juego con el reto ya resuelto (carga `solucion/InvestigarRuido.js` y `solucion/transiciones.js`).

---

# Alternativa sin código: `index-sin-codigo.html` (1 minuto)

Sirve si no quieres escribir código frente al jurado, o como demostración rápida antes del reto. En esta página **el comportamiento de "Investigar ruido" ya está escrito**; lo que agregas en vivo son las **flechas** (filas de la tabla), con menús.

1. Abre `index-sin-codigo.html` y pulsa **V**. Abajo a la derecha aparece **EDITOR DE LA TABLA** (el botón "Parámetros" cambia a los deslizadores y "Editor de la tabla" vuelve).
2. Lanza una moneda cerca del guardia: **no reacciona**, porque la tabla tiene solo las 8 filas base.
3. Los menús ya muestran la primera fila sugerida: **De** `Patrullar`, **Condición** `oye un ruido`, **A** `Investigar ruido`. Pulsa **Agregar fila**: aparece el nodo **INVESTIGAR RUIDO** en el diagrama.
4. Los menús pasan solos a la segunda fila: `Investigar ruido` / `llegó y no encontró nada` / `Patrullar`. Pulsa **Agregar fila**.
5. Lanza la moneda: el guardia investiga y vuelve. El registro muestra las dos transiciones nuevas.
6. Opcional: la tercera sugerencia es `Investigar ruido` / `ve algo a lo lejos` / `Sospechar`.

> **Decir:** "El comportamiento ya existía, pero el guardia no lo usaba: nadie le había dicho *cuándo*. Las transiciones son datos: agregué dos filas a la tabla y la máquina, y el diagrama, las usaron al instante, sin recompilar ni recargar."

- **Quitar última** deshace la última fila agregada (las 8 filas base no se pueden quitar).
- **R** reinicia la partida y **conserva** las filas agregadas; **F5** recarga la página y vuelve a las 8 filas base.
- El editor rechaza filas repetidas y filas con el mismo estado en De y A.
