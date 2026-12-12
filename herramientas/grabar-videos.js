// Dibuja y graba los videos explicativos de VozVial en un lienzo (canvas + MediaRecorder).
// Lo carga scripts/grabar-videos.mjs en el Chrome instalado. Usa la paleta y las fuentes del sitio.

const ANCHO = 960;
const ALTO = 540;
const FPS = 30;
const BITS_POR_SEGUNDO = 450_000;

const C = {
  tinta: '#11151C',
  tinta2: '#232A35',
  gris: '#4A5565',
  grisClaro: '#9AA4B2',
  linea: '#D3D9E2',
  fondo: '#F1F3F6',
  blanco: '#FFFFFF',
  apagado: '#E3E7ED',
  amarillo: '#FFC61A',
  amarilloSuave: '#FFF3C4',
  rojo: '#D42A2A',
  rojoTexto: '#A81C1C',
  rojoSuave: '#FCE5E5',
  azul: '#1B5FD1',
  azulSuave: '#E4EDFC',
};

// Nombre de cada página tal como aparece en el menú del sitio.
const PAGINAS = {
  inicio: 'Inicio',
  'me-pararon': 'Me pararon',
  derechos: 'Tus derechos',
  comparendos: 'Comparendos y plazos',
  preguntar: 'Preguntar',
  'mis-casos': 'Mis casos',
  ajustes: 'Ajustes',
  'como-lo-hice': 'Cómo lo hice',
};

const fuente = (peso, tamano, mono = false) => `${peso} ${tamano}px ${mono ? '"Overpass Mono"' : 'Overpass'}`;
const suave = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) ** 3);

let guiones = [];
const imagenes = new Map();

async function cargar() {
  const fuentes = [
    ['Overpass', '/node_modules/@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2'],
    ['Overpass Mono', '/node_modules/@fontsource-variable/overpass-mono/files/overpass-mono-latin-wght-normal.woff2'],
  ];
  for (const [familia, url] of fuentes) {
    document.fonts.add(await new FontFace(familia, `url(${url})`, { weight: '100 900' }).load());
  }
  guiones = await (await fetch('/src/videos/guiones.json')).json();
  const rutas = new Set([...guiones.map((g) => g.imagen), '/img/icono.svg']);
  await Promise.all([...rutas].map(cargarImagen));
}

// Las ilustraciones SVG solo traen viewBox: la proporción se lee de ahí.
async function cargarImagen(ruta) {
  const url = `/public${ruta}`;
  let proporcion = null;
  if (ruta.endsWith('.svg')) {
    const caja = (await (await fetch(url)).text()).match(/viewBox="([\d.\s-]+)"/);
    if (!caja) throw new Error(`${ruta} no tiene viewBox`);
    const [, , ancho, alto] = caja[1].trim().split(/\s+/).map(Number);
    proporcion = ancho / alto;
  }
  const img = new Image();
  img.src = url;
  await img.decode();
  imagenes.set(ruta, { img, proporcion: proporcion ?? img.naturalWidth / img.naturalHeight });
}

function partirLineas(ctx, texto, anchoMaximo) {
  const lineas = [];
  let linea = '';
  for (const palabra of texto.split(' ')) {
    const prueba = linea ? `${linea} ${palabra}` : palabra;
    if (linea && ctx.measureText(prueba).width > anchoMaximo) {
      lineas.push(linea);
      linea = palabra;
    } else {
      linea = prueba;
    }
  }
  if (linea) lineas.push(linea);
  return lineas;
}

/** Escribe un texto en varias líneas y devuelve la altura donde terminó. */
function parrafo(ctx, texto, x, y, anchoMaximo, altoLinea) {
  const lineas = partirLineas(ctx, texto, anchoMaximo);
  lineas.forEach((linea, i) => ctx.fillText(linea, x, y + i * altoLinea));
  return y + lineas.length * altoLinea;
}

function rombo(ctx, cx, cy, lado, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-lado / 2, -lado / 2, lado, lado, lado * 0.16);
  ctx.fill();
  ctx.restore();
}

