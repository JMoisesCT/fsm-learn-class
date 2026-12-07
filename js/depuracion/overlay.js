// OVERLAY sobre el mapa (tecla V): cono de visión, camino, etiqueta de
// estado y medidores. Solo LEE datos del guardia; no cambia nada.
TN.overlay = {
  // Medidores sobre el guardia: se muestran solo cuando tienen sentido.
  medidores: [
    { texto: 'sospecha', color: '#F2A93B', visible: function (g) { return g.maquina.estadoActual === 'Sospechar'; },
      valor: function (g) { return g.sospecha; } },
    { texto: 'búsqueda', color: '#46C2D8', visible: function (g) { return g.maquina.estadoActual === 'Buscar'; },
      valor: function (g) { return g.tiempoBuscando / TN.config.tiempoBusqueda; } },
    { texto: 'captura', color: '#E5534B', visible: function (g) { return g.maquina.estadoActual === 'Atacar'; },
      valor: function (g) { return g.carga; } },
    { texto: 'mirando', color: '#46C2D8', visible: function (g) { return g.maquina.estadoActual === 'InvestigarRuido'; },
      valor: function (g) { return g.tiempoMirando / TN.config.tiempoInvestigar; } }
  ],

  // Debajo de los personajes: cono, camino, puntos de patrulla, marcas.
  dibujarDebajo: function (ctx, g, monedas) {
    const k = TN.pantalla.celda, s = g.sensores;

    // 1. Cono de visión recortado por las paredes.
    const puntos = s.puntosDelCono();
    const color = s.veJugador ? '242,169,59' : '70,194,216';
    ctx.fillStyle = 'rgba(' + color + ',' + (s.veJugador ? 0.34 : 0.17) + ')';
    ctx.strokeStyle = 'rgba(' + color + ',0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    puntos.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x * k, p.y * k); else ctx.lineTo(p.x * k, p.y * k); });
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // 2. Puntos de patrulla numerados.
    ctx.font = 'bold 20px ' + TN.fuentes.mono;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    TN.mapa.puntosPatrulla.forEach(function (p, i) {
      ctx.strokeStyle = 'rgba(70,194,216,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x * k, p.y * k, 16, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(70,194,216,0.9)';
      ctx.fillText(String(i + 1), p.x * k, p.y * k + 1);
    });

    // 3. Camino que está siguiendo (A*).
    if (g.camino.length > 0) {
      ctx.strokeStyle = 'rgba(243,240,232,0.55)'; ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.moveTo(g.x * k, g.y * k);
      g.camino.forEach(function (p) { ctx.lineTo(p.x * k, p.y * k); });
      ctx.stroke(); ctx.setLineDash([]);
    }

    // 4. Última posición conocida del jugador (X ámbar).
    const estado = g.maquina.estadoActual;
    if (s.ultimaPosicion && (estado === 'Perseguir' || estado === 'Buscar' || estado === 'Atacar')) {
      const x = s.ultimaPosicion.x * k, y = s.ultimaPosicion.y * k;
      ctx.strokeStyle = TN.colores.alerta; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 12, y - 12); ctx.lineTo(x + 12, y + 12);
      ctx.moveTo(x + 12, y - 12); ctx.lineTo(x - 12, y + 12); ctx.stroke();
    }

    // 5. Alcance del oído cuando cae una moneda.
    monedas.forEach(function (m) {
      if (!m.cayo || m.tiempoEnSuelo > 1.2) return;
      ctx.strokeStyle = 'rgba(242,201,76,' + (0.6 * (1 - m.tiempoEnSuelo / 1.2)) + ')';
      ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.arc(m.x * k, m.y * k, TN.config.alcanceOido * k, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    });
  },

  // Panel lateral con la vista encendida: título, diagrama y registro.
  // (Los deslizadores son HTML: ver panel.js.)
  dibujarPanel: function (ctx, maquina) {
    const x0 = TN.pantalla.anchoMapa, c = TN.colores;
    ctx.fillStyle = c.panel;
    ctx.fillRect(x0, 0, TN.pantalla.ancho - x0, TN.pantalla.alto);
    ctx.fillStyle = c.borde;
    ctx.fillRect(x0, 0, 3, TN.pantalla.alto);
    ctx.fillStyle = c.texto;
    ctx.font = 'bold 26px ' + TN.fuentes.mono;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('MÁQUINA DE ESTADOS', x0 + 15, 36);
    ctx.fillStyle = c.textoTenue;
    ctx.font = '19px ' + TN.fuentes.sans;
    ctx.textAlign = 'right';
    ctx.fillText('generada desde transiciones.js', TN.pantalla.ancho - 15, 37);

    TN.diagrama.dibujar(ctx, maquina);
    TN.registro.dibujar(ctx, maquina);

    // Filas mal escritas en la tabla: aviso en rojo, bien visible.
    maquina.errores.forEach(function (texto, i) {
      ctx.fillStyle = c.peligro;
      ctx.fillRect(x0 + 15, 80 + i * 34, TN.pantalla.ancho - x0 - 30, 30);
      ctx.fillStyle = c.texto;
      ctx.font = 'bold 18px ' + TN.fuentes.sans;
      ctx.textAlign = 'left';
      ctx.fillText(texto, x0 + 25, 96 + i * 34);
    });
  },

  // Encima de los personajes: etiqueta de estado y medidores.
  dibujarEncima: function (ctx, g) {
    const k = TN.pantalla.celda;
    const estado = g.maquina.estadoActual;
    const color = TN.colorDeEstado(estado);
    const texto = TN.nombreVisible(estado).toUpperCase();

    ctx.font = 'bold 28px ' + TN.fuentes.mono;
    const ancho = ctx.measureText(texto).width + 28, alto = 44;
    let x = g.x * k - ancho / 2;
    let y = g.y * k - g.radio * k - alto - 14;
    x = Math.max(6, Math.min(TN.pantalla.anchoMapa - ancho - 6, x));
    if (y < 6) y = g.y * k + g.radio * k + 14;           // si no cabe arriba, va abajo

    ctx.fillStyle = 'rgba(14,19,32,0.92)';
    ctx.strokeStyle = color; ctx.lineWidth = 3;
    ctx.fillRect(x, y, ancho, alto); ctx.strokeRect(x, y, ancho, alto);
    ctx.fillStyle = color;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(texto, x + ancho / 2, y + alto / 2 + 1);

    // Medidores (barra + nombre) debajo del guardia.
    let my = g.y * k + g.radio * k + 12;
    if (y > g.y * k) my = y + alto + 8;                  // la etiqueta quedó abajo
    this.medidores.forEach(function (m) {
      if (!m.visible(g)) return;
      const valor = Math.max(0, Math.min(1, m.valor(g) || 0));
      const bx = Math.max(6, Math.min(TN.pantalla.anchoMapa - 236, g.x * k - 115));
      ctx.fillStyle = 'rgba(14,19,32,0.92)';
      ctx.fillRect(bx, my, 230, 30);
      ctx.fillStyle = TN.colores.texto;
      ctx.font = '18px ' + TN.fuentes.sans;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(m.texto, bx + 8, my + 15);
      ctx.strokeStyle = m.color; ctx.lineWidth = 2;
      ctx.strokeRect(bx + 100, my + 8, 122, 14);
      ctx.fillStyle = m.color;
      ctx.fillRect(bx + 100, my + 8, 122 * valor, 14);
      my += 34;
    });
  }
};
