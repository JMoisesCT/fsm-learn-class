// CONDICIONES: preguntas de sí o no. Cada una lee los sensores (lo que el
// guardia percibe) y responde true o false. No mueven nada.
const C = TN.condiciones;
const cfg = TN.config;

// Patrullar -> Sospechar  (y Buscar -> Perseguir: "lo vuelve a ver")
C.veAlgoALoLejos = function (guardia) {
  return guardia.sensores.veJugador;       // cono + línea de vista
};
C.loVuelveAVer = function (guardia) {
  return guardia.sensores.veJugador;
};

// Sospechar -> Perseguir
C.confirmaAlJugador = function (guardia) {
  const s = guardia.sensores;
  return s.tiempoViendo >= cfg.tiempoConfirmar ||
         (s.veJugador && s.distancia < cfg.distanciaConfirmar);
};

// Sospechar -> Patrullar
C.falsaAlarma = function (guardia) {
  return guardia.sensores.tiempoSinVer >= cfg.tiempoFalsaAlarma;
};

// Perseguir -> Atacar
C.loTieneAlAlcance = function (guardia) {
  const s = guardia.sensores;
  return s.distancia < cfg.alcanceAtaque && s.hayLineaDeVista;
};

// Perseguir -> Buscar
C.loPierdeDeVista = function (guardia) {
  return guardia.sensores.tiempoSinVer >= cfg.tiempoPerderVista;
};

// Atacar -> Perseguir
C.elJugadorSeAleja = function (guardia) {
  return guardia.sensores.distancia > cfg.distanciaEscape;
};

// Buscar -> Patrullar
C.pasanNSegundosSinVerlo = function (guardia) {
  return guardia.tiempoBuscando > cfg.tiempoBusqueda;
};

// --- Para el reto "Investigar ruido" (todavía ninguna fila las usa) ---
C.oyeUnRuido = function (guardia) {
  return guardia.sensores.ruido !== null;
};
C.llegoYNoEncontroNada = function (guardia) {
  return guardia.tiempoMirando >= cfg.tiempoInvestigar;
};
