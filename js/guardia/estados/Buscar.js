// BUSCAR: va a la última posición conocida del jugador y mira alrededor.
class Buscar {
  entrar(guardia) {
    guardia.tiempoBuscando = 0;
    guardia.irA(guardia.sensores.ultimaPosicion);
  }

  actualizar(guardia, dt) {
    guardia.tiempoBuscando += dt;
    const llego = guardia.avanzar(dt, TN.config.velocidadBusqueda);
    if (llego) guardia.mirarAlrededor(dt);
  }

  salir(guardia) {
    guardia.tiempoBuscando = 0;
    guardia.detener();
  }
}
TN.estados.Buscar = new Buscar();
