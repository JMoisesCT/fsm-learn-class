// ATACAR: se detiene y prepara la captura durante un instante.
// Si al terminar el jugador sigue al alcance, lo atrapa.
class Atacar {
  entrar(guardia) {
    guardia.detener();
    guardia.carga = 0;
  }

  actualizar(guardia, dt) {
    guardia.girarHacia(guardia.sensores.ultimaPosicion, dt);
    guardia.carga += dt / TN.config.tiempoAtaque;
    if (guardia.carga >= 1) {
      if (TN.condiciones.loTieneAlAlcance(guardia)) guardia.atrapoAlJugador = true;
      guardia.carga = 0;  // si se le escapó por poco, vuelve a intentarlo
    }
  }

  salir(guardia) {
    guardia.carga = 0;
  }
}
TN.estados.Atacar = new Atacar();
