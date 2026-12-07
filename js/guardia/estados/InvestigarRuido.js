// INVESTIGAR RUIDO: camina hasta donde cayó la moneda, mira alrededor
// 2 segundos y vuelve a patrullar.  >>> RETO EN VIVO: ver RETO.md <<<
class InvestigarRuido {
  entrar(guardia) {
    // ir hacia el ruido y poner en cero el tiempo mirando
  }

  actualizar(guardia, dt) {
    // avanzar hacia el ruido; al llegar, mirar alrededor y sumar tiempo
  }

  salir(guardia) {
    // detenerse
  }
}
TN.estados.InvestigarRuido = new InvestigarRuido();
