// PERSEGUIR: corre hacia el jugador usando búsqueda de caminos.
class Perseguir {
  entrar(guardia) {
    guardia.recalcular = 0;
  }

  actualizar(guardia, dt) {
    // Recalcula el camino cuatro veces por segundo hacia donde lo vio.
    guardia.recalcular -= dt;
    if (guardia.recalcular <= 0) {
      guardia.irA(guardia.sensores.ultimaPosicion);
      guardia.recalcular = 0.25;
    }
    guardia.avanzar(dt, TN.config.velocidadPersecucion);
  }

  salir(guardia) {
    guardia.detener();
  }
}
TN.estados.Perseguir = new Perseguir();
