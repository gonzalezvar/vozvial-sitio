// Graba los videos explicativos en public/video (uno por página) con el Chrome instalado.
// No usa dependencias: habla con Chrome por el protocolo de depuración (CDP).
// Uso: node scripts/grabar-videos.mjs [id ...]
// Variable CHROME: ruta del navegador si no es google-chrome.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join, resolve, sep } from 'node:path';

const RAIZ = resolve(import.meta.dirname, '..');
const SALIDA = join(RAIZ, 'public', 'video');
const guiones = JSON.parse(readFileSync(join(RAIZ, 'src/videos/guiones.json'), 'utf8'));
// --muestras <carpeta>: en vez de grabar, guarda un cuadro por escena para revisarlo.
const argumentos = process.argv.slice(2);
const posMuestras = argumentos.indexOf('--muestras');
const carpetaMuestras = posMuestras >= 0 ? resolve(argumentos.splice(posMuestras, 2)[1]) : null;
const pedidos = argumentos;
const ids = pedidos.length ? pedidos : guiones.map((g) => g.id);
const LIMITE_VIDEO = 3 * 1024 * 1024;

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.webm': 'video/webm',
};

// Servidor local mínimo: la página del grabador, los guiones, las fuentes y las ilustraciones.
const servidor = createServer((pedido, respuesta) => {
  const ruta = join(RAIZ, decodeURIComponent(new URL(pedido.url, 'http://local').pathname));
  if (!ruta.startsWith(RAIZ + sep) || !existsSync(ruta)) {
    respuesta.writeHead(404).end();
    return;
  }
  respuesta.writeHead(200, { 'content-type': TIPOS[extname(ruta)] ?? 'application/octet-stream' });
  respuesta.end(readFileSync(ruta));
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const origen = `http://127.0.0.1:${servidor.address().port}`;

const perfil = mkdtempSync(join(tmpdir(), 'vozvial-chrome-'));
const chrome = spawn(
  process.env.CHROME ?? 'google-chrome',
  [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${perfil}`,
    '--no-first-run',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] },
);

async function cerrar() {
  servidor.close();
  if (chrome.exitCode === null) {
    const salida = new Promise((listo) => chrome.once('exit', listo));
    chrome.kill();
    await salida;
  }
  rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

try {
  const puertoDepuracion = await new Promise((listo, fallo) => {
    let texto = '';
    chrome.stderr.on('data', (dato) => {
      texto += dato;
      const encontrado = texto.match(/DevTools listening on ws:\/\/[^:]+:(\d+)\//);
      if (encontrado) listo(encontrado[1]);
    });
    chrome.on('exit', () => fallo(new Error(`Chrome se cerró antes de abrir la depuración:\n${texto}`)));
  });

  const destino = encodeURIComponent(`${origen}/herramientas/grabar-videos.html`);
  const pagina = await (await fetch(`http://127.0.0.1:${puertoDepuracion}/json/new?${destino}`, { method: 'PUT' })).json();
  const conexion = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise((listo, fallo) => {
    conexion.addEventListener('open', listo, { once: true });
    conexion.addEventListener('error', fallo, { once: true });
  });
  let siguiente = 0;
  const pendientes = new Map();
  conexion.addEventListener('message', (evento) => {
    const mensaje = JSON.parse(evento.data);
    const espera = pendientes.get(mensaje.id);
    if (!espera) return;
    pendientes.delete(mensaje.id);
    if (mensaje.error) espera.fallo(new Error(mensaje.error.message));
    else espera.listo(mensaje.result);
  });
  const enviar = (method, params = {}) =>
    new Promise((listo, fallo) => {
      const id = ++siguiente;
      pendientes.set(id, { listo, fallo });
      conexion.send(JSON.stringify({ id, method, params }));
    });
  const evaluar = async (expresion) => {
    const r = await enviar('Runtime.evaluate', { expression: expresion, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const traer = async (clave, largo) => {
    let texto = '';
    for (let desde = 0; desde < largo; desde += 1_000_000) texto += await evaluar(`trozo(${JSON.stringify(clave)}, ${desde}, 1000000)`);
    return Buffer.from(texto, 'base64');
  };

  // La página tarda un momento en existir; luego hay que esperar fuentes e imágenes.
  for (let intento = 0; ; intento++) {
    try {
      if (await evaluar('window.listo')) break;
    } catch (error) {
      if (intento > 50) throw error;
    }
    await new Promise((listo) => setTimeout(listo, 200));
  }

  if (carpetaMuestras) {
    mkdirSync(carpetaMuestras, { recursive: true });
    for (const id of ids) {
      const guion = guiones.find((g) => g.id === id);
      let inicio = 0;
      for (const [i, escena] of guion.escenas.entries()) {
        const largo = await evaluar(`cuadro(${JSON.stringify(id)}, ${inicio + escena.duracion - 0.3})`);
        writeFileSync(join(carpetaMuestras, `${id}-${i + 1}.png`), await traer('cuadro', largo));
        inicio += escena.duracion;
      }
    }
    console.log(`Muestras en ${carpetaMuestras}`);
    process.exitCode = 0;
  }

  mkdirSync(SALIDA, { recursive: true });
  const resumen = [];
  for (const id of carpetaMuestras ? [] : ids) {
    const guion = guiones.find((g) => g.id === id);
    if (!guion) throw new Error(`No hay guion "${id}"`);
    const info = await evaluar(`grabar(${JSON.stringify(id)})`);
    const video = agregarDuracion(await traer('video', info.largo.video), info.duracion + 0.25);
    if (video.length > LIMITE_VIDEO) throw new Error(`${id}.webm pesa ${video.length} bytes: supera los 3 MB`);
    writeFileSync(join(SALIDA, `${id}.webm`), video);
    writeFileSync(join(SALIDA, `${id}.png`), await traer('poster', info.largo.poster));
    writeFileSync(join(SALIDA, `${id}.vtt`), subtitulos(guion));
    const duracionLeida = await evaluar(`duracionDe(${JSON.stringify(`/public/video/${id}.webm`)})`);
    if (!Number.isFinite(duracionLeida)) throw new Error(`${id}.webm no trae su duración`);
    resumen.push({ id, codec: info.tipo, segundos: Number(duracionLeida.toFixed(1)), kb: Math.round(video.length / 1024) });
  }
  if (resumen.length) console.table(resumen);
} finally {
  await cerrar();
}

// Misma regla que fraseEscena() en src/videos/guiones.ts; una prueba compara los .vtt con esa función.
function fraseEscena(escena) {
  const titulo = /[.!?:]$/.test(escena.titulo) ? escena.titulo : `${escena.titulo}.`;
  return `${titulo} ${escena.texto}`;
}

function marcaDeTiempo(segundos) {
  const ms = Math.round(segundos * 1000);
  const dos = (n) => String(n).padStart(2, '0');
  return `${dos(Math.floor(ms / 3_600_000))}:${dos(Math.floor(ms / 60_000) % 60)}:${dos(Math.floor(ms / 1000) % 60)}.${String(ms % 1000).padStart(3, '0')}`;
}

function subtitulos(guion) {
  let inicio = 0;
  const bloques = guion.escenas.map((escena, i) => {
    const bloque = `${i + 1}\n${marcaDeTiempo(inicio)} --> ${marcaDeTiempo(inicio + escena.duracion)}\n${fraseEscena(escena)}`;
    inicio += escena.duracion;
    return bloque;
  });
  return `WEBVTT\n\n${bloques.join('\n\n')}\n`;
}

// Chrome escribe el WebM mientras graba y no sabe cuánto va a durar, así que no
// guarda la duración. Sin ella el reproductor no muestra el total ni deja
// adelantar. Se agrega el elemento Duration dentro de Segment > Info.
function agregarDuracion(buf, segundos) {
  const tamano = (pos) => {
    const primero = buf[pos];
    let largo = 1;
    while (largo <= 8 && !(primero & (0x80 >> (largo - 1)))) largo++;
    let valor = primero & (0xff >> largo);
    for (let i = 1; i < largo; i++) valor = valor * 256 + buf[pos + i];
    return { largo, valor, desconocido: valor === 2 ** (7 * largo) - 1 };
  };
  const elemento = (pos) => {
    const largoId = tamano(pos).largo;
    const t = tamano(pos + largoId);
    return { id: buf.readUIntBE(pos, largoId), inicio: pos, largoId, tamano: t, datos: pos + largoId + t.largo };
  };

  const ebml = elemento(0);
  if (ebml.id !== 0x1a45dfa3) throw new Error('No es un archivo WebM');
  const segmento = elemento(ebml.datos + ebml.tamano.valor);
  if (segmento.id !== 0x18538067) throw new Error('WebM sin Segment');
  for (let pos = segmento.datos; pos < buf.length; ) {
    const hijo = elemento(pos);
    // Con SeekHead habría que corregir posiciones; Chrome no lo escribe.
    if (hijo.id === 0x114d9b74) throw new Error('El WebM trae SeekHead: no se sabe agregar la duración');
    if (hijo.id !== 0x1549a966) {
      pos = hijo.datos + hijo.tamano.valor;
      continue;
    }
    const finInfo = hijo.datos + hijo.tamano.valor;
    let escala = 1_000_000;
    for (let q = hijo.datos; q < finInfo; ) {
      const dato = elemento(q);
      if (dato.id === 0x4489) return buf;
      if (dato.id === 0x2ad7b1) escala = buf.readUIntBE(dato.datos, dato.tamano.valor);
      q = dato.datos + dato.tamano.valor;
    }
    const duracion = Buffer.alloc(11);
    duracion.writeUInt16BE(0x4489, 0);
    duracion[2] = 0x88;
    duracion.writeDoubleBE((segundos * 1e9) / escala, 3);
    const datosInfo = Buffer.concat([buf.subarray(hijo.datos, finInfo), duracion]);
    const nuevoTamano = Buffer.alloc(8);
    nuevoTamano[0] = 0x01;
    nuevoTamano.writeUIntBE(datosInfo.length, 2, 6);
    const info = Buffer.concat([buf.subarray(hijo.inicio, hijo.inicio + hijo.largoId), nuevoTamano, datosInfo]);
    let cabecera = buf.subarray(0, hijo.inicio);
    if (!segmento.tamano.desconocido) {
      const tamanoSegmento = Buffer.alloc(8);
      tamanoSegmento[0] = 0x01;
      tamanoSegmento.writeUIntBE(segmento.tamano.valor + info.length - (finInfo - hijo.inicio), 2, 6);
      cabecera = Buffer.concat([
        buf.subarray(0, segmento.inicio + segmento.largoId),
        tamanoSegmento,
        buf.subarray(segmento.datos, hijo.inicio),
      ]);
    }
    return Buffer.concat([cabecera, info, buf.subarray(finInfo)]);
  }
  throw new Error('WebM sin Segment > Info');
}
