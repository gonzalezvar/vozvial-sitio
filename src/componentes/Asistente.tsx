import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAjustes } from '../lib/ajustes';
import { buscarRespuesta, preguntaPorId, type ResultadoBusqueda } from '../lib/buscador';
import { ENLACES, type Pregunta } from '../lib/datos';
import { MENSAJES_VOZ, detenerVoz, dictar, hayDictado, leerEnVoz } from '../lib/voz';
import { Aviso, Campo, Externo } from './Basicos';
import { Icono } from './Icono';
import { TarjetaNorma } from './Norma';

const SUGERIDAS = ['PV-002', 'PV-020', 'PV-005', 'PV-010'];

type Etapa =
  | { paso: 'inicio' }
  | { paso: 'confirmar'; texto: string }
  | { paso: 'respuesta'; texto: string; resultado: ResultadoBusqueda };

function Sugerencias({ preguntas, alElegir }: { preguntas: readonly Pregunta[]; alElegir: (pregunta: Pregunta) => void }) {
  return (
    <ul className="sugerencias">
      {preguntas.map((pregunta) => (
        <li key={pregunta.id}>
          <button type="button" className="sugerencia" onClick={() => alElegir(pregunta)}>
            {pregunta.pregunta}
            <Icono nombre="chevR" className="icono--chico" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * Asistente de preguntas: escucha o lee la pregunta, busca la respuesta
 * verificada y muestra la norma en que se basa. Si no la encuentra, lo dice.
 */
export function Asistente() {
  const { ajustes } = useAjustes();
  const [etapa, setEtapa] = useState<Etapa>({ paso: 'inicio' });
  const [escuchando, setEscuchando] = useState(false);
  const [parcial, setParcial] = useState('');
  const [escrito, setEscrito] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const [leyendo, setLeyendo] = useState(false);
  const detenerDictado = useRef<(() => void) | null>(null);
  const campoTexto = useRef<HTMLInputElement>(null);
  const zonaRespuesta = useRef<HTMLDivElement>(null);
  const sugeridas = SUGERIDAS.map(preguntaPorId).filter((p): p is Pregunta => p !== null);

  useEffect(
    () => () => {
      detenerDictado.current?.();
      detenerVoz();
    },
    [],
  );

  const leer = (texto: string) => {
    setAviso(null);
    setLeyendo(true);
    leerEnVoz([texto], {
      alTerminar: () => setLeyendo(false),
      alFallar: (motivo) => {
        setLeyendo(false);
        setAviso(MENSAJES_VOZ[motivo]);
      },
    });
  };

  const responder = (texto: string, porVoz: boolean, pregunta?: Pregunta) => {
    const limpio = texto.trim();
    if (limpio === '') return;
    const resultado: ResultadoBusqueda = pregunta ? { respuesta: pregunta, puntaje: 1, sugerencias: [] } : buscarRespuesta(limpio);
    setEtapa({ paso: 'respuesta', texto: limpio, resultado });
    setEscrito('');
    // La respuesta queda a la vista y con el foco, para lectores de pantalla.
    window.setTimeout(() => {
      zonaRespuesta.current?.focus({ preventScroll: true });
      zonaRespuesta.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }, 50);
    if (porVoz && ajustes.leerEnVoz && resultado.respuesta) leer(resultado.respuesta.respuesta);
  };

  const alternarDictado = () => {
    if (escuchando) {
      detenerDictado.current?.();
      return;
    }
    if (!hayDictado()) {
      setAviso('Este navegador no tiene dictado por voz. Escribe tu pregunta en el campo de abajo.');
      campoTexto.current?.focus();
      return;
    }
    detenerVoz();
    setLeyendo(false);
    setAviso(null);
    setParcial('');
    setEscuchando(true);
    let ultimo = '';
    detenerDictado.current = dictar({
      alEscuchar: (texto) => {
        ultimo = texto;
        setParcial(texto);
      },
      alFallar: (mensaje) => setAviso(mensaje),
      alTerminar: () => {
        setEscuchando(false);
        setParcial('');
        detenerDictado.current = null;
        if (ultimo !== '') setEtapa({ paso: 'confirmar', texto: ultimo });
      },
    });
  };

  const enviarEscrito = (evento: FormEvent) => {
    evento.preventDefault();
    responder(escrito, false);
  };

  const otraPregunta = () => {
    detenerVoz();
    setLeyendo(false);
    setAviso(null);
    setEtapa({ paso: 'inicio' });
  };

  return (
    <div className="columnas columnas--2 asistente-columnas">
      <div className="asistente" data-no-leer>
        <div className="hablar sobre-oscuro">
          <button type="button" className="microfono" aria-pressed={escuchando} onClick={alternarDictado}>
            <Icono nombre={escuchando ? 'stop' : 'mic'} className="icono--grande" />
            <span className="solo-lector">{escuchando ? 'Dejar de escuchar' : 'Hacer mi pregunta con la voz'}</span>
          </button>
          <p className="hablar__titulo">{escuchando ? 'Te estoy escuchando…' : 'Toca el micrófono y haz tu pregunta'}</p>
          <p className="secundario" aria-live="polite">
            {escuchando ? parcial || 'Habla con tus palabras.' : 'Te escucho en español'}
          </p>
        </div>

        {aviso && (
          <p className="mensaje mensaje--error" role="alert">
            <Icono nombre="excl" />
            {aviso}
          </p>
        )}

        {etapa.paso === 'confirmar' && (
          <div className="tarjeta">
            <p className="rotulo">Esto entendí</p>
            <p style={{ fontSize: '1.1875rem', fontWeight: 700 }}>{etapa.texto}</p>
            <div className="acciones">
              <button type="button" className="boton boton--oscuro" onClick={() => responder(etapa.texto, true)}>
                Enviar
              </button>
              <button
                type="button"
                className="boton boton--contorno"
                onClick={() => {
                  setEscrito(etapa.texto);
                  setEtapa({ paso: 'inicio' });
                  window.setTimeout(() => campoTexto.current?.focus(), 0);
                }}
              >
                Corregir
              </button>
            </div>
          </div>
        )}

        <form className="tarjeta formulario" onSubmit={enviarEscrito}>
          <Campo id="pregunta-escrita" rotulo="O escribe tu pregunta" ayuda="Por ejemplo: ¿cuánto tiempo tengo para presentarme?">
            <input
              ref={campoTexto}
              className="campo__control"
              id="pregunta-escrita"
              type="text"
              value={escrito}
              onChange={(evento) => setEscrito(evento.target.value)}
              aria-describedby="pregunta-escrita-ayuda"
              autoComplete="off"
              enterKeyHint="send"
            />
          </Campo>
          <button type="submit" className="boton boton--ancho" disabled={escrito.trim() === ''}>
            <Icono nombre="search" />
            Preguntar
          </button>
        </form>

        <p className="rotulo">O elige una pregunta</p>
        <Sugerencias preguntas={sugeridas} alElegir={(pregunta) => responder(pregunta.pregunta, false, pregunta)} />
      </div>

      <div className="asistente" ref={zonaRespuesta} tabIndex={-1} aria-live="polite" id="respuesta">
        {etapa.paso !== 'respuesta' && (
          <div className="tarjeta tarjeta--borde">
            <p className="rotulo rotulo--azul">Respuesta</p>
            <p>Aquí aparece la respuesta, con la norma en que se basa y un botón para escucharla.</p>
          </div>
        )}

        {etapa.paso === 'respuesta' && (
          <>
            <div className="preguntaste sobre-oscuro">
              <p className="rotulo" style={{ color: 'var(--gris-claro)' }}>
                Preguntaste
              </p>
              <p>{etapa.texto}</p>
            </div>

            {etapa.resultado.respuesta ? (
              <>
                <div className="tarjeta">
                  <p className="rotulo rotulo--azul">Respuesta</p>
                  {etapa.resultado.respuesta.pregunta !== etapa.texto && (
                    <p className="secundario">Pregunta verificada: {etapa.resultado.respuesta.pregunta}</p>
                  )}
                  <p className="respuesta__texto">{etapa.resultado.respuesta.respuesta}</p>
                  {ajustes.leerEnVoz && (
                    <button
                      type="button"
                      className="boton boton--suave boton--ancho"
                      onClick={() => {
                        if (leyendo) {
                          detenerVoz();
                          setLeyendo(false);
                        } else if (etapa.resultado.respuesta) {
                          leer(etapa.resultado.respuesta.respuesta);
                        }
                      }}
                    >
                      <Icono nombre={leyendo ? 'stop' : 'vol'} />
                      {leyendo ? 'Detener la lectura' : 'Repetir en voz alta'}
                    </button>
                  )}
                </div>
                <h3>En qué norma se basa</h3>
                {etapa.resultado.respuesta.citas.map((cita) => (
                  <TarjetaNorma key={cita} id={cita} />
                ))}
              </>
            ) : (
              <div className="tarjeta">
                <p className="rotulo rotulo--azul">Sin respuesta verificada</p>
                <p className="respuesta__texto">No tengo una respuesta verificada para esa pregunta.</p>
                <p>
                  VozVial solo responde con lo que está en su base de normas. Prueba con otras palabras, consulta{' '}
                  <Externo href={ENLACES.simit}>SIMIT</Externo> o pregunta en tu organismo de tránsito.
                </p>
                {etapa.resultado.sugerencias.length > 0 && (
                  <>
                    <p className="rotulo">Quizá quisiste preguntar</p>
                    <Sugerencias preguntas={etapa.resultado.sugerencias} alElegir={(pregunta) => responder(pregunta.pregunta, false, pregunta)} />
                  </>
                )}
              </div>
            )}

            <Aviso />
            <button type="button" className="boton boton--ancho" onClick={otraPregunta}>
              Hacer otra pregunta
            </button>
          </>
        )}
      </div>
    </div>
  );
}
