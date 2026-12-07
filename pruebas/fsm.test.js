// Prueba de lógica SIN navegador (solo para desarrollo).
//   node pruebas/fsm.test.js                  prueba index.html e index-solucion.html
//   node pruebas/fsm.test.js --reto <carpeta> además prueba <carpeta>/index.html con el reto hecho
//
// Carga los mismos scripts que el HTML (en el mismo orden, menos main.js),
// reemplaza los sensores del guardia por sensores simulados y verifica
// cada transición de la tabla.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..');
let fallos = 0, aciertos = 0;

function comprobar(condicion, mensaje) {
  if (condicion) { aciertos++; console.log('  ok   ' + mensaje); }
  else { fallos++; console.log('  FALLA ' + mensaje); }
}

// Carga en un contexto aislado los <script src> del HTML indicado.
function cargarJuego(carpeta, archivoHtml) {
  const html = fs.readFileSync(path.join(carpeta, archivoHtml), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  const contexto = vm.createContext({ console: console, Math: Math });
  scripts.filter((s) => !s.endsWith('main.js')).forEach((s) => {
    vm.runInContext(fs.readFileSync(path.join(carpeta, s), 'utf8'), contexto, { filename: s });
  });
  return contexto.TN;
}

function sensoresSimulados() {
  return {
    distancia: 10, hayLineaDeVista: false, enCono: false, veJugador: false,
    tiempoViendo: 0, tiempoSinVer: 0, ultimaPosicion: { x: 9.5, y: 6.5 }, ruido: null,
    actualizar: function () {}, oir: function () {}, puntosDelCono: function () { return []; }
  };
}

// Crea un guardia nuevo con sensores simulados.
function nuevoGuardia(TN) {
  TN.reloj = 0;
  const g = new TN.Guardia({ x: 1.5, y: 16.5 });
  g.sensores = sensoresSimulados();
  return g;
}

function paso(TN, g, dt) {
  TN.reloj += dt;
  g.actualizar(dt);
}

function ultima(g) {
  const r = g.maquina.registro;
  return r.length ? r[r.length - 1] : null;
}

function esperarTransicion(TN, g, de, a, etiqueta) {
  const antes = g.maquina.registro.length;
  paso(TN, g, 1 / 60);
  const t = ultima(g);
  const okEstado = g.maquina.estadoActual === a;
  const okRegistro = g.maquina.registro.length === antes + 1 && t.de === de && t.a === a && t.etiqueta === etiqueta;
  comprobar(okEstado && okRegistro, de + ' -> ' + a + ' (' + etiqueta + ')');
}

// Lleva al guardia a un estado usando solo transiciones legítimas.
function llevarA(TN, g, estado) {
  const s = g.sensores;
  const ver = (d) => { s.veJugador = true; s.enCono = true; s.hayLineaDeVista = true; s.distancia = d; s.tiempoSinVer = 0; };
  ver(6); s.tiempoViendo = 0; paso(TN, g, 1 / 60);                  // -> Sospechar
  if (estado === 'Sospechar') return;
  s.tiempoViendo = 1; paso(TN, g, 1 / 60);                          // -> Perseguir
  if (estado === 'Perseguir') return;
  if (estado === 'Buscar') { s.veJugador = false; s.tiempoViendo = 0; s.tiempoSinVer = 2; paso(TN, g, 1 / 60); return; }
  ver(0.5); paso(TN, g, 1 / 60);                                    // -> Atacar
}

// ---------------- Las ocho transiciones de la tabla ----------------
function probarOchoTransiciones(TN, nombre) {
  console.log('\n[' + nombre + '] Las ocho transiciones');
  const filas = TN.transiciones.filter((f) => f.de !== 'InvestigarRuido' && f.a !== 'InvestigarRuido');
  comprobar(filas.length === 8, 'la tabla base tiene 8 filas (tiene ' + filas.length + ')');

  let g = nuevoGuardia(TN), s = g.sensores;
  comprobar(g.maquina.estadoActual === 'Patrullar', 'empieza en Patrullar');

  // 1. Patrullar -> Sospechar
  s.veJugador = true; s.enCono = true; s.hayLineaDeVista = true; s.distancia = 6;
  esperarTransicion(TN, g, 'Patrullar', 'Sospechar', 've algo a lo lejos');

  // 3. Sospechar -> Patrullar (antes de 1.5 s no; después sí)
  s.veJugador = false; s.tiempoViendo = 0; s.tiempoSinVer = 1.4; paso(TN, g, 1 / 60);
  comprobar(g.maquina.estadoActual === 'Sospechar', 'con 1.4 s sin verlo sigue en Sospechar');
  s.tiempoSinVer = 1.5;
  esperarTransicion(TN, g, 'Sospechar', 'Patrullar', 'falsa alarma');

  // 2. Sospechar -> Perseguir (por tiempo viéndolo)
  g = nuevoGuardia(TN); s = g.sensores; llevarA(TN, g, 'Sospechar');
  s.tiempoViendo = 0.5; paso(TN, g, 1 / 60);
  comprobar(g.maquina.estadoActual === 'Sospechar', 'con 0.5 s viéndolo lejos sigue en Sospechar');
  s.tiempoViendo = 0.8;
  esperarTransicion(TN, g, 'Sospechar', 'Perseguir', 'confirma al jugador');

  // 2b. Sospechar -> Perseguir (por cercanía, menos de 2.5 celdas)
  g = nuevoGuardia(TN); s = g.sensores; llevarA(TN, g, 'Sospechar');
  s.tiempoViendo = 0.1; s.distancia = 2;
  esperarTransicion(TN, g, 'Sospechar', 'Perseguir', 'confirma al jugador');

  // 4. Perseguir -> Atacar
  s.distancia = 1.2; paso(TN, g, 1 / 60);
  comprobar(g.maquina.estadoActual === 'Perseguir', 'a 1.2 celdas todavía no ataca');
  s.distancia = 0.9; s.hayLineaDeVista = true;
  esperarTransicion(TN, g, 'Perseguir', 'Atacar', 'lo tiene al alcance');

  // 6. Atacar -> Perseguir
  s.distancia = 1.4; paso(TN, g, 1 / 60);
  comprobar(g.maquina.estadoActual === 'Atacar', 'a 1.4 celdas sigue en Atacar');
  s.distancia = 1.6;
  esperarTransicion(TN, g, 'Atacar', 'Perseguir', 'el jugador se aleja');

  // 5. Perseguir -> Buscar
  s.veJugador = false; s.enCono = false; s.tiempoViendo = 0; s.tiempoSinVer = 0.9; paso(TN, g, 1 / 60);
  comprobar(g.maquina.estadoActual === 'Perseguir', 'con 0.9 s sin verlo sigue persiguiendo');
  s.tiempoSinVer = 1.0;
  esperarTransicion(TN, g, 'Perseguir', 'Buscar', 'lo pierde de vista');

  // 7. Buscar -> Perseguir
  s.veJugador = true; s.enCono = true; s.tiempoSinVer = 0;
  esperarTransicion(TN, g, 'Buscar', 'Perseguir', 'lo vuelve a ver');

  // 8. Buscar -> Patrullar (pasan N segundos)
  g = nuevoGuardia(TN); s = g.sensores; llevarA(TN, g, 'Buscar');
  comprobar(g.maquina.estadoActual === 'Buscar', 'llega a Buscar');
  let t = 0;
  while (g.maquina.estadoActual === 'Buscar' && t < 20) { paso(TN, g, 0.1); t += 0.1; }
  const e = ultima(g);
  comprobar(e.de === 'Buscar' && e.a === 'Patrullar' && e.etiqueta === 'pasan N segundos sin verlo',
    'Buscar -> Patrullar (pasan N segundos sin verlo)');
  comprobar(t > 5 && t < 5.3, 'se rinde a los ~5 s (tardó ' + t.toFixed(1) + ' s)');
  comprobar(g.camino.length > 0, 'al volver a Patrullar tiene camino hacia su ruta');

  // Atacar completo: si el jugador sigue al alcance, lo atrapa.
  g = nuevoGuardia(TN); s = g.sensores; llevarA(TN, g, 'Atacar');
  comprobar(g.maquina.estadoActual === 'Atacar', 'llega a Atacar');
  for (let i = 0; i < 40; i++) paso(TN, g, 1 / 60);
  comprobar(g.atrapoAlJugador === true, 'si sigue al alcance al terminar, lo atrapa');

  // Deslizador: tiempo de búsqueda en 1 s
  const original = TN.config.tiempoBusqueda;
  TN.config.tiempoBusqueda = 1;
  g = nuevoGuardia(TN); s = g.sensores; llevarA(TN, g, 'Buscar');
  t = 0;
  while (g.maquina.estadoActual === 'Buscar' && t < 20) { paso(TN, g, 0.1); t += 0.1; }
  comprobar(t > 1 && t < 1.3, 'con tiempo de búsqueda = 1 s se rinde casi de inmediato (' + t.toFixed(1) + ' s)');
  TN.config.tiempoBusqueda = original;

  // Formato del registro para el overlay
  const texto = TN.registro.texto({ de: 'Patrullar', a: 'Sospechar', etiqueta: 've algo a lo lejos' });
  comprobar(texto === 'Patrullar → Sospechar (ve algo a lo lejos)', 'formato del registro: "' + texto + '"');
  comprobar(g.maquina.errores.length === 0, 'la tabla no tiene filas inválidas');
}

// ---------------- Versión base: la moneda no provoca reacción ----------------
function probarBaseSinReaccion(TN) {
  console.log('\n[base] La moneda no provoca reacción');
  const g = nuevoGuardia(TN), s = g.sensores;
  s.ruido = { x: 9.5, y: 4.5 };
  for (let i = 0; i < 120; i++) paso(TN, g, 1 / 60);
  comprobar(g.maquina.estadoActual === 'Patrullar', 'oye la moneda y sigue en Patrullar');
  comprobar(TN.condiciones.oyeUnRuido(g) === true, 'la condición oyeUnRuido ya existe y responde true');
  comprobar(typeof TN.condiciones.llegoYNoEncontroNada === 'function', 'la condición llegoYNoEncontroNada ya existe');
  comprobar(!!TN.estados.InvestigarRuido, 'el esqueleto InvestigarRuido está cargado');
  comprobar(!!TN.posicionesNodos.InvestigarRuido, 'la posición del nodo InvestigarRuido ya está declarada');
  comprobar(!TN.transiciones.some((f) => f.a === 'InvestigarRuido' || f.de === 'InvestigarRuido'),
    'ninguna fila usa InvestigarRuido todavía');
}

// ---------------- Con el reto: Investigar ruido ----------------
function probarReto(TN, nombre) {
  probarOchoTransiciones(TN, nombre);
  console.log('\n[' + nombre + '] Transiciones del reto');
  let g = nuevoGuardia(TN), s = g.sensores;
  for (let i = 0; i < 30; i++) paso(TN, g, 1 / 60);                // patrulla un poco
  const ruido = { x: 6.5, y: 2.5 };
  s.ruido = ruido;
  esperarTransicion(TN, g, 'Patrullar', 'InvestigarRuido', 'oye un ruido');
  s.ruido = null;                                                  // el ruido se olvida enseguida

  let t = 0, llego = false, tLlegada = 0;
  while (g.maquina.estadoActual === 'InvestigarRuido' && t < 30) {
    paso(TN, g, 1 / 60); t += 1 / 60;
    if (!llego && Math.hypot(g.x - ruido.x, g.y - ruido.y) < 0.05) { llego = true; tLlegada = t; }
  }
  comprobar(llego, 'camina hasta el punto del ruido (' + tLlegada.toFixed(1) + ' s)');
  const e = ultima(g);
  comprobar(e.de === 'InvestigarRuido' && e.a === 'Patrullar' && e.etiqueta === 'llegó y no encontró nada',
    'InvestigarRuido -> Patrullar (llegó y no encontró nada)');
  comprobar(Math.abs((t - tLlegada) - 2) < 0.1, 'mira alrededor ~2 s antes de volver (' + (t - tLlegada).toFixed(2) + ' s)');

  // Opcional: mientras investiga, si lo ve, pasa a Sospechar.
  if (TN.transiciones.some((f) => f.de === 'InvestigarRuido' && f.a === 'Sospechar')) {
    g = nuevoGuardia(TN); s = g.sensores;
    s.ruido = { x: 6.5, y: 2.5 }; paso(TN, g, 1 / 60); s.ruido = null;
    s.veJugador = true; s.enCono = true; s.hayLineaDeVista = true; s.distancia = 5;
    esperarTransicion(TN, g, 'InvestigarRuido', 'Sospechar', 've algo a lo lejos');
  }
}

// ---------------- Sin código: el editor agrega filas en vivo ----------------
function probarEditor(TN) {
  console.log('\n[sin código] El editor de la tabla agrega filas en vivo');
  const g = nuevoGuardia(TN), s = g.sensores;
  TN.juego = { guardia: g };
  comprobar(TN.transiciones.length === 8, 'empieza con las 8 filas base');
  s.ruido = { x: 6.5, y: 2.5 }; paso(TN, g, 1 / 60);
  comprobar(g.maquina.estadoActual === 'Patrullar', 'antes de editar, la moneda no provoca reacción');

  comprobar(TN.editor.agregarFila('Patrullar', 'Patrullar', 'Patrullar') !== null, 'rechaza una fila con De = A');
  comprobar(TN.editor.agregarFila('Patrullar', 'veAlgoALoLejos', 'Sospechar') !== null, 'rechaza una fila repetida');
  comprobar(TN.editor.agregarFila('Patrullar', 'oyeUnRuido', 'InvestigarRuido') === null, 'agrega Patrullar -> InvestigarRuido');
  comprobar(TN.editor.agregarFila('InvestigarRuido', 'llegoYNoEncontroNada', 'Patrullar') === null, 'agrega InvestigarRuido -> Patrullar');
  comprobar(TN.transiciones.length === 10 && g.maquina.transiciones.length === 10, 'la tabla y la máquina en curso tienen 10 filas');
  comprobar(TN.transiciones[8].etiqueta === 'oye un ruido' && TN.transiciones[9].etiqueta === 'llegó y no encontró nada',
    'etiquetas: "' + TN.transiciones[8].etiqueta + '" y "' + TN.transiciones[9].etiqueta + '"');

  esperarTransicion(TN, g, 'Patrullar', 'InvestigarRuido', 'oye un ruido');   // s.ruido sigue puesto
  s.ruido = null;
  let t = 0;
  while (g.maquina.estadoActual === 'InvestigarRuido' && t < 30) { paso(TN, g, 1 / 60); t += 1 / 60; }
  const e = ultima(g);
  comprobar(e.de === 'InvestigarRuido' && e.a === 'Patrullar', 'investiga y vuelve a patrullar (' + t.toFixed(1) + ' s)');

  comprobar(TN.editor.quitarUltima() === null && TN.transiciones.length === 9 && g.maquina.transiciones.length === 9,
    '"Quitar última" saca la fila de la tabla y de la máquina');
  TN.editor.quitarUltima();
  comprobar(TN.editor.quitarUltima() !== null && TN.transiciones.length === 8, 'no quita las 8 filas base');
}

// ---------------- Archivos de estado: menos de 40 líneas ----------------
function probarLargoDeEstados(carpetas) {
  console.log('\n[archivos] Cada estado tiene menos de 40 líneas y solo entrar/actualizar/salir');
  carpetas.forEach((archivo) => {
    const texto = fs.readFileSync(archivo, 'utf8');
    const lineas = texto.replace(/\n$/, '').split('\n').length;
    const metodos = [...texto.matchAll(/^  (\w+)\(/gm)].map((m) => m[1]);
    comprobar(lineas < 40, path.relative(RAIZ, archivo) + ': ' + lineas + ' líneas');
    comprobar(metodos.join(',') === 'entrar,actualizar,salir', path.relative(RAIZ, archivo) + ': métodos ' + metodos.join(', '));
  });
}

// ---------------- Ejecutar ----------------
probarOchoTransiciones(cargarJuego(RAIZ, 'index.html'), 'base');
probarBaseSinReaccion(cargarJuego(RAIZ, 'index.html'));
probarReto(cargarJuego(RAIZ, 'index-solucion.html'), 'solución');

probarEditor(cargarJuego(RAIZ, 'index-sin-codigo.html'));

const iReto = process.argv.indexOf('--reto');
if (iReto > 0) {
  const carpeta = path.resolve(process.argv[iReto + 1]);
  probarReto(cargarJuego(carpeta, 'index.html'), 'reto hecho en ' + carpeta);
}

const dirEstados = path.join(RAIZ, 'js', 'guardia', 'estados');
probarLargoDeEstados(fs.readdirSync(dirEstados).map((f) => path.join(dirEstados, f))
  .concat([path.join(RAIZ, 'solucion', 'InvestigarRuido.js')]));

console.log('\n' + aciertos + ' comprobaciones correctas, ' + fallos + ' fallidas.');
process.exit(fallos === 0 ? 0 : 1);
