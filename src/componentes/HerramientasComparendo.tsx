import { useEffect, useState } from 'react';
import { ENLACES, MENSAJE_CODIGO_FORMATO, MENSAJE_CODIGO_NO_EXISTE, buscarInfraccion, normalizarCodigo } from '../lib/datos';
import { fechaSuelta, mayuscula } from '../lib/formato';
import { festivos } from '../lib/plazos';
import { Campo, Externo, Senal, Tabla } from './Basicos';

const EJEMPLOS = ['B01', 'C02', 'C29', 'D04'];

/** Busca un código de infracción en el catálogo del artículo 131. */
export function BuscadorCodigo() {
  const [texto, setTexto] = useState('');
  const codigo = normalizarCodigo(texto);
  const infraccion = buscarInfraccion(texto);
  const error = texto.trim() === '' ? undefined : codigo === null ? MENSAJE_CODIGO_FORMATO : infraccion ? undefined : MENSAJE_CODIGO_NO_EXISTE;

  return (
    <div className="tarjeta">
      <Campo id="codigo-buscador" rotulo="Código de infracción" ayuda="Lo encuentras en tu comparendo. Es una letra y dos números, por ejemplo, C02." error={error}>
        <input
          className="campo__control campo__control--mono"
          id="codigo-buscador"
          type="text"
          value={texto}
          maxLength={6}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          onChange={(evento) => setTexto(evento.target.value)}
          aria-describedby={error ? 'codigo-buscador-error' : 'codigo-buscador-ayuda'}
        />
      </Campo>
      <p className="acciones" style={{ gap: '0.5rem' }}>
        {EJEMPLOS.map((ejemplo) => (
          <button key={ejemplo} type="button" className="boton boton--suave boton--chico mono" style={{ flex: '0 0 auto' }} onClick={() => setTexto(ejemplo)}>
            {ejemplo}
          </button>
        ))}
      </p>
      <div aria-live="polite">
        {infraccion && (
          <div className="norma">
            <Senal forma="cuadro" tono="azul" icono="book" />
            <div className="norma__cuerpo">
              <p className="rotulo rotulo--azul">
                Código <span className="mono">{infraccion.codigo}</span> · Grupo {infraccion.grupo}
              </p>
              <p className="norma__titulo">{infraccion.sencilla}</p>
              <blockquote className="literal literal--corta" cite={ENLACES.articulo131}>
                {infraccion.literal}
                {infraccion.otras && ` ${mayuscula(infraccion.otras)}`}
              </blockquote>
              <p className="fuente-cita">
                Texto de la <Externo href={ENLACES.articulo131}>Ley 769 de 2002, artículo 131</Externo>. El valor de la multa consúltalo en{' '}
                <Externo href={ENLACES.simit}>SIMIT</Externo>.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Festivos del año, calculados con la Ley 51 de 1983 y la Ley 2578 de 2026. */
export function TablaFestivos() {
  // El primer render usa el año de compilación, igual que el HTML publicado.
  const [anio, setAnio] = useState(__ANIO_COMPILACION__);
  const [actual, setActual] = useState(__ANIO_COMPILACION__);
  useEffect(() => {
    const real = new Date().getFullYear();
    setActual(real);
    setAnio(real);
  }, []);

  const lista = festivos.festivosDelAnio(anio);
  const enRevision = festivos.festivosEnRevisionDelAnio(anio);

  return (
    <div className="seccion">
      <fieldset>
        <legend>Año</legend>
        <div className="segmentos" style={{ maxWidth: '22rem' }}>
          {[actual, actual + 1].map((opcion) => (
            <label className="segmento" key={opcion}>
              <input type="radio" name="anio-festivos" checked={anio === opcion} onChange={() => setAnio(opcion)} />
              <span className="mono">{opcion}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Tabla
        titulo={`Festivos de ${anio} que no se cuentan como días hábiles`}
        columnas={['Fecha', 'Festivo', '¿Se trasladó al lunes?']}
        filas={lista.map((festivo) => [
          <span className="mono">{fechaSuelta(festivo.fecha)}</span>,
          festivo.nombre,
          festivo.trasladado ? 'Sí' : 'No',
        ])}
      />
      {enRevision.length > 0 && (
        <p className="mensaje">
          <span>
            La Ley 2578 de 2026 declaró festivo el 9 de julio, pero no dice de forma expresa si se traslada al lunes. Por eso VozVial todavía no lo cuenta como festivo y te
            avisa cuando ese día cae dentro de tu plazo.
          </span>
        </p>
      )}
    </div>
  );
}
