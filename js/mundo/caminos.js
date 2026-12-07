// Búsqueda de caminos A* sobre la grilla (8 direcciones, sin cortar esquinas).
// Devuelve una lista de puntos {x, y} desde la celda actual hasta el destino.
TN.buscarCamino = function (desdeX, desdeY, hastaX, hastaY) {
  const m = TN.mapa;
  const ix = Math.floor(desdeX), iy = Math.floor(desdeY);
  const mx = Math.floor(hastaX), my = Math.floor(hastaY);
  if (!m.esCaminable(mx, my)) return [];

  const indice = function (x, y) { return y * m.ancho + x; };
  const estimar = function (x, y) {        // distancia "octil" hasta la meta
    const dx = Math.abs(x - mx), dy = Math.abs(y - my);
    return Math.max(dx, dy) + 0.414 * Math.min(dx, dy);
  };
  const costo = {}, previo = {};
  const abiertos = [{ x: ix, y: iy, f: estimar(ix, iy) }];
  costo[indice(ix, iy)] = 0;

  while (abiertos.length > 0) {
    // Tomar el nodo abierto con menor f (lista simple: el mapa es pequeño).
    let mejor = 0;
    for (let i = 1; i < abiertos.length; i++) if (abiertos[i].f < abiertos[mejor].f) mejor = i;
    const actual = abiertos.splice(mejor, 1)[0];
    if (actual.x === mx && actual.y === my) break;

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const nx = actual.x + dx, ny = actual.y + dy;
        if (!m.esCaminable(nx, ny)) continue;
        // En diagonal, las dos celdas laterales deben estar libres.
        if (dx !== 0 && dy !== 0 && (!m.esCaminable(actual.x + dx, actual.y) || !m.esCaminable(actual.x, actual.y + dy))) continue;
        const nuevoCosto = costo[indice(actual.x, actual.y)] + (dx !== 0 && dy !== 0 ? 1.414 : 1);
        const k = indice(nx, ny);
        if (costo[k] === undefined || nuevoCosto < costo[k]) {
          costo[k] = nuevoCosto;
          previo[k] = actual;
          abiertos.push({ x: nx, y: ny, f: nuevoCosto + estimar(nx, ny) });
        }
      }
    }
  }
  if (costo[indice(mx, my)] === undefined) return [];

  // Reconstruir el camino desde la meta hacia atrás.
  const camino = [];
  let nodo = { x: mx, y: my };
  while (nodo) {
    camino.unshift({ x: nodo.x + 0.5, y: nodo.y + 0.5 });
    nodo = previo[indice(nodo.x, nodo.y)];
  }
  // El último punto es la posición exacta pedida (dentro de la celda meta).
  camino[camino.length - 1] = { x: hastaX, y: hastaY };
  return camino;
};
