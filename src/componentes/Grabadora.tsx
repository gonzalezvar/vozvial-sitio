import { useCallback, useEffect, useRef, useState } from 'react';
import { guardarArchivo } from '../lib/almacen';
import { agregarCaso, type Ubicacion } from '../lib/casos';
import { duracionTexto, fechaSuelta, horaTexto, idNuevo } from '../lib/formato';
import { FechaCivil } from '../lib/plazos';
import { Campo } from './Basicos';
import { Icono } from './Icono';

type Etapa =
  | { paso: 'lista' }
  | { paso: 'pidiendo' }
  | { paso: 'grabando'; inicio: Date }
  | { paso: 'guardado'; casoId: string; audio: string | null; segundos: number }
  | { paso: 'sin-microfono'; mensaje: string };

type EstadoUbicacion = { clase: 'buscando' } | { clase: 'lista'; ubicacion: Ubicacion } | { clase: 'sin-ubicacion'; motivo: string };

const FORMATOS = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];

function formatoDisponible(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  return FORMATOS.find((formato) => MediaRecorder.isTypeSupported(formato));
}

function fechaHora(momento: Date): string {
  const fecha = FechaCivil.de(momento.getFullYear(), momento.getMonth() + 1, momento.getDate());
  return `${fechaSuelta(fecha)}, ${horaTexto(momento)}`;
}

