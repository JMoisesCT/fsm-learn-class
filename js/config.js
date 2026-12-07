// Espacio de nombres global del proyecto. Todo cuelga de TN.
var TN = {};
TN.estados = {};      // cada archivo de estado se registra aquí
TN.condiciones = {};  // funciones pequeñas con nombre (condiciones.js)
TN.reloj = 0;         // segundos de juego (no avanza en pausa)

// Errores al cargar los scripts (p. ej. una coma olvidada durante el reto):
// se guardan para mostrarlos en pantalla con archivo y línea (ver main.js).
TN.erroresDeCarga = [];
if (typeof window !== 'undefined') {
  window.addEventListener('error', function (e) {
    // Desde file:// el navegador oculta el detalle ("Script error."), pero
    // document.currentScript dice qué archivo no se pudo cargar.
    const script = document.currentScript ? document.currentScript.getAttribute('src') : '';
    const archivo = script || (e.filename || '').split('/').slice(-3).join('/');
    const linea = e.lineno ? ', línea ' + e.lineno : '';
    TN.erroresDeCarga.push('Hay un error de escritura en ' + archivo + linea +
      '\n(revisa comas, llaves y paréntesis; la línea exacta aparece en la consola, F12)');
  });
}

// Parámetros ajustables. Distancias en celdas, tiempos en segundos.
TN.config = {
  // Visión del guardia
  alcanceVision: 7,         // celdas
  anguloVision: 70,         // grados (apertura total del cono)

  // Sospechar
  tiempoConfirmar: 0.8,     // verlo seguido este tiempo lo confirma
  distanciaConfirmar: 2.5,  // ...o verlo más cerca que esto
  tiempoFalsaAlarma: 1.5,   // sin verlo este tiempo: falsa alarma

  // Perseguir y Atacar
  alcanceAtaque: 1,         // "lo tiene al alcance"
  distanciaEscape: 1.5,     // "el jugador se aleja"
  tiempoPerderVista: 1,     // "lo pierde de vista"
  tiempoAtaque: 0.5,        // lo que tarda en preparar la captura

  // Buscar
  tiempoBusqueda: 5,        // "pasan N segundos sin verlo"

  // Oído y reto "Investigar ruido"
  alcanceOido: 9,           // celdas a las que oye una moneda
  tiempoInvestigar: 2,      // segundos mirando alrededor del ruido

  // Velocidades (celdas por segundo)
  velocidadPatrulla: 1.6,
  velocidadPersecucion: 3.9,
  velocidadBusqueda: 2.2,
  velocidadJugador: 3.4,
  velocidadGiro: 6,         // radianes por segundo
  pausaEnPunto: 0.6         // pausa en cada punto de patrulla
};

// Copia de los valores por defecto (para el botón "Restablecer").
TN.configPorDefecto = Object.assign({}, TN.config);

// Estados de alerta (ámbar). Los demás se pintan como calma (celeste).
TN.estadosDeAlerta = ['Sospechar', 'Perseguir', 'Atacar'];

TN.colores = {
  fondo: '#0E1320',
  texto: '#F3F0E8',
  textoTenue: '#9AA3B8',
  panel: '#171E30',
  borde: '#2A3550',
  alerta: '#F2A93B',
  calma: '#46C2D8',
  peligro: '#E5534B'
};

// Pantalla lógica: 1920 x 1080 (16:9). El mapa usa celdas de 60 px.
TN.pantalla = { ancho: 1920, alto: 1080, celda: 60, anchoMapa: 1320 };

// "InvestigarRuido" -> "Investigar ruido"
TN.nombreVisible = function (nombreEstado) {
  return nombreEstado.replace(/([a-z])([A-Z])/g, function (_, a, b) {
    return a + ' ' + b.toLowerCase();
  });
};

TN.colorDeEstado = function (nombreEstado) {
  return TN.estadosDeAlerta.indexOf(nombreEstado) >= 0 ? TN.colores.alerta : TN.colores.calma;
};
