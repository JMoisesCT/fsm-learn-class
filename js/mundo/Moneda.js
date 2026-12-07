// MONEDA: vuela en arco desde el jugador hasta donde se hizo clic (si el clic
// cae sobre una pared, cae en el piso más cercano hacia el jugador).
// Al caer genera un evento de ruido con posición.
class Moneda {
  constructor(desdeX, desdeY, haciaX, haciaY) {
    const destino = TN.mapa.primerPuntoLibre(haciaX, haciaY, desdeX, desdeY);
    this.x0 = desdeX; this.y0 = desdeY;
    this.x1 = destino.x; this.y1 = destino.y;
    this.x = desdeX; this.y = desdeY;
    this.duracion = Math.min(0.7, Math.max(0.25, Math.hypot(this.x1 - desdeX, this.y1 - desdeY) / 12));
    this.t = 0;
    this.altura = 0;       // para dibujar el arco
    this.cayo = false;
    this.tiempoEnSuelo = 0;
  }

  // Devuelve true solo en el frame en que cae (ahí "suena").
  actualizar(dt) {
    if (this.cayo) { this.tiempoEnSuelo += dt; return false; }
    this.t = Math.min(1, this.t + dt / this.duracion);
    this.x = this.x0 + (this.x1 - this.x0) * this.t;
    this.y = this.y0 + (this.y1 - this.y0) * this.t;
    this.altura = Math.sin(this.t * Math.PI);
    if (this.t >= 1) { this.cayo = true; return true; }
    return false;
  }
}
TN.Moneda = Moneda;

// Sonido de la moneda con Web Audio (sin archivos). El contexto de audio se
// crea en el primer clic, como piden los navegadores.
TN.sonido = {
  contexto: null,
  preparar: function () {
    if (!this.contexto) {
      const Contexto = window.AudioContext || window.webkitAudioContext;
      if (Contexto) this.contexto = new Contexto();
    }
    // En el celular el audio puede quedar en pausa hasta que se toca la pantalla.
    if (this.contexto && this.contexto.state === 'suspended') this.contexto.resume().catch(function () {});
  },
  moneda: function () {
    const ctx = this.contexto;
    if (!ctx) return;
    [2093, 2637].forEach(function (frecuencia, i) {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      const inicio = ctx.currentTime + i * 0.07;
      osc.type = 'triangle';
      osc.frequency.value = frecuencia;
      vol.gain.setValueAtTime(0.0001, inicio);
      vol.gain.exponentialRampToValueAtTime(0.25, inicio + 0.01);
      vol.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.35);
      osc.connect(vol).connect(ctx.destination);
      osc.start(inicio);
      osc.stop(inicio + 0.4);
    });
  }
};
