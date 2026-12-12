import { Aviso, Destacado, Externo, Figura, Tabla, Termino } from '../componentes/Basicos';
import { Cabecera } from '../componentes/Cabecera';
import { CitaLiteral, CitaNorma, TextoLiteral } from '../componentes/Norma';
import { BorrarDatos, PanelCuenta, PanelLetra, PanelVoz } from '../componentes/PanelesAjustes';
import { VideoGuia } from '../componentes/VideoGuia';
import { ENLACES } from '../lib/datos';

export function Ajustes() {
  return (
    <>
      <Cabecera titulo="Ajustes" bajada="Ajusta VozVial a tu vista y a tu oído." />

      <div className="columnas columnas--2">
        <section className="seccion seccion--tarjeta" aria-labelledby="titulo-letra">
          <h2 id="titulo-letra">Letra y voz</h2>
          <PanelLetra />
          <p className="secundario">El tamaño que elijas se aplica a todas las páginas y queda guardado en este navegador.</p>
          <PanelVoz />
        </section>

        <section className="seccion seccion--tarjeta" aria-labelledby="titulo-cuenta" id="cuenta">
          <h2 id="titulo-cuenta">Tu cuenta</h2>
          <PanelCuenta />
        </section>
      </div>

      <VideoGuia id="ajustes" />

      <section className="seccion" aria-labelledby="titulo-pin">
        <h2 id="titulo-pin">Cómo te protege el PIN</h2>
        <div className="columnas columnas--2">
          <div className="seccion">
            <Destacado titulo="El PIN bloquea la pantalla, no cifra los datos">
              <p>
                El PIN evita que otra persona vea tus casos al abrir VozVial en este navegador. No cifra la información guardada: si compartes el dispositivo, cierra la
                sesión al terminar.
              </p>
            </Destacado>
            <h3 id="olvide-pin">Si olvidaste tu PIN</h3>
            <p className="prosa">
              Tu cuenta vive solo en este navegador, así que nadie puede recuperar el PIN por ti. Puedes borrar todos tus datos y crear la cuenta de nuevo. Al hacerlo se
              pierden los casos guardados.
            </p>
          </div>
          <Figura
            src="/img/ajustes.svg"
            alt="Tres recuadros con la letra A en tamaños normal, grande y muy grande, junto al botón de voz y un interruptor encendido."
            pie="Tres tamaños de letra y lectura en voz alta en todas las páginas."
            ancho={480}
            alto={300}
            ilustracion
          />
        </div>
      </section>

      <section className="seccion" aria-labelledby="titulo-datos" id="datos">
        <h2 id="titulo-datos">Qué datos guarda VozVial</h2>
        <p className="prosa">
          VozVial no tiene un servidor para tus datos: <strong>no los recibe, no los comparte y no puede verlos</strong>. Todo queda en el navegador que estás usando.
        </p>
        <Tabla
          titulo="Datos que se guardan, para qué y dónde"
          columnas={['Dato', 'Para qué se usa', 'Dónde se guarda']}
          filas={[
            ['Nombre y celular', 'Saludarte y llenar la solicitud de audiencia.', 'En este navegador.'],
            ['PIN', 'Bloquear la vista de tus casos. No se guarda el PIN, sino una huella que no permite leerlo.', 'En este navegador.'],
            [
              <>
                <Termino id="comparendo">Comparendos</Termino> y notas
              </>,
              'Calcular tus plazos y armar tu caso.',
              'En este navegador.',
            ],
            ['Audios y fotos', 'Servir como evidencia.', 'En este navegador.'],
            ['Ubicación', 'Marcar el lugar de una grabación.', 'En este navegador, solo si das permiso.'],
            ['Tamaño de letra y voz', 'Recordar tus ajustes.', 'En este navegador.'],
          ]}
        />
        <p className="prosa secundario">
          La lectura en voz alta y el dictado los hace tu navegador. Según el navegador, pueden usar un servicio en internet para reconocer o producir la voz.
        </p>
        <p className="prosa">Por eso, al crear tu cuenta, VozVial te pide que autorices el tratamiento de tus datos. La ley lo exige así:</p>
        <CitaLiteral
          id="L1581-2012-art9"
          fragmento="Sin perjuicio de las excepciones previstas en la ley, en el Tratamiento se requiere la autorización previa e informada del Titular, la cual deberá ser obtenida por cualquier medio que pueda ser objeto de consulta posterior."
        />

        <div className="columnas columnas--2">
          <div className="seccion seccion--tarjeta">
            <h3 style={{ marginTop: 0 }}>Tus derechos sobre tus datos</h3>
            <ul className="lista">
              <li>Conocer, actualizar y rectificar tus datos.</li>
              <li>Pedir prueba de la autorización que diste.</li>
              <li>Que te informen cómo se han usado.</li>
              <li>Acceder a ellos gratis.</li>
              <li>
                Presentar quejas ante la <Externo href={ENLACES.sicDatosPersonales}>Superintendencia de Industria y Comercio</Externo>.
              </li>
            </ul>
            <p className="secundario">
              Fuente: <CitaNorma id="L1581-2012-art8" corta />.
            </p>
            <TextoLiteral id="L1581-2012-art8" />
          </div>
          <div className="seccion seccion--tarjeta">
            <h3 style={{ marginTop: 0 }}>Cómo borrar tus datos</h3>
            <ol className="pasos">
              <li>Toca el botón «Borrar todos mis datos».</li>
              <li>Lee el aviso: el borrado no se puede deshacer.</li>
              <li>Confirma con «Sí, borrar todo».</li>
              <li>VozVial borra de este navegador tus casos, audios, fotos, tu cuenta y tus ajustes.</li>
            </ol>
            <BorrarDatos />
          </div>
        </div>
        <Aviso />
      </section>
    </>
  );
}
