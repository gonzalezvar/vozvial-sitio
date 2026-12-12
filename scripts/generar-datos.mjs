// Genera src/datos/*.json a partir de la base normativa verificada de VozVial.
// Uso: node scripts/generar-datos.mjs <carpeta data de la app> src/datos
import { readFileSync, writeFileSync } from 'node:fs';

const [, , base, salida] = process.argv;
if (!base || !salida) {
  console.error('Uso: node scripts/generar-datos.mjs <carpeta data de la app> <carpeta de salida>');
  process.exit(1);
}
const leer = (ruta) => JSON.parse(readFileSync(`${base}/${ruta}`, 'utf8'));

// Preguntas que no entran al sitio: dan valores de multas (se remite a SIMIT)
// o son demasiado largas para el público del sitio.
// Correcciones de redacción del sitio sobre los textos que redactó el equipo
// (preguntas, respuestas, títulos y descripciones sencillas). Las citas
// literales de las normas no se tocan.
const PREGUNTA_CORREGIDA = { 'PV-026': '¿Qué pasa si acepto la multa, pero no la pago a tiempo?' };
const corregirRespuesta = (texto) =>
  texto
    .replace('Registra tu comparendo en la app', 'Registra tu comparendo en Mis casos')
    .replace(/vídeo/g, 'video')
    .replace(/\b([Pp])or ejemplo (?=[^,:])/g, '$1or ejemplo, ')
    .replace(/\(([A-G])\.(\d{1,2})\)/g, (_, letra, numero) => `(${letra}${numero.padStart(2, '0')})`)
    .replace('por correo y/o correo electrónico', 'por correo, por correo electrónico o por ambos medios')
    .replace('de ocurrida la presunta infracción el proceso sigue', 'de ocurrida la presunta infracción, el proceso sigue')
    // Incidencia #3: el número entre paréntesis obliga a releer. La cita literal del art. 161 no cambia.
    .replace(/caduca al año \(1\)/g, 'caduca después de un año');
const TITULO_CORREGIDO = {
  'L1843-2017-art1': 'Objeto: qué son los sistemas de fotodetección',
  'L1843-2017-art7': 'Parágrafo 2.º del art. 136 de la Ley 769: plazos de descuento si no hubo notificación',
};
const SENCILLA_CORREGIDA = {
  // La descripción anterior decía lo contrario de la ley ("no ir por el carril derecho").
  G05: 'En un vehículo eléctrico liviano de uso personal, ir por un carril distinto al derecho sin necesidad, ir en contravía o por carriles exclusivos del transporte público.',
  C29: 'Manejar a una velocidad superior a la máxima permitida.',
  B19: 'Cargar o descargar el vehículo en sitios u horas prohibidos.',
  B20: 'Llevar carne, pescado o alimentos que se dañan fácilmente en vehículos sin las condiciones que fija el Ministerio de Transporte.',
  D06: 'Adelantar en berma, túnel, puente, curva, paso a nivel o cruce no regulado, cerca de la cima de una subida o donde una señal lo prohíba.',
};
// "el código" se refiere al Código de Tránsito; con mayúscula no se confunde con el código de la infracción.
const corregirSencilla = (texto) => texto.replace(/\b(el|del) código\b/g, '$1 Código').replace(/ciclo-infraestructura/g, 'cicloinfraestructura');

const EXCLUIDAS = new Set(['PV-033', 'PV-034', 'PV-035', 'PV-036', 'PV-037', 'PV-038', 'PV-039', 'PV-046', 'PV-047', 'PV-048', 'PV-049']);
const ARCHIVOS = ['ley-769-2002.json', 'ley-769-2002-art131.json', 'ley-1843-2017.json', 'ley-1801-2016.json', 'ley-51-1983.json', 'ley-1581-2012.json'];
const NORMA_POR_PREFIJO = {
  L769: 'Ley 769 de 2002',
  L1843: 'Ley 1843 de 2017',
  L1801: 'Ley 1801 de 2016',
  L1581: 'Ley 1581 de 2012',
  L51: 'Ley 51 de 1983',
  L2578: 'Ley 2578 de 2026',
};

// Solo entran las entradas marcadas como verificadas en la base.
const verificadas = {};
for (const archivo of ARCHIVOS) {
  for (const entrada of leer(`normativa/${archivo}`).entradas) {
    if (entrada.verificado === true) verificadas[entrada.id] = entrada;
  }
}

const preguntas = leer('preguntas-verificadas.json')
  .preguntas.filter((p) => !EXCLUIDAS.has(p.id))
  .map((p) => ({
    id: p.id,
    pregunta: PREGUNTA_CORREGIDA[p.id] ?? p.pregunta,
    respuesta: corregirRespuesta(p.respuesta_sencilla),
    citas: p.citas,
    variantes: p.variantes,
    temas: p.temas,
  }));
