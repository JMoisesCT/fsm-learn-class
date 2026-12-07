// GUARDIA (NPC). Nadie lo controla: cada frame PERCIBE, DECIDE y ACTÚA.
// Aquí solo hay datos y acciones básicas (caminar, girar, mirar) que los
// estados usan. Qué hacer y cuándo cambiar lo deciden la FSM y la tabla.
class Guardia {
  constructor(jugador) {
    const inicio = TN.mapa.puntosPatrulla[0];
    this.x = inicio.x;
    this.y = inicio.y;
    this.radio = 0.35;
    this.angulo = 0;
    this.indicePatrulla = 0;
    this.camino = [];             // puntos que le faltan recorrer
    this.relojMirar = 0;

    // Datos que usan los estados y los medidores del overlay.
    this.espera = 0;
    this.sospecha = 0;            // 0..1
    this.tiempoBuscando = 0;
    this.tiempoMirando = 0;       // para el reto "Investigar ruido"
    this.carga = 0;               // preparación del ataque 0..1
    this.recalcular = 0;
    this.atrapoAlJugador = false;

    this.sensores = new TN.Sensores(this, jugador);
    this.maquina = new TN.MaquinaDeEstados(this, TN.transiciones, 'Patrullar');
  }

  actualizar(dt) {
    this.sensores.actualizar(dt);  // 1. PERCIBIR
    this.maquina.actualizar(dt);   // 2. DECIDIR y 3. ACTUAR
  }

  // ---- Acciones básicas que usan los estados ----

  // Calcula el camino (A*) hasta un punto. Si ya va en esa dirección, no retrocede.
  irA(punto) {
    if (!punto) { this.camino = []; return; }
    const camino = TN.buscarCamino(this.x, this.y, punto.x, punto.y);
    if (camino.length >= 2) {
      const a = camino[0], b = camino[1];
      if ((b.x - a.x) * (this.x - a.x) + (b.y - a.y) * (this.y - a.y) > 0) camino.shift();
    }
    this.camino = camino;
  }

  // Avanza por el camino. Devuelve true cuando ya llegó.
  avanzar(dt, velocidad) {
    let paso = velocidad * dt;
    while (paso > 0 && this.camino.length > 0) {
      const p = this.camino[0];
      const d = Math.hypot(p.x - this.x, p.y - this.y);
      if (d > 0.05) this.girarHacia(p, dt);
      if (d <= paso) {
        this.x = p.x; this.y = p.y;
        this.camino.shift();
        paso -= d;
      } else {
        this.x += (p.x - this.x) / d * paso;
        this.y += (p.y - this.y) / d * paso;
        paso = 0;
      }
    }
    return this.camino.length === 0;
  }

  detener() {
    this.camino = [];
  }

  // Gira de a poco (velocidad de giro limitada) hasta mirar al punto.
  girarHacia(punto, dt) {
    if (!punto) return;
    const objetivo = Math.atan2(punto.y - this.y, punto.x - this.x);
    let diferencia = objetivo - this.angulo;
    diferencia = Math.atan2(Math.sin(diferencia), Math.cos(diferencia));
    const maximo = TN.config.velocidadGiro * dt;
    this.angulo += Math.max(-maximo, Math.min(maximo, diferencia));
  }

  // Mueve la cabeza a un lado y al otro (unos 50° hacia cada lado).
  mirarAlrededor(dt) {
    this.relojMirar += dt;
    this.angulo += Math.cos(this.relojMirar * 2) * 1.8 * dt;
  }

  puntoDePatrulla() {
    return TN.mapa.puntosPatrulla[this.indicePatrulla];
  }

  siguientePuntoDePatrulla() {
    this.indicePatrulla = (this.indicePatrulla + 1) % TN.mapa.puntosPatrulla.length;
  }
}
TN.Guardia = Guardia;
