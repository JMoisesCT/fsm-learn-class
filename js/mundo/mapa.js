// MAPA del museo: una fila de texto por fila de celdas (22 x 18).
//   #  pared            V  vitrina (obstáculo, también tapa la vista)
//   .  piso             S  salida
//   J  inicio del jugador
//   1..5  puntos de patrulla del guardia, en orden (empieza en el 1)
TN.filasDelMapa = [
  '######################',
  '#........1...........S',
  '#....#......#....#...#',
  '#..####.######.#####.#',
  '#..#.5........2.#....#',
  '#..#............#....#',
  '#..#..VV...VV...#.V..#',
  '#..#............#.V..#',
  '#.##.....V...........#',
  '#..#............#....#',
  '#.....VV...VV...#....#',
  '#..#............#....#',
  '#..#.4........3.#....#',
  '#..###.######.########',
  '#....................#',
  '#....................#',
  '#J...................#',
  '######################'
];

// Convierte las filas de texto en una grilla consultable.
TN.crearMapa = function (filas) {
  const mapa = {
    ancho: filas[0].length,
    alto: filas.length,
    filas: filas,
    puntosPatrulla: [],
    inicioJugador: null,
    salida: null
  };
  const puntos = {};
  for (let y = 0; y < mapa.alto; y++) {
    for (let x = 0; x < mapa.ancho; x++) {
      const c = filas[y][x];
      const centro = { x: x + 0.5, y: y + 0.5 };
      if (c === 'J') mapa.inicioJugador = centro;
      if (c === 'S') mapa.salida = centro;
      if (c >= '1' && c <= '9') puntos[c] = centro;
    }
  }
  Object.keys(puntos).sort().forEach(function (k) { mapa.puntosPatrulla.push(puntos[k]); });

  // Letra de la celda (fuera del mapa cuenta como pared).
  mapa.celda = function (cx, cy) {
    if (cx < 0 || cy < 0 || cx >= mapa.ancho || cy >= mapa.alto) return '#';
    return filas[cy][cx] || '#';
  };
  mapa.esCaminable = function (cx, cy) {
    const c = mapa.celda(cx, cy);
    return c !== '#' && c !== 'V';
  };
  // Paredes y vitrinas bloquean la vista.
  mapa.bloqueaVision = function (cx, cy) {
    return !mapa.esCaminable(cx, cy);
  };
  mapa.esSalida = function (x, y) {
    return mapa.celda(Math.floor(x), Math.floor(y)) === 'S';
  };
  // ¿Hay línea de vista entre dos puntos? Recorre el segmento a pasos cortos.
  mapa.hayLineaDeVista = function (x1, y1, x2, y2) {
    const d = Math.hypot(x2 - x1, y2 - y1);
    const pasos = Math.ceil(d / 0.1);
    for (let i = 1; i < pasos; i++) {
      const t = i / pasos;
      if (mapa.bloqueaVision(Math.floor(x1 + (x2 - x1) * t), Math.floor(y1 + (y2 - y1) * t))) return false;
    }
    return true;
  };
  // Primer punto de piso yendo de (x1,y1) hacia (x2,y2). Sirve para que una
  // moneda lanzada sobre una pared caiga en el piso más cercano.
  mapa.primerPuntoLibre = function (x1, y1, x2, y2) {
    const d = Math.hypot(x2 - x1, y2 - y1);
    const pasos = Math.max(1, Math.ceil(d / 0.05));
    for (let i = 0; i <= pasos; i++) {
      const t = i / pasos;
      const p = { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t };
      if (mapa.esCaminable(Math.floor(p.x), Math.floor(p.y))) return p;
    }
    return { x: x2, y: y2 };
  };
  return mapa;
};

TN.mapa = TN.crearMapa(TN.filasDelMapa);
