// MÁQUINA DE ESTADOS: guarda el estado activo y, en cada frame,
// DECIDE (revisa las filas de la tabla) y ACTÚA (actualiza el estado activo).
class MaquinaDeEstados {
  constructor(guardia, transiciones, estadoInicial) {
    this.guardia = guardia;
    this.errores = [];
    this.transiciones = transiciones.filter((fila) => this.filaEsValida(fila));
    this.estadoActual = estadoInicial;
    this.registro = [];             // transiciones recorridas (para el overlay)
    TN.estados[estadoInicial].entrar(guardia);
  }

  actualizar(dt) {
    this.decidir();
    this.actuar(dt);
  }

  // DECIDIR: la primera fila del estado actual cuya condición se cumpla gana.
  decidir() {
    for (const fila of this.transiciones) {
      if (fila.de === this.estadoActual && fila.condicion(this.guardia)) {
        this.cambiarDeEstado(fila);
        return;
      }
    }
  }

  // ACTUAR: el estado activo hace lo suyo.
  actuar(dt) {
    TN.estados[this.estadoActual].actualizar(this.guardia, dt);
  }

  // salir del viejo -> cambiar -> entrar al nuevo -> anotar en el registro
  cambiarDeEstado(fila) {
    TN.estados[fila.de].salir(this.guardia);
    this.estadoActual = fila.a;
    TN.estados[fila.a].entrar(this.guardia);
    this.registro.push({ de: fila.de, a: fila.a, etiqueta: fila.etiqueta, hora: TN.reloj });
    if (this.registro.length > 50) this.registro.shift();
  }

  // Red de seguridad para la clase en vivo: una fila mal escrita se ignora
  // y se avisa en pantalla, en vez de romper el juego.
  filaEsValida(fila) {
    let problema = null;
    if (!fila || !TN.estados[fila.de]) problema = 'no existe el estado "' + (fila && fila.de) + '"';
    else if (!TN.estados[fila.a]) problema = 'no existe el estado "' + fila.a + '"';
    else if (typeof fila.condicion !== 'function') problema = 'la condición de "' + fila.etiqueta + '" no existe';
    if (problema) {
      this.errores.push('Fila ignorada: ' + problema);
      console.warn('[transiciones.js] Fila ignorada: ' + problema, fila);
    }
    return !problema;
  }
}
TN.MaquinaDeEstados = MaquinaDeEstados;