function imagenEnCaja(ctx, ruta, x, y, ancho, alto) {
  const { img, proporcion } = imagenes.get(ruta);
  let w = ancho;
  let h = w / proporcion;
  if (h > alto) {
    h = alto;
    w = h * proporcion;
  }
  ctx.drawImage(img, x + (ancho - w) / 2, y + (alto - h) / 2, w, h);
}

function barraSuperior(ctx, guion) {
  ctx.fillStyle = C.tinta;
  ctx.fillRect(0, 0, ANCHO, 64);
  imagenEnCaja(ctx, '/img/icono.svg', 28, 14, 36, 36);
  ctx.fillStyle = C.blanco;
  ctx.font = fuente(800, 24);
  ctx.textAlign = 'left';
  ctx.fillText('VozVial', 76, 41);
  ctx.fillStyle = C.grisClaro;
  ctx.font = fuente(600, 20);
  ctx.textAlign = 'right';
  ctx.fillText(PAGINAS[guion.id], ANCHO - 32, 40);
  ctx.textAlign = 'left';
}

/** Línea de carril discontinua: el tramo amarillo es lo que lleva el video. */
function carril(ctx, avance) {
  const y = 500;
  const inicio = 40;
  const fin = ANCHO - 40;
  const limite = inicio + (fin - inicio) * Math.min(1, Math.max(0, avance));
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (let x = inicio; x < fin; x += 52) {
    const hasta = Math.min(x + 36, fin);
    ctx.strokeStyle = C.linea;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(hasta, y);
    ctx.stroke();
    if (x < limite) {
      ctx.strokeStyle = C.amarillo;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(Math.min(hasta, limite), y);
      ctx.stroke();
    }
  }
}

function tarjetaIzquierda(ctx, guion, escena, local) {
  ctx.fillStyle = C.blanco;
  ctx.beginPath();
  ctx.roundRect(40, 92, 380, 360, 24);
  ctx.fill();
  if (escena.tipo === 'letra') {
    tamanosDeLetra(ctx, local);
    return;
  }
  const flotar = Math.sin(local * 1.6) * 4;
  imagenEnCaja(ctx, guion.imagen, 64, 116 + flotar, 332, 312);
}

