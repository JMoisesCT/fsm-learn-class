// SENSORES: la PERCEPCIÓN del guardia. Es lo único que mira el mundo.
// Los estados y las condiciones solo leen estos datos; no calculan nada.
class Sensores {
  constructor(guardia, jugador) {
    this.guardia = guardia;
    this.jugador = jugador;
    // Lo que el guardia sabe en este frame:
    this.distancia = Infinity;     // al jugador, en celdas
    this.hayLineaDeVista = false;  // sin paredes de por medio
    this.enCono = false;           // dentro del ángulo y del alcance
    this.veJugador = false;        // cono + línea de vista
    this.tiempoViendo = 0;         // segundos seguidos viéndolo
    this.tiempoSinVer = 0;         // segundos seguidos sin verlo
    this.ultimaPosicion = null;    // dónde lo vio por última vez
    this.ruido = null;             // último ruido oído {x, y}
    this.memoriaRuido = 0;
  }

  // PERCIBIR: se llama una vez por frame, antes de decidir.
  actualizar(dt) {
    const g = this.guardia, j = this.jugador;
    this.distancia = Math.hypot(j.x - g.x, j.y - g.y);
    this.hayLineaDeVista = TN.mapa.hayLineaDeVista(g.x, g.y, j.x, j.y);
    this.enCono = this.estaEnCono(j.x, j.y);
    this.veJugador = this.enCono && this.hayLineaDeVista;

    if (this.veJugador) {
      this.tiempoViendo += dt;
      this.tiempoSinVer = 0;
      this.ultimaPosicion = { x: j.x, y: j.y };
    } else {
      this.tiempoViendo = 0;
      this.tiempoSinVer += dt;
    }

    // Los ruidos se recuerdan un instante y luego se olvidan.
    if (this.ruido) {
      this.memoriaRuido -= dt;
      if (this.memoriaRuido <= 0) this.ruido = null;
    }
  }

  // OÍDO: el mundo avisa que hubo un ruido en (x, y).
  oir(x, y) {
    const g = this.guardia;
    if (Math.hypot(x - g.x, y - g.y) <= TN.config.alcanceOido) {
      this.ruido = { x: x, y: y };
      this.memoriaRuido = 0.3;
    }
  }

  // ¿El punto está dentro del cono (alcance y ángulo), sin mirar paredes?
  estaEnCono(x, y) {
    const g = this.guardia;
    const dx = x - g.x, dy = y - g.y;
    if (Math.hypot(dx, dy) > TN.config.alcanceVision) return false;
    let diferencia = Math.atan2(dy, dx) - g.angulo;
    diferencia = Math.atan2(Math.sin(diferencia), Math.cos(diferencia));  // a -PI..PI
    return Math.abs(diferencia) <= (TN.config.anguloVision * Math.PI / 180) / 2;
  }

  // Polígono del cono recortado por las paredes (para la vista de depuración).
  puntosDelCono() {
    const g = this.guardia;
    const apertura = TN.config.anguloVision * Math.PI / 180;
    const rayos = 48;
    const puntos = [{ x: g.x, y: g.y }];
    for (let i = 0; i <= rayos; i++) {
      const a = g.angulo - apertura / 2 + apertura * i / rayos;
      let d = 0;
      while (d < TN.config.alcanceVision) {
        const sig = Math.min(TN.config.alcanceVision, d + 0.05);
        if (TN.mapa.bloqueaVision(Math.floor(g.x + Math.cos(a) * sig), Math.floor(g.y + Math.sin(a) * sig))) break;
        d = sig;
      }
      puntos.push({ x: g.x + Math.cos(a) * d, y: g.y + Math.sin(a) * d });
    }
    return puntos;
  }
}
TN.Sensores = Sensores;
