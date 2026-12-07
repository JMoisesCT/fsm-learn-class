// DIBUJO del juego "limpio" (lo que se ve con la vista de depuración apagada).
// Todo son formas geométricas. Las coordenadas del mundo están en celdas.
TN.fuentes = {
  mono: 'ui-monospace, "Cascadia Mono", Consolas, "Courier New", monospace',
  sans: 'system-ui, "Segoe UI", Roboto, Arial, sans-serif'
};

TN.dibujo = {
  fondoDelMapa: null,   // el mapa estático se dibuja una sola vez

  prepararMapa: function () {
    const m = TN.mapa, k = TN.pantalla.celda;
    const lienzo = document.createElement('canvas');
    lienzo.width = m.ancho * k;
    lienzo.height = m.alto * k;
    const ctx = lienzo.getContext('2d');
    for (let y = 0; y < m.alto; y++) {
      for (let x = 0; x < m.ancho; x++) {
        const c = m.celda(x, y);
        const px = x * k, py = y * k;
        if (c === '#') {
          ctx.fillStyle = '#222B44';
          ctx.fillRect(px, py, k, k);
          continue;
        }
        ctx.fillStyle = (x + y) % 2 === 0 ? '#151C2E' : '#131A2A';   // piso
        ctx.fillRect(px, py, k, k);
        if (c === 'V') {                                             // vitrina
          ctx.fillStyle = '#1A3140';
          ctx.strokeStyle = 'rgba(70,194,216,0.55)';
          ctx.lineWidth = 2;
          ctx.fillRect(px + 7, py + 7, k - 14, k - 14);
          ctx.strokeRect(px + 7, py + 7, k - 14, k - 14);
          ctx.fillStyle = 'rgba(243,240,232,0.55)';
          ctx.beginPath();
          ctx.moveTo(px + k / 2, py + 18); ctx.lineTo(px + k - 18, py + k / 2);
          ctx.lineTo(px + k / 2, py + k - 18); ctx.lineTo(px + 18, py + k / 2);
          ctx.fill();
        }
        if (c === 'S') {                                             // salida
          ctx.fillStyle = 'rgba(70,194,216,0.30)';
          ctx.fillRect(px, py, k, k);
          ctx.strokeStyle = TN.colores.calma;
          ctx.lineWidth = 3;
          ctx.strokeRect(px + 2, py + 2, k - 4, k - 4);
        }
      }
    }
    // Borde claro donde la pared toca el piso.
    ctx.strokeStyle = '#3A4870';
    ctx.lineWidth = 3;
    for (let y = 0; y < m.alto; y++) {
      for (let x = 0; x < m.ancho; x++) {
        if (m.celda(x, y) !== '#') continue;
        const px = x * k, py = y * k;
        const borde = function (dx, dy, x1, y1, x2, y2) {
          if (m.celda(x + dx, y + dy) !== '#') {
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          }
        };
        borde(0, -1, px, py, px + k, py);
        borde(0, 1, px, py + k, px + k, py + k);
        borde(-1, 0, px, py, px, py + k);
        borde(1, 0, px + k, py, px + k, py + k);
      }
    }
    // Cartel de la salida, pintado en el piso junto a la puerta.
    ctx.fillStyle = TN.colores.calma;
    ctx.font = 'bold 22px ' + TN.fuentes.mono;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('SALIDA →', (m.salida.x - 0.5) * k - 8, m.salida.y * k);
    this.fondoDelMapa = lienzo;
  },

  mapa: function (ctx) {
    if (!this.fondoDelMapa) this.prepararMapa();
    ctx.drawImage(this.fondoDelMapa, 0, 0);
  },

  jugador: function (ctx, j) {
    const k = TN.pantalla.celda;
    ctx.save();
    ctx.translate(j.x * k, j.y * k);
    ctx.rotate(j.angulo);
    ctx.fillStyle = TN.colores.texto;
    ctx.beginPath(); ctx.arc(0, 0, j.radio * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = TN.colores.fondo;                // indicador de dirección
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(2, -7); ctx.lineTo(2, 7); ctx.fill();
    ctx.restore();
  },

  guardia: function (ctx, g, conLinterna) {
    const k = TN.pantalla.celda;
    const estado = g.maquina.estadoActual;
    ctx.save();
    ctx.translate(g.x * k, g.y * k);
    if (conLinterna) {                               // linterna corta (decorativa)
      const luz = ctx.createRadialGradient(0, 0, 10, 0, 0, 2.4 * k);
      luz.addColorStop(0, 'rgba(243,240,232,0.20)');
      luz.addColorStop(1, 'rgba(243,240,232,0)');
      ctx.fillStyle = luz;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, 2.4 * k, g.angulo - 0.45, g.angulo + 0.45); ctx.fill();
    }
    if (estado === 'Atacar') {                       // anillo de captura
      ctx.strokeStyle = TN.colores.peligro;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(0, 0, g.radio * k + 10, -Math.PI / 2, -Math.PI / 2 + g.carga * Math.PI * 2); ctx.stroke();
    }
    ctx.rotate(g.angulo);
    ctx.fillStyle = '#5E6E9C';
    ctx.strokeStyle = TN.colores.texto;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, g.radio * k, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2B3657';                       // gorra
    ctx.beginPath(); ctx.arc(-3, 0, g.radio * k * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = TN.colores.texto;                // visera = dirección
    ctx.beginPath(); ctx.moveTo(g.radio * k + 9, 0); ctx.lineTo(g.radio * k - 4, -9); ctx.lineTo(g.radio * k - 4, 9); ctx.fill();
    ctx.restore();

    // Signo sobre la cabeza: ? cuando sospecha, ! cuando va por el jugador.
    const signo = estado === 'Sospechar' ? '?' : (estado === 'Perseguir' || estado === 'Atacar') ? '!' : '';
    if (signo && !TN.juego.depuracion) {
      ctx.fillStyle = TN.colores.alerta;
      ctx.font = 'bold 40px ' + TN.fuentes.mono;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(signo, g.x * k, g.y * k - g.radio * k - 6);
    }
  },

  moneda: function (ctx, moneda) {
    const k = TN.pantalla.celda;
    const x = moneda.x * k, y = moneda.y * k;
    if (moneda.cayo && moneda.tiempoEnSuelo < 0.9) {  // ondas de ruido
      for (let i = 0; i < 2; i++) {
        const t = moneda.tiempoEnSuelo / 0.9 - i * 0.25;
        if (t <= 0) continue;
        ctx.strokeStyle = 'rgba(242,201,76,' + (0.7 * (1 - t)) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x, y, 8 + t * 1.6 * k, 0, Math.PI * 2); ctx.stroke();
      }
    }
    const alto = moneda.altura * 40;                  // arco del lanzamiento
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(x, y + 4, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F2C94C';
    ctx.strokeStyle = '#8A6A12';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y - alto, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  },

  // Panel lateral cuando la vista de depuración está apagada.
  panelLimpio: function (ctx) {
    const x0 = TN.pantalla.anchoMapa, c = TN.colores;
    ctx.fillStyle = c.panel;
    ctx.fillRect(x0, 0, TN.pantalla.ancho - x0, TN.pantalla.alto);
    ctx.fillStyle = c.borde;
    ctx.fillRect(x0, 0, 3, TN.pantalla.alto);

    const x = x0 + 50;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = c.texto;
    ctx.font = 'bold 52px ' + TN.fuentes.mono;
    ctx.fillText('TURNO DE NOCHE', x, 60);
    ctx.fillStyle = c.alerta;
    ctx.font = '26px ' + TN.fuentes.sans;
    ctx.fillText('Llega a la SALIDA sin que', x, 150);
    ctx.fillText('el guardia te atrape.', x, 186);

    const controles = TN.tactil.activo ? [
      ['Arrastra', 'moverse'],
      ['Toca', 'lanzar moneda'],
      ['VISTA', 'vista de depuración']
    ] : [
      ['WASD / flechas', 'moverse'],
      ['Clic', 'lanzar moneda'],
      ['V', 'vista de depuración'],
      ['P', 'pausa'],
      ['R', 'reiniciar'],
      ['F', 'pantalla completa']
    ];
    ctx.font = '24px ' + TN.fuentes.sans;
    controles.forEach(function (fila, i) {
      const y = 280 + i * 52;
      ctx.fillStyle = c.calma;
      ctx.font = 'bold 24px ' + TN.fuentes.mono;
      ctx.fillText(fila[0], x, y);
      ctx.fillStyle = c.texto;
      ctx.font = '24px ' + TN.fuentes.sans;
      ctx.fillText(fila[1], x + 250, y);
    });

    ctx.fillStyle = c.textoTenue;
    ctx.font = '24px ' + TN.fuentes.sans;
    ctx.fillText('Tiempo', x, 640);
    ctx.fillStyle = c.texto;
    ctx.font = 'bold 64px ' + TN.fuentes.mono;
    ctx.fillText(TN.juego.tiempo.toFixed(1) + ' s', x, 676);

    ctx.fillStyle = c.textoTenue;
    ctx.font = '24px ' + TN.fuentes.sans;
    ctx.fillText(TN.tactil.activo ? 'Toca VISTA para ver qué piensa' : 'Pulsa V para ver qué piensa', x, 950);
    ctx.fillText('el guardia.', x, 984);
  },

  // Cartel grande en el centro del mapa (Atrapado, Escapaste, Pausa).
  cartel: function (ctx, titulo, subtitulo, color) {
    const w = TN.pantalla.anchoMapa, h = TN.pantalla.alto;
    ctx.fillStyle = 'rgba(14,19,32,0.72)';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = TN.colores.panel;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.fillRect(w / 2 - 380, h / 2 - 130, 760, 260);
    ctx.strokeRect(w / 2 - 380, h / 2 - 130, 760, 260);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.font = 'bold 96px ' + TN.fuentes.mono;
    ctx.fillText(titulo, w / 2, h / 2 - 30);
    ctx.fillStyle = TN.colores.texto;
    ctx.font = '30px ' + TN.fuentes.sans;
    ctx.fillText(subtitulo, w / 2, h / 2 + 70);
  }
};
