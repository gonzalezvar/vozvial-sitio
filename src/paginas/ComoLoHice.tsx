import parametros from '../datos/parametros.json';
import { Aviso, Carril, Destacado, Externo, Figura, Senal, Tabla, Termino } from '../componentes/Basicos';
import { Cabecera } from '../componentes/Cabecera';
import { VideoGuia } from '../componentes/VideoGuia';
import { ENLACES, INFRACCIONES, NORMAS, PREGUNTAS } from '../lib/datos';
import { FechaCivil } from '../lib/plazos';

const COLORES: readonly { nombre: string; codigo: string; uso: string }[] = [
  { nombre: 'Tinta', codigo: '#11151C', uso: 'Texto y fondos oscuros.' },
  { nombre: 'Tinta 2', codigo: '#232A35', uso: 'Tarjetas sobre fondo oscuro.' },
  { nombre: 'Gris', codigo: '#4A5565', uso: 'Texto secundario.' },
  { nombre: 'Gris claro', codigo: '#9AA4B2', uso: 'Texto secundario sobre fondo oscuro.' },
  { nombre: 'Línea', codigo: '#D3D9E2', uso: 'Bordes y separadores.' },
  { nombre: 'Fondo', codigo: '#F1F3F6', uso: 'Fondo general de las páginas.' },
  { nombre: 'Blanco', codigo: '#FFFFFF', uso: 'Tarjetas.' },
  { nombre: 'Amarillo', codigo: '#FFC61A', uso: 'Prevención, plazos y acción principal.' },
  { nombre: 'Amarillo suave', codigo: '#FFF3C4', uso: 'Fondo de alertas y recuadros.' },
  { nombre: 'Rojo', codigo: '#D42A2A', uso: 'Urgencia.' },
  { nombre: 'Rojo de texto', codigo: '#A81C1C', uso: 'Mensajes de error.' },
  { nombre: 'Rojo suave', codigo: '#FCE5E5', uso: 'Fondo de errores y de plazos que vencen hoy.' },
  { nombre: 'Azul', codigo: '#1B5FD1', uso: 'Información legal y enlaces.' },
  { nombre: 'Azul suave', codigo: '#E4EDFC', uso: 'Fondo de las normas citadas.' },
];

const MOVILES: readonly { archivo: string; alt: string; pie: string; alto: number }[] = [
  {
    archivo: 'movil-inicio',
    alt: 'Wireframe de Inicio en celular: saludo, alerta de plazo, botón rojo «Me pararon» y cuatro accesos.',
    pie: 'Inicio: la alerta de plazo y el botón «Me pararon» van primero.',
    alto: 915,
  },
  {
    archivo: 'movil-me-pararon',
    alt: 'Wireframe de Me pararon en celular: cronómetro de grabación, botón amarillo para terminar y tres derechos clave.',
    pie: 'Me pararon: pantalla oscura para usarla de noche y en la vía.',
    alto: 915,
  },
  {
    archivo: 'movil-respuesta',
    alt: 'Wireframe de Respuesta en celular: la pregunta, la respuesta, el botón para repetir en voz alta y la norma citada.',
    pie: 'Respuesta: siempre con la norma en un cuadro azul.',
    alto: 915,
  },
  {
    archivo: 'movil-tu-comparendo',
    alt: 'Wireframe de Tu comparendo en celular: días hábiles que quedan, datos del comparendo, significado del código y sanción.',
    pie: 'Tu comparendo: el plazo arriba, con la línea de carril como avance.',
    alto: 960,
  },
];

const ESCRITORIOS: readonly { archivo: string; alt: string; pie: string }[] = [
  {
    archivo: 'escritorio-bienvenida',
    alt: 'Wireframe de Bienvenida en escritorio: presentación de VozVial a la izquierda y formulario de entrada a la derecha.',
    pie: 'Bienvenida en escritorio.',
  },
  {
    archivo: 'escritorio-preguntar',
    alt: 'Wireframe de Preguntar en escritorio: micrófono y transcripción a la izquierda, respuesta y norma a la derecha.',
    pie: 'Preguntar: dos columnas, pregunta y respuesta.',
  },
  {
    archivo: 'escritorio-mis-casos',
    alt: 'Wireframe de Mis casos en escritorio: lista de casos ordenada por urgencia y detalle del comparendo seleccionado.',
    pie: 'Mis casos: lista a la izquierda, detalle a la derecha.',
  },
  {
    archivo: 'escritorio-ajustes',
    alt: 'Wireframe de Ajustes en escritorio: tamaño de letra, lectura en voz alta y botón para borrar los datos.',
    pie: 'Ajustes: letra, voz y datos.',
  },
];

