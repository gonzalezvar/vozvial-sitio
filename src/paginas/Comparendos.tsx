import type { ReactNode } from 'react';
import { Aviso, Destacado, Externo, Figura, Tabla, Termino } from '../componentes/Basicos';
import { Cabecera } from '../componentes/Cabecera';
import { Calculadora } from '../componentes/Calculadora';
import { BuscadorCodigo, TablaFestivos } from '../componentes/HerramientasComparendo';
import { CitaNorma } from '../componentes/Norma';
import { VideoGuia } from '../componentes/VideoGuia';
import { ENLACES, GRUPOS_INFRACCION, INFRACCIONES, buscarInfraccion, norma } from '../lib/datos';
import { DIAS_FOTODETECCION, DIAS_VIA } from '../lib/plazos';

const GLOSARIO: readonly { id: string; termino: string; definicion: ReactNode; fuente: ReactNode; rotulo?: string }[] = [
  {
    id: 'comparendo',
    termino: 'Comparendo',
    definicion: 'Orden formal para que te presentes ante la autoridad de tránsito por una presunta infracción. No es la multa.',
    fuente: <CitaNorma id="L769-2002-art2" corta />,
  },
  { id: 'multa', termino: 'Multa', definicion: 'Sanción en dinero.', fuente: <CitaNorma id="L769-2002-art2" corta /> },
  {
    id: 'infraccion',
    termino: 'Infracción',
    definicion: 'Violación de una norma de tránsito. Es simple si solo se viola la norma y compleja si hay un daño material.',
    fuente: <CitaNorma id="L769-2002-art2" corta />,
  },
  {
    id: 'inmovilizacion',
    termino: 'Inmovilización',
    definicion: 'Suspensión temporal de la circulación de un vehículo.',
    fuente: <CitaNorma id="L769-2002-art2" corta />,
  },
  {
    id: 'agente',
    termino: 'Agente de tránsito',
    definicion: 'Funcionario o persona civil identificada que tiene autoridad para regular y controlar el tránsito.',
    fuente: <CitaNorma id="L769-2002-art2" corta />,
  },
  {
    id: 'organismo',
    termino: 'Organismo de tránsito',
    definicion: 'Oficina municipal, distrital o departamental que organiza y dirige el tránsito en su territorio.',
    fuente: <CitaNorma id="L769-2002-art2" corta />,
  },
  {
    id: 'dia-habil',
    termino: 'Día hábil',
    definicion: 'Día que cuenta para un plazo. VozVial cuenta de lunes a viernes y no cuenta los festivos.',
    fuente: 'criterio de cálculo de VozVial; el Código de Tránsito no lo define',
  },
  {
    id: 'fotodeteccion',
    termino: 'Fotodetección',
    definicion: 'Detección de una infracción con cámaras u otros equipos que identifican el vehículo o al conductor. También se le dice fotomulta.',
    fuente: <CitaNorma id="L1843-2017-art1" corta />,
  },
  {
    id: 'audiencia',
    termino: 'Audiencia pública',
    definicion: 'Reunión ante el funcionario de tránsito en la que explicas tu versión y se decretan las pruebas.',
    fuente: <CitaNorma id="L769-2002-art136" corta />,
  },
  {
    id: 'impugnar',
    termino: 'Impugnar',
    definicion: 'Decir que no estás de acuerdo con el comparendo y pedir que se revise.',
    fuente: 'explicación de VozVial',
  },
  {
    id: 'apoderado',
    termino: 'Apoderado',
    definicion: 'Persona que te representa en el proceso. Debe ser abogado en ejercicio.',
    fuente: <CitaNorma id="L769-2002-art138" corta />,
  },
  {
    id: 'caducidad',
    termino: 'Caducidad',
    definicion: 'Plazo de un año, contado desde los hechos, que tiene la autoridad para decidir si te sanciona.',
    fuente: <CitaNorma id="L769-2002-art161" corta />,
  },
  {
    id: 'prescripcion',
    termino: 'Prescripción',
    definicion: 'Las sanciones de tránsito prescriben en tres años, contados desde que ocurrió el hecho.',
    fuente: <CitaNorma id="L769-2002-art159" corta />,
  },
  {
    id: 'runt',
    termino: 'RUNT',
    definicion: 'Registro Único Nacional de Tránsito. A la dirección que tienes registrada allí te envían los comparendos por fotodetección.',
    rotulo: 'Trámite',
    fuente: <Externo href={ENLACES.runtActualizarDatos}>actualizar mis datos en el RUNT</Externo>,
  },
  {
    id: 'simit',
    termino: 'SIMIT',
    definicion:
      'Sistema Integrado de Información sobre Multas y Sanciones por Infracciones de Tránsito. Lo mantiene la Federación Colombiana de Municipios. Allí consultas tus multas.',
    rotulo: 'Consulta',
    fuente: <Externo href={ENLACES.simit}>portal de SIMIT</Externo>,
  },
];

