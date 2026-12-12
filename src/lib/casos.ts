import { useEffect, useState } from 'react';
import { borrarArchivo, existe, guardar, leer, useAlmacen } from './almacen';
import { fechaMedia, idNuevo } from './formato';
import {
  DIAS_FOTODETECCION,
  DIAS_VIA,
  FechaCivil,
  calcularPlazo,
  diaHabilAnterior,
  diaHabilPosterior,
  estadoPlazo,
  fechaDesdeTexto,
  type EstadoPlazo,
  type TipoPlazo,
} from './plazos';

export interface Comparendo {
  numero: string;
  /** Fecha de la infracción, AAAA-MM-DD. */
  fecha: string;
  placa: string;
  codigo: string;
  tipo: TipoPlazo;
  /** Solo en fotodetección: fecha en que se recibió el comparendo, AAAA-MM-DD. */
  fechaNotificacion?: string;
}

export interface Evidencia {
  id: string;
  tipo: 'audio' | 'foto' | 'nota';
  /** Fecha y hora en formato ISO. */
  creadoEn: string;
  /** Id del archivo en IndexedDB (audio o foto). */
  archivoId?: string;
  texto?: string;
  duracion?: number;
}

export interface Ubicacion {
  latitud: number;
  longitud: number;
}

export interface Caso {
  id: string;
  creadoEn: string;
  ejemplo?: boolean;
  comparendo: Comparendo | null;
  ubicacion?: Ubicacion | null;
  evidencias: Evidencia[];
  solicitudGenerada?: boolean;
}

const CLAVE = 'casos';
const SIN_CASOS: Caso[] = [];

export type EstadoCaso = EstadoPlazo | { clase: 'sin-comparendo' } | { clase: 'sin-notificacion' };

/** Fecha desde la que corre el plazo: la del comparendo en la vía, la de la notificación en fotodetección. */
export function fechaBase(comparendo: Comparendo): FechaCivil | null {
  return fechaDesdeTexto(comparendo.tipo === 'fotodeteccion' ? comparendo.fechaNotificacion : comparendo.fecha);
}

export function estadoCaso(caso: Caso, hoy: FechaCivil): EstadoCaso {
  if (!caso.comparendo) return { clase: 'sin-comparendo' };
  const base = fechaBase(caso.comparendo);
  if (!base) return { clase: 'sin-notificacion' };
  return estadoPlazo(calcularPlazo(caso.comparendo.tipo, base), hoy);
}

export function tituloCaso(caso: Caso): string {
  if (caso.comparendo) return `Comparendo …${caso.comparendo.numero.slice(-4)}`;
  const creado = new Date(caso.creadoEn);
  return `Caso del ${creado.getDate()} de ${FechaCivil.de(creado.getFullYear(), creado.getMonth() + 1, creado.getDate()).nombreMes()}`;
}

/** Grupo de urgencia: 0 vence hoy, 1 en plazo, 2 sin plazo calculable, 3 vencido. */
function grupo(estado: EstadoCaso): number {
  if (estado.clase === 'vence-hoy') return 0;
  if (estado.clase === 'en-plazo') return 1;
  if (estado.clase === 'vencido') return 3;
  return 2;
}

/** Primero los que vencen más pronto; los vencidos van al final. */
export function ordenarCasos(casos: readonly Caso[], hoy: FechaCivil): Caso[] {
  const conEstado = casos.map((caso) => ({ caso, estado: estadoCaso(caso, hoy) }));
  conEstado.sort((a, b) => {
    const diferencia = grupo(a.estado) - grupo(b.estado);
    if (diferencia !== 0) return diferencia;
    if ('resultado' in a.estado && 'resultado' in b.estado) {
      const porFecha = a.estado.resultado.fechaLimite.comparar(b.estado.resultado.fechaLimite);
      // Entre vencidos, primero el que venció más recientemente.
      if (porFecha !== 0) return a.estado.clase === 'vencido' ? -porFecha : porFecha;
    }
    return b.caso.creadoEn.localeCompare(a.caso.creadoEn);
  });
  return conEstado.map((x) => x.caso);
}

/** El caso con plazo vigente más cercano, para la alerta de Inicio. */
export function casoMasUrgente(casos: readonly Caso[], hoy: FechaCivil): { caso: Caso; estado: EstadoPlazo } | null {
  for (const caso of ordenarCasos(casos, hoy)) {
    const estado = estadoCaso(caso, hoy);
    if (estado.clase === 'vence-hoy' || estado.clase === 'en-plazo') return { caso, estado };
  }
  return null;
}

/**
 * Casos de ejemplo con fechas relativas a hoy, para que quien visita el sitio
 * vea cada estado sin tener que registrar nada. Los números no son reales.
 */
