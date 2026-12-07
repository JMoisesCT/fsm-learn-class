// SOSPECHAR: se detiene, gira hacia donde vio algo y llena el medidor.
class Sospechar {
  entrar(guardia) {
    guardia.detener();
    guardia.sospecha = 0;
  }

  actualizar(guardia, dt) {
    const sensores = guardia.sensores;
    guardia.girarHacia(sensores.ultimaPosicion, dt);
    // El medidor se llena mientras lo ve seguido (se vacía si lo pierde).
    guardia.sospecha = Math.min(1, sensores.tiempoViendo / TN.config.tiempoConfirmar);
  }

  salir(guardia) {
    guardia.sospecha = 0;
  }
}
TN.estados.Sospechar = new Sospechar();
