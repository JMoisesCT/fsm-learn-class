// Colisión círculo-contra-grilla: mueve un eje a la vez y, si choca, lo
// apoya contra el borde de la celda bloqueada.
TN.chocaConParedes = function (x, y, radio) {
  const m = TN.mapa;
  const x0 = Math.floor(x - radio), x1 = Math.floor(x + radio);
  const y0 = Math.floor(y - radio), y1 = Math.floor(y + radio);
  for (let cy = y0; cy <= y1; cy++) {
    for (let cx = x0; cx <= x1; cx++) {
      if (!m.esCaminable(cx, cy)) return true;
    }
  }
  return false;
};

TN.moverConColision = function (cuerpo, dx, dy) {
  const r = cuerpo.radio;
  if (dx !== 0) {
    cuerpo.x += dx;
    if (TN.chocaConParedes(cuerpo.x, cuerpo.y, r)) {
      cuerpo.x = dx > 0 ? Math.floor(cuerpo.x + r) - r - 0.001 : Math.floor(cuerpo.x - r) + 1 + r + 0.001;
    }
  }
  if (dy !== 0) {
    cuerpo.y += dy;
    if (TN.chocaConParedes(cuerpo.x, cuerpo.y, r)) {
      cuerpo.y = dy > 0 ? Math.floor(cuerpo.y + r) - r - 0.001 : Math.floor(cuerpo.y - r) + 1 + r + 0.001;
    }
  }
};
