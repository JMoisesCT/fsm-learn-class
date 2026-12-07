// DIAGRAMA de la FSM en vivo. No está dibujado a mano: los nodos y las
// flechas salen de TN.transiciones (la tabla) y de TN.posicionesNodos.
TN.diagrama = {
  caja: { x: 1335, y: 70, ancho: 570, alto: 415 },

  dibujar: function (ctx, maquina) {
    const caja = this.caja, c = TN.colores;
    ctx.fillStyle = '#121828';
    ctx.strokeStyle = c.borde; ctx.lineWidth = 2;
    ctx.fillRect(caja.x, caja.y, caja.ancho, caja.alto);
    ctx.strokeRect(caja.x, caja.y, caja.ancho, caja.alto);

    // Nodos: todos los estados que aparecen en alguna fila.
    const nodos = {};
    ctx.font = 'bold 20px ' + TN.fuentes.mono;
    maquina.transiciones.forEach(function (fila) {
      [fila.de, fila.a].forEach(function (nombre) {
        if (nodos[nombre]) return;
        const pos = TN.posicionesNodos[nombre] || { x: caja.ancho / 2, y: caja.alto / 2 };
        const texto = TN.nombreVisible(nombre).toUpperCase();
        nodos[nombre] = { x: caja.x + pos.x, y: caja.y + pos.y, texto: texto,
          ancho: ctx.measureText(texto).width + 28, alto: 44 };
      });
    });

    // ¿Qué flecha se recorrió hace menos de 2 segundos?
    const ultima = maquina.registro[maquina.registro.length - 1];
    const reciente = ultima && TN.reloj - ultima.hora < 2 ? ultima : null;

    // Flechas: una por fila. Primero las normales, luego la iluminada encima.
    const esReciente = function (fila) {
      return reciente !== null && fila.de === reciente.de && fila.a === reciente.a && fila.etiqueta === reciente.etiqueta;
    };
    maquina.transiciones.forEach(function (fila) {
      if (!esReciente(fila)) TN.diagrama.flecha(ctx, nodos[fila.de], nodos[fila.a], false, fila.etiqueta);
    });
    let etiqueta = null;
    maquina.transiciones.forEach(function (fila) {
      if (esReciente(fila)) etiqueta = TN.diagrama.flecha(ctx, nodos[fila.de], nodos[fila.a], true, fila.etiqueta);
    });

    // Nodos encima de las flechas; el activo, relleno con su color.
    Object.keys(nodos).forEach(function (nombre) {
      const n = nodos[nombre];
      const activo = nombre === maquina.estadoActual;
      const color = TN.colorDeEstado(nombre);
      ctx.fillStyle = activo ? color : '#1E2740';
      ctx.strokeStyle = activo ? c.texto : color;
      ctx.lineWidth = activo ? 4 : 2;
      TN.diagrama.rectanguloRedondeado(ctx, n.x - n.ancho / 2, n.y - n.alto / 2, n.ancho, n.alto, 10);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = activo ? c.fondo : c.texto;
      ctx.font = 'bold 20px ' + TN.fuentes.mono;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(n.texto, n.x, n.y + 1);
    });

    // La condición de la flecha recién recorrida, encima de todo.
    if (etiqueta) this.dibujarEtiqueta(ctx, etiqueta);
  },

  dibujarEtiqueta: function (ctx, e) {
    const caja = this.caja;
    ctx.font = 'bold 19px ' + TN.fuentes.sans;
    const w = ctx.measureText(e.texto).width + 16;
    const lx = Math.max(caja.x + 4, Math.min(caja.x + caja.ancho - w - 4, e.x - w / 2));
    const ly = Math.max(caja.y + 19, Math.min(caja.y + caja.alto - 19, e.y));
    ctx.fillStyle = TN.colores.alerta;
    ctx.fillRect(lx, ly - 15, w, 30);
    ctx.fillStyle = TN.colores.fondo;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e.texto, lx + w / 2, ly + 1);
  },

  // Flecha curva de un nodo a otro. La curva se abre hacia un costado, así
  // las flechas de ida y vuelta entre dos nodos no se pisan.
  flecha: function (ctx, a, b, iluminada, etiqueta) {
    const dx = b.x - a.x, dy = b.y - a.y, largo = Math.hypot(dx, dy);
    const ux = dx / largo, uy = dy / largo;
    const px = -uy, py = ux;                         // perpendicular
    const inicio = this.bordeDelNodo(a, a.x + px * 8, a.y + py * 8, ux, uy);
    const fin = this.bordeDelNodo(b, b.x + px * 8, b.y + py * 8, -ux, -uy);
    const cx = (inicio.x + fin.x) / 2 + px * 24, cy = (inicio.y + fin.y) / 2 + py * 24;

    const color = iluminada ? TN.colores.alerta : '#6A7AA3';
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = iluminada ? 6 : 2.5;
    ctx.beginPath(); ctx.moveTo(inicio.x, inicio.y); ctx.quadraticCurveTo(cx, cy, fin.x, fin.y); ctx.stroke();

    const ang = Math.atan2(fin.y - cy, fin.x - cx), punta = iluminada ? 18 : 13;
    ctx.beginPath(); ctx.moveTo(fin.x, fin.y);
    ctx.lineTo(fin.x - Math.cos(ang - 0.4) * punta, fin.y - Math.sin(ang - 0.4) * punta);
    ctx.lineTo(fin.x - Math.cos(ang + 0.4) * punta, fin.y - Math.sin(ang + 0.4) * punta);
    ctx.closePath(); ctx.fill();

    // Dónde iría la etiqueta: junto al centro de la curva, hacia afuera.
    const mx = 0.25 * inicio.x + 0.5 * cx + 0.25 * fin.x, my = 0.25 * inicio.y + 0.5 * cy + 0.25 * fin.y;
    return { texto: etiqueta, x: mx + px * 24, y: my + py * 24 };
  },

  // Desde un punto dentro del nodo, avanza en dirección (ux, uy) hasta su borde.
  bordeDelNodo: function (n, x, y, ux, uy) {
    const mw = n.ancho / 2 + 4, mh = n.alto / 2 + 4;
    const tx = ux > 0 ? (n.x + mw - x) / ux : ux < 0 ? (n.x - mw - x) / ux : Infinity;
    const ty = uy > 0 ? (n.y + mh - y) / uy : uy < 0 ? (n.y - mh - y) / uy : Infinity;
    const t = Math.min(tx, ty);
    return { x: x + ux * t, y: y + uy * t };
  },

  rectanguloRedondeado: function (ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
};
