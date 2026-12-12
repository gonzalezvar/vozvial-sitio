import parametrosJson from '../datos/parametros.json';
import { CalculadoraPlazos, type ResultadoPlazo } from './dominio/CalculadoraPlazos';
import { FechaCivil } from './dominio/FechaCivil';
import { FestivosColombia } from './dominio/FestivosColombia';
import { ParametrosPlazos, type ParametrosJSON, type TipoPlazo } from './dominio/ParametrosPlazos';
import { plural } from './formato';

export type { TipoPlazo } from './dominio/ParametrosPlazos';
export type { ResultadoPlazo } from './dominio/CalculadoraPlazos';
export { FechaCivil } from './dominio/FechaCivil';

// La Ley 2578 de 2026, art. 6, remite a la Ley 51 de 1983 "para efectos de determinar el día
// en el cual se disfrute del descanso": el 9 de julio pasa al lunes como los demás trasladables.
// La tabla de festivos y la calculadora usan esta misma instancia.
export const festivos = new FestivosColombia({ reglaNueveDeJulio: 'trasladable' });
export const parametros = ParametrosPlazos.desdeJSON(parametrosJson as ParametrosJSON);
export const calculadora = new CalculadoraPlazos(festivos, parametros);

export const DIAS_VIA = parametros.obtener('via').diasHabiles;
export const DIAS_FOTODETECCION = parametros.obtener('fotodeteccion').diasHabiles;

export function fechaDesdeTexto(texto: string | undefined | null): FechaCivil | null {
  if (!texto) return null;
  try {
    return FechaCivil.desdeISO(texto);
  } catch {
    return null;
  }
}

export function calcularPlazo(tipo: TipoPlazo, fechaBase: FechaCivil): ResultadoPlazo {
  return calculadora.calcular({ tipo, fechaBase });
}

/** Estado de un plazo visto desde hoy. */
export type EstadoPlazo =
  | { clase: 'vence-hoy'; resultado: ResultadoPlazo }
  | { clase: 'en-plazo'; dias: number; resultado: ResultadoPlazo }
  | { clase: 'vencido'; resultado: ResultadoPlazo };

export function estadoPlazo(resultado: ResultadoPlazo, hoy: FechaCivil): EstadoPlazo {
  const restantes = calculadora.diasHabilesRestantes(hoy, resultado.fechaLimite);
  if (restantes.vencido) return { clase: 'vencido', resultado };
  if (restantes.esHoy) return { clase: 'vence-hoy', resultado };
  return { clase: 'en-plazo', dias: restantes.dias, resultado };
}

/** "Vence hoy", "Queda 1 día hábil", "Quedan 2 días hábiles" o "Plazo vencido". La fecha límite siempre es día hábil. */
export function etiquetaPlazo(estado: EstadoPlazo): string {
  if (estado.clase === 'vence-hoy') return 'Vence hoy';
  if (estado.clase === 'vencido') return 'Plazo vencido';
  return `${plural(estado.dias, 'Queda', 'Quedan')} ${estado.dias} ${plural(estado.dias, 'día hábil', 'días hábiles')}`;
}

/** El día hábil que está n días hábiles antes de la fecha dada. */
export function diaHabilAnterior(fecha: FechaCivil, n: number): FechaCivil {
  let cursor = fecha;
  let contados = 0;
  while (contados < n) {
    cursor = cursor.sumarDias(-1);
    if (calculadora.esDiaHabil(cursor)) contados++;
  }
  return cursor;
}

/** El día hábil que está n días hábiles después de la fecha dada (n = 0 devuelve el primer día hábil desde la fecha). */
export function diaHabilPosterior(fecha: FechaCivil, n: number): FechaCivil {
  let cursor = fecha;
  while (!calculadora.esDiaHabil(cursor)) cursor = cursor.sumarDias(1);
  let contados = 0;
  while (contados < n) {
    cursor = cursor.sumarDias(1);
    if (calculadora.esDiaHabil(cursor)) contados++;
  }
  return cursor;
}
