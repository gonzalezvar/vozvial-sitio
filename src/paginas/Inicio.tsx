import { useEffect, useState } from 'react';
import { AlertaPlazo } from '../componentes/AlertaPlazo';
import { Aviso, Carril, Destacado, Externo, Senal, Tabla, Termino } from '../componentes/Basicos';
import { BotonEscuchar } from '../componentes/BotonEscuchar';
import type { NombreIcono } from '../componentes/Icono';
import { CitaLiteral, CitaNorma } from '../componentes/Norma';
import { VideoGuia } from '../componentes/VideoGuia';
import { useCasos } from '../lib/casos';
import { useCuenta } from '../lib/cuenta';
import { ENLACES } from '../lib/datos';
import { plural, saludo } from '../lib/formato';
import { DIAS_FOTODETECCION, DIAS_VIA } from '../lib/plazos';

function Saludo() {
  const { cuenta, cargado } = useCuenta();
  const [texto, setTexto] = useState('');
  useEffect(() => setTexto(saludo(new Date())), []);
  if (!cargado || !cuenta || texto === '') return <p className="portada__saludo" aria-hidden="true" />;
  return (
    <p className="portada__saludo">
      {texto}, {cuenta.nombre}
    </p>
  );
}

function CasosGuardados() {
  const { casos, cargado } = useCasos();
  const { bloqueado } = useCuenta();
  if (!cargado || bloqueado) return <>Tus comparendos y grabaciones</>;
  if (casos.length === 0) return <>Aún no tienes casos</>;
  return (
    <>
      {casos.length} {plural(casos.length, 'caso guardado', 'casos guardados')}
    </>
  );
}

const ACCESOS: readonly { href: string; icono: NombreIcono; titulo: string; detalle: React.ReactNode }[] = [
  { href: '/preguntar', icono: 'mic', titulo: 'Preguntar', detalle: 'Tus derechos, con la ley' },
  { href: '/mis-casos#registrar', icono: 'cam', titulo: 'Comparendo', detalle: 'Regístralo y mira tu plazo' },
  { href: '/mis-casos', icono: 'folder', titulo: 'Mis casos', detalle: <CasosGuardados /> },
  { href: '/comparendos#calculadora', icono: 'calendar', titulo: 'Calcular plazo', detalle: 'Cuenta tus días hábiles' },
  { href: '/derechos', icono: 'book', titulo: 'Tus derechos', detalle: 'Con la norma que los respalda' },
  { href: '/ajustes', icono: 'type', titulo: 'Letra y voz', detalle: 'Hazla más grande' },
];

