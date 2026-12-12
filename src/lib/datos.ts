import infraccionesJson from '../datos/infracciones.json';
import normasJson from '../datos/normas.json';
import preguntasJson from '../datos/preguntas.json';

export interface Norma {
  norma: string;
  articulo: string;
  titulo: string;
  url: string;
  modificadoPor: string[];
  literal: string | null;
  /** De dónde se copió el texto, cuando el enlace lleva a otra fuente oficial. */
  fuenteTexto?: string;
}

export interface Pregunta {
  id: string;
  pregunta: string;
  respuesta: string;
  citas: string[];
  variantes: string[];
  temas: string[];
}

export interface Infraccion {
  codigo: string;
  grupo: string;
  literal: string;
  sencilla: string;
  otras: string;
}

export const NORMAS = normasJson as Record<string, Norma>;
export const PREGUNTAS = preguntasJson as Pregunta[];
export const INFRACCIONES = infraccionesJson as Infraccion[];

export function norma(id: string): Norma {
  const encontrada = NORMAS[id];
  if (!encontrada) throw new Error(`Norma desconocida: ${id}`);
  return encontrada;
}

/**
 * Devuelve el fragmento solo si aparece tal cual en el texto literal de la
 * norma. Si alguien cambia una palabra de la cita, la compilación falla.
 */
export function fragmentoLiteral(id: string, fragmento: string): string {
  if (!norma(id).literal?.includes(fragmento)) throw new Error(`El fragmento no es literal en ${id}: ${fragmento}`);
  return fragmento;
}

/** "Ley 769 de 2002, artículo 136" */
export function citaLarga(id: string): string {
  const n = norma(id);
  return `${n.norma}, artículo ${n.articulo}`;
}

/** "Ley 769 de 2002, art. 136" */
export function citaCorta(id: string): string {
  const n = norma(id);
  return `${n.norma}, art. ${n.articulo}`;
}

const PATRON_CODIGO = /^([A-H])([0-9O]{1,2})([A-Z])?$/;
const POR_CODIGO = new Map(INFRACCIONES.map((i) => [i.codigo, i]));

/** Lleva "c-2", "C.02" o "C 2" a la forma "C02". Devuelve null si no parece un código. */
export function normalizarCodigo(texto: string): string | null {
  const compacto = texto.toUpperCase().replace(/[\s.\-_]/g, '');
  const partes = PATRON_CODIGO.exec(compacto);
  if (!partes) return null;
  const numero = Number((partes[2] ?? '').replace(/O/g, '0'));
  if (!Number.isInteger(numero) || numero < 1) return null;
  return `${partes[1]}${String(numero).padStart(2, '0')}${partes[3] ?? ''}`;
}

export function buscarInfraccion(codigo: string): Infraccion | null {
  const normalizado = normalizarCodigo(codigo);
  return normalizado ? (POR_CODIGO.get(normalizado) ?? null) : null;
}

export const MENSAJE_CODIGO_FORMATO = 'Revisa el código. Es una letra y dos números, por ejemplo, C02.';
export const MENSAJE_CODIGO_NO_EXISTE = 'Ese código no aparece en el Código de Tránsito. Revísalo.';

/** A quién aplica cada grupo del artículo 131, tomado del encabezado de cada literal. */
export const GRUPOS_INFRACCION: readonly { grupo: string; aplica: string; ejemplo: string }[] = [
  { grupo: 'A', aplica: 'Conductores de vehículos no automotores o de tracción animal.', ejemplo: 'A05' },
  { grupo: 'B', aplica: 'Conductores o propietarios de vehículos automotores.', ejemplo: 'B01' },
  { grupo: 'C', aplica: 'Conductores o propietarios de vehículos automotores.', ejemplo: 'C02' },
  { grupo: 'D', aplica: 'Conductores o propietarios de vehículos automotores.', ejemplo: 'D04' },
  { grupo: 'E', aplica: 'Conductores o propietarios de vehículos automotores.', ejemplo: 'E01' },
  { grupo: 'G', aplica: 'Conductores de vehículos eléctricos livianos de movilidad personal urbana.', ejemplo: 'G10' },
];

// Enlaces oficiales comprobados el 29 de noviembre de 2026.
// La Secretaría del Senado solo responde por http: no cambiar a https.
export const ENLACES = {
  simit: 'https://www.fcm.org.co/simit/',
  runt: 'https://www.runt.gov.co/',
  runtActualizarDatos: 'https://www.runt.gov.co/actores/ciudadano/actualizacion-de-datos-en-runt',
  sicDatosPersonales: 'https://sedeelectronica.sic.gov.co/temas/proteccion-de-datos-personales',
  codigoTransito: 'http://www.secretariasenado.gov.co/senado/basedoc/ley_0769_2002.html',
  articulo131: 'http://www.secretariasenado.gov.co/senado/basedoc/ley_0769_2002_pr003.html#131',
  ley1843: 'http://www.secretariasenado.gov.co/senado/basedoc/ley_1843_2017.html',
  ley1581: 'http://www.secretariasenado.gov.co/senado/basedoc/ley_1581_2012.html',
  manualSenalizacion: 'https://www.ansv.gov.co/sites/default/files/Manual_de_Senalizacion_Vial_1.pdf',
  resolucionManual: 'https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=166597',
} as const;