export function casosDeEjemplo(hoy: FechaCivil, ahora: Date = new Date()): Caso[] {
  const venceHoy = diaHabilPosterior(hoy, 0);
  const venceEnDos = diaHabilPosterior(hoy, 2);
  const vencido = diaHabilAnterior(hoy, 9);
  const creado = ahora.toISOString();
  const notificacion = diaHabilAnterior(venceHoy, DIAS_FOTODETECCION);
  return [
    {
      id: 'ejemplo-fotodeteccion',
      creadoEn: creado,
      ejemplo: true,
      comparendo: {
        numero: '99000000000003',
        fecha: diaHabilAnterior(notificacion, 4).aISO(),
        placa: 'TST123',
        codigo: 'C29',
        tipo: 'fotodeteccion',
        fechaNotificacion: notificacion.aISO(),
      },
      evidencias: [],
    },
    {
      id: 'ejemplo-via',
      creadoEn: creado,
      ejemplo: true,
      comparendo: {
        numero: '99000012345678',
        fecha: diaHabilAnterior(venceEnDos, DIAS_VIA).aISO(),
        placa: 'TST123',
        codigo: 'C02',
        tipo: 'via',
      },
      evidencias: [
        { id: 'ejemplo-nota', tipo: 'nota', creadoEn: creado, texto: 'Había una señal tapada por un árbol. Tomar foto de la esquina.' },
      ],
    },
    {
      id: 'ejemplo-grabacion',
      creadoEn: creado,
      ejemplo: true,
      comparendo: null,
      evidencias: [
        { id: 'ejemplo-nota-grabacion', tipo: 'nota', creadoEn: creado, texto: 'Caso de ejemplo: aquí queda el audio que grabas con «Me pararon».' },
      ],
    },
    {
      id: 'ejemplo-vencido',
      creadoEn: creado,
      ejemplo: true,
      comparendo: {
        numero: '99000000000001',
        fecha: diaHabilAnterior(vencido, DIAS_VIA).aISO(),
        placa: 'TST123',
        codigo: 'D04',
        tipo: 'via',
      },
      evidencias: [],
    },
  ];
}

function casosGuardados(): Caso[] {
  return leer<Caso[]>(CLAVE, []);
}

export function agregarCaso(datos: Omit<Caso, 'id' | 'creadoEn'> & { creadoEn?: string }): Caso {
  const caso: Caso = { ...datos, id: idNuevo(), creadoEn: datos.creadoEn ?? new Date().toISOString() };
  guardar(CLAVE, [caso, ...casosGuardados()]);
  return caso;
}

export function actualizarCaso(id: string, cambiar: (caso: Caso) => Caso): void {
  guardar(CLAVE, casosGuardados().map((caso) => (caso.id === id ? cambiar(caso) : caso)));
}

function borrarArchivosDe(casos: readonly Caso[]): void {
  for (const caso of casos) {
    for (const evidencia of caso.evidencias) {
      if (evidencia.archivoId) void borrarArchivo(evidencia.archivoId).catch(() => undefined);
    }
  }
}

export function eliminarCaso(id: string): void {
  const casos = casosGuardados();
  borrarArchivosDe(casos.filter((caso) => caso.id === id));
  guardar(CLAVE, casos.filter((caso) => caso.id !== id));
}

export function quitarEjemplos(): void {
  guardar(CLAVE, casosGuardados().filter((caso) => !caso.ejemplo));
}

export function cargarEjemplos(): void {
  const propios = casosGuardados().filter((caso) => !caso.ejemplo);
  guardar(CLAVE, [...casosDeEjemplo(FechaCivil.hoy()), ...propios]);
}

export function agregarEvidencia(casoId: string, evidencia: Evidencia): void {
  actualizarCaso(casoId, (caso) => ({ ...caso, evidencias: [...caso.evidencias, evidencia] }));
}

export function quitarEvidencia(casoId: string, evidenciaId: string): void {
  actualizarCaso(casoId, (caso) => {
    const evidencia = caso.evidencias.find((e) => e.id === evidenciaId);
    if (evidencia?.archivoId) void borrarArchivo(evidencia.archivoId).catch(() => undefined);
    return { ...caso, evidencias: caso.evidencias.filter((e) => e.id !== evidenciaId) };
  });
}

/** "Audio del jueves 19 de noviembre" */
export function descripcionEvidencia(evidencia: Evidencia): string {
  const creado = new Date(evidencia.creadoEn);
  const fecha = fechaMedia(FechaCivil.de(creado.getFullYear(), creado.getMonth() + 1, creado.getDate()));
  const nombre = evidencia.tipo === 'audio' ? 'Audio' : evidencia.tipo === 'foto' ? 'Foto' : 'Nota';
  return `${nombre} del ${fecha}`;
}

/**
 * Casos guardados en este navegador. En la primera visita carga los casos de
 * ejemplo; si la persona borra sus datos, la lista queda vacía.
 */
export function useCasos(): { casos: Caso[]; cargado: boolean } {
  const [casos, , cargado] = useAlmacen<Caso[]>(CLAVE, SIN_CASOS);

  useEffect(() => {
    if (cargado && !existe(CLAVE)) guardar(CLAVE, casosDeEjemplo(FechaCivil.hoy()));
  }, [cargado]);

  return { casos, cargado };
}

/** Fecha de hoy. Es null hasta que la página carga en el navegador, para coincidir con el HTML prerrenderizado. */
export function useHoy(): FechaCivil | null {
  const [hoy, setHoy] = useState<FechaCivil | null>(null);
  useEffect(() => {
    const actualizar = () => setHoy(FechaCivil.hoy());
    actualizar();
    // Si la pestaña queda abierta hasta el otro día, la fecha se actualiza al volver.
    document.addEventListener('visibilitychange', actualizar);
    return () => document.removeEventListener('visibilitychange', actualizar);
  }, []);
  return hoy;
}
