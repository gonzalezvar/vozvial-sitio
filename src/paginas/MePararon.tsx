import { Aviso, Destacado, Figura, Senal, Tabla, Termino } from '../componentes/Basicos';
import { Cabecera } from '../componentes/Cabecera';
import { Grabadora } from '../componentes/Grabadora';
import { Icono } from '../componentes/Icono';
import { CitaLiteral } from '../componentes/Norma';
import { VideoGuia } from '../componentes/VideoGuia';
import { citaLarga } from '../lib/datos';
import { DIAS_VIA } from '../lib/plazos';

const DERECHOS_CLAVE: readonly { titulo: string; norma: string }[] = [
  { titulo: 'Puedes grabar el procedimiento', norma: 'L1801-2016-art21' },
  { titulo: 'Debes recibir copia del comparendo', norma: 'L769-2002-art135' },
  { titulo: 'Puedes pedir audiencia si no estás de acuerdo', norma: 'L769-2002-art136' },
];

export function MePararon() {
  return (
    <>
      <Cabecera titulo="Me pararon" bajada="Graba lo que pasa y ten tus derechos a la mano." />

      <section className="escena-oscura sobre-oscuro" aria-labelledby="titulo-grabar">
        <h2 id="titulo-grabar" className="solo-lector">
          Grabar lo que pasa
        </h2>
        <Grabadora />
        <h3>Tus derechos clave</h3>
        <ul className="derechos-clave">
          {DERECHOS_CLAVE.map((derecho) => (
            <li key={derecho.norma}>
              <a className="derecho" href="/derechos#tabla-derechos">
                <Senal forma="cuadro" tono="azul" icono="book" />
                <span style={{ flex: 1 }}>
                  <span className="derecho__titulo">{derecho.titulo}</span>
                  <span className="derecho__norma">{citaLarga(derecho.norma)}</span>
                </span>
                <Icono nombre="chevR" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-mientras">
        <h2 id="titulo-mientras">Mientras grabas</h2>
        <div className="columnas columnas--2">
          <div className="seccion">
            <ol className="pasos">
              <li>
                <strong>Deja el celular donde capte bien la voz.</strong>
                Puede ser en el tablero o en tu mano. No hace falta que lo estés mirando.
              </li>
              <li>
                <strong>Di en voz alta la fecha, la hora y el lugar.</strong>
                Así quedan también dentro del audio.
              </li>
              <li>
                <strong>Pide tu copia del comparendo.</strong>
                El agente debe entregártela.
              </li>
              <li>
                <strong>Habla con calma.</strong>
                Lo que quede grabado es evidencia de tu caso.
              </li>
              <li>
                <strong>Toca «Terminar y guardar».</strong>
                El audio queda en Mis casos, listo para cuando registres el comparendo.
              </li>
            </ol>
          </div>
          <div className="seccion">
            <Figura
              src="/img/me-pararon.svg"
              alt="Un celular con la pantalla de grabación: un punto rojo, el cronómetro, el botón amarillo para terminar y los datos de hora y ubicación."
              ancho={480}
              alto={300}
              ilustracion
            />
            <h3>Qué guarda VozVial</h3>
            <ul className="lista">
              <li>El audio de lo que se dijo.</li>
              <li>La fecha y la hora en que empezó la grabación.</li>
              <li>La ubicación, solo si das permiso.</li>
            </ul>
          </div>
        </div>
      </section>

      <VideoGuia id="me-pararon" />

      <section className="seccion" aria-labelledby="titulo-datos-momento">
        <h2 id="titulo-datos-momento">Los datos del momento</h2>
        <p className="prosa">
          Cuando termines, registra también el <Termino id="comparendo">comparendo</Termino> en <a href="/mis-casos">Mis casos</a>. Desde ese día corren tus{' '}
          <strong className="mono">{DIAS_VIA}</strong> <Termino id="dia-habil">días hábiles</Termino> para presentarte.
        </p>
        <Tabla
          titulo="Qué se guarda al grabar y para qué sirve"
          columnas={['Dato', 'Para qué sirve', 'Dónde queda']}
          filas={[
            ['Audio', 'Recordar lo que se dijo y aportarlo como prueba en la audiencia.', 'En este navegador.'],
            ['Fecha y hora', 'Saber desde cuándo corre tu plazo.', 'En este navegador.'],
            ['Ubicación', 'Ubicar el lugar de los hechos en un mapa.', 'En este navegador, solo si das permiso.'],
          ]}
        />
        <Destacado tono="azul" titulo="La ley permite grabar los procedimientos de Policía">
          <p>
            Nadie puede impedir que se grabe un procedimiento de Policía, salvo las restricciones que una ley diga de forma expresa. La norma habla de la Policía; no dice de
            forma expresa si cubre a los agentes de tránsito que no son policías.
          </p>
        </Destacado>
        <CitaLiteral
          id="L1801-2016-art21"
          fragmento="Todo procedimiento policivo podrá ser grabado mediante cualquier medio de las tecnologías de información y comunicación, por lo que le está prohibido a cualquier persona, salvo las restricciones expresas de ley, impedir que sean realizadas dichas grabaciones."
        />
        <Aviso />
      </section>
    </>
  );
}