export function Inicio() {
  return (
    <>
      <section className="portada sobre-oscuro" aria-labelledby="titulo-inicio">
        <div className="portada__texto">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start' }}>
            <p className="rotulo rotulo--amarillo">Asistente de voz para conductores</p>
            <BotonEscuchar />
          </div>
          <Saludo />
          <h1 id="titulo-inicio">Tu voz frente a un comparendo</h1>
          <p className="portada__bajada">Conoce tus derechos, graba lo que pasa y no pierdas el plazo para defenderte.</p>
          <Carril animado />
          <ul className="beneficios">
            <li>
              <Senal forma="rombo" tono="oscuro" icono="mic" />
              Pregunta con tu voz
            </li>
            <li>
              <Senal forma="rombo" tono="oscuro" icono="rec" />
              Graba lo que pasa con un toque
            </li>
            <li>
              <Senal forma="rombo" tono="oscuro" icono="clock" />
              Calcula tu fecha límite
            </li>
          </ul>
        </div>
        <img
          className="portada__imagen"
          src="/img/ilustracion-inicio.svg"
          alt="Carretera con una línea de carril amarilla y tres señales: un círculo rojo, un cuadro azul y un rombo amarillo con un micrófono."
          width={480}
          height={400}
        />
      </section>

      <section className="seccion" aria-labelledby="titulo-hoy">
        <h2 id="titulo-hoy">Lo más importante hoy</h2>
        <div className="columnas columnas--2">
          <AlertaPlazo />
          <a className="me-pararon" href="/me-pararon">
            <span className="boton-grabar" aria-hidden="true" />
            <span>
              <span className="me-pararon__titulo">Me pararon</span>
              <span className="me-pararon__detalle">Toca para grabar lo que pasa</span>
            </span>
          </a>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-accesos">
        <h2 id="titulo-accesos">¿Qué quieres hacer?</h2>
        <ul className="accesos">
          {ACCESOS.map((acceso) => (
            <li key={acceso.titulo}>
              <a className="acceso" href={acceso.href}>
                <Senal forma="cuadro" tono="suave" icono={acceso.icono} tamano="grande" />
                <span>
                  <span className="acceso__titulo">{acceso.titulo}</span>
                  <span className="acceso__detalle">{acceso.detalle}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-que-es">
        <h2 id="titulo-que-es">Qué es VozVial</h2>
        <div className="prosa">
          <p>
            VozVial es un asistente para conductores particulares en Colombia. Te acompaña desde el momento en que un agente de tránsito te detiene hasta que decides qué hacer
            con el comparendo.
          </p>
          <p>
            Un <Termino id="comparendo">comparendo</Termino> <strong>no es una multa</strong>: es la orden para que te presentes ante la autoridad de tránsito. Tienes un
            plazo corto para hacerlo, y ese plazo se cuenta en <Termino id="dia-habil">días hábiles</Termino>.
          </p>
          <p>Así lo define el Código Nacional de Tránsito:</p>
          <CitaLiteral
            id="L769-2002-art2"
            fragmento="Comparendo: Orden formal de notificación para que el presunto contraventor o implicado se presente ante la autoridad de tránsito por la comisión de una infracción."
          />
        </div>
        <Destacado titulo="El plazo es lo primero">
          <p>
            Si te entregan el comparendo en la vía, tienes <strong className="mono">{DIAS_VIA}</strong> días hábiles para presentarte. Si llega por{' '}
            <Termino id="fotodeteccion">fotodetección</Termino>, tienes <strong className="mono">{DIAS_FOTODETECCION}</strong> días hábiles desde que lo recibes.
          </p>
        </Destacado>

        <h3>Para quién es</h3>
        <p className="prosa">
          Para conductores particulares y, en especial, para personas mayores. Por eso usa letra grande, frases cortas, botones amplios y la opción de escuchar cada página.
        </p>

        <h3>Qué hace por ti</h3>
        <ul className="lista">
          <li>Te dice tus derechos y la norma exacta que los respalda.</li>
          <li>Graba el audio del procedimiento con fecha, hora y ubicación.</li>
          <li>Calcula tu fecha límite sin contar sábados, domingos ni festivos.</li>
          <li>Guarda tus casos y evidencias en tu propio navegador.</li>
          <li>Arma la solicitud de audiencia con tus datos.</li>
        </ul>

        <h3>Qué no hace</h3>
        <p className="prosa">
          VozVial no te representa, no paga multas y no muestra valores en pesos. Para conocer el valor de una multa, consulta{' '}
          <Externo href={ENLACES.simit}>SIMIT</Externo>.
        </p>
        <Aviso />
      </section>

      <section className="seccion" aria-labelledby="titulo-pasos">
        <h2 id="titulo-pasos">Los primeros días, paso a paso</h2>
        <ol className="pasos">
          <li>
            <strong>Graba y pide tu copia.</strong>
            Toca «Me pararon» y pide la copia del comparendo. El agente debe entregártela.
          </li>
          <li>
            <strong>Registra el comparendo.</strong>
            Anota el número, la fecha y el código en <a href="/mis-casos">Mis casos</a>.
          </li>
          <li>
            <strong>Mira tu fecha límite.</strong>
            VozVial cuenta los días hábiles y te avisa cuántos te quedan.
          </li>
          <li>
            <strong>Decide qué hacer.</strong>
            Si aceptas la infracción, puedes pagar menos si haces un curso sobre normas de tránsito. Si no estás de acuerdo, preséntate y pide <Termino id="audiencia">audiencia</Termino>.
          </li>
          <li>
            <strong>Lleva tus pruebas.</strong>
            Guarda fotos, audios y notas como evidencia y genera tu solicitud.
          </li>
        </ol>
      </section>

      <VideoGuia id="inicio" />

      <section className="seccion" aria-labelledby="titulo-plazos">
        <h2 id="titulo-plazos">Los dos plazos que debes conocer</h2>
        <Tabla
          titulo="Plazo para presentarte ante la autoridad de tránsito"
          columnas={['Tipo de comparendo', 'Plazo', 'Desde cuándo se cuenta', 'Norma']}
          filas={[
            [
              'En la vía, por un agente',
              <>
                <strong className="mono">{DIAS_VIA}</strong> días hábiles
              </>,
              'Desde el día siguiente a la entrega del comparendo.',
              <>
                <CitaNorma id="L769-2002-art135" corta /> y <CitaNorma id="L769-2002-art136" corta />
              </>,
            ],
            [
              'Por fotodetección (cámara)',
              <>
                <strong className="mono">{DIAS_FOTODETECCION}</strong> días hábiles
              </>,
              'Desde el día siguiente al recibo del comparendo en la dirección que tienes registrada en el RUNT.',
              <CitaNorma id="L1843-2017-art8" corta />,
            ],
          ]}
        />
        <p>
          ¿Quieres la fecha exacta? Usa la <a href="/comparendos#calculadora">calculadora de plazos</a>.
        </p>
      </section>
    </>
  );
}
