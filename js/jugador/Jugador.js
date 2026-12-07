// JUGADOR (intruso): se mueve con WASD o flechas y choca con las paredes.
class Jugador {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radio = 0.3;
    this.angulo = -Math.PI / 2;  // mirando hacia arriba
  }

  // direccion = { x: -1..1, y: -1..1 } según las teclas apretadas.
  actualizar(dt, direccion) {
    let dx = direccion.x, dy = direccion.y;
    const largo = Math.hypot(dx, dy);
    if (largo === 0) return;
    dx /= largo; dy /= largo;   // en diagonal no va más rápido
    this.angulo = Math.atan2(dy, dx);
    const paso = TN.config.velocidadJugador * dt;
    TN.moverConColision(this, dx * paso, dy * paso);
  }
}
TN.Jugador = Jugador;