/** Graba el audio del procedimiento con fecha, hora y ubicación, y lo guarda como un caso. */
export function Grabadora() {
  const [etapa, setEtapa] = useState<Etapa>({ paso: 'lista' });
  const [segundos, setSegundos] = useState(0);
  const [ubicacion, setUbicacion] = useState<EstadoUbicacion>({ clase: 'buscando' });
  const [confirmarDescarte, setConfirmarDescarte] = useState(false);
  const [nota, setNota] = useState('');
  const [fallo, setFallo] = useState<string | null>(null);

  const grabadora = useRef<MediaRecorder | null>(null);
  const flujo = useRef<MediaStream | null>(null);
  const partes = useRef<Blob[]>([]);
  const ubicacionActual = useRef<Ubicacion | null>(null);
  const pantalla = useRef<{ release: () => Promise<void> } | null>(null);
  const descartada = useRef(false);

  const soltarRecursos = useCallback(() => {
    flujo.current?.getTracks().forEach((pista) => pista.stop());
    flujo.current = null;
    void pantalla.current?.release().catch(() => undefined);
    pantalla.current = null;
  }, []);

  useEffect(
    () => () => {
      descartada.current = true;
      if (grabadora.current?.state === 'recording') grabadora.current.stop();
      soltarRecursos();
    },
    [soltarRecursos],
  );

  // Cronómetro: cuenta desde la hora de inicio, no por acumulación.
  useEffect(() => {
    if (etapa.paso !== 'grabando') return;
    const inicio = etapa.inicio.getTime();
    const reloj = window.setInterval(() => setSegundos(Math.floor((Date.now() - inicio) / 1000)), 250);
    return () => window.clearInterval(reloj);
  }, [etapa]);

  // Mientras graba, el navegador avisa antes de cerrar la pestaña.
  useEffect(() => {
    if (etapa.paso !== 'grabando') return;
    const avisar = (evento: BeforeUnloadEvent) => evento.preventDefault();
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, [etapa.paso]);

  const buscarUbicacion = () => {
    ubicacionActual.current = null;
    if (!('geolocation' in navigator)) {
      setUbicacion({ clase: 'sin-ubicacion', motivo: 'Este navegador no da la ubicación.' });
      return;
    }
    setUbicacion({ clase: 'buscando' });
    navigator.geolocation.getCurrentPosition(
      (posicion) => {
        const encontrada = { latitud: posicion.coords.latitude, longitud: posicion.coords.longitude };
        ubicacionActual.current = encontrada;
        setUbicacion({ clase: 'lista', ubicacion: encontrada });
      },
      (error) =>
        setUbicacion({
          clase: 'sin-ubicacion',
          motivo: error.code === error.PERMISSION_DENIED ? 'Sin ubicación: no diste permiso.' : 'Sin ubicación: no se pudo obtener.',
        }),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  };

  const empezar = async () => {
    setFallo(null);
    setConfirmarDescarte(false);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setEtapa({ paso: 'sin-microfono', mensaje: 'Este navegador no permite grabar audio. Puedes guardar una nota escrita.' });
      return;
    }
    setEtapa({ paso: 'pidiendo' });
    try {
      const audio = await navigator.mediaDevices.getUserMedia({ audio: true });
      flujo.current = audio;
      const formato = formatoDisponible();
      const nueva = new MediaRecorder(audio, formato ? { mimeType: formato } : undefined);
      const inicio = new Date();
      partes.current = [];
      descartada.current = false;
      nueva.ondataavailable = (evento) => {
        if (evento.data.size > 0) partes.current.push(evento.data);
      };
      nueva.onstop = () => {
        soltarRecursos();
        if (descartada.current) return;
        void guardarGrabacion(new Blob(partes.current, { type: nueva.mimeType || formato || 'audio/webm' }), inicio);
      };
      grabadora.current = nueva;
      // Entrega datos cada segundo: si algo falla, se pierde lo mínimo.
      nueva.start(1000);
      setSegundos(0);
      setEtapa({ paso: 'grabando', inicio });
      buscarUbicacion();
      try {
        const conBloqueo = navigator as Navigator & { wakeLock?: { request: (tipo: 'screen') => Promise<{ release: () => Promise<void> }> } };
        pantalla.current = (await conBloqueo.wakeLock?.request('screen')) ?? null;
      } catch {
        // Mantener la pantalla encendida es opcional.
      }
    } catch (causa) {
      soltarRecursos();
      const denegado = causa instanceof DOMException && (causa.name === 'NotAllowedError' || causa.name === 'SecurityError');
      setEtapa({
        paso: 'sin-microfono',
        mensaje: denegado
          ? 'No hay permiso para usar el micrófono. Actívalo en tu navegador y vuelve a intentarlo, o guarda una nota escrita.'
          : 'No encontré un micrófono que funcione. Puedes guardar una nota escrita.',
      });
    }
  };

  const guardarGrabacion = async (audio: Blob, inicio: Date) => {
    const duracion = Math.max(1, Math.round((Date.now() - inicio.getTime()) / 1000));
    try {
      const archivoId = idNuevo();
      await guardarArchivo(archivoId, audio);
      const caso = agregarCaso({
        creadoEn: inicio.toISOString(),
        comparendo: null,
        ubicacion: ubicacionActual.current,
        evidencias: [{ id: idNuevo(), tipo: 'audio', creadoEn: inicio.toISOString(), archivoId, duracion }],
      });
      setEtapa({ paso: 'guardado', casoId: caso.id, audio: URL.createObjectURL(audio), segundos: duracion });
    } catch {
      setFallo('No se pudo guardar el audio en este navegador. Revisa si tienes espacio libre.');
      setEtapa({ paso: 'lista' });
    }
  };

  const terminar = () => {
    if (grabadora.current?.state === 'recording') grabadora.current.stop();
  };

  const descartar = () => {
    descartada.current = true;
    if (grabadora.current?.state === 'recording') grabadora.current.stop();
    soltarRecursos();
    setConfirmarDescarte(false);
    setEtapa({ paso: 'lista' });
  };

  const guardarNota = () => {
    const texto = nota.trim();
    if (texto === '') return;
    const ahora = new Date().toISOString();
    const caso = agregarCaso({ creadoEn: ahora, comparendo: null, ubicacion: null, evidencias: [{ id: idNuevo(), tipo: 'nota', creadoEn: ahora, texto }] });
    setNota('');
    setEtapa({ paso: 'guardado', casoId: caso.id, audio: null, segundos: 0 });
  };

  const otraVez = () => {
    if (etapa.paso === 'guardado' && etapa.audio) URL.revokeObjectURL(etapa.audio);
    setEtapa({ paso: 'lista' });
  };

  return (
    <div className="seccion" data-no-leer>
      {fallo && (
        <p className="mensaje mensaje--error" role="alert">
          <Icono nombre="excl" />
          {fallo}
        </p>
      )}

      {(etapa.paso === 'lista' || etapa.paso === 'pidiendo') && (
        <>
          <button type="button" className="me-pararon" onClick={empezar} disabled={etapa.paso === 'pidiendo'}>
            <span className="boton-grabar" aria-hidden="true" />
            <span>
              <span className="me-pararon__titulo">Me pararon</span>
              <span className="me-pararon__detalle">{etapa.paso === 'pidiendo' ? 'Esperando el permiso del micrófono…' : 'Toca para grabar lo que pasa'}</span>
            </span>
          </button>
          <p className="secundario">Tu navegador te pedirá permiso para usar el micrófono y la ubicación. La grabación empieza en cuanto lo aceptes.</p>
        </>
      )}

      {etapa.paso === 'grabando' && (
        <>
          <div className="grabadora" role="status" aria-label={`Grabando, ${duracionTexto(segundos)}`}>
            <p className="grabando">Grabando</p>
            <p className="cronometro" aria-hidden="true">
              {duracionTexto(segundos)}
            </p>
            <div className="ondas" aria-hidden="true">
              {Array.from({ length: 15 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
            <p className="secundario">El audio se guarda solo en este navegador</p>
          </div>
          <button type="button" className="boton boton--ancho" onClick={terminar}>
            <Icono nombre="stop" />
            Terminar y guardar
          </button>
          {confirmarDescarte ? (
            <div className="tarjeta" style={{ color: 'var(--tinta)' }}>
              <p style={{ fontWeight: 800 }}>¿Descartar esta grabación?</p>
              <p>El audio se pierde y no se guarda ningún caso.</p>
              <div className="acciones">
                <button type="button" className="boton boton--rojo" onClick={descartar}>
                  Sí, descartar
                </button>
                <button type="button" className="boton boton--contorno" onClick={() => setConfirmarDescarte(false)}>
                  Seguir grabando
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="boton boton--contorno-claro boton--ancho" onClick={() => setConfirmarDescarte(true)}>
              <Icono nombre="trash" />
              Descartar grabación
            </button>
          )}
          <p className="dato-momento">
            <Icono nombre="clock" />
            <span>{fechaHora(etapa.inicio)}</span>
          </p>
          <p className="dato-momento">
            <Icono nombre="pin" />
            <span>
              {ubicacion.clase === 'buscando' && 'Buscando tu ubicación…'}
              {ubicacion.clase === 'sin-ubicacion' && ubicacion.motivo}
              {ubicacion.clase === 'lista' && (
                <>
                  Ubicación:{' '}
                  <span className="mono">
                    {ubicacion.ubicacion.latitud.toFixed(4)}, {ubicacion.ubicacion.longitud.toFixed(4)}
                  </span>
                </>
              )}
            </span>
          </p>
        </>
      )}

      {etapa.paso === 'guardado' && (
        <>
          <p className="mensaje mensaje--exito" role="status">
            <Icono nombre="check" />
            <span>
              {etapa.audio ? (
                <>
                  Grabación de <span className="mono">{duracionTexto(etapa.segundos)}</span> guardada en Mis casos.
                </>
              ) : (
                'Nota guardada en Mis casos.'
              )}
            </span>
          </p>
          {etapa.audio && <audio controls src={etapa.audio} style={{ width: '100%' }} />}
          <div className="acciones">
            <a className="boton" href={`/mis-casos?caso=${encodeURIComponent(etapa.casoId)}&registrar=1`}>
              <Icono nombre="plus" />
              Registrar el comparendo
            </a>
            <a className="boton boton--contorno-claro" href={`/mis-casos?caso=${encodeURIComponent(etapa.casoId)}`}>
              Ver el caso
            </a>
          </div>
          <button type="button" className="enlace-boton" onClick={otraVez}>
            Grabar de nuevo
          </button>
        </>
      )}

      {etapa.paso === 'sin-microfono' && (
        <>
          <p className="mensaje mensaje--error" role="alert">
            <Icono nombre="excl" />
            {etapa.mensaje}
          </p>
          <div className="tarjeta" style={{ color: 'var(--tinta)' }}>
            <Campo id="nota-momento" rotulo="Nota de lo que pasó" ayuda="Escribe la hora, el lugar y lo que te dijeron.">
              <textarea className="campo__control" id="nota-momento" value={nota} onChange={(evento) => setNota(evento.target.value)} aria-describedby="nota-momento-ayuda" />
            </Campo>
            <div className="acciones">
              <button type="button" className="boton boton--oscuro" onClick={guardarNota} disabled={nota.trim() === ''}>
                Guardar nota
              </button>
              <button type="button" className="boton boton--contorno" onClick={() => setEtapa({ paso: 'lista' })}>
                Intentar grabar de nuevo
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
