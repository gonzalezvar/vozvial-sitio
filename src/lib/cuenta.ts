import { guardar, leer, quitar, useAlmacen } from './almacen';

/**
 * Cuenta local: nombre, celular y un PIN de 6 números. Todo queda en este
 * navegador. El PIN no se guarda: se guarda su huella (SHA-256 con sal).
 * El PIN bloquea la vista de los casos; no cifra los datos.
 */

export interface Cuenta {
  nombre: string;
  celular: string;
  sal: string;
  huella: string;
  creadaEn: string;
}

const CLAVE_CUENTA = 'cuenta';
const CLAVE_SESION = 'sesion';

export const MENSAJE_NOMBRE = 'Escribe tu nombre.';
export const MENSAJE_CELULAR = 'Escribe tu celular de 10 dígitos, por ejemplo, 3001234567.';
export const MENSAJE_PIN = 'El PIN debe tener 6 números.';
export const MENSAJE_PIN_DISTINTO = 'Los dos PIN no coinciden. Escríbelos de nuevo.';
export const MENSAJE_AUTORIZACION = 'Para crear la cuenta, debes autorizar el tratamiento de tus datos.';
export const MENSAJE_SIN_CIFRADO = 'Este navegador no permite proteger la cuenta con PIN en esta conexión.';

export function esCelularValido(celular: string): boolean {
  return /^3\d{9}$/.test(celular.replace(/\s/g, ''));
}

export function esPinValido(pin: string): boolean {
  return /^\d{6}$/.test(pin);
}

function aHexadecimal(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function huellaDe(sal: string, pin: string): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) throw new Error(MENSAJE_SIN_CIFRADO);
  const datos = new TextEncoder().encode(`${sal}:${pin}`);
  return aHexadecimal(new Uint8Array(await crypto.subtle.digest('SHA-256', datos)));
}

export async function crearCuenta(nombre: string, celular: string, pin: string): Promise<Cuenta> {
  const sal = aHexadecimal(crypto.getRandomValues(new Uint8Array(16)));
  const cuenta: Cuenta = {
    nombre: nombre.trim(),
    celular: celular.replace(/\s/g, ''),
    sal,
    huella: await huellaDe(sal, pin),
    creadaEn: new Date().toISOString(),
  };
  guardar(CLAVE_CUENTA, cuenta);
  guardar(CLAVE_SESION, true);
  return cuenta;
}

/** Abre la sesión si el PIN es correcto. */
export async function entrar(pin: string): Promise<boolean> {
  const cuenta = leer<Cuenta | null>(CLAVE_CUENTA, null);
  if (!cuenta) return false;
  const correcta = (await huellaDe(cuenta.sal, pin)) === cuenta.huella;
  if (correcta) guardar(CLAVE_SESION, true);
  return correcta;
}

export function cerrarSesion(): void {
  quitar(CLAVE_SESION);
}

export interface EstadoCuenta {
  cuenta: Cuenta | null;
  sesionAbierta: boolean;
  /** Hay cuenta con PIN y la sesión está cerrada: los casos no se muestran. */
  bloqueado: boolean;
  cargado: boolean;
}

export function useCuenta(): EstadoCuenta {
  const [cuenta, , cuentaCargada] = useAlmacen<Cuenta | null>(CLAVE_CUENTA, null);
  const [sesion, , sesionCargada] = useAlmacen<boolean>(CLAVE_SESION, false);
  const cargado = cuentaCargada && sesionCargada;
  return {
    cuenta,
    sesionAbierta: cuenta !== null && sesion,
    bloqueado: cuenta !== null && !sesion,
    cargado,
  };
}

/** "Rosa Elena" -> "RE" */
export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  return partes.slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join('');
}