/** Los tres tamaños de letra de Ajustes; se resalta uno a la vez. */
function tamanosDeLetra(ctx, local) {
  const opciones = [
    ['Normal', 34],
    ['Grande', 46],
    ['Muy grande', 60],
  ];
  const activa = Math.min(2, Math.floor(local / 1.6));
  opciones.forEach(([nombre, tamano], i) => {
    const y = 120 + i * 108;
    const elegida = i === activa;
    ctx.fillStyle = elegida ? C.amarilloSuave : C.fondo;
    ctx.strokeStyle = elegida ? C.tinta : C.linea;
    ctx.lineWidth = elegida ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(64, y, 332, 92, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = C.tinta;
    ctx.font = fuente(800, tamano);
    ctx.fillText('Aa', 88, y + 46 + tamano * 0.36);
    ctx.font = fuente(600, 22);
    ctx.fillText(nombre, 220, y + 54);
  });
}

function numeroDePaso(guion, indice) {
  const pasos = guion.escenas.filter((e) => e.tipo === 'paso' || e.tipo === 'letra');
  return { numero: pasos.indexOf(guion.escenas[indice]) + 1, total: pasos.length };
}

function escenaPaso(ctx, guion, escena, indice, entrada) {
  const { numero, total } = numeroDePaso(guion, indice);
  ctx.save();
  ctx.globalAlpha = entrada;
  ctx.translate((1 - entrada) * 40, 0);
  rombo(ctx, 492, 140, 44, C.amarillo);
  ctx.fillStyle = C.tinta;
  ctx.font = fuente(700, 26, true);
  ctx.textAlign = 'center';
  ctx.fillText(String(numero), 492, 149);
  ctx.textAlign = 'left';
  ctx.fillStyle = C.gris;
  ctx.font = fuente(600, 20);
  ctx.fillText(`Paso ${numero} de ${total}`, 540, 147);
  ctx.fillStyle = C.tinta;
  ctx.font = fuente(800, 34);
  const fin = parrafo(ctx, escena.titulo, 462, 222, 450, 42);
  ctx.fillStyle = C.tinta2;
  ctx.font = fuente(400, 26);
  parrafo(ctx, escena.texto, 462, fin + 20, 450, 36);
  ctx.restore();
}

function escenaPortada(ctx, escena, entrada) {
  ctx.save();
  ctx.globalAlpha = entrada;
  ctx.translate((1 - entrada) * 40, 0);
  ctx.fillStyle = C.tinta;
  ctx.font = fuente(700, 18);
  ctx.fillStyle = C.amarillo;
  ctx.beginPath();
  ctx.roundRect(462, 130, 92, 34, 17);
  ctx.fill();
  ctx.fillStyle = C.tinta;
  ctx.fillText('VIDEO', 478, 154);
  ctx.font = fuente(800, 44);
  const fin = parrafo(ctx, escena.titulo, 462, 230, 450, 52);
  ctx.fillStyle = C.gris;
  ctx.font = fuente(400, 28);
  parrafo(ctx, escena.texto, 462, fin + 18, 450, 38);
  ctx.restore();
}

function escenaCierre(ctx, escena, entrada) {
  ctx.save();
  ctx.globalAlpha = entrada;
  ctx.translate((1 - entrada) * 40, 0);
  ctx.fillStyle = C.azulSuave;
  ctx.beginPath();
  ctx.roundRect(462, 140, 458, 250, 20);
  ctx.fill();
  ctx.fillStyle = C.azul;
  ctx.fillRect(462, 160, 8, 210);
  ctx.fillStyle = C.tinta;
  ctx.font = fuente(800, 32);
  const fin = parrafo(ctx, escena.titulo, 496, 206, 400, 40);
  ctx.fillStyle = C.tinta2;
  ctx.font = fuente(400, 26);
  parrafo(ctx, escena.texto, 496, fin + 16, 400, 36);
  ctx.restore();
}

// Calendario de julio de 2026 para el ejemplo de /comparendos: tres semanas, de lunes a domingo.
const PRIMER_DIA = 6;
const COMPARENDO = 10;
const CUENTAN = [14, 15, 16, 17, 21];
const FESTIVOS = { 13: 3, 20: 5 };
const FIN_DE_SEMANA = { 11: 2, 12: 2, 18: 5, 19: 5 };

function estadoDia(dia, fase, local) {
  if (dia === COMPARENDO && fase >= 1) return { tipo: 'comparendo', desde: 1 };
  if (FESTIVOS[dia] && fase >= FESTIVOS[dia]) return { tipo: 'festivo', desde: FESTIVOS[dia] };
  if (FIN_DE_SEMANA[dia] && fase >= FIN_DE_SEMANA[dia]) return { tipo: 'no-cuenta', desde: FIN_DE_SEMANA[dia] };
  const orden = CUENTAN.indexOf(dia);
  if (orden >= 0 && orden < 4 && fase >= 4) {
    // En la fase 4 los cuatro días se van sumando uno a uno.
    if (fase === 4 && local < 0.5 + orden * 0.8) return null;
    return { tipo: 'cuenta', numero: orden + 1, desde: 4, retraso: 0.5 + orden * 0.8 };
  }
  if (dia === 21 && fase >= 6) return { tipo: 'limite', numero: 5, desde: 6 };
  return null;
}

function escenaCalendario(ctx, escena, local, entrada) {
  const x0 = 32;
  const y0 = 150;
  const ancho = 80;
  const alto = 92;
  const hueco = 6;
  ctx.fillStyle = C.tinta;
  ctx.font = fuente(800, 26);
  ctx.fillText('Julio de 2026', x0, 112);
  ctx.font = fuente(700, 18);
  ctx.fillStyle = C.gris;
  ctx.textAlign = 'center';
  ['L', 'M', 'M', 'J', 'V', 'S', 'D'].forEach((letra, c) => ctx.fillText(letra, x0 + c * (ancho + hueco) + ancho / 2, y0 - 10));
  ctx.textAlign = 'left';

  for (let fila = 0; fila < 3; fila++) {
    for (let col = 0; col < 7; col++) {
      const dia = PRIMER_DIA + fila * 7 + col;
      const x = x0 + col * (ancho + hueco);
      const y = y0 + fila * (alto + hueco);
      const estado = estadoDia(dia, escena.fase, local);
      const nuevo = estado && estado.desde === escena.fase;
      const aparicion = nuevo ? suave((local - (estado.retraso ?? 0)) / 0.5) : 1;
      const fuera = dia < COMPARENDO || dia > 21;

      ctx.save();
      ctx.globalAlpha = fuera ? 0.45 : 1;
      ctx.fillStyle = C.blanco;
      ctx.strokeStyle = C.linea;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, ancho, alto, 12);
      ctx.fill();
      ctx.stroke();
      if (estado) {
        ctx.globalAlpha = aparicion;
        const relleno = { comparendo: C.rojoSuave, festivo: C.apagado, 'no-cuenta': C.apagado, cuenta: C.amarilloSuave, limite: C.amarillo }[estado.tipo];
        ctx.fillStyle = relleno;
        ctx.strokeStyle = estado.tipo === 'comparendo' ? C.rojo : estado.tipo === 'limite' ? C.tinta : C.linea;
        ctx.lineWidth = estado.tipo === 'comparendo' || estado.tipo === 'limite' ? 3 : 2;
        ctx.beginPath();
        ctx.roundRect(x, y, ancho, alto, 12);
        ctx.fill();
        ctx.stroke();
        if (estado.tipo === 'festivo' || estado.tipo === 'no-cuenta') {
          // En los festivos la raya termina antes, para no tapar la palabra «Festivo».
          const abajo = estado.tipo === 'festivo' ? y + alto - 30 : y + alto - 12;
          ctx.strokeStyle = C.gris;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(x + 12, abajo);
          ctx.lineTo(x + ancho - 12, y + 12);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = fuera ? 0.45 : 1;
      ctx.fillStyle = C.tinta;
      ctx.font = fuente(700, 24, true);
      ctx.fillText(String(dia), x + 10, y + 32);
      if (estado) {
        ctx.globalAlpha = aparicion;
        const rotulo = { comparendo: 'Comparendo', festivo: 'Festivo', 'no-cuenta': '', cuenta: '', limite: 'Límite' }[estado.tipo];
        if (rotulo) {
          ctx.fillStyle = estado.tipo === 'comparendo' ? C.rojoTexto : C.tinta;
          ctx.font = fuente(700, estado.tipo === 'comparendo' ? 12 : 14);
          ctx.fillText(rotulo, x + 6, y + alto - 11);
        }
        if (estado.numero) {
          const cx = x + ancho - 24;
          const cy = y + (estado.tipo === 'limite' ? 32 : alto - 26);
          rombo(ctx, cx, cy, 26, estado.tipo === 'limite' ? C.blanco : C.amarillo);
          ctx.fillStyle = C.tinta;
          ctx.font = fuente(700, 18, true);
          ctx.textAlign = 'center';
          ctx.fillText(String(estado.numero), cx, cy + 6);
          ctx.textAlign = 'left';
        }
      }
      ctx.restore();
    }
  }

  // Texto de la fase a la derecha del calendario.
  const xt = 652;
  ctx.save();
  ctx.globalAlpha = entrada;
  ctx.translate((1 - entrada) * 30, 0);
  ctx.fillStyle = C.gris;
  ctx.font = fuente(600, 20);
  ctx.fillText(`Paso ${escena.fase} de 6`, xt, 160);
  ctx.fillStyle = C.tinta;
  ctx.font = fuente(800, 30);
  const fin = parrafo(ctx, escena.titulo, xt, 204, 276, 38);
  ctx.fillStyle = C.tinta2;
  ctx.font = fuente(400, 25);
  parrafo(ctx, escena.texto, xt, fin + 14, 276, 34);
  ctx.restore();
}

function escenaEn(guion, t) {
  let inicio = 0;
  for (let i = 0; i < guion.escenas.length; i++) {
    const escena = guion.escenas[i];
    if (t < inicio + escena.duracion || i === guion.escenas.length - 1) return { escena, indice: i, local: t - inicio };
    inicio += escena.duracion;
  }
  throw new Error('Guion sin escenas');
}

function dibujar(ctx, guion, t) {
  const total = guion.escenas.reduce((suma, e) => suma + e.duracion, 0);
  const { escena, indice, local } = escenaEn(guion, t);
  const entrada = suave(local / 0.6);
  ctx.fillStyle = C.fondo;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  barraSuperior(ctx, guion);
  if (escena.tipo === 'calendario') {
    escenaCalendario(ctx, escena, local, entrada);
  } else {
    tarjetaIzquierda(ctx, guion, escena, local);
    if (escena.tipo === 'portada') escenaPortada(ctx, escena, entrada);
    else if (escena.tipo === 'cierre') escenaCierre(ctx, escena, entrada);
    else escenaPaso(ctx, guion, escena, indice, entrada);
  }
  carril(ctx, t / total);
}

function aBase64(blob) {
  return new Promise((listo, fallo) => {
    const lector = new FileReader();
    lector.onload = () => listo(String(lector.result).split(',')[1]);
    lector.onerror = () => fallo(lector.error);
    lector.readAsDataURL(blob);
  });
}

let resultado = null;

window.grabar = async (id) => {
  const guion = guiones.find((g) => g.id === id);
  if (!guion) throw new Error(`No hay guion "${id}"`);
  const total = guion.escenas.reduce((suma, e) => suma + e.duracion, 0);
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  document.body.append(lienzo);
  const ctx = lienzo.getContext('2d');
  dibujar(ctx, guion, 0);

  const tipo = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
  const grabadora = new MediaRecorder(lienzo.captureStream(FPS), { mimeType: tipo, videoBitsPerSecond: BITS_POR_SEGUNDO });
  const partes = [];
  grabadora.ondataavailable = (evento) => evento.data.size && partes.push(evento.data);
  const detenida = new Promise((listo) => (grabadora.onstop = listo));
  grabadora.start(1000);
  const t0 = performance.now();
  await new Promise((listo) => {
    const cuadro = () => {
      const t = (performance.now() - t0) / 1000;
      dibujar(ctx, guion, Math.min(t, total));
      if (t >= total + 0.25) listo();
      else requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  });
  grabadora.stop();
  await detenida;
  const video = new Blob(partes, { type: 'video/webm' });

  // Póster: la portada ya armada, para que el reproductor no se vea vacío antes de tocar «Reproducir».
  dibujar(ctx, guion, 1.5);
  const poster = await new Promise((listo) => lienzo.toBlob(listo, 'image/png'));
  lienzo.remove();

  resultado = { video: await aBase64(video), poster: await aBase64(poster) };
  return { tipo, duracion: total, bytesVideo: video.size, bytesPoster: poster.size, largo: { video: resultado.video.length, poster: resultado.poster.length } };
};

/** Un cuadro del video en el segundo t, como PNG en base64 (para revisar textos sin grabar). */
window.cuadro = async (id, t) => {
  const guion = guiones.find((g) => g.id === id);
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  dibujar(lienzo.getContext('2d'), guion, t);
  const png = await new Promise((listo) => lienzo.toBlob(listo, 'image/png'));
  resultado = { ...resultado, cuadro: await aBase64(png) };
  return resultado.cuadro.length;
};

/** Trozo de un resultado en base64, para pasarlo a Node sin un mensaje gigante. */
window.trozo = (clave, desde, largo) => resultado[clave].slice(desde, desde + largo);

/** Duración que ve un reproductor al cargar el archivo (comprueba que el WebM la trae). */
window.duracionDe = (url) =>
  new Promise((listo, fallo) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => listo(video.duration);
    video.onerror = () => fallo(new Error(`No se pudo leer ${url}`));
    video.src = url;
  });

window.listo = cargar().then(() => true);
