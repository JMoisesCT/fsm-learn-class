// Simulación SIN navegador con percepción real (solo para desarrollo).
//   node pruebas/simulacion.test.js
// Un "jugador-bot" recorre el museo durante varios minutos de juego simulado.
// Comprueba: las ocho transiciones ocurren jugando, el guardia nunca pisa
// una pared, no se queda atascado, retoma la ruta después de Buscar y
// esconderse detrás de una pared funciona.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..');
let fallos = 0, aciertos = 0;
function comprobar(condicion, mensaje) {
  if (condicion) { aciertos++; console.log('  ok   ' + mensaje); }
  else { fallos++; console.log('  FALLA ' + mensaje); }
}

function cargarJuego(archivoHtml) {
  const html = fs.readFileSync(path.join(RAIZ, archivoHtml), 'utf8');
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
  const contexto = vm.createContext({ console: console, Math: Math });
  scripts.filter((s) => !s.endsWith('main.js')).forEach((s) => {
    vm.runInContext(fs.readFileSync(path.join(RAIZ, s), 'utf8'), contexto, { filename: s });
  });
  return contexto.TN;
}

// Generador pseudoaleatorio con semilla (resultados repetibles).
function azar(semilla) {
  let s = semilla >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function esconderseDetrasDeUnaPared(TN) {
  console.log('\n[visión] El cono respeta las paredes');
  const jugador = new TN.Jugador(9.5, 6.5);
  const g = new TN.Guardia(jugador);
  // Guardia en el pasillo de arriba (9.5, 1.5) mirando hacia abajo: entre
  // ambos está la pared de la fila 3.
  g.x = 9.5; g.y = 1.5; g.angulo = Math.PI / 2;
  g.sensores.actualizar(0.016);
  comprobar(g.sensores.enCono && !g.sensores.hayLineaDeVista && !g.sensores.veJugador,
    'jugador detrás de la pared: está en el cono pero NO lo ve');
  jugador.x = 7.5; jugador.y = 5.5;         // frente a la puerta (7,3)
  g.x = 7.5; g.y = 1.5;
  g.sensores.actualizar(0.016);
  comprobar(g.sensores.veJugador, 'mismo jugador frente a la puerta: SÍ lo ve');
  const cono = g.sensores.puntosDelCono();
  comprobar(Math.max.apply(null, cono.map((p) => Math.hypot(p.x - g.x, p.y - g.y))) <= TN.config.alcanceVision + 0.01,
    'el polígono del cono no supera el alcance');
  comprobar(cono.every((p) => TN.mapa.hayLineaDeVista(g.x, g.y, p.x, p.y)), 'el polígono del cono no atraviesa paredes');
}

function simular(TN, segundos, semilla) {
  console.log('\n[simulación] ' + segundos + ' s de juego con un jugador-bot (semilla ' + semilla + ')');
  const r = azar(semilla);
  const libres = [];
  for (let y = 0; y < TN.mapa.alto; y++) for (let x = 0; x < TN.mapa.ancho; x++) {
    if (TN.mapa.esCaminable(x, y) && TN.mapa.celda(x, y) !== 'S') libres.push({ x: x + 0.5, y: y + 0.5 });
  }
  const vistas = {};
  let enPared = 0, partidas = 1, capturas = 0, maxSinAvanzarPatrulla = 0, despuesDeBuscar = 0, retomoRuta = 0;
  let jugador, g, objetivo, camino, quieto, tiempoQuieto;

  function nuevaPartida() {
    TN.reloj = 0;
    jugador = new TN.Jugador(TN.mapa.inicioJugador.x, TN.mapa.inicioJugador.y);
    g = new TN.Guardia(jugador);
    camino = []; quieto = false; tiempoQuieto = 0;
  }
  nuevaPartida();

  const dt = 1 / 60;
  let tiempoEnPatrulla = 0, indiceAnterior = -1, esperandoRetomar = false;
  for (let t = 0; t < segundos; t += dt) {
    // --- el bot: elige destinos al azar; a veces se queda quieto; a veces huye ---
    if (quieto) {
      tiempoQuieto -= dt;
      if (tiempoQuieto <= 0) quieto = false;
    } else if (camino.length === 0) {
      if (r() < 0.25) { quieto = true; tiempoQuieto = 0.5 + r() * 2.5; }
      objetivo = libres[Math.floor(r() * libres.length)];
      camino = TN.buscarCamino(jugador.x, jugador.y, objetivo.x, objetivo.y);
    }
    let dir = { x: 0, y: 0 };
    if (!quieto && camino.length > 0) {
      const p = camino[0];
      const dx = p.x - jugador.x, dy = p.y - jugador.y;
      if (Math.hypot(dx, dy) < 0.15) camino.shift();
      else dir = { x: Math.abs(dx) > 0.05 ? Math.sign(dx) : 0, y: Math.abs(dy) > 0.05 ? Math.sign(dy) : 0 };
    }
    TN.reloj += dt;
    jugador.actualizar(dt, dir);
    const antes = g.maquina.registro.length;
    g.actualizar(dt);

    // --- comprobaciones ---
    if (!TN.mapa.esCaminable(Math.floor(g.x), Math.floor(g.y))) enPared++;
    if (g.maquina.registro.length > antes) {
      const e = g.maquina.registro[g.maquina.registro.length - 1];
      vistas[e.de + ' -> ' + e.a + ' (' + e.etiqueta + ')'] = true;
      if (e.de === 'Buscar' && e.a === 'Patrullar') { despuesDeBuscar++; esperandoRetomar = true; }
    }
    if (g.maquina.estadoActual === 'Patrullar') {
      if (g.indicePatrulla !== indiceAnterior) {
        if (esperandoRetomar && indiceAnterior !== -1) { retomoRuta++; esperandoRetomar = false; }
        indiceAnterior = g.indicePatrulla; tiempoEnPatrulla = 0;
      }
      tiempoEnPatrulla += dt;
      maxSinAvanzarPatrulla = Math.max(maxSinAvanzarPatrulla, tiempoEnPatrulla);
    } else {
      if (esperandoRetomar && g.maquina.estadoActual !== 'Buscar') { retomoRuta++; esperandoRetomar = false; }
      tiempoEnPatrulla = 0;
    }
    if (g.atrapoAlJugador || TN.mapa.esSalida(jugador.x, jugador.y)) {
      if (g.atrapoAlJugador) capturas++;
      if (esperandoRetomar) { retomoRuta++; esperandoRetomar = false; }  // la partida terminó antes
      partidas++; nuevaPartida(); indiceAnterior = -1;
    }
  }

  const esperadas = [
    'Patrullar -> Sospechar (ve algo a lo lejos)', 'Sospechar -> Perseguir (confirma al jugador)',
    'Sospechar -> Patrullar (falsa alarma)', 'Perseguir -> Atacar (lo tiene al alcance)',
    'Perseguir -> Buscar (lo pierde de vista)', 'Atacar -> Perseguir (el jugador se aleja)',
    'Buscar -> Perseguir (lo vuelve a ver)', 'Buscar -> Patrullar (pasan N segundos sin verlo)'
  ];
  esperadas.forEach((e) => comprobar(vistas[e], 'ocurrió jugando: ' + e));
  comprobar(enPared === 0, 'el guardia nunca pisó una pared ni una vitrina (' + enPared + ' frames)');
  comprobar(maxSinAvanzarPatrulla < 20, 'patrullando nunca tardó más de 20 s entre puntos (máx ' + maxSinAvanzarPatrulla.toFixed(1) + ' s)');
  comprobar(despuesDeBuscar > 0 && retomoRuta + (esperandoRetomar ? 1 : 0) === despuesDeBuscar,
    'después de Buscar retoma su ruta (' + retomoRuta + ' de ' + despuesDeBuscar + ')');
  console.log('  info ' + partidas + ' partidas, ' + capturas + ' capturas');
  return vistas;
}

const TN = cargarJuego('index.html');
esconderseDetrasDeUnaPared(TN);
simular(TN, 900, 7);
// Un poco de la versión con el reto: también comprueba que nunca pisa paredes.
console.log('\n[solución] Guardia investigando monedas lanzadas al azar');
const TS = cargarJuego('index-solucion.html');
{
  const r = azar(3);
  const jugador = new TS.Jugador(-50, -50);   // fuera del mapa: que no lo vea
  const g = new TS.Guardia(jugador);
  let enPared = 0, investigaciones = 0;
  for (let t = 0; t < 300; t += 1 / 60) {
    if (r() < 0.004) g.sensores.oir(1 + r() * 20, 1 + r() * 16);
    if (g.sensores.ruido && !TS.mapa.esCaminable(Math.floor(g.sensores.ruido.x), Math.floor(g.sensores.ruido.y))) g.sensores.ruido = null;
    const antes = g.maquina.registro.length;
    TS.reloj += 1 / 60;
    g.actualizar(1 / 60);
    if (g.maquina.registro.length > antes && g.maquina.estadoActual === 'InvestigarRuido') investigaciones++;
    if (!TS.mapa.esCaminable(Math.floor(g.x), Math.floor(g.y))) enPared++;
  }
  comprobar(investigaciones > 3, 'investigó ' + investigaciones + ' ruidos');
  comprobar(enPared === 0, 'nunca pisó una pared investigando');
}

console.log('\n' + aciertos + ' comprobaciones correctas, ' + fallos + ' fallidas.');
process.exit(fallos === 0 ? 0 : 1);
