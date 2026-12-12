import type { FechaCivil } from './dominio/FechaCivil';

export function mayuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** "lunes 23 de noviembre de 2026" */
export function fechaLarga(fecha: FechaCivil): string {
  return fecha.formatoLargo();
}

/** "lunes 23 de noviembre" */
export function fechaMedia(fecha: FechaCivil): string {
  return `${fecha.nombreDia()} ${fecha.dia} de ${fecha.nombreMes()}`;
}

/** "23 de noviembre" */
export function fechaCorta(fecha: FechaCivil): string {
  return `${fecha.dia} de ${fecha.nombreMes()}`;
}

/** "Lunes, 23 de noviembre": fecha que va sola, fuera de una frase, con coma tras el día de la semana. */
export function fechaSuelta(fecha: FechaCivil, conAnio = false): string {
  return `${mayuscula(fecha.nombreDia())}, ${fecha.dia} de ${fecha.nombreMes()}${conAnio ? ` de ${fecha.anio}` : ''}`;
}

/** "13/11/2026" */
export function fechaNumerica(fecha: FechaCivil): string {
  return `${String(fecha.dia).padStart(2, '0')}/${String(fecha.mes).padStart(2, '0')}/${fecha.anio}`;
}

/** "3:56 p. m." */
export function horaTexto(momento: Date): string {
  const hora = momento.getHours();
  const minutos = String(momento.getMinutes()).padStart(2, '0');
  const hora12 = hora % 12 === 0 ? 12 : hora % 12;
  return `${hora12}:${minutos} ${hora < 12 ? 'a. m.' : 'p. m.'}`;
}

/** "00:02" o "1:05:09" */
export function duracionTexto(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const horas = Math.floor(total / 3600);
  const minutos = Math.floor((total % 3600) / 60);
  const resto = total % 60;
  const dos = (n: number) => String(n).padStart(2, '0');
  return horas > 0 ? `${horas}:${dos(minutos)}:${dos(resto)}` : `${dos(minutos)}:${dos(resto)}`;
}

export function saludo(momento: Date): string {
  const hora = momento.getHours();
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

export function plural(cantidad: number, singular: string, varios: string): string {
  return cantidad === 1 ? singular : varios;
}

export function idNuevo(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