export function ComoLoHice() {
  const consulta = FechaCivil.desdeISO(parametros.fecha_consulta);

  return (
    <>
      <Cabecera titulo="Cómo lo hice" bajada="Del wireframe al sitio publicado." />

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-proceso">
        <h2 id="titulo-proceso">El proceso</h2>
        <p className="prosa">
          VozVial nació de un problema concreto: cuando a una persona le ponen un <Termino id="comparendo">comparendo</Termino>, tiene pocos{' '}
          <Termino id="dia-habil">días hábiles</Termino> para actuar y casi nunca sabe cuáles son sus derechos ni cuándo se le vence el plazo. Este sitio es la versión web
          de ese proyecto.
        </p>
        <ol className="pasos">
          <li>
            <strong>Definí el problema y el público.</strong>
            Conductores particulares, en especial personas mayores, que necesitan lenguaje sencillo y letra grande.
          </li>
          <li>
            <strong>Dibujé los wireframes en Figma.</strong>
            Fueron <span className="mono">11</span> pantallas para celular, de <span className="mono">412</span> px, y <span className="mono">5</span> para escritorio, de{' '}
            <span className="mono">1440</span> px.
          </li>
          <li>
            <strong>Definí el sistema visual.</strong>
            Una metáfora de señalización vial: rombo, círculo, cuadro y línea de carril.
          </li>
          <li>
            <strong>Armé la base normativa.</strong>
            Cada artículo se copió de su fuente oficial y cada respuesta se redactó en frases cortas a partir de ese texto.
          </li>
          <li>
            <strong>Revisé los wireframes.</strong>
            Encontré inconsistencias y las resolví al programar el sitio.
          </li>
          <li>
            <strong>Programé el sitio con React.</strong>
            Cada pieza del prototipo se volvió un componente y cada página tiene su propio archivo HTML.
          </li>
          <li>
            <strong>Probé y publiqué.</strong>
            Revisé cada página en celular y en escritorio, y publiqué el sitio en Railway.
          </li>
        </ol>
      </section>

      <VideoGuia id="como-lo-hice" />

      <section className="seccion" aria-labelledby="titulo-wireframes">
        <h2 id="titulo-wireframes">Los wireframes de la Actividad 2</h2>
        <p className="prosa">Estas son algunas de las pantallas del prototipo. El sitio conserva su estructura, sus colores y sus componentes.</p>
        <h3>En celular</h3>
        <div className="galeria">
          {MOVILES.map((imagen) => (
            <Figura key={imagen.archivo} src={`/img/wireframes/${imagen.archivo}.png`} alt={imagen.alt} pie={imagen.pie} ancho={412} alto={imagen.alto} />
          ))}
        </div>
        <h3>En escritorio</h3>
        <div className="galeria galeria--ancha">
          {ESCRITORIOS.map((imagen) => (
            <Figura key={imagen.archivo} src={`/img/wireframes/${imagen.archivo}.png`} alt={imagen.alt} pie={imagen.pie} ancho={1024} alto={640} />
          ))}
        </div>
        <h3>Componentes</h3>
        <Figura
          src="/img/wireframes/componentes.png"
          alt="Hoja de componentes del prototipo: botón amarillo, botón oscuro, botón con contorno, botón rojo, botón claro y campo de formulario."
          pie="Los botones y el campo de formulario del prototipo. En el sitio son componentes de React."
          ancho={1024}
          alto={105}
        />
      </section>

      <section className="seccion" aria-labelledby="titulo-cambios">
        <h2 id="titulo-cambios">Del wireframe al sitio: qué cambió</h2>
        <Tabla
          titulo="Problemas encontrados en la revisión y cómo quedaron"
          columnas={['Problema en el wireframe', 'Cómo quedó en el sitio']}
          filas={[
            [
              'La alerta de Inicio mostraba un plazo de 2 días, aunque otro caso vencía hoy.',
              'La alerta busca el plazo vigente más cercano entre todos los casos.',
            ],
            ['El botón «Escuchar» faltaba en varias pantallas de celular.', 'Está en todas las páginas, junto al título.'],
            ['«Me pararon» solo permitía terminar y guardar.', 'También se puede descartar la grabación, con confirmación.'],
            ['Varios enlaces y casillas tenían zonas táctiles de 22 a 28 px.', 'Los botones y los enlaces de acción miden al menos 48 px de alto.'],
            ['Las pantallas eran solo de aplicación.', 'Cada página combina la herramienta con explicación, tabla, listas y fuentes oficiales.'],
          ]}
        />
      </section>

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-sistema">
        <h2 id="titulo-sistema">El sistema visual</h2>
        <p className="prosa">La forma dice de qué trata cada mensaje, igual que en la vía. El color nunca va solo: siempre lo acompaña una forma o un texto.</p>
        <ul className="senales-manual">
          <li className="senal-manual" style={{ background: 'var(--fondo)' }}>
            <Senal forma="rombo" icono="clock" tamano="grande" />
            <div>
              <h3>Rombo amarillo</h3>
              <p>Prevención, plazos y acción principal.</p>
            </div>
          </li>
          <li className="senal-manual" style={{ background: 'var(--fondo)' }}>
            <Senal forma="circulo" tono="rojo" icono="excl" tamano="grande" />
            <div>
              <h3>Círculo rojo</h3>
              <p>Urgencia: lo que no puede esperar.</p>
            </div>
          </li>
          <li className="senal-manual" style={{ background: 'var(--fondo)' }}>
            <Senal forma="cuadro" tono="azul" icono="book" tamano="grande" />
            <div>
              <h3>Cuadro azul</h3>
              <p>Información legal: la norma citada.</p>
            </div>
          </li>
        </ul>
        <p>La línea de carril discontinua separa bloques y muestra el avance de un plazo:</p>
        <Carril animado />

        <h3>Tipografía</h3>
        <div className="rejilla">
          <div className="tarjeta tarjeta--borde">
            <p className="fuente-muestra" style={{ fontWeight: 800 }}>
              Overpass
            </p>
            <p>Para toda la interfaz. Texto base de 18 px.</p>
          </div>
          <div className="tarjeta tarjeta--borde">
            <p className="fuente-muestra mono" style={{ fontWeight: 700 }}>
              Overpass Mono 0123
            </p>
            <p>Para cifras, fechas, códigos y números de comparendo.</p>
          </div>
          <div className="tarjeta tarjeta--borde">
            <p className="fuente-muestra" style={{ fontFamily: 'var(--fuente-lectura)', fontWeight: 600 }}>
              Source Serif 4
            </p>
            <p>Para el texto literal de las normas y la solicitud de audiencia.</p>
          </div>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-colores">
        <h2 id="titulo-colores">Los colores</h2>
        <Tabla
          titulo="Paleta de VozVial"
          columnas={['Color', 'Muestra', 'Código', 'Uso']}
          filas={COLORES.map((color) => [
            color.nombre,
            <span className="muestra" style={{ background: color.codigo }} role="img" aria-label={`Muestra del color ${color.nombre}`} />,
            <span className="mono">{color.codigo}</span>,
            color.uso,
          ])}
        />
      </section>

      <section className="seccion seccion--tarjeta" aria-labelledby="titulo-norma">
        <h2 id="titulo-norma">La base normativa</h2>
        <div className="columnas columnas--2">
          <div className="seccion">
            <p className="prosa">
              VozVial no inventa contenido legal. El sitio usa <strong className="mono">{Object.keys(NORMAS).length}</strong> artículos copiados de la{' '}
              <Externo href={ENLACES.codigoTransito}>Secretaría del Senado</Externo> y del Gestor Normativo de Función Pública, <strong className="mono">{PREGUNTAS.length}</strong> preguntas con respuesta verificada y{' '}
              <strong className="mono">{INFRACCIONES.length}</strong> códigos de infracción del artículo 131.
            </p>
            <p className="secundario">Las fuentes se consultaron el {consulta.formatoLargo()}.</p>
            <Destacado tono="azul" titulo="Lo que no está verificado no se publica">
              <p>
                Por eso el sitio no muestra valores de multas en pesos y remite a <Externo href={ENLACES.simit}>SIMIT</Externo>, y avisa cuando una norma no es clara.
              </p>
            </Destacado>
          </div>
          <div className="seccion">
            <h3 style={{ marginTop: 0 }}>Decisiones de accesibilidad</h3>
            <ul className="lista">
              <li>
                Contraste mínimo de 4,5 a 1 entre el texto y el fondo, como piden las <Externo href="https://www.w3.org/TR/WCAG21/">pautas WCAG 2.1</Externo>.
              </li>
              <li>Todo el texto es texto real: se puede seleccionar, copiar y ampliar.</li>
              <li>Tres tamaños de letra que escalan toda la interfaz.</li>
              <li>Lectura en voz alta en cada página, con el bloque que se lee resaltado.</li>
              <li>Navegación con teclado y foco siempre visible.</li>
              <li>Las animaciones se apagan si el dispositivo pide reducir el movimiento.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-herramientas">
        <h2 id="titulo-herramientas">Herramientas usadas</h2>
        <Tabla
          titulo="Herramientas y para qué sirvió cada una"
          columnas={['Herramienta', 'Para qué']}
          filas={[
            [<Externo href="https://www.figma.com/">Figma</Externo>, 'Wireframes y componentes de la Actividad 2.'],
            [<Externo href="https://react.dev/">React</Externo>, 'Componentes de la interfaz.'],
            [<Externo href="https://vite.dev/">Vite</Externo>, 'Compilar el sitio y generar una página HTML por cada ruta.'],
            [<Externo href="https://www.typescriptlang.org/">TypeScript</Externo>, 'Revisar el código antes de publicar.'],
            ['CSS propio', 'El sistema visual completo, sin plantillas.'],
            [<Externo href="https://developer.mozilla.org/es/docs/Web/API/Web_Speech_API">Web Speech API</Externo>, 'Leer en voz alta y dictar las preguntas.'],
            [<Externo href="https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder">MediaRecorder</Externo>, 'Grabar el audio en «Me pararon». La ubicación la da la API de geolocalización.'],
            ['localStorage e IndexedDB', 'Guardar casos, audios y fotos en el navegador.'],
            [<Externo href="https://vitest.dev/">Vitest</Externo>, 'Pruebas automáticas de plazos, festivos y búsqueda de preguntas.'],
            [<Externo href="https://railway.com/">Railway</Externo>, 'Publicación del sitio.'],
          ]}
        />
        <Aviso />
      </section>
    </>
  );
}
