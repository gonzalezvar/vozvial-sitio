import guionesJson from './guiones.json';

/**
 * Guiones de los videos explicativos (uno por página). El mismo archivo
 * alimenta la grabación (herramientas/grabar-videos.js), los subtítulos .vtt
 * (scripts/grabar-videos.mjs) y la transcripción que se ve debajo del video.
 */

export type TipoEscena = 'portada' | 'paso' | 'calendario' | 'letra' | 'cierre';

export interface Escena {
  tipo: TipoEscena;
  titulo: string;
  texto: string;
  /** Segundos en pantalla. */
  duracion: number;
  /** Solo en el calendario: qué tanto del conteo se muestra (1 a 6). */
  fase?: number;
}

export interface Guion {
  id: string;
  /** Título de la sección que contiene el video. */
  titulo: string;
  imagen: string;
  escenas: Escena[];
}

export const GUIONES = guionesJson as Guion[];

export function guion(id: string): Guion {
  const encontrado = GUIONES.find((g) => g.id === id);
  if (!encontrado) throw new Error(`No hay guion de video para "${id}"`);
  return encontrado;
}

export function duracionTotal(g: Guion): number {
  return g.escenas.reduce((total, escena) => total + escena.duracion, 0);
}

/** El título con punto final; si termina en comillas, el punto va después de ellas. */
export function tituloConPunto(escena: Escena): string {
  return /[.!?:]$/.test(escena.titulo) ? escena.titulo : `${escena.titulo}.`;
}

/** Título y texto en una sola frase: es el texto de cada subtítulo. */
export function fraseEscena(escena: Escena): string {
  return `${tituloConPunto(escena)} ${escena.texto}`;
}
