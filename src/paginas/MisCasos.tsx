import { Aviso, Destacado, Externo, Figura, Senal, Tabla, Termino } from '../componentes/Basicos';
import { Cabecera } from '../componentes/Cabecera';
import { GestorCasos } from '../componentes/casos/GestorCasos';
import { CitaLiteral } from '../componentes/Norma';
import { VideoGuia } from '../componentes/VideoGuia';
import { ENLACES } from '../lib/datos';

export function MisCasos() {
  return (
    <>
      <Cabecera titulo="Mis casos" bajada="Primero los que vencen más pronto." />

      <section className="seccion" aria-labelledby="titulo-lista">
        <h2 id="titulo-lista" className="solo-lector">
          Tus casos
        </h2>
        <GestorCasos />
      </section>

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-que-es-caso">
        <h2 id="titulo-que-es-caso">Qué es un caso</h2>
        <div className="columnas columnas--2">
          <div className="seccion">
            <p className="prosa">
              Un caso reúne todo lo de un <Termino id="comparendo">comparendo</Termino>: <strong>sus datos, tu fecha límite y las evidencias</strong> que vas guardando.
              Así no dependes de la memoria ni de papeles sueltos.
            </p>
            <p>Todo empieza con la copia que te entregan. La ley lo dice así:</p>
            <CitaLiteral id="L769-2002-art135" fragmento="Al conductor se le entregará copia de la orden de comparendo." />
            <Destacado titulo="Tus casos no salen de este navegador">
              <p>
                VozVial los guarda en tu celular o computador. Si cambias de dispositivo o borras los datos del navegador, no estarán allí. Puedes protegerlos con un PIN en{' '}
                <a href="/ajustes#cuenta">Ajustes</a>.
              </p>
            </Destacado>
            <h3>Para registrar tu comparendo</h3>
            <ol className="pasos">
              <li>Ten a la mano el comparendo, en papel o en el mensaje que recibiste.</li>
              <li>Toca «Registrar un comparendo».</li>
              <li>Escribe el número, la fecha, la placa y el código de infracción.</li>
              <li>Indica si fue en la vía o por fotodetección.</li>
              <li>
                Guarda. VozVial calcula tu plazo en <Termino id="dia-habil">días hábiles</Termino> y pone el caso en su lugar de la lista.
              </li>
            </ol>
          </div>
          <div className="seccion">
            <Figura
              src="/img/mis-casos.svg"
              alt="Una carpeta con un documento y una línea de avance, junto a un rombo amarillo con un reloj y un círculo rojo de alerta."
              ancho={480}
              alto={300}
              ilustracion
            />
            <h3>Qué puedes guardar como evidencia</h3>
            <ul className="lista">
              <li>
                El audio que grabas con <a href="/me-pararon">Me pararon</a>.
              </li>
              <li>Fotos del lugar, de las señales o del comparendo.</li>
              <li>Notas con lo que recuerdas: la hora, el lugar y lo que te dijeron.</li>
            </ul>
            <p className="secundario">
              Con el caso completo puedes generar la solicitud de <Termino id="audiencia">audiencia</Termino>, lista para imprimir o copiar.
            </p>
          </div>
        </div>
      </section>

      <VideoGuia id="mis-casos" />

      <section className="seccion" aria-labelledby="titulo-estados">
        <h2 id="titulo-estados">Qué significa cada estado</h2>
        <Tabla
          titulo="Estados de un caso y qué hacer en cada uno"
          columnas={['Estado', 'Señal', 'Qué quiere decir', 'Qué hacer']}
          filas={[
            [
              'Vence hoy',
              <span style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                <Senal forma="circulo" tono="rojo" icono="excl" /> Círculo rojo
              </span>,
              'Hoy es el último día hábil del plazo.',
              'Preséntate hoy ante la autoridad de tránsito.',
            ],
            [
              'Quedan días hábiles',
              <span style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                <Senal forma="rombo" icono="clock" /> Rombo amarillo
              </span>,
              'El plazo sigue vigente.',
              'Decide si aceptas la infracción o pides audiencia, y reúne tus pruebas.',
            ],
            [
              'Grabación o caso guardado',
              <span style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                <Senal forma="cuadro" tono="suave" icono="mic" /> Cuadro azul
              </span>,
              'Hay un audio o una nota, pero todavía no hay comparendo.',
              'Registra el comparendo cuando lo tengas.',
            ],
            [
              'Plazo vencido',
              <span style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center' }}>
                <Senal forma="cuadro" tono="gris" icono="clock" /> Cuadro gris
              </span>,
              'Ya pasó la fecha límite para presentarte.',
              <>
                Consulta el estado del proceso en tu organismo de tránsito o en <Externo href={ENLACES.simit}>SIMIT</Externo>.
              </>,
            ],
          ]}
        />
        <Aviso />
      </section>
    </>
  );
}
