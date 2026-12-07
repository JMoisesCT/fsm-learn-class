// INVESTIGAR RUIDO: camina hasta donde cayó la moneda, mira alrededor
// 2 segundos y vuelve a patrullar.  >>> RETO EN VIVO: ver RETO.md <<<
class InvestigarRuido {
  entrar(guardia) {
    guardia.irA(guardia.sensores.ruido);
    guardia.tiempoMirando = 0;
  }

  actualizar(guardia, dt) {
    const llego = guardia.avanzar(dt, TN.config.velocidadPatrulla);
    if (llego) {
      guardia.mirarAlrededor(dt);
      guardia.tiempoMirando += dt;
    }
  }

  salir(guardia) {
    guardia.detener();
  }
}
TN.estados.InvestigarRuido = new InvestigarRuido();
