import { Fragment } from 'react';
import { Asistente } from '../componentes/Asistente';
import { Aviso, Destacado, Externo, Figura, Tabla, Termino } from '../componentes/Basicos';
import { Cabecera } from '../componentes/Cabecera';
import { Icono } from '../componentes/Icono';
import { CitaLiteral, CitaNorma } from '../componentes/Norma';
import { VideoGuia } from '../componentes/VideoGuia';
import { TEMAS_PREGUNTAS, preguntaPorId } from '../lib/buscador';
import { ENLACES, PREGUNTAS, norma, type Pregunta } from '../lib/datos';

function preguntasDe(ids: readonly string[]): Pregunta[] {
  return ids.map(preguntaPorId).filter((p): p is Pregunta => p !== null);
}

/** Nombres de las normas que citan las preguntas de un tema, sin repetir. */
function normasDe(preguntas: readonly Pregunta[]): string[] {
  return [...new Set(preguntas.flatMap((p) => p.citas.map((cita) => norma(cita).norma)))];
}

export function Preguntar() {
  return (
    <>
      <Cabecera titulo="Preguntar" bajada="Cada respuesta dice de qué ley sale." />

      <section className="seccion" aria-labelledby="titulo-asistente">
        <h2 id="titulo-asistente" className="solo-lector">
          Haz tu pregunta
        </h2>
        <Asistente />
      </section>

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-como">
        <h2 id="titulo-como">Cómo funciona</h2>
        <div className="columnas columnas--2">
          <div className="seccion">
            <Destacado tono="azul" titulo="Cada respuesta viene de un texto oficial">
              <p>
                VozVial no inventa respuestas. Busca tu pregunta entre <strong className="mono">{PREGUNTAS.length}</strong> preguntas verificadas y te muestra el artículo
                de la ley en que se basa.
              </p>
            </Destacado>
            <p>Por ejemplo, esto dice la ley cuando no estás de acuerdo con el comparendo:</p>
            <CitaLiteral
              id="L769-2002-art136"
              fragmento="Si el inculpado rechaza la comisión de la infracción, deberá comparecer ante el funcionario en audiencia pública para que éste decrete las pruebas conducentes que le sean solicitadas y las de oficio que considere útiles."
            />
            <h3>Cómo preguntar con tu voz</h3>
            <ol className="pasos">
              <li>Toca el micrófono amarillo.</li>
              <li>Si tu navegador pide permiso para usar el micrófono, acéptalo.</li>
              <li>Haz tu pregunta con tus palabras, como si hablaras con una persona.</li>
              <li>Revisa lo que VozVial entendió y toca «Enviar».</li>
              <li>Lee o escucha la respuesta y mira la norma en que se basa.</li>
            </ol>
          </div>
          <div className="seccion">
            <Figura
              src="/img/preguntar.svg"
              alt="Un micrófono amarillo con ondas de sonido y, al lado, una respuesta acompañada del cuadro azul de la norma."
              ancho={480}
              alto={300}
              ilustracion
            />
            <h3>Lo que VozVial no responde</h3>
            <ul className="lista">
              <li>
                Valores de multas en pesos: consúltalos en <Externo href={ENLACES.simit}>SIMIT</Externo>.
              </li>
              <li>Qué hacer en tu caso particular: eso lo define un abogado o tu organismo de tránsito.</li>
              <li>Preguntas sobre normas que no están en su base. En esos casos te dice que no tiene respuesta.</li>
            </ul>
            <p className="secundario">
              El dictado por voz lo hace tu navegador. Según el navegador, tu voz puede enviarse a su servicio de reconocimiento. Si prefieres, escribe tu pregunta.
            </p>
          </div>
        </div>
      </section>

      <VideoGuia id="preguntar" />

      <section className="seccion" aria-labelledby="titulo-temas">
        <h2 id="titulo-temas">Temas que VozVial sabe responder</h2>
        <p className="prosa">
          Hay preguntas sobre el <Termino id="comparendo">comparendo</Termino>, la <Termino id="fotodeteccion">fotodetección</Termino>, la{' '}
          <Termino id="audiencia">audiencia</Termino>, la <Termino id="inmovilizacion">inmovilización</Termino> y los plazos de{' '}
          <Termino id="caducidad">caducidad</Termino> y <Termino id="prescripcion">prescripción</Termino>.
        </p>
        <Tabla
          titulo="Preguntas verificadas por tema"
          columnas={['Tema', 'De qué trata', 'Preguntas', 'Normas que cita']}
          filas={TEMAS_PREGUNTAS.map((tema) => {
            const preguntas = preguntasDe(tema.preguntas);
            return [<a href={`#tema-${tema.id}`}>{tema.titulo}</a>, tema.descripcion, <strong className="mono">{preguntas.length}</strong>, normasDe(preguntas).join(', ')];
          })}
        />
      </section>

      <section className="seccion" aria-labelledby="titulo-frecuentes">
        <h2 id="titulo-frecuentes">Preguntas frecuentes</h2>
        <p className="prosa">Toca una pregunta para ver la respuesta y la norma. Están agrupadas por tema.</p>
        {TEMAS_PREGUNTAS.map((tema) => (
          <Fragment key={tema.id}>
            <h3 id={`tema-${tema.id}`}>{tema.titulo}</h3>
            <div className="rejilla rejilla--ancha" style={{ alignItems: 'start' }}>
              {preguntasDe(tema.preguntas).map((pregunta) => (
                <details className="plegable pregunta" key={pregunta.id}>
                  <summary>
                    {pregunta.pregunta}
                    <Icono nombre="chevR" className="icono--chico icono--giro" />
                  </summary>
                  <div className="pregunta__cuerpo">
                    <p>{pregunta.respuesta}</p>
                    <p className="secundario">
                      Norma:{' '}
                      {pregunta.citas.map((cita, i) => (
                        <Fragment key={cita}>
                          {i > 0 && '; '}
                          <CitaNorma id={cita} corta />
                        </Fragment>
                      ))}
                      .
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </Fragment>
        ))}
        <Aviso />
      </section>
    </>
  );
}
