// CONTROLES TÁCTILES (celular o tablet). No toca nada de la FSM.
//   - Arrastrar el dedo en cualquier parte: joystick (mueve al intruso).
//   - Tocar el mapa (toque corto): lanzar una moneda a ese punto.
//   - Botones en pantalla: VISTA (V), PAUSA (P), REINICIAR (R) y pantalla completa.
// Se activa solo: al cargar en un dispositivo táctil o con el primer toque.
TN.tactil = {
  activo: false,
  direccion: { x: 0, y: 0 },   // la lee main.js, igual que las teclas
  toques: {},                  // dedos apoyados, por pointerId
  joystick: null,              // { id, x0, y0, x, y } en píxeles lógicos
  radio: 130,                  // radio del joystick (píxeles lógicos)
  botones: null,

  iniciar: function (lienzo) {
    const self = this;
    lienzo.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') self.apoyar(e, lienzo); });
    lienzo.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') self.mover(e); });
    lienzo.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') self.soltar(e, true); });
    lienzo.addEventListener('pointercancel', function (e) { if (e.pointerType === 'touch') self.soltar(e, false); });
    document.getElementById('escenario').addEventListener('contextmenu', function (e) { e.preventDefault(); });
    this.crearBotones();
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) this.activar();
  },

  activar: function () {
    if (this.activo) return;
    this.activo = true;
    this.botones.classList.remove('oculto');
    TN.panel.mostrar(false);    // los deslizadores son para la laptop del docente
    if (TN.editor) TN.editor.mostrar(false);
  },

  apoyar: function (e, lienzo) {
    this.activar();
    try { lienzo.setPointerCapture(e.pointerId); } catch (error) { /* el dedo ya se levantó */ }
    const p = TN.aPantallaLogica(e.clientX, e.clientY);
    this.toques[e.pointerId] = { x0: p.x, y0: p.y, inicio: performance.now() };
  },

  mover: function (e) {
    const toque = this.toques[e.pointerId];
    if (!toque) return;
    const p = TN.aPantallaLogica(e.clientX, e.clientY);
    // Si el dedo se desplaza, ese toque pasa a ser el joystick (uno a la vez).
    if (Math.hypot(p.x - toque.x0, p.y - toque.y0) > 25) toque.movio = true;
    if (!this.joystick && toque.movio) {
      this.joystick = { id: e.pointerId, x0: toque.x0, y0: toque.y0, x: p.x, y: p.y };
    }
    if (this.joystick && this.joystick.id === e.pointerId) {
      this.joystick.x = p.x;
      this.joystick.y = p.y;
      const dx = p.x - this.joystick.x0, dy = p.y - this.joystick.y0;
      const largo = Math.hypot(dx, dy);
      this.direccion = largo < this.radio * 0.2 ? { x: 0, y: 0 } : { x: dx / largo, y: dy / largo };
    }
  },

  soltar: function (e, terminoBien) {
    const toque = this.toques[e.pointerId];
    delete this.toques[e.pointerId];
    if (terminoBien) TN.sonido.preparar();   // el navegador solo deja activar el audio al soltar
    if (this.joystick && this.joystick.id === e.pointerId) {
      this.joystick = null;
      this.direccion = { x: 0, y: 0 };
      return;
    }
    // Toque corto y quieto = lanzar moneda.
    if (terminoBien && toque && !toque.movio && performance.now() - toque.inicio < 400) {
      TN.lanzarMoneda(toque.x0, toque.y0);
    }
  },

  crearBotones: function () {
    const caja = document.createElement('div');
    caja.id = 'botones-tactiles';
    caja.className = 'oculto';
    const lista = [
      { texto: 'VISTA', accion: function () { TN.alternarDepuracion(); } },
      { texto: 'PAUSA', accion: function () { TN.alternarPausa(); } },
      { texto: 'REINICIAR', accion: function () { TN.reiniciar(); } }
    ];
    if (document.fullscreenEnabled) {   // el iPhone no permite pantalla completa en la web
      lista.push({ texto: 'PANTALLA', accion: function () { TN.alternarPantallaCompleta(); } });
    }
    lista.forEach(function (b) {
      const boton = document.createElement('button');
      boton.textContent = b.texto;
      boton.addEventListener('click', function () { b.accion(); boton.blur(); });
      caja.appendChild(boton);
    });
    document.getElementById('escenario').appendChild(caja);
    this.botones = caja;

    // Aviso para el celular en vertical (lo muestra el CSS, solo en vertical).
    const girar = document.createElement('div');
    girar.id = 'girar';
    girar.textContent = 'Gira el teléfono para jugar';
    document.body.appendChild(girar);
  },

  // Dibuja el joystick mientras se usa: base fija y perilla que sigue al dedo.
  dibujar: function (ctx) {
    const j = this.joystick;
    if (!j) return;
    let dx = j.x - j.x0, dy = j.y - j.y0;
    const largo = Math.hypot(dx, dy);
    if (largo > this.radio) { dx = dx / largo * this.radio; dy = dy / largo * this.radio; }
    ctx.fillStyle = 'rgba(243,240,232,0.10)';
    ctx.strokeStyle = 'rgba(243,240,232,0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(j.x0, j.y0, this.radio, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(243,240,232,0.55)';
    ctx.beginPath(); ctx.arc(j.x0 + dx, j.y0 + dy, 55, 0, Math.PI * 2); ctx.fill();
  }
};
