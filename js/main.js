// BUCLE PRINCIPAL: lee el teclado y el mouse, actualiza el mundo y dibuja.
TN.juego = {
  estado: 'jugando',      // 'jugando' | 'atrapado' | 'escapaste'
  pausa: false,
  depuracion: false,      // arranca con la vista de depuración apagada
  tiempo: 0,
  jugador: null,
  guardia: null,
  monedas: [],
  error: null
};

TN.reiniciar = function () {
  const juego = TN.juego;
  TN.reloj = 0;
  juego.jugador = new TN.Jugador(TN.mapa.inicioJugador.x, TN.mapa.inicioJugador.y);
  juego.guardia = new TN.Guardia(juego.jugador);
  juego.monedas = [];
  juego.estado = 'jugando';
  juego.pausa = false;
  juego.tiempo = 0;
  juego.error = null;
  document.getElementById('error').classList.add('oculto');
};

// ---------- Entrada ----------
const teclasApretadas = {};

// Dirección pedida por el teclado o, en el celular, por el joystick táctil.
function direccionDeMovimiento() {
  const t = teclasApretadas;
  const x = (t.KeyD || t.ArrowRight ? 1 : 0) - (t.KeyA || t.ArrowLeft ? 1 : 0);
  const y = (t.KeyS || t.ArrowDown ? 1 : 0) - (t.KeyW || t.ArrowUp ? 1 : 0);
  if (x === 0 && y === 0) return TN.tactil.direccion;
  return { x: x, y: y };
}

// Acciones que se piden con el teclado o con los botones táctiles.
TN.alternarDepuracion = function () {
  TN.juego.depuracion = !TN.juego.depuracion;
  TN.panel.mostrar(TN.juego.depuracion && !TN.tactil.activo);   // en el celular, sin deslizadores
  if (TN.editor) TN.editor.mostrar(TN.juego.depuracion);         // solo en index-sin-codigo.html
};

TN.alternarPausa = function () {
  if (TN.juego.estado === 'jugando') TN.juego.pausa = !TN.juego.pausa;
};

TN.alternarPantallaCompleta = function () {
  const promesa = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
  if (!promesa || !promesa.then) return;
  promesa.then(function () {
    // En Android, además, intenta fijar la pantalla en horizontal.
    if (document.fullscreenElement && screen.orientation && screen.orientation.lock) {
      screen.orientation.lock('landscape').catch(function () {});
    }
  }).catch(function () {});
};

// Lanza una moneda desde el jugador hasta (px, py), en píxeles de la pantalla lógica.
TN.lanzarMoneda = function (px, py) {
  const juego = TN.juego;
  if (juego.pausa || juego.estado !== 'jugando' || juego.error) return;
  if (px < 0 || py < 0 || px >= TN.pantalla.anchoMapa || py >= TN.pantalla.alto) return;  // fuera del mapa
  TN.sonido.preparar();
  const j = juego.jugador, k = TN.pantalla.celda;
  juego.monedas.push(new TN.Moneda(j.x, j.y, px / k, py / k));
  if (juego.monedas.length > 6) juego.monedas.shift();
};

window.addEventListener('keydown', function (e) {
  if (e.code.indexOf('Arrow') === 0 || e.code === 'Space') e.preventDefault();
  teclasApretadas[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'KeyV') TN.alternarDepuracion();
  if (e.code === 'KeyP') TN.alternarPausa();
  if (e.code === 'KeyR') TN.reiniciar();
  if (e.code === 'KeyF') TN.alternarPantallaCompleta();
});
window.addEventListener('keyup', function (e) { teclasApretadas[e.code] = false; });
window.addEventListener('blur', function () {
  Object.keys(teclasApretadas).forEach(function (k) { teclasApretadas[k] = false; });
});

// Pasa una posición de la ventana a píxeles de la pantalla lógica (1920 x 1080).
const lienzo = document.getElementById('lienzo');
TN.aPantallaLogica = function (clienteX, clienteY) {
  const caja = lienzo.getBoundingClientRect();
  return {
    x: (clienteX - caja.left) / caja.width * TN.pantalla.ancho,
    y: (clienteY - caja.top) / caja.height * TN.pantalla.alto
  };
};

// Clic del mouse: lanzar una moneda. (Los toques los maneja tactil.js.)
lienzo.addEventListener('pointerdown', function (e) {
  if (e.pointerType === 'touch' || e.button !== 0) return;
  const p = TN.aPantallaLogica(e.clientX, e.clientY);
  TN.lanzarMoneda(p.x, p.y);
});

// ---------- Tamaño: 16:9 que se adapta a la ventana ----------
const escenario = document.getElementById('escenario');
const ctx = lienzo.getContext('2d');
let escalaLienzo = 1;

