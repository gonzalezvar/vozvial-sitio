import { Aviso, Carril, Destacado, Externo, Figura, Senal, Tabla, Termino } from '../componentes/Basicos';
import { Cabecera } from '../componentes/Cabecera';
import { CitaNorma, TarjetaNorma } from '../componentes/Norma';
import { VideoGuia } from '../componentes/VideoGuia';
import { ENLACES } from '../lib/datos';
import { DIAS_VIA } from '../lib/plazos';

export function Derechos() {
  return (
    <>
      <Cabecera titulo="Tus derechos cuando recibes un comparendo" bajada="Cada derecho viene con la norma que lo respalda, para que puedas citarla." />

      <section className="seccion" aria-labelledby="titulo-resumen">
        <h2 id="titulo-resumen">Lo esencial en un minuto</h2>
        <div className="prosa">
          <p>
            Un <Termino id="comparendo">comparendo</Termino> es una orden para presentarte ante la autoridad de tránsito. Todavía <strong>no es una sanción</strong>: la ley
            te da derecho a recibir copia, a ser escuchado y a presentar pruebas antes de que se decida.
          </p>
        </div>
        <Destacado titulo="Si no estás de acuerdo, puedes decirlo">
          <p>
            Puedes rechazar la infracción y presentarte ante el funcionario en <Termino id="audiencia">audiencia pública</Termino>. Tienes{' '}
            <strong className="mono">{DIAS_VIA}</strong> días hábiles desde que te entregan el comparendo.
          </p>
        </Destacado>
      </section>

      <section className="seccion" aria-labelledby="titulo-tabla" id="tabla-derechos">
        <h2 id="titulo-tabla">Tus derechos y la norma que los respalda</h2>
        <Tabla
          titulo="Derechos del conductor ante un comparendo"
          columnas={['Derecho', 'Qué significa', 'Norma']}
          filas={[
            ['Recibir copia del comparendo', 'El agente debe entregarte una copia de la orden de comparendo.', <CitaNorma id="L769-2002-art135" corta />],
            [
              'Grabar el procedimiento',
              'Todo procedimiento de Policía se puede grabar con cualquier medio, como tu celular. La norma habla de la Policía; no dice de forma expresa si cubre a los agentes de tránsito que no son policías.',
              <CitaNorma id="L1801-2016-art21" corta />,
            ],
            ['Rechazar la infracción y pedir audiencia', 'Si no estás de acuerdo, te presentas ante el funcionario en audiencia pública.', <CitaNorma id="L769-2002-art136" corta />],
            [
              'Pedir y presentar pruebas',
              'En la audiencia se decretan o practican las pruebas que pidas.',
              <>
                <CitaNorma id="L769-2002-art135" corta /> y <CitaNorma id="L769-2002-art136" corta />
              </>,
            ],
            [
              'Defenderte tú mismo o con un abogado',
              'Puedes presentarte tú mismo. Si nombras a alguien que te represente, debe ser abogado en ejercicio.',
              <CitaNorma id="L769-2002-art138" corta />,
            ],
            [
              'Que la multa sea solo para quien cometió la infracción',
              'La multa no se puede imponer a una persona distinta de quien cometió la infracción.',
              <CitaNorma id="L769-2002-art129" corta />,
            ],
            [
              'Presentar recursos',
              'Contra las decisiones del proceso proceden la reposición y la apelación. Se presentan en la misma audiencia.',
              <CitaNorma id="L769-2002-art142" corta />,
            ],
            [
              'Presentarte o pagar en cualquier lugar del país',
              'No tienes que hacerlo en la ciudad donde te pusieron el comparendo.',
              <CitaNorma id="L769-2002-art136" corta />,
            ],
            [
              'Que una señal avise dónde hay cámaras',
              'Antes de una zona con cámaras o radar debe haber señales visibles que lo informen.',
              <CitaNorma id="L1843-2017-art10" corta />,
            ],
          ]}
        />
      </section>

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-agente">
        <h2 id="titulo-agente">Qué hacer si te para un agente</h2>
        <ol className="pasos">
          <li>
            <strong>Detente en un lugar seguro.</strong>
            Mantén la calma y ten a la mano tu licencia y los documentos del vehículo.
          </li>
          <li>
            <strong>Graba lo que pasa.</strong>
            Abre <a href="/me-pararon">Me pararon</a> en VozVial. La Ley 1801 de 2016 permite grabar los procedimientos de Policía.
          </li>
          <li>
            <strong>Pide tu copia.</strong>
            El agente debe entregarte copia de la orden de comparendo.
          </li>
          <li>
            <strong>Revisa los datos.</strong>
            Mira que estén tu nombre, tu número de licencia y el nombre y la placa del agente.
          </li>
          <li>
            <strong>Firma, si es posible.</strong>
            El comparendo va firmado por ti. Si no firmas, lo firma un testigo.
          </li>
          <li>
            <strong>Anota la fecha.</strong>
            Desde ese día empiezan a correr tus <span className="mono">{DIAS_VIA}</span> días hábiles. Regístralo en <a href="/mis-casos#registrar">Mis casos</a>.
          </li>
        </ol>

        <h3>Lo que debe traer el comparendo</h3>
        <ul className="lista">
          <li>El número de tu licencia de conducción.</li>
          <li>Tu nombre, tu teléfono y tu dirección.</li>
          <li>El nombre y el número de placa del agente.</li>
          <li>El aviso de que puedes nombrar un apoderado.</li>
          <li>El aviso de que en la audiencia se decretarán o practicarán las pruebas que pidas.</li>
        </ul>
        <p className="secundario">
          Fuentes: <CitaNorma id="L769-2002-art129" corta /> y <CitaNorma id="L769-2002-art135" corta />.
        </p>
        <TarjetaNorma id="L1801-2016-art21" />
      </section>

      <VideoGuia id="derechos" />

      <section className="seccion" aria-labelledby="titulo-caminos">
        <h2 id="titulo-caminos">Tus dos caminos después del comparendo</h2>
        <div className="rejilla rejilla--ancha">
          <div className="tarjeta">
            <Senal forma="rombo" icono="check" tamano="grande" />
            <h3>Aceptas la infracción</h3>
            <p>Puedes pagar menos si pagas pronto y haces un curso sobre normas de tránsito:</p>
            <ul className="lista">
              <li>
                Pagas el <strong className="mono">50 %</strong> dentro de los <span className="mono">5</span> días siguientes a la orden de comparendo.
              </li>
              <li>
                Pagas el <strong className="mono">75 %</strong> dentro de los <span className="mono">20</span> días siguientes.
              </li>
              <li>
                Después de esos plazos pagas el <strong className="mono">100 %</strong> más intereses de mora.
              </li>
            </ul>
            <p className="secundario">La norma no dice si esos días son hábiles o calendario: confírmalo en tu organismo de tránsito.</p>
          </div>
          <div className="tarjeta">
            <Senal forma="cuadro" tono="azul" icono="book" tamano="grande" />
            <h3>No estás de acuerdo</h3>
            <p>Te presentas ante el funcionario de tránsito en audiencia pública. Allí:</p>
            <ul className="lista">
              <li>Explicas tu versión de lo que pasó.</li>
              <li>Pides las pruebas que te sirvan y presentas las tuyas.</li>
              <li>Puedes ir solo o con un abogado.</li>
            </ul>
            <p>
              <a href="/mis-casos">Mis casos</a> te ayuda a reunir las evidencias y a armar la solicitud.
            </p>
          </div>
        </div>
        <TarjetaNorma id="L769-2002-art136" />
        <p>
          El valor exacto de la multa no aparece en VozVial: consúltalo en <Externo href={ENLACES.simit}>SIMIT</Externo>.
        </p>
      </section>

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-inmovilizacion">
        <h2 id="titulo-inmovilizacion">Si inmovilizan tu vehículo</h2>
        <p className="prosa">
          La <Termino id="inmovilizacion">inmovilización</Termino> es la suspensión temporal de la circulación del vehículo. Algunas infracciones la traen además de la
          multa.
        </p>
        <ul className="lista">
          <li>El vehículo se lleva a un parqueadero autorizado hasta que se corrija la causa, salvo que se pueda corregir en el sitio.</li>
          <li>Al entrar y al salir del parqueadero se hace un inventario de lo que hay en el vehículo y de su estado.</li>
          <li>Te lo entregan cuando la autoridad comprueba que se corrigió la causa. Lo recibe el propietario o el infractor, que lo prueba con documentos.</li>
          <li>El propietario paga el parqueadero por el tiempo que el vehículo estuvo inmovilizado.</li>
        </ul>
        <TarjetaNorma id="L769-2002-art125" />
      </section>

      <section className="seccion" aria-labelledby="titulo-senales">
        <h2 id="titulo-senales">Las señales que organizan este sitio</h2>
        <div className="columnas columnas--2">
          <div className="prosa">
            <p>
              El Manual de Señalización Vial de Colombia clasifica las señales verticales en tres grupos: <strong>reglamentarias, preventivas e informativas</strong>. Cada
              grupo tiene su propia forma y sus colores.
            </p>
            <p>VozVial usa esa misma idea. Así reconoces cada mensaje por su forma, no solo por su color.</p>
            <blockquote className="literal literal--corta" cite={ENLACES.manualSenalizacion}>
              «[Las señales reglamentarias] tienen por finalidad notificar a los usuarios de las vías las prioridades en el uso de las mismas, así como las prohibiciones,
              restricciones, obligaciones y autorizaciones existentes. Su transgresión constituye infracción a las normas del tránsito».
            </blockquote>
            <p className="fuente-cita">
              Manual de Señalización Vial de Colombia (2024), numeral 2.1.2. Lo adoptó el Ministerio de Transporte con la{' '}
              <Externo href={ENLACES.resolucionManual}>Resolución 20243040045005 de 2024</Externo>. El{' '}
              <Externo href={ENLACES.manualSenalizacion}>manual completo</Externo> es un PDF de casi 100 MB.
            </p>
          </div>
          <Figura
            src="/img/senales.svg"
            alt="Tres señales sobre sus postes: una circular blanca con borde rojo, un rombo amarillo con una flecha en curva y un cuadro azul."
            pie="Reglamentaria, preventiva e informativa: las tres clases de señales verticales."
            ancho={720}
            alto={320}
            ilustracion
          />
        </div>
        <Carril animado />
        <ul className="senales-manual">
          <li className="senal-manual">
            <Senal forma="circulo" tono="rojo" icono="excl" tamano="grande" />
            <div>
              <h3>Reglamentarias</h3>
              <p>
                <strong>En la vía:</strong> notifican prohibiciones, restricciones y obligaciones. Su forma es circular y sus colores son blanco, rojo y negro.
              </p>
              <p>
                <strong>En VozVial:</strong> el círculo rojo marca lo urgente, como un plazo que vence hoy o el botón para grabar.
              </p>
            </div>
          </li>
          <li className="senal-manual">
            <Senal forma="rombo" icono="clock" tamano="grande" />
            <div>
              <h3>Preventivas</h3>
              <p>
                <strong>En la vía:</strong> advierten riesgos o situaciones imprevistas. Tienen forma de rombo y son amarillas con símbolo negro.
              </p>
              <p>
                <strong>En VozVial:</strong> el rombo amarillo marca la prevención, los plazos y la acción principal.
              </p>
            </div>
          </li>
          <li className="senal-manual">
            <Senal forma="cuadro" tono="azul" icono="book" tamano="grande" />
            <div>
              <h3>Informativas</h3>
              <p>
                <strong>En la vía:</strong> guían e informan. Son rectangulares o cuadradas, con fondo azul o verde.
              </p>
              <p>
                <strong>En VozVial:</strong> el cuadro azul marca la información legal: la norma en que se basa cada respuesta.
              </p>
            </div>
          </li>
        </ul>
        <Aviso />
      </section>
    </>
  );
}
