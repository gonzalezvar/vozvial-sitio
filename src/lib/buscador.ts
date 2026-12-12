import { PREGUNTAS, type Pregunta } from './datos';
import { NormalizadorEspanol, terminosAfines } from './dominio/NormalizadorEspanol';

/**
 * Busca, entre las preguntas verificadas, la que mejor corresponde a lo que
 * la persona preguntó. Si ninguna se parece lo suficiente, se abstiene:
 * VozVial no responde lo que no está en su base.
 */

const normalizador = new NormalizadorEspanol();

interface PreguntaIndexada {
  pregunta: Pregunta;
  formulaciones: string[][];
  temas: string[];
}

const INDICE: PreguntaIndexada[] = PREGUNTAS.map((pregunta) => ({
  pregunta,
  formulaciones: [pregunta.pregunta, ...pregunta.variantes].map((texto) => normalizador.terminosUnicos(texto)),
  temas: [...new Set(pregunta.temas.flatMap((tema) => normalizador.tokens(tema)))],
}));

// Peso de cada término: los que aparecen en pocas preguntas distinguen mejor.
const FRECUENCIA = new Map<string, number>();
for (const entrada of INDICE) {
  const terminos = new Set([...entrada.formulaciones.flat(), ...entrada.temas]);
  for (const termino of terminos) FRECUENCIA.set(termino, (FRECUENCIA.get(termino) ?? 0) + 1);
}

function peso(termino: string): number {
  // Un término que no está en la base pesa como el más raro: aleja las preguntas fuera de tema.
  const frecuencia = FRECUENCIA.get(termino) ?? 1;
  return Math.log(1 + INDICE.length / frecuencia);
}

function cobertura(origen: readonly string[], destino: readonly string[]): number {
  let total = 0;
  let cubierto = 0;
  for (const termino of origen) {
    const p = peso(termino);
    total += p;
    if (destino.some((otro) => terminosAfines(termino, otro))) cubierto += p;
  }
  return total === 0 ? 0 : cubierto / total;
}

function puntuar(consulta: readonly string[], entrada: PreguntaIndexada): number {
  let mejor = 0;
  for (const formulacion of entrada.formulaciones) {
    const deConsulta = cobertura(consulta, formulacion);
    const deFormulacion = cobertura(formulacion, consulta);
    if (deConsulta + deFormulacion === 0) continue;
    mejor = Math.max(mejor, (2 * deConsulta * deFormulacion) / (deConsulta + deFormulacion));
  }
  // Coincidir con los temas de la pregunta ayuda un poco, sin decidir por sí solo.
  const temasCubiertos = entrada.temas.filter((tema) => consulta.some((termino) => terminosAfines(termino, tema))).length;
  return mejor + Math.min(0.1, temasCubiertos * 0.04);
}

/** Puntaje mínimo para responder. Por debajo, solo se sugieren preguntas parecidas. */
export const UMBRAL_RESPUESTA = 0.6;
const UMBRAL_SUGERENCIA = 0.3;

export interface ResultadoBusqueda {
  /** La pregunta verificada que responde, o null si VozVial se abstiene. */
  respuesta: Pregunta | null;
  puntaje: number;
  /** Preguntas parecidas para ofrecer cuando no hay respuesta segura. */
  sugerencias: Pregunta[];
}

export function buscarRespuesta(texto: string): ResultadoBusqueda {
  const consulta = normalizador.terminosUnicos(texto);
  if (consulta.length === 0) return { respuesta: null, puntaje: 0, sugerencias: [] };
  const puntuadas = INDICE.map((entrada) => ({ pregunta: entrada.pregunta, puntaje: puntuar(consulta, entrada) })).sort(
    (a, b) => b.puntaje - a.puntaje,
  );
  const mejor = puntuadas[0];
  if (!mejor) return { respuesta: null, puntaje: 0, sugerencias: [] };
  const responde = mejor.puntaje >= UMBRAL_RESPUESTA;
  const sugerencias = puntuadas
    .filter((p) => p.puntaje >= UMBRAL_SUGERENCIA && !(responde && p.pregunta.id === mejor.pregunta.id))
    .slice(0, 3)
    .map((p) => p.pregunta);
  return { respuesta: responde ? mejor.pregunta : null, puntaje: mejor.puntaje, sugerencias };
}

/** Temas en que se agrupan las preguntas frecuentes de la página Preguntar. */
export const TEMAS_PREGUNTAS: readonly { id: string; titulo: string; descripcion: string; preguntas: readonly string[] }[] = [
  {
    id: 'en-la-via',
    titulo: 'Cuando te para un agente',
    descripcion: 'Qué debe pasar en la vía y qué puedes hacer.',
    preguntas: ['PV-001', 'PV-002', 'PV-003', 'PV-040', 'PV-041', 'PV-009'],
  },
  {
    id: 'plazos-y-audiencia',
    titulo: 'Plazos y audiencia',
    descripcion: 'Cuánto tiempo tienes y cómo te defiendes.',
    preguntas: ['PV-004', 'PV-005', 'PV-006', 'PV-007', 'PV-008', 'PV-030', 'PV-031', 'PV-042'],
  },
  {
    id: 'fotodeteccion',
    titulo: 'Fotodetección (fotomultas)',
    descripcion: 'Comparendos que detecta una cámara.',
    preguntas: ['PV-010', 'PV-011', 'PV-012', 'PV-013', 'PV-014', 'PV-015', 'PV-016', 'PV-017', 'PV-018', 'PV-019'],
  },
  {
    id: 'pagos',
    titulo: 'Pagos y descuentos',
    descripcion: 'Qué pasa si aceptas la infracción.',
    preguntas: ['PV-024', 'PV-025', 'PV-026', 'PV-027', 'PV-032', 'PV-VALOR'],
  },
  {
    id: 'inmovilizacion',
    titulo: 'Inmovilización del vehículo',
    descripcion: 'Patios, entrega y parqueadero.',
    preguntas: ['PV-020', 'PV-021', 'PV-022', 'PV-023'],
  },
  {
    id: 'vencimientos',
    titulo: 'Caducidad y prescripción',
    descripcion: 'Cuándo deja de poder cobrarse o decidirse.',
    preguntas: ['PV-028', 'PV-029'],
  },
  {
    id: 'datos-personales',
    titulo: 'Tus datos personales',
    descripcion: 'Lo que dice la ley sobre tu información.',
    preguntas: ['PV-043', 'PV-044', 'PV-045'],
  },
];

export function preguntaPorId(id: string): Pregunta | null {
  return PREGUNTAS.find((p) => p.id === id) ?? null;
}