preguntas.push({
  id: 'PV-VALOR',
  pregunta: '¿Cuánto vale mi multa?',
  respuesta:
    'El artículo 131 del Código de Tránsito agrupa las infracciones por letras, y de ese grupo depende el valor de la multa. VozVial no muestra valores en pesos, porque cambian. Consulta el valor exacto en SIMIT o en tu organismo de tránsito.',
  citas: ['L769-2002-art131'],
  variantes: [
    'cuanto vale la multa',
    'cuanto tengo que pagar por el comparendo',
    'cuanto cuesta el parte',
    'valor de la multa por pasarme el semaforo en rojo',
    'cuanto es la multa por no llevar la licencia',
    'cuanto cuesta la multa por el cinturon',
    'cuanto vale la multa por hablar por celular',
    'cuanto cobran por el comparendo',
  ],
  temas: ['valor', 'multa', 'pagar', 'simit'],
});

const citadas = new Set(preguntas.flatMap((p) => p.citas));
// Artículos que las páginas citan aunque ninguna pregunta los use.
for (const id of ['L769-2002-art2', 'L769-2002-art125', 'L769-2002-art129', 'L769-2002-art131', 'L769-2002-art135', 'L769-2002-art136', 'L769-2002-art138', 'L769-2002-art142', 'L769-2002-art159', 'L769-2002-art161', 'L1843-2017-art8', 'L1843-2017-art10', 'L1801-2016-art21', 'L51-1983-art1', 'L2578-2026-art6', 'L1581-2012-art8', 'L1581-2012-art9']) {
  citadas.add(id);
}

// La fuente oficial trae la palabra "la" escrita con i mayúscula ("Ia") en
// algunos artículos. Es un error de digitalización, no del texto de la ley:
// se corrige para que se lea bien y para que la voz lo pronuncie bien.
// También cierra con comilla tipográfica lo que la fuente abrió con una (“PARE").
const corregirGlifos = (texto) => texto.replace(/\bIa\b/g, 'la').replace(/“([^“”"]*)"/g, '“$1”');

// El Gestor Normativo de Función Pública, de donde se copió la Ley 51 de 1983,
// bloquea las visitas (error 403). El enlace lleva al mismo artículo en la
// Secretaría del Senado: es el art. 177 del Código Sustantivo del Trabajo,
// que la Ley 51 modificó. El texto literal sigue siendo el de Función Pública.
const ENLACE_ALTERNO = {
  'L51-1983-art1': {
    url: 'http://www.secretariasenado.gov.co/senado/basedoc/codigo_sustantivo_trabajo_pr006.html#177',
    fuenteTexto: 'Gestor Normativo de Función Pública',
  },
};

const normas = {};
for (const id of [...citadas].sort()) {
  const entrada = verificadas[id];
  if (!entrada) throw new Error(`Cita sin entrada verificada: ${id}`);
  normas[id] = {
    norma: NORMA_POR_PREFIJO[id.split('-')[0]],
    articulo: String(entrada.articulo),
    titulo: TITULO_CORREGIDO[id] ?? entrada.titulo,
    url: entrada.url_fuente,
    modificadoPor: entrada.modificado_por ?? [],
    // El art. 131 es muy largo: se consulta en la fuente y, por código, en el catálogo.
    literal: id === 'L769-2002-art131' ? null : corregirGlifos(entrada.texto_literal),
  };
  if (!normas[id].norma) throw new Error(`Norma sin nombre: ${id}`);
  Object.assign(normas[id], ENLACE_ALTERNO[id] ?? {});
}

const catalogo = leer('infracciones.json');
const infracciones = catalogo.infracciones
  .filter((i) => i.verificado === true)
  .map((i) => ({
    codigo: i.codigo,
    grupo: i.literal,
    literal: corregirGlifos(i.descripcion_literal),
    sencilla: SENCILLA_CORREGIDA[i.codigo] ?? corregirSencilla(i.descripcion_sencilla),
    otras: i.otras_consecuencias || '',
  }));

const parametros = leer('normativa/parametros.json')
  .parametros.filter((p) => p.verificado === true)
  .map(({ notas, ...resto }) => resto);

const guardar = (nombre, valor) => writeFileSync(`${salida}/${nombre}`, `${JSON.stringify(valor, null, 1)}\n`);
guardar('normas.json', normas);
guardar('preguntas.json', preguntas);
guardar('infracciones.json', infracciones);
guardar('parametros.json', { fecha_consulta: catalogo.fecha_consulta, parametros });
console.log(`normas=${Object.keys(normas).length} preguntas=${preguntas.length} infracciones=${infracciones.length} parametros=${parametros.length}`);
