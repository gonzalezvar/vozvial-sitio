import { useRef, useState } from 'react';
import { eliminarCaso, estadoCaso, tituloCaso, type Caso } from '../../lib/casos';
import { ENLACES, buscarInfraccion } from '../../lib/datos';
import { fechaNumerica, mayuscula } from '../../lib/formato';
import { fechaDesdeTexto, type FechaCivil } from '../../lib/plazos';
import { Etiqueta, Externo, Senal } from '../Basicos';
import { TarjetaPlazo } from '../Calculadora';
import { Icono } from '../Icono';
import { Evidencias } from './Evidencias';

interface PropsDetalle {
  caso: Caso;
  hoy: FechaCivil;
  alRegistrar: () => void;
  alSolicitar: () => void;
  alEliminar: () => void;
}

function fechaTexto(iso: string | undefined): string {
  const fecha = fechaDesdeTexto(iso);
  return fecha ? fechaNumerica(fecha) : 'Sin fecha';
}

/** Detalle de un caso: plazo, datos del comparendo, qué significa el código y evidencias. */
export function DetalleCaso({ caso, hoy, alRegistrar, alSolicitar, alEliminar }: PropsDetalle) {
  const estado = estadoCaso(caso, hoy);
  const comparendo = caso.comparendo;
  const infraccion = comparendo ? buscarInfraccion(comparendo.codigo) : null;
  const [enfoqueEvidencias, setEnfoqueEvidencias] = useState(0);
  const confirmacion = useRef<HTMLDialogElement>(null);

  return (
    <div className="detalle">
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <h3 style={{ marginRight: 'auto' }}>{tituloCaso(caso)}</h3>
        {caso.ejemplo && <Etiqueta tono="contorno">Caso de ejemplo</Etiqueta>}
        {caso.solicitudGenerada && <Etiqueta tono="azul">Solicitud generada</Etiqueta>}
      </div>

      {'resultado' in estado && comparendo && <TarjetaPlazo estado={estado} tipo={comparendo.tipo} />}

      {estado.clase === 'vencido' && (
        <p className="mensaje mensaje--error">
          <Icono nombre="excl" />
          <span>
            El plazo para presentarte ya pasó. Consulta el estado del proceso en tu organismo de tránsito o en <Externo href={ENLACES.simit}>SIMIT</Externo>.
          </span>
        </p>
      )}

      {estado.clase === 'sin-notificacion' && (
        <div className="tarjeta tarjeta--amarilla">
          <p className="rotulo">Falta una fecha</p>
          <p>En fotodetección el plazo se cuenta desde el día en que recibiste el comparendo. Agrega esa fecha para ver tu plazo.</p>
          <button type="button" className="boton boton--oscuro" onClick={alRegistrar}>
            Agregar la fecha
          </button>
        </div>
      )}

      {estado.clase === 'sin-comparendo' && (
        <div className="tarjeta tarjeta--azul">
          <p className="rotulo rotulo--azul">Sin comparendo todavía</p>
          <p>Este caso guarda lo que grabaste o anotaste. Cuando tengas el comparendo, regístralo aquí para ver tu plazo.</p>
          {caso.ubicacion && (
            <p>
              <Icono nombre="pin" className="icono--chico" /> Ubicación:{' '}
              <span className="mono">
                {caso.ubicacion.latitud.toFixed(4)}, {caso.ubicacion.longitud.toFixed(4)}
              </span>
              .{' '}
              <Externo
                href={`https://www.openstreetmap.org/?mlat=${caso.ubicacion.latitud}&mlon=${caso.ubicacion.longitud}#map=17/${caso.ubicacion.latitud}/${caso.ubicacion.longitud}`}
              >
                Ver en el mapa
              </Externo>
            </p>
          )}
          <button type="button" className="boton" onClick={alRegistrar}>
            <Icono nombre="plus" />
            Registrar el comparendo de este caso
          </button>
        </div>
      )}

      {comparendo && (
        <>
          <div className="tarjeta">
            <p className="rotulo">Comparendo</p>
            <p className="mono" style={{ fontSize: '1.25rem', fontWeight: 700, overflowWrap: 'anywhere' }}>
              N.º {comparendo.numero}
            </p>
            <dl className="datos">
              <div>
                <dt>Fecha de la infracción</dt>
                <dd className="mono">{fechaTexto(comparendo.fecha)}</dd>
              </div>
              {comparendo.tipo === 'fotodeteccion' && (
                <div>
                  <dt>Fecha en que lo recibiste</dt>
                  <dd className="mono">{fechaTexto(comparendo.fechaNotificacion)}</dd>
                </div>
              )}
              <div>
                <dt>Placa</dt>
                <dd className="mono">{comparendo.placa || 'Sin placa'}</dd>
              </div>
              <div>
                <dt>Cómo fue</dt>
                <dd>{comparendo.tipo === 'via' ? 'En la vía' : 'Fotodetección'}</dd>
              </div>
            </dl>
          </div>

          <div className="norma">
            <Senal forma="cuadro" tono="azul" icono="book" />
            <div className="norma__cuerpo">
              <p className="rotulo rotulo--azul">
                Código <span className="mono">{comparendo.codigo}</span>
              </p>
              <p className="norma__titulo">{infraccion ? infraccion.sencilla : 'Código sin descripción en el catálogo'}</p>
              <p className="secundario">
                <Externo href={ENLACES.articulo131}>Ley 769 de 2002, artículo 131</Externo>, literal {comparendo.codigo.charAt(0)}
              </p>
            </div>
          </div>

          <div className="tarjeta">
            <p className="rotulo">Sanción</p>
            <p style={{ fontWeight: 800 }}>Infracción del grupo {comparendo.codigo.charAt(0)}</p>
            {infraccion?.otras && <p>{mayuscula(infraccion.otras)}</p>}
            <p className="secundario">
              Confirma el valor actualizado de la multa en <Externo href={ENLACES.simit}>SIMIT</Externo>.
            </p>
          </div>

          <div className="acciones">
            <button type="button" className="boton" onClick={alSolicitar}>
              <Icono nombre="doc" />
              Generar solicitud de audiencia
            </button>
            <button type="button" className="boton boton--contorno" onClick={() => setEnfoqueEvidencias((veces) => veces + 1)}>
              <Icono nombre="plus" />
              Agregar evidencia
            </button>
          </div>
        </>
      )}

      <Evidencias caso={caso} enfoque={enfoqueEvidencias} />

      <div className="acciones">
        {comparendo && (
          <button type="button" className="boton boton--contorno" onClick={alRegistrar}>
            <Icono nombre="pen" />
            Editar datos
          </button>
        )}
        <button type="button" className="boton boton--peligro" onClick={() => confirmacion.current?.showModal()}>
          <Icono nombre="trash" />
          Eliminar caso
        </button>
      </div>

      <dialog className="dialogo" ref={confirmacion} aria-labelledby="titulo-eliminar">
        <h3 id="titulo-eliminar">¿Eliminar este caso?</h3>
        <p>Se borran el comparendo y todas sus evidencias de este navegador. No se puede deshacer.</p>
        <div className="acciones">
          <button
            type="button"
            className="boton boton--rojo"
            onClick={() => {
              confirmacion.current?.close();
              eliminarCaso(caso.id);
              alEliminar();
            }}
          >
            Sí, eliminar
          </button>
          <button type="button" className="boton boton--contorno" onClick={() => confirmacion.current?.close()}>
            Cancelar
          </button>
        </div>
      </dialog>
    </div>
  );
}
