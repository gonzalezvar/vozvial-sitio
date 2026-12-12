import { Fragment, useEffect, useState, type FormEvent } from 'react';
import { guardar, leer } from '../../lib/almacen';
import { actualizarCaso, type Caso } from '../../lib/casos';
import { useCuenta } from '../../lib/cuenta';
import { CONDUCTOR_VACIO, armarSolicitud, solicitudComoTexto, validarConductor, type CampoConductor, type Conductor, type Solicitud } from '../../lib/solicitud';
import type { FechaCivil } from '../../lib/plazos';
import { Aviso, Campo, Externo } from '../Basicos';
import { Icono } from '../Icono';

interface PropsSolicitud {
  caso: Caso;
  hoy: FechaCivil;
  alVolver: () => void;
}

/** Pide los datos del conductor y arma la solicitud de audiencia, lista para copiar o imprimir. */
export function SolicitudAudiencia({ caso, hoy, alVolver }: PropsSolicitud) {
  const { cuenta } = useCuenta();
  const [conductor, setConductor] = useState<Conductor>(CONDUCTOR_VACIO);
  const [razones, setRazones] = useState('');
  const [errores, setErrores] = useState<Partial<Record<CampoConductor, string>>>({});
  const [solicitud, setSolicitud] = useState<Solicitud | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);

  // Recupera los datos escritos antes; si no hay, propone los de la cuenta.
  useEffect(() => {
    const guardado = leer<Conductor | null>('conductor', null);
    setConductor(guardado ?? { ...CONDUCTOR_VACIO, nombre: cuenta?.nombre ?? '', celular: cuenta?.celular ?? '' });
  }, [cuenta]);

  const cambiar = (campo: CampoConductor, valor: string) => {
    setConductor((actual) => ({ ...actual, [campo]: valor }));
    // Al corregir un campo, su mensaje de error desaparece.
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }));
  };

  const generar = (evento: FormEvent) => {
    evento.preventDefault();
    const encontrados = validarConductor(conductor);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    guardar('conductor', conductor);
    const armada = armarSolicitud(caso, conductor, razones, hoy);
    setSolicitud(armada);
    if (armada) actualizarCaso(caso.id, (actual) => ({ ...actual, solicitudGenerada: true }));
  };

  const copiar = async () => {
    if (!solicitud) return;
    try {
      await navigator.clipboard.writeText(solicitudComoTexto(solicitud));
      setCopiado('Texto copiado. Ya puedes pegarlo en un correo o en un documento.');
    } catch {
      setCopiado('No se pudo copiar. Selecciona el texto con el dedo o el ratón y cópialo.');
    }
  };

  if (solicitud) {
    return (
      <div className="detalle">
        <div className="acciones no-imprimir">
          <button type="button" className="boton" onClick={() => window.print()}>
            <Icono nombre="print" />
            Imprimir
          </button>
          <button type="button" className="boton boton--contorno" onClick={copiar}>
            <Icono nombre="copy" />
            Copiar texto
          </button>
        </div>
        {copiado && (
          <p className="mensaje mensaje--exito no-imprimir" role="status">
            {copiado}
          </p>
        )}
        <article className="documento" id="solicitud">
          <h3>{solicitud.titulo}</h3>
          <p>
            {solicitud.destinatario.map((linea, i) => (
              <Fragment key={linea}>
                {i > 0 && <br />}
                {linea}
              </Fragment>
            ))}
          </p>
          {solicitud.secciones.map((seccion) => (
            <section key={seccion.titulo}>
              <h4>{seccion.titulo}</h4>
              {seccion.parrafos.map((parrafo, i) => (
                <p key={i}>{parrafo}</p>
              ))}
            </section>
          ))}
          {solicitud.evidencias.length > 0 && (
            <section>
              <h4>Lista de evidencias</h4>
              <ol>
                {solicitud.evidencias.map((evidencia, i) => (
                  <li key={i}>{evidencia}</li>
                ))}
              </ol>
            </section>
          )}
          <section>
            <h4>Normas citadas</h4>
            <ul>
              {solicitud.normas.map((citada) => (
                <li key={citada.cita}>
                  <Externo href={citada.url}>{citada.cita}</Externo>
                </li>
              ))}
            </ul>
          </section>
          <p style={{ fontFamily: 'var(--fuente)', fontSize: '0.9375rem', color: 'var(--gris)' }}>{solicitud.aviso}</p>
        </article>
        <p className="secundario no-imprimir">
          Este documento es un modelo básico. Pregunta en tu organismo de tránsito cómo recibe las solicitudes y cómo agenda la audiencia.
        </p>
        <div className="acciones no-imprimir">
          <button type="button" className="boton boton--contorno" onClick={() => setSolicitud(null)}>
            Editar mis datos
          </button>
          <button type="button" className="boton boton--oscuro" onClick={alVolver}>
            Volver al caso
          </button>
        </div>
      </div>
    );
  }

  const campo = (id: CampoConductor, rotulo: string, ayuda: string, extra: { tipo?: string; modo?: 'numeric' | 'email' | 'tel'; mono?: boolean } = {}) => (
    <Campo id={`conductor-${id}`} rotulo={rotulo} ayuda={ayuda} error={errores[id]}>
      <input
        className={extra.mono ? 'campo__control campo__control--mono' : 'campo__control'}
        id={`conductor-${id}`}
        type={extra.tipo ?? 'text'}
        inputMode={extra.modo}
        value={conductor[id]}
        onChange={(evento) => cambiar(id, evento.target.value)}
        aria-invalid={Boolean(errores[id])}
        aria-describedby={errores[id] ? `conductor-${id}-error` : `conductor-${id}-ayuda`}
      />
    </Campo>
  );

  return (
    <form className="tarjeta formulario" onSubmit={generar} noValidate data-no-leer>
      <h3>Solicitud de audiencia</h3>
      <p className="secundario">Con estos datos VozVial arma el documento. Se guardan solo en este navegador.</p>
      {campo('nombre', 'Tu nombre completo', 'Como aparece en tu cédula.')}
      <div className="fila-campos">
        {campo('cedula', 'Número de cédula', 'Solo números, sin puntos.', { modo: 'numeric', mono: true })}
        {campo('celular', 'Celular', '10 dígitos, por ejemplo, 3001234567.', { modo: 'tel', mono: true })}
      </div>
      <div className="fila-campos">
        {campo('ciudad', 'Ciudad (opcional)', 'Donde vives.')}
        {campo('direccion', 'Dirección (opcional)', 'Para recibir la respuesta.')}
      </div>
      {campo('correo', 'Correo (opcional)', 'Por ejemplo, nombre@correo.com.', { tipo: 'email', modo: 'email' })}
      <Campo id="conductor-razones" rotulo="Tus razones (opcional)" ayuda="Cuenta con tus palabras por qué no estás de acuerdo.">
        <textarea
          className="campo__control"
          id="conductor-razones"
          value={razones}
          onChange={(evento) => setRazones(evento.target.value)}
          aria-describedby="conductor-razones-ayuda"
        />
      </Campo>
      <Aviso />
      <div className="acciones">
        <button type="submit" className="boton">
          <Icono nombre="doc" />
          Generar solicitud
        </button>
        <button type="button" className="boton boton--contorno" onClick={alVolver}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
