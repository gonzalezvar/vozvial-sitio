import type { ReactNode } from 'react';
import { Icono, type NombreIcono } from './Icono';

export type FormaSenal = 'rombo' | 'circulo' | 'cuadro';
export type TonoSenal = 'amarillo' | 'rojo' | 'azul' | 'oscuro' | 'suave' | 'gris' | 'blanco';

interface PropsSenal {
  forma: FormaSenal;
  tono?: TonoSenal;
  icono: NombreIcono;
  tamano?: 'normal' | 'grande' | 'enorme';
}

/**
 * Señal de VozVial. La forma dice de qué se trata, igual que en la vía:
 * rombo para prevención y plazos, círculo para urgencia, cuadro para información legal.
 */
export function Senal({ forma, tono = 'amarillo', icono, tamano = 'normal' }: PropsSenal) {
  const clases = ['senal', `senal--${forma}`, `senal--${tono}`];
  if (tamano !== 'normal') clases.push(`senal--${tamano}`);
  return (
    <span className={clases.join(' ')} aria-hidden="true">
      <Icono nombre={icono} />
    </span>
  );
}

/** Línea de carril discontinua, usada como separador. */
export function Carril({ animado = false }: { animado?: boolean }) {
  return <hr className={animado ? 'carril carril--animado' : 'carril'} />;
}

interface PropsAvance {
  total: number;
  /** Días hábiles que quedan después de hoy. */
  quedan: number;
  /** El plazo vence hoy. */
  hoy?: boolean;
}

/** Línea de carril como indicador de avance: un tramo por día hábil del plazo. */
export function Avance({ total, quedan, hoy = false }: PropsAvance) {
  const tramos = Array.from({ length: total }, (_, i) => {
    if (hoy && i === total - 1) return 'avance__hoy';
    return i >= total - quedan ? 'avance__queda' : '';
  });
  return (
    <div className="avance" aria-hidden="true">
      {tramos.map((clase, i) => (
        <span key={i} className={clase} />
      ))}
    </div>
  );
}

export function Etiqueta({ tono, children }: { tono?: 'rojo' | 'amarillo' | 'azul' | 'contorno'; children: ReactNode }) {
  return <span className={tono ? `etiqueta etiqueta--${tono}` : 'etiqueta'}>{children}</span>;
}

/** Enlace a una fuente oficial u otro sitio. Se abre en otra pestaña y lo avisa. */
export function Externo({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="externo" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <Icono nombre="ext" titulo="(se abre en otra pestaña)" />
    </a>
  );
}

/** Enlace a la definición de un término en el glosario. */
export function Termino({ id, children }: { id: string; children: ReactNode }) {
  return (
    <a className="termino" href={`/comparendos#glosario-${id}`} title="Ver qué significa en el glosario">
      {children}
    </a>
  );
}

interface PropsDestacado {
  tono?: 'amarillo' | 'azul' | 'rojo';
  titulo?: string;
  children: ReactNode;
}

const SENAL_DESTACADO = {
  amarillo: { forma: 'rombo', tono: 'amarillo', icono: 'excl' },
  azul: { forma: 'cuadro', tono: 'azul', icono: 'book' },
  rojo: { forma: 'circulo', tono: 'rojo', icono: 'excl' },
} as const;

/** Recuadro para la frase más importante de un bloque. */
export function Destacado({ tono = 'amarillo', titulo, children }: PropsDestacado) {
  const senal = SENAL_DESTACADO[tono];
  return (
    <div className={tono === 'amarillo' ? 'destacado' : `destacado destacado--${tono}`}>
      <Senal forma={senal.forma} tono={senal.tono} icono={senal.icono} />
      <div>
        {titulo && <p className="destacado__titulo">{titulo}</p>}
        {children}
      </div>
    </div>
  );
}

export function Aviso() {
  return (
    <p className="aviso">
      <Icono nombre="info" />
      <span>VozVial informa y organiza. No reemplaza a un abogado.</span>
    </p>
  );
}

interface PropsCampo {
  id: string;
  rotulo: string;
  ayuda?: string;
  error?: string;
  children: ReactNode;
}

/** Campo de formulario con rótulo, ayuda y mensaje de error. */
export function Campo({ id, rotulo, ayuda, error, children }: PropsCampo) {
  return (
    <div className={error ? 'campo campo--error' : 'campo'}>
      <label className="campo__rotulo" htmlFor={id}>
        {rotulo}
      </label>
      {children}
      {error ? (
        <p className="campo__error" id={`${id}-error`} role="alert">
          <Icono nombre="excl" className="icono--chico" />
          {error}
        </p>
      ) : (
        ayuda && (
          <p className="campo__ayuda" id={`${id}-ayuda`}>
            {ayuda}
          </p>
        )
      )}
    </div>
  );
}

interface PropsTabla {
  titulo: string;
  columnas: string[];
  filas: ReactNode[][];
}

/**
 * Tabla con título, encabezado con fondo, bordes y filas alternas.
 * En celular cada fila se muestra como una ficha.
 */
export function Tabla({ titulo, columnas, filas }: PropsTabla) {
  return (
    <div className="tabla-envoltura">
      <table className="tabla tabla--fichas">
        <caption>{titulo}</caption>
        <thead>
          <tr>
            {columnas.map((columna) => (
              <th key={columna} scope="col">
                {columna}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, i) => (
            <tr key={i}>
              {fila.map((celda, j) =>
                j === 0 ? (
                  <th key={j} scope="row" data-columna={columnas[j]}>
                    {celda}
                  </th>
                ) : (
                  <td key={j} data-columna={columnas[j]}>
                    {celda}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface PropsFigura {
  src: string;
  alt: string;
  pie?: ReactNode;
  ancho: number;
  alto: number;
  ilustracion?: boolean;
}

export function Figura({ src, alt, pie, ancho, alto, ilustracion = false }: PropsFigura) {
  return (
    <figure className={ilustracion ? 'figura figura--ilustracion' : 'figura'}>
      <img src={src} alt={alt} width={ancho} height={alto} loading="lazy" decoding="async" />
      {pie && <figcaption>{pie}</figcaption>}
    </figure>
  );
}
