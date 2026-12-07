// PANEL DE PARÁMETROS: deslizadores HTML que escriben directo en TN.config.
// Como los sensores, condiciones y estados leen TN.config en cada frame,
// el cambio se aplica al instante.
TN.deslizadores = [
  { clave: 'alcanceVision',        texto: 'Alcance de visión',   min: 2,   max: 12,  paso: 0.5, unidad: 'celdas' },
  { clave: 'anguloVision',         texto: 'Ángulo de visión',    min: 20,  max: 180, paso: 5,   unidad: '°' },
  { clave: 'tiempoBusqueda',       texto: 'Tiempo de búsqueda',  min: 1,   max: 15,  paso: 0.5, unidad: 's' },
  { clave: 'velocidadPatrulla',    texto: 'Vel. de patrulla',    min: 0.5, max: 4,   paso: 0.1, unidad: 'c/s' },
  { clave: 'velocidadPersecucion', texto: 'Vel. de persecución', min: 1,   max: 7,   paso: 0.1, unidad: 'c/s' }
];

TN.panel = {
  elemento: null,
  entradas: {},

  crear: function () {
    const panel = document.getElementById('panel-parametros');
    this.elemento = panel;
    const titulo = document.createElement('h2');
    titulo.textContent = 'PARÁMETROS';
    panel.appendChild(titulo);

    TN.deslizadores.forEach(function (d) {
      const fila = document.createElement('label');
      fila.className = 'fila';
      const nombre = document.createElement('span');
      nombre.className = 'nombre';
      nombre.textContent = d.texto;
      const entrada = document.createElement('input');
      entrada.type = 'range';
      entrada.min = d.min; entrada.max = d.max; entrada.step = d.paso;
      const valor = document.createElement('span');
      valor.className = 'valor';
      entrada.addEventListener('input', function () {
        TN.config[d.clave] = Number(entrada.value);
        TN.panel.mostrarValor(d);
      });
      fila.appendChild(nombre); fila.appendChild(entrada); fila.appendChild(valor);
      panel.appendChild(fila);
      TN.panel.entradas[d.clave] = { entrada: entrada, valor: valor };
    });

    const boton = document.createElement('button');
    boton.textContent = 'Restablecer';
    boton.addEventListener('click', function () { TN.panel.restablecer(); });
    panel.appendChild(boton);

    // Al soltar el mouse, el foco vuelve al juego (si no, las flechas moverían el deslizador).
    panel.addEventListener('pointerup', function () {
      setTimeout(function () { if (document.activeElement) document.activeElement.blur(); }, 0);
    });
    this.sincronizar();
  },

  mostrarValor: function (d) {
    const v = TN.config[d.clave];
    this.entradas[d.clave].valor.textContent = (Math.round(v * 10) / 10) + ' ' + d.unidad;
  },

  sincronizar: function () {
    TN.deslizadores.forEach(function (d) {
      TN.panel.entradas[d.clave].entrada.value = TN.config[d.clave];
      TN.panel.mostrarValor(d);
    });
  },

  restablecer: function () {
    TN.deslizadores.forEach(function (d) { TN.config[d.clave] = TN.configPorDefecto[d.clave]; });
    this.sincronizar();
  },

  mostrar: function (visible) {
    if (this.elemento) this.elemento.classList.toggle('oculto', !visible);
  }
};