export function Comparendos() {
  const definicion = (norma('L769-2002-art2').literal ?? '').split('\n').find((linea) => linea.startsWith('Comparendo:')) ?? '';

  return (
    <>
      <Cabecera titulo="Comparendos y plazos" bajada="Calcula tu fecha límite y entiende qué dice tu comparendo." />

      <section className="seccion" aria-labelledby="titulo-que-es">
        <h2 id="titulo-que-es">Qué es un comparendo</h2>
        <div className="columnas columnas--2">
          <div className="prosa">
            <p>
              El comparendo es el papel, o el mensaje, con el que la autoridad de tránsito te ordena presentarte. <strong>No es todavía una multa.</strong> A partir de él
              empieza a correr un plazo.
            </p>
            <blockquote className="literal literal--corta" cite={norma('L769-2002-art2').url}>
              «{definicion.replace(/\.$/, '')}».
            </blockquote>
            <p className="fuente-cita">
              <CitaNorma id="L769-2002-art2" />.
            </p>
            <Destacado titulo="Dos plazos, según cómo llegó">
              <p>
                En la vía: <strong className="mono">{DIAS_VIA}</strong> días hábiles. Por fotodetección: <strong className="mono">{DIAS_FOTODETECCION}</strong> días hábiles
                desde que lo recibes.
              </p>
            </Destacado>
          </div>
          <Figura
            src="/img/plazo-dias.svg"
            alt="Calendario de tres semanas, de lunes a domingo. El comparendo se entrega un viernes. El sábado, el domingo y el lunes festivo aparecen tachados. Cinco días hábiles, marcados con puntos del uno al cinco, terminan el lunes siguiente."
            pie="Cada fila es una semana, de lunes a domingo. Si te entregan el comparendo un viernes, no se cuentan el sábado, el domingo ni el lunes festivo. El quinto día hábil cae el lunes siguiente."
            ancho={560}
            alto={264}
            ilustracion
          />
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-calculadora" id="calculadora">
        <h2 id="titulo-calculadora">Calculadora de plazos</h2>
        <p className="prosa">Elige cómo fue el comparendo y la fecha. VozVial cuenta los días hábiles por ti y te dice qué día vence.</p>
        <Calculadora />
      </section>

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-como-contar">
        <h2 id="titulo-como-contar">Cómo se cuentan los días hábiles</h2>
        <ol className="pasos">
          <li>
            <strong>Ubica la fecha de partida.</strong>
            En la vía es el día en que te entregaron el comparendo. En fotodetección es el día en que lo recibiste.
          </li>
          <li>
            <strong>Empieza al día siguiente.</strong>
            El día de la entrega o del recibo no se cuenta.
          </li>
          <li>
            <strong>Salta los días que no son hábiles.</strong>
            No cuentes sábados, domingos ni festivos.
          </li>
          <li>
            <strong>Cuenta los días del plazo.</strong>
            Son <span className="mono">{DIAS_VIA}</span> en la vía y <span className="mono">{DIAS_FOTODETECCION}</span> en fotodetección.
          </li>
          <li>
            <strong>El último día contado es tu fecha límite.</strong>
            Preséntate ese día o antes.
          </li>
        </ol>

        <h3>Días que VozVial no cuenta</h3>
        <ul className="lista">
          <li>Los sábados y los domingos.</li>
          <li>
            Los festivos de la <CitaNorma id="L51-1983-art1" corta />, incluidos los que se trasladan al lunes.
          </li>
          <li>
            El 9 de julio, Día de Nuestra Señora del Rosario de Chiquinquirá. Es festivo desde 2026 (
            <CitaNorma id="L2578-2026-art6" corta />). Si no cae en lunes, se pasa al lunes siguiente.
          </li>
          <li>El Jueves Santo y el Viernes Santo.</li>
        </ul>
        <Destacado tono="azul" titulo="Confirma tu fecha con el organismo de tránsito">
          <p>
            El Código de Tránsito no define qué es un día hábil. VozVial cuenta de lunes a viernes, sin festivos. Si tu{' '}
            <Termino id="organismo">organismo de tránsito</Termino> atiende los sábados, pregunta allí cuál es tu fecha.
          </p>
        </Destacado>
      </section>

      <VideoGuia id="comparendos" />

      <section className="seccion" aria-labelledby="titulo-plazos-ley">
        <h2 id="titulo-plazos-ley">Los plazos que fija la ley</h2>
        <Tabla
          titulo="Plazos del proceso de un comparendo"
          columnas={['Qué', 'Cuánto', 'Desde cuándo', 'Norma']}
          filas={[
            [
              'Presentarte por un comparendo en la vía',
              <>
                <strong className="mono">{DIAS_VIA}</strong> días hábiles
              </>,
              'Desde el día siguiente a la entrega del comparendo.',
              <CitaNorma id="L769-2002-art135" corta />,
            ],
            [
              'Presentarte por un comparendo de fotodetección',
              <>
                <strong className="mono">{DIAS_FOTODETECCION}</strong> días hábiles
              </>,
              'Desde el día siguiente al recibo en tu dirección registrada en el RUNT.',
              <CitaNorma id="L1843-2017-art8" corta />,
            ],
            [
              'Envío del comparendo de fotodetección (plazo de la autoridad)',
              <>
                <strong className="mono">3</strong> días hábiles
              </>,
              'Desde que la autoridad valida el comparendo.',
              <CitaNorma id="L1843-2017-art8" corta />,
            ],
            [
              'Pagar el 50 % con curso',
              <>
                <strong className="mono">5</strong> días
              </>,
              'Desde la orden de comparendo. La norma no dice si son hábiles.',
              <CitaNorma id="L769-2002-art136" corta />,
            ],
            [
              'Pagar el 75 % con curso',
              <>
                <strong className="mono">20</strong> días
              </>,
              'Desde la orden de comparendo. La norma no dice si son hábiles.',
              <CitaNorma id="L769-2002-art136" corta />,
            ],
            [
              'Caducidad: decidir si hay sanción',
              <>
                <strong className="mono">1</strong> año
              </>,
              'Desde que ocurrieron los hechos.',
              <CitaNorma id="L769-2002-art161" corta />,
            ],
            [
              'Prescripción de la sanción',
              <>
                <strong className="mono">3</strong> años
              </>,
              'Desde que ocurrió el hecho.',
              <CitaNorma id="L769-2002-art159" corta />,
            ],
          ]}
        />
      </section>

      <section className="seccion" aria-labelledby="titulo-festivos">
        <h2 id="titulo-festivos">Festivos que no cuentan</h2>
        <p className="prosa">VozVial calcula los festivos de cada año con la regla de la ley: algunos se quedan en su fecha y otros pasan al lunes siguiente.</p>
        <TablaFestivos />
      </section>

      <section className="seccion" aria-labelledby="titulo-tipos">
        <h2 id="titulo-tipos">Tipos de infracción</h2>
        <p className="prosa">
          El artículo 131 del Código de Tránsito agrupa las infracciones con letras. La letra con que empieza el código de tu comparendo dice a qué grupo pertenece. En el
          catálogo de VozVial hay <strong className="mono">{INFRACCIONES.length}</strong> códigos.
        </p>
        <Tabla
          titulo="Grupos de infracciones del artículo 131"
          columnas={['Grupo', 'A quién aplica', 'Un ejemplo', 'Valor de la multa']}
          filas={GRUPOS_INFRACCION.map((grupo) => {
            const ejemplo = buscarInfraccion(grupo.ejemplo);
            return [
              <strong className="mono">{grupo.grupo}</strong>,
              grupo.aplica,
              ejemplo ? (
                <>
                  <span className="mono">{ejemplo.codigo}</span>: {ejemplo.sencilla}
                </>
              ) : (
                ''
              ),
              <Externo href={ENLACES.simit}>Consúltalo en SIMIT</Externo>,
            ];
          })}
        />
        <p className="prosa secundario">
          El grupo F corresponde a conducir bajo el influjo del alcohol o de sustancias psicoactivas. Sus sanciones remiten al artículo 152 del Código y no están en el
          buscador de VozVial. Fuente: <Externo href={ENLACES.articulo131}>Ley 769 de 2002, artículo 131</Externo>.
        </p>

        <h3 id="buscador">Busca el código de tu comparendo</h3>
        <BuscadorCodigo />
      </section>

      <section className="seccion" aria-labelledby="titulo-glosario" id="glosario">
        <h2 id="titulo-glosario">Glosario</h2>
        <p className="prosa">Las palabras subrayadas con puntos en todo el sitio te traen hasta aquí.</p>
        <dl className="glosario">
          {GLOSARIO.map((entrada) => (
            <div key={entrada.id} id={`glosario-${entrada.id}`}>
              <dt>{entrada.termino}</dt>
              <dd>
                {entrada.definicion}
                <small>
                  {entrada.rotulo ?? 'Fuente'}: {entrada.fuente}.
                </small>
              </dd>
            </div>
          ))}
        </dl>
        <Aviso />
      </section>
    </>
  );
}
