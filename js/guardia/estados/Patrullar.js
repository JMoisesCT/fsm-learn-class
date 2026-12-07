// PATRULLAR: recorre sus puntos de patrulla a velocidad normal.
class Patrullar {
  entrar(guardia) {
    // Retoma la ruta hacia el punto que le tocaba.
    guardia.irA(guardia.puntoDePatrulla());
    guardia.espera = 0;
  }

  actualizar(guardia, dt) {
    if (guardia.espera > 0) {
      // Pausa corta en el punto, girando hacia el siguiente.
      guardia.espera -= dt;
      guardia.girarHacia(guardia.puntoDePatrulla(), dt);
      return;
    }
    const llego = guardia.avanzar(dt, TN.config.velocidadPatrulla);
    if (llego) {
      guardia.siguientePuntoDePatrulla();
      guardia.irA(guardia.puntoDePatrulla());
      guardia.espera = TN.config.pausaEnPunto;
    }
  }

  salir(guardia) {
    guardia.detener();
  }
}
TN.estados.Patrullar = new Patrullar();
