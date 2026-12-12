import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Todo lo que guarda VozVial vive en el navegador de la persona:
 * localStorage para datos pequeños e IndexedDB para audios y fotos.
 * Nada se envía a un servidor.
 */

const PREFIJO = 'vozvial.';
const EVENTO = 'vozvial:almacen';

function hayNavegador(): boolean {
  return typeof window !== 'undefined';
}

export function existe(clave: string): boolean {
  if (!hayNavegador()) return false;
  try {
    return window.localStorage.getItem(PREFIJO + clave) !== null;
  } catch {
    return false;
  }
}

export function leer<T>(clave: string, porDefecto: T): T {
  if (!hayNavegador()) return porDefecto;
  try {
    const crudo = window.localStorage.getItem(PREFIJO + clave);
    return crudo === null ? porDefecto : (JSON.parse(crudo) as T);
  } catch {
    return porDefecto;
  }
}

/** Devuelve false si el navegador no dejó guardar (modo privado o espacio lleno). */
export function guardar<T>(clave: string, valor: T): boolean {
  if (!hayNavegador()) return false;
  try {
    window.localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
    window.dispatchEvent(new CustomEvent(EVENTO, { detail: clave }));
    return true;
  } catch {
    return false;
  }
}

export function quitar(clave: string): void {
  if (!hayNavegador()) return;
  try {
    window.localStorage.removeItem(PREFIJO + clave);
    window.dispatchEvent(new CustomEvent(EVENTO, { detail: clave }));
  } catch {
    // Sin almacenamiento disponible no hay nada que quitar.
  }
}

/** Quita todas las claves de VozVial y avisa a las vistas abiertas. */
export function quitarTodo(): void {
  if (!hayNavegador()) return;
  try {
    const claves: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const clave = window.localStorage.key(i);
      if (clave?.startsWith(PREFIJO)) claves.push(clave);
    }
    for (const clave of claves) {
      window.localStorage.removeItem(clave);
      window.dispatchEvent(new CustomEvent(EVENTO, { detail: clave.slice(PREFIJO.length) }));
    }
  } catch {
    // Igual que en quitar().
  }
}

/**
 * Valor de localStorage como estado de React. El primer render usa el valor
 * por defecto (igual al HTML prerrenderizado) y después carga el guardado.
 */
export function useAlmacen<T>(clave: string, porDefecto: T): [T, (valor: T) => void, boolean] {
  const defecto = useRef(porDefecto);
  const [valor, setValor] = useState<T>(porDefecto);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    const cargar = () => setValor(leer(clave, defecto.current));
    cargar();
    setCargado(true);
    const alCambiar = (evento: Event) => {
      if ((evento as CustomEvent<string>).detail === clave) cargar();
    };
    const alCambiarEnOtraPestana = (evento: StorageEvent) => {
      if (evento.key === null || evento.key === PREFIJO + clave) cargar();
    };
    window.addEventListener(EVENTO, alCambiar);
    window.addEventListener('storage', alCambiarEnOtraPestana);
    return () => {
      window.removeEventListener(EVENTO, alCambiar);
      window.removeEventListener('storage', alCambiarEnOtraPestana);
    };
  }, [clave]);

  const cambiar = useCallback((nuevo: T) => {
    guardar(clave, nuevo);
  }, [clave]);

  return [valor, cambiar, cargado];
}

// --- Archivos (audios y fotos) en IndexedDB ---

const BASE = 'vozvial';
const ALMACEN_ARCHIVOS = 'archivos';

function abrirBase(): Promise<IDBDatabase> {
  return new Promise((resolver, rechazar) => {
    if (!hayNavegador() || !('indexedDB' in window)) {
      rechazar(new Error('Este navegador no permite guardar archivos.'));
      return;
    }
    const peticion = window.indexedDB.open(BASE, 1);
    peticion.onupgradeneeded = () => {
      if (!peticion.result.objectStoreNames.contains(ALMACEN_ARCHIVOS)) {
        peticion.result.createObjectStore(ALMACEN_ARCHIVOS);
      }
    };
    peticion.onsuccess = () => resolver(peticion.result);
    peticion.onerror = () => rechazar(peticion.error ?? new Error('No se pudo abrir el almacenamiento.'));
  });
}

async function transaccion<T>(modo: IDBTransactionMode, operar: (almacen: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const base = await abrirBase();
  try {
    return await new Promise<T>((resolver, rechazar) => {
      const peticion = operar(base.transaction(ALMACEN_ARCHIVOS, modo).objectStore(ALMACEN_ARCHIVOS));
      peticion.onsuccess = () => resolver(peticion.result);
      peticion.onerror = () => rechazar(peticion.error ?? new Error('No se pudo usar el almacenamiento.'));
    });
  } finally {
    base.close();
  }
}

export async function guardarArchivo(id: string, archivo: Blob): Promise<void> {
  await transaccion('readwrite', (almacen) => almacen.put(archivo, id));
}

export async function leerArchivo(id: string): Promise<Blob | null> {
  const archivo = await transaccion<unknown>('readonly', (almacen) => almacen.get(id));
  return archivo instanceof Blob ? archivo : null;
}

export async function borrarArchivo(id: string): Promise<void> {
  await transaccion('readwrite', (almacen) => almacen.delete(id));
}

export async function borrarArchivos(): Promise<void> {
  await transaccion('readwrite', (almacen) => almacen.clear());
}
