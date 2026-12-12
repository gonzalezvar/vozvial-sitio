import type { ReactNode } from 'react';
import { citaCorta, citaLarga, fragmentoLiteral, norma } from '../lib/datos';
import { Externo, Senal } from './Basicos';
import { Icono } from './Icono';

function nombreFuente(url: string): string {
  if (url.includes('secretariasenado.gov.co')) return 'Secretaría del Senado';
  if (url.includes('funcionpublica.gov.co')) return 'Función Pública';
  return 'fuente oficial';
}

/** Cita de una norma, enlazada a su texto en la fuente oficial. */
export function CitaNorma({ id, corta = false }: { id: string; corta?: boolean }) {
  return <Externo href={norma(id).url}>{corta ? citaCorta(id) : citaLarga(id)}</Externo>;
}

/** Frase textual de una norma, en la fuente de lectura. Se comprueba que sea literal. */
export function CitaLiteral({ id, fragmento }: { id: string; fragmento: string }) {
  return (
    <figure className="figura">
      <blockquote className="literal literal--corta" cite={norma(id).url}>
        «{fragmentoLiteral(id, fragmento).replace(/\.$/, '')}».
      </blockquote>
      <figcaption className="fuente-cita">
        <CitaNorma id={id} />.
      </figcaption>
    </figure>
  );
}

/** Texto literal del artículo, plegado, en la fuente de lectura. */
export function TextoLiteral({ id }: { id: string }) {
  const n = norma(id);
  if (!n.literal) {
    return (
      <p>
        <Externo href={n.url}>Leer el artículo completo en la {nombreFuente(n.url)}</Externo>
      </p>
    );
  }
  return (
    <details className="plegable plegable--enlace">
      <summary>
        <Icono nombre="chevR" className="icono--chico icono--giro" />
        Ver el texto literal
      </summary>
      <blockquote className="literal" cite={n.url} tabIndex={0}>
        {n.literal}
      </blockquote>
      <p className="fuente-cita">
        {citaLarga(id)}.{' '}
        {n.fuenteTexto ? (
          <>
            Texto copiado del {n.fuenteTexto}. También puedes consultarlo en la <Externo href={n.url}>{nombreFuente(n.url)}</Externo>.
          </>
        ) : (
          <>
            Texto copiado de la <Externo href={n.url}>{nombreFuente(n.url)}</Externo>.
          </>
        )}
        {n.modificadoPor.length > 0 && ` Artículo modificado por: ${n.modificadoPor.join('; ')}.`}
      </p>
    </details>
  );
}

/** Tarjeta azul con la norma en que se basa una respuesta o un derecho. */
export function TarjetaNorma({ id, children }: { id: string; children?: ReactNode }) {
  const n = norma(id);
  return (
    <div className="norma">
      <Senal forma="cuadro" tono="azul" icono="book" />
      <div className="norma__cuerpo">
        <p className="norma__titulo">
          <CitaNorma id={id} />
        </p>
        <p className="secundario">{n.titulo}</p>
        {children}
        <TextoLiteral id={id} />
      </div>
    </div>
  );
}
