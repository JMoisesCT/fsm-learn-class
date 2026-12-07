// REGISTRO de transiciones: las últimas cinco, la más nueva arriba.
// Formato: "Patrullar → Sospechar (ve algo a lo lejos)"
TN.registro = {
  caja: { x: 1335, y: 495, ancho: 570, alto: 225 },

  texto: function (entrada) {
    return TN.nombreVisible(entrada.de) + ' → ' + TN.nombreVisible(entrada.a) + ' (' + entrada.etiqueta + ')';
  },

  dibujar: function (ctx, maquina) {
    const caja = this.caja, c = TN.colores;
    ctx.fillStyle = '#121828';
    ctx.strokeStyle = c.borde; ctx.lineWidth = 2;
    ctx.fillRect(caja.x, caja.y, caja.ancho, caja.alto);
    ctx.strokeRect(caja.x, caja.y, caja.ancho, caja.alto);

    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillStyle = c.textoTenue;
    ctx.font = 'bold 20px ' + TN.fuentes.mono;
    ctx.fillText('REGISTRO DE TRANSICIONES', caja.x + 16, caja.y + 14);

    const ultimas = maquina.registro.slice(-5).reverse();
    if (ultimas.length === 0) {
      ctx.fillStyle = c.textoTenue;
      ctx.font = '20px ' + TN.fuentes.sans;
      ctx.fillText('(todavía ninguna)', caja.x + 16, caja.y + 54);
    }
    ultimas.forEach(function (entrada, i) {
      const texto = TN.registro.texto(entrada);
      const fuente = function (tam) { return (i === 0 ? 'bold ' : '') + tam + 'px ' + TN.fuentes.sans; };
      let tam = 21;                                   // achica si no entra (mínimo 18)
      ctx.font = fuente(tam);
      while (ctx.measureText(texto).width > caja.ancho - 32 && tam > 18) ctx.font = fuente(--tam);
      ctx.fillStyle = i === 0 ? c.texto : 'rgba(243,240,232,' + (0.85 - i * 0.07) + ')';
      ctx.fillText(texto, caja.x + 16, caja.y + 52 + i * 33);
    });
  }
};