function ajustarTamano() {
  const p = TN.pantalla;
  const s = Math.min(window.innerWidth / p.ancho, window.innerHeight / p.alto);
  const dx = (window.innerWidth - p.ancho * s) / 2, dy = (window.innerHeight - p.alto * s) / 2;
  escenario.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
  escalaLienzo = Math.min(2, s * (window.devicePixelRatio || 1));   // nitidez sin exagerar
  lienzo.width = Math.round(p.ancho * escalaLienzo);
  lienzo.height = Math.round(p.alto * escalaLienzo);
}
window.addEventListener('resize', ajustarTamano);

// ---------- Actualizar y dibujar ----------
function actualizar(dt) {
  const juego = TN.juego;
  if (juego.pausa || juego.estado !== 'jugando') return;
  TN.reloj += dt;
  juego.tiempo += dt;

  juego.jugador.actualizar(dt, direccionDeMovimiento());
  juego.monedas.forEach(function (moneda) {
    if (moneda.actualizar(dt)) {                      // cayó: evento de ruido
      TN.sonido.moneda();
      juego.guardia.sensores.oir(moneda.x, moneda.y);
    }
  });
  juego.guardia.actualizar(dt);

  if (juego.guardia.atrapoAlJugador) juego.estado = 'atrapado';
  else if (TN.mapa.esSalida(juego.jugador.x, juego.jugador.y)) juego.estado = 'escapaste';
}

function dibujar() {
  const juego = TN.juego, g = juego.guardia, c = TN.colores;
  ctx.setTransform(escalaLienzo, 0, 0, escalaLienzo, 0, 0);
  ctx.fillStyle = c.fondo;
  ctx.fillRect(0, 0, TN.pantalla.ancho, TN.pantalla.alto);

  TN.dibujo.mapa(ctx);
  if (juego.depuracion) TN.overlay.dibujarDebajo(ctx, g, juego.monedas);
  juego.monedas.forEach(function (m) { TN.dibujo.moneda(ctx, m); });
  TN.dibujo.jugador(ctx, juego.jugador);
  TN.dibujo.guardia(ctx, g, !juego.depuracion);
  if (juego.depuracion) TN.overlay.dibujarEncima(ctx, g);

  if (juego.depuracion) TN.overlay.dibujarPanel(ctx, g.maquina);
  else TN.dibujo.panelLimpio(ctx);
  TN.tactil.dibujar(ctx);                                // joystick (solo si se está usando)

  const t = TN.tactil.activo;
  if (juego.estado === 'atrapado') TN.dibujo.cartel(ctx, 'ATRAPADO', t ? 'Toca REINICIAR' : 'Pulsa R para reiniciar', c.alerta);
  else if (juego.estado === 'escapaste') TN.dibujo.cartel(ctx, 'ESCAPASTE', t ? 'Toca REINICIAR para jugar otra vez' : 'Pulsa R para jugar otra vez', c.calma);
  else if (juego.pausa) TN.dibujo.cartel(ctx, 'PAUSA', t ? 'Toca PAUSA para continuar' : 'Pulsa P para continuar', c.texto);
}

// Si algo falla (por ejemplo, durante el reto en vivo), se avisa en pantalla
// una sola vez en lugar de llenar la consola de errores.
function mostrarError(error) {
  TN.juego.error = error;
  console.error(error);
  const caja = document.getElementById('error');
  const detalle = TN.erroresDeCarga.length > 0
    ? 'Error en un archivo:\n' + TN.erroresDeCarga.join('\n')   // el error original, con archivo y línea
    : 'Error: ' + error.message + '\n\n' + (error.stack || '');
  caja.textContent = detalle + '\n\nCorrige el archivo, guarda y recarga (F5). Plan B: index-solucion.html';
  caja.classList.remove('oculto');
}

let anterior = performance.now();
function bucle(ahora) {
  const dt = Math.min(0.05, Math.max(0, (ahora - anterior) / 1000));  // deltaTime con tope
  anterior = ahora;
  if (!TN.juego.error) {
    try {
      actualizar(dt);
      dibujar();
    } catch (error) {
      mostrarError(error);
    }
  }
  requestAnimationFrame(bucle);
}

// ---------- Arranque ----------
ajustarTamano();
TN.panel.crear();
if (TN.editor) TN.editor.crear();
TN.tactil.iniciar(lienzo);
try {
  if (TN.erroresDeCarga.length > 0) throw new Error(TN.erroresDeCarga[0]);
  TN.reiniciar();
} catch (error) {
  mostrarError(error);
}
requestAnimationFrame(bucle);
