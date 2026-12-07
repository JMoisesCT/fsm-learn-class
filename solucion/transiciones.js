// TABLA DE TRANSICIONES: cada fila es una flecha del diagrama.
// Se lee así: "si estoy en <de> y se cumple <condicion>, paso a <a>".
// C son las condiciones de condiciones.js. El orden importa: gana la primera.
TN.transiciones = [
  { de: 'Patrullar', condicion: C.veAlgoALoLejos,         a: 'Sospechar', etiqueta: 've algo a lo lejos' },
  { de: 'Sospechar', condicion: C.confirmaAlJugador,      a: 'Perseguir', etiqueta: 'confirma al jugador' },
  { de: 'Sospechar', condicion: C.falsaAlarma,            a: 'Patrullar', etiqueta: 'falsa alarma' },
  { de: 'Perseguir', condicion: C.loTieneAlAlcance,       a: 'Atacar',    etiqueta: 'lo tiene al alcance' },
  { de: 'Perseguir', condicion: C.loPierdeDeVista,        a: 'Buscar',    etiqueta: 'lo pierde de vista' },
  { de: 'Atacar',    condicion: C.elJugadorSeAleja,       a: 'Perseguir', etiqueta: 'el jugador se aleja' },
  { de: 'Buscar',    condicion: C.loVuelveAVer,           a: 'Perseguir', etiqueta: 'lo vuelve a ver' },
  { de: 'Buscar',    condicion: C.pasanNSegundosSinVerlo, a: 'Patrullar', etiqueta: 'pasan N segundos sin verlo' },
  { de: 'Patrullar', condicion: C.oyeUnRuido, a: 'InvestigarRuido', etiqueta: 'oye un ruido' },
  { de: 'InvestigarRuido', condicion: C.llegoYNoEncontroNada, a: 'Patrullar', etiqueta: 'llegó y no encontró nada' },
  { de: 'InvestigarRuido', condicion: C.veAlgoALoLejos, a: 'Sospechar', etiqueta: 've algo a lo lejos' },
];

// Posición de cada nodo en el diagrama de la vista de depuración (en píxeles
// dentro del panel). Un nodo aparece solo si alguna fila lo menciona.
TN.posicionesNodos = {
  InvestigarRuido: { x: 125, y: 50 },
  Patrullar:       { x: 410, y: 50 },
  Sospechar:       { x: 125, y: 175 },
  Buscar:          { x: 450, y: 210 },
  Perseguir:       { x: 310, y: 290 },
  Atacar:          { x: 115, y: 375 }
};
