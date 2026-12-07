// EDITOR DE LA TABLA (solo en index-sin-codigo.html).
// Agrega filas a TN.transiciones en vivo, sin escribir código. Demuestra que
// las transiciones son DATOS: la máquina las usa y el diagrama se redibuja solo.
TN.editor = {
  elemento: null,
  menus: {},
  mensaje: null,
  modo: 'editor',          // qué se ve en el recuadro de abajo: 'editor' o 'parametros'
  agregadas: [],           // filas agregadas desde el editor (para "Quitar última")

  // Filas del reto, en el orden en que se sugieren (se pueden cambiar en los menús).
  sugeridas: [
    { de: 'Patrullar', condicion: 'oyeUnRuido', a: 'InvestigarRuido' },
    { de: 'InvestigarRuido', condicion: 'llegoYNoEncontroNada', a: 'Patrullar' },
    { de: 'InvestigarRuido', condicion: 'veAlgoALoLejos', a: 'Sospechar' }
  ],
  etiquetas: { oyeUnRuido: 'oye un ruido', llegoYNoEncontroNada: 'llegó y no encontró nada' },

  // Texto de una condición: el de la tabla si ya se usa; si no, el de arriba.
  etiquetaDe: function (nombre) {
    const usada = TN.transiciones.find(function (f) { return f.condicion === TN.condiciones[nombre]; });
    if (usada) return usada.etiqueta;
    return this.etiquetas[nombre] || nombre.replace(/([A-Z])/g, ' $1').toLowerCase();
  },

  // Devuelve un mensaje de error, o null si la fila se agregó.
  agregarFila: function (de, nombreCondicion, a) {
    const condicion = TN.condiciones[nombreCondicion];
    if (!TN.estados[de] || !TN.estados[a] || !condicion) return 'Elige un valor en cada menú.';
    if (de === a) return 'De y A tienen que ser estados distintos.';
    const repetida = TN.transiciones.some(function (f) { return f.de === de && f.a === a && f.condicion === condicion; });
    if (repetida) return 'Esa fila ya está en la tabla.';

    const fila = { de: de, condicion: condicion, a: a, etiqueta: this.etiquetaDe(nombreCondicion) };
    TN.transiciones.push(fila);                       // para las próximas partidas (R)
    this.agregadas.push(fila);
    const g = TN.juego && TN.juego.guardia;
    if (g && g.maquina.filaEsValida(fila)) g.maquina.transiciones.push(fila);   // para la partida actual
    return null;
  },

  quitarUltima: function () {
    const fila = this.agregadas.pop();
    if (!fila) return 'No hay filas agregadas desde el editor.';
    const quitar = function (lista) { const i = lista.indexOf(fila); if (i >= 0) lista.splice(i, 1); };
    quitar(TN.transiciones);
    if (TN.juego && TN.juego.guardia) quitar(TN.juego.guardia.maquina.transiciones);
    return null;
  },

  // ---------- Interfaz (HTML) ----------
  crear: function () {
    const self = this;
    const caja = document.createElement('div');
    caja.id = 'editor-tabla';
    caja.className = 'oculto';

    const titulo = document.createElement('h2');
    titulo.textContent = 'EDITOR DE LA TABLA';
    caja.appendChild(titulo);
    caja.appendChild(this.botonCambiar('Parámetros', 'parametros'));
    document.getElementById('panel-parametros').appendChild(this.botonCambiar('Editor de la tabla', 'editor'));

    const estados = Object.keys(TN.estados).map(function (n) { return [n, TN.nombreVisible(n)]; });
    const condiciones = Object.keys(TN.condiciones).map(function (n) { return [n, self.etiquetaDe(n)]; });
    [['de', 'De', estados], ['condicion', 'Condición', condiciones], ['a', 'A', estados]].forEach(function (m) {
      const fila = document.createElement('label');
      fila.className = 'fila';
      const nombre = document.createElement('span');
      nombre.textContent = m[1];
      const menu = document.createElement('select');
      m[2].forEach(function (op) {
        const opcion = document.createElement('option');
        opcion.value = op[0];
        opcion.textContent = op[1];
        menu.appendChild(opcion);
      });
      menu.addEventListener('change', function () { menu.blur(); });   // que las teclas vuelvan al juego
      fila.appendChild(nombre); fila.appendChild(menu);
      caja.appendChild(fila);
      self.menus[m[0]] = menu;
    });

    const botones = document.createElement('div');
    botones.className = 'botones';
    botones.appendChild(this.boton('Agregar fila', 'principal', function () {
      const m = self.menus;
      const error = self.agregarFila(m.de.value, m.condicion.value, m.a.value);
      const fila = TN.transiciones[TN.transiciones.length - 1];
      self.mostrarMensaje(error || 'Agregada: ' + TN.registro.texto(fila) + '. La tabla tiene ' + TN.transiciones.length + ' filas.', !!error);
      if (!error) self.sugerir();
    }));
    botones.appendChild(this.boton('Quitar última', '', function () {
      const error = self.quitarUltima();
      self.mostrarMensaje(error || 'Fila quitada. La tabla tiene ' + TN.transiciones.length + ' filas.', !!error);
      if (!error) self.sugerir();
    }));
    caja.appendChild(botones);

    this.mensaje = document.createElement('p');
    this.mensaje.className = 'mensaje';
    this.mensaje.textContent = 'Elige De, Condición y A, y agrega la fila.';
    caja.appendChild(this.mensaje);

    document.getElementById('escenario').appendChild(caja);
    this.elemento = caja;
    this.sugerir();
  },

  // Deja elegida en los menús la primera fila sugerida que todavía no está.
  sugerir: function () {
    const siguiente = this.sugeridas.find(function (s) {
      return !TN.transiciones.some(function (f) { return f.de === s.de && f.a === s.a && f.condicion === TN.condiciones[s.condicion]; });
    });
    if (!siguiente) return;
    this.menus.de.value = siguiente.de;
    this.menus.condicion.value = siguiente.condicion;
    this.menus.a.value = siguiente.a;
  },

  mostrarMensaje: function (texto, esError) {
    this.mensaje.textContent = texto;
    this.mensaje.classList.toggle('error', esError);
  },

  boton: function (texto, clase, accion) {
    const b = document.createElement('button');
    b.textContent = texto;
    b.className = clase;
    b.addEventListener('click', function () { accion(); b.blur(); });
    return b;
  },

  botonCambiar: function (texto, modo) {
    const self = this;
    return this.boton(texto, 'cambiar', function () { self.modo = modo; self.mostrar(TN.juego.depuracion); });
  },

  // Con la vista V encendida se ve el editor o los parámetros (no en el celular).
  mostrar: function (depuracionActiva) {
    if (!this.elemento) return;
    const visible = depuracionActiva && !TN.tactil.activo;
    this.elemento.classList.toggle('oculto', !(visible && this.modo === 'editor'));
    TN.panel.mostrar(visible && this.modo === 'parametros');
  }
};
