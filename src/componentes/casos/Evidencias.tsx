import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { guardarArchivo, leerArchivo } from '../../lib/almacen';
import { agregarEvidencia, descripcionEvidencia, quitarEvidencia, type Caso, type Evidencia } from '../../lib/casos';
import { duracionTexto, horaTexto, idNuevo } from '../../lib/formato';
import { Campo } from '../Basicos';
import { Icono } from '../Icono';

/** Carga un audio o una foto guardados en el navegador y los muestra. */
function ArchivoGuardado({ evidencia }: { evidencia: Evidencia }) {
  const [url, setUrl] = useState<string | null>(null);
  const [falta, setFalta] = useState(false);

  useEffect(() => {
    if (!evidencia.archivoId) return;
    let direccion: string | null = null;
    let vigente = true;
    leerArchivo(evidencia.archivoId)
      .then((archivo) => {
        if (!vigente) return;
        if (!archivo) {
          setFalta(true);
          return;
        }
        direccion = URL.createObjectURL(archivo);
        setUrl(direccion);
      })
      .catch(() => {
        if (vigente) setFalta(true);
      });
    return () => {
      vigente = false;
      if (direccion) URL.revokeObjectURL(direccion);
    };
  }, [evidencia.archivoId]);

  if (falta) return <p className="error-texto">Este archivo ya no está en el navegador.</p>;
  if (!url) return <p className="secundario">Cargando…</p>;
  if (evidencia.tipo === 'audio') return <audio controls preload="metadata" src={url} />;
  return <img src={url} alt={descripcionEvidencia(evidencia)} />;
}

const ICONO_TIPO = { audio: 'mic', foto: 'cam', nota: 'note' } as const;

/** Lista de evidencias de un caso, con la opción de agregar fotos y notas. */
export function Evidencias({ caso, enfoque = 0 }: { caso: Caso; enfoque?: number }) {
  const [agregando, setAgregando] = useState<'nota' | null>(null);
  const [nota, setNota] = useState('');
  const [error, setError] = useState<string | null>(null);
  const selectorFoto = useRef<HTMLInputElement>(null);
  const zona = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Cada vez que piden agregar evidencia, la zona se muestra y el foco va al primer botón.
    if (enfoque === 0) return;
    zona.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    zona.current?.querySelector<HTMLButtonElement>('.acciones button')?.focus({ preventScroll: true });
  }, [enfoque]);

  const alElegirFoto = async (evento: ChangeEvent<HTMLInputElement>) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';
    if (!archivo) return;
    setError(null);
    try {
      const archivoId = idNuevo();
      await guardarArchivo(archivoId, archivo);
      agregarEvidencia(caso.id, { id: idNuevo(), tipo: 'foto', creadoEn: new Date().toISOString(), archivoId });
    } catch {
      setError('No se pudo guardar la foto en este navegador. Revisa si tienes espacio libre.');
    }
  };

  const guardarNota = () => {
    const texto = nota.trim();
    if (texto === '') return;
    agregarEvidencia(caso.id, { id: idNuevo(), tipo: 'nota', creadoEn: new Date().toISOString(), texto });
    setNota('');
    setAgregando(null);
  };

  return (
    <div className="tarjeta" ref={zona} id="evidencias">
      <p className="rotulo">Evidencias</p>
      {caso.evidencias.length === 0 ? (
        <p className="secundario">Todavía no hay evidencias en este caso.</p>
      ) : (
        <ul className="evidencias">
          {caso.evidencias.map((evidencia) => (
            <li className="evidencia" key={evidencia.id}>
              <div className="evidencia__cabeza">
                <span style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Icono nombre={ICONO_TIPO[evidencia.tipo]} />
                  <span>
                    {descripcionEvidencia(evidencia)}, <span className="mono">{horaTexto(new Date(evidencia.creadoEn))}</span>
                    {evidencia.duracion !== undefined && (
                      <>
                        {' '}
                        · <span className="mono">{duracionTexto(evidencia.duracion)}</span>
                      </>
                    )}
                  </span>
                </span>
                <button type="button" className="enlace-boton" style={{ color: 'var(--rojo-texto)' }} onClick={() => quitarEvidencia(caso.id, evidencia.id)}>
                  Quitar
                </button>
              </div>
              {evidencia.tipo === 'nota' ? <p>{evidencia.texto}</p> : <ArchivoGuardado evidencia={evidencia} />}
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p className="mensaje mensaje--error" role="alert">
          {error}
        </p>
      )}

      {agregando === 'nota' ? (
        <div className="formulario">
          <Campo id="nota-evidencia" rotulo="Tu nota" ayuda="Escribe lo que recuerdas: la hora, el lugar y lo que te dijeron.">
            <textarea className="campo__control" id="nota-evidencia" value={nota} onChange={(evento) => setNota(evento.target.value)} aria-describedby="nota-evidencia-ayuda" />
          </Campo>
          <div className="acciones">
            <button type="button" className="boton boton--oscuro" onClick={guardarNota} disabled={nota.trim() === ''}>
              Guardar nota
            </button>
            <button type="button" className="boton boton--contorno" onClick={() => setAgregando(null)}>
              Cancelar
            </button>
          </div>
        </div>
      ) : (
        <div className="acciones">
          <button type="button" className="boton boton--contorno" onClick={() => selectorFoto.current?.click()}>
            <Icono nombre="cam" />
            Agregar foto
          </button>
          <button type="button" className="boton boton--contorno" onClick={() => setAgregando('nota')}>
            <Icono nombre="note" />
            Agregar nota
          </button>
          <input ref={selectorFoto} type="file" accept="image/*" hidden onChange={alElegirFoto} aria-label="Elegir una foto" />
        </div>
      )}
      <p className="secundario">
        Para grabar un audio, usa <a href="/me-pararon">Me pararon</a>.
      </p>
    </div>
  );
}
