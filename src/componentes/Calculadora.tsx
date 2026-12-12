import { useEffect, useState } from 'react';
import { useHoy } from '../lib/casos';
import { fechaLarga, fechaSuelta, plural } from '../lib/formato';
import { DIAS_FOTODETECCION, DIAS_VIA, calcularPlazo, estadoPlazo, fechaDesdeTexto, type EstadoPlazo, type TipoPlazo } from '../lib/plazos';
import { Avance, Campo } from './Basicos';
import { Icono } from './Icono';
import { TarjetaNorma } from './Norma';

interface PropsTarjetaPlazo {
  estado: EstadoPlazo;
  tipo: TipoPlazo;
}

/** Tarjeta oscura con los días hábiles que quedan, la línea de avance y la fecha límite. */
export function TarjetaPlazo({ estado, tipo }: PropsTarjetaPlazo) {
  const total = tipo === 'via' ? DIAS_VIA : DIAS_FOTODETECCION;
  const limite = fechaLarga(estado.resultado.fechaLimite);
  return (
    <div className="plazo sobre-oscuro">
      <p className="rotulo rotulo--amarillo">Plazo para presentarte</p>
      {estado.clase === 'en-plazo' && (
        <>
          <div className="plazo__dias">
            <span className="plazo__numero">{estado.dias}</span>
            <span>
              <span className="plazo__unidad">{plural(estado.dias, 'día hábil', 'días hábiles')}</span>
              <span className="secundario">
                {plural(estado.dias, 'te queda', 'te quedan')} para presentarte
              </span>
            </span>
          </div>
          <Avance total={total} quedan={Math.min(estado.dias, total)} />
          <p className="plazo__vence">Vence el {limite}</p>
        </>
      )}
      {estado.clase === 'vence-hoy' && (
        <>
          <div className="plazo__dias">
            <span className="plazo__numero plazo__numero--rojo">0</span>
            <span>
              <span className="plazo__unidad">Vence hoy</span>
              <span className="secundario">Hoy es el último día para presentarte</span>
            </span>
          </div>
          <Avance total={total} quedan={0} hoy />
          <p className="plazo__vence">{fechaSuelta(estado.resultado.fechaLimite, true)}</p>
        </>
      )}
      {estado.clase === 'vencido' && (
        <>
          <div className="plazo__dias">
            <span className="plazo__numero plazo__numero--rojo">0</span>
            <span>
              <span className="plazo__unidad">Plazo vencido</span>
              <span className="secundario">Ya pasó la fecha para presentarte</span>
            </span>
          </div>
          <Avance total={total} quedan={0} />
          <p className="plazo__vence">Venció el {limite}</p>
        </>
      )}
    </div>
  );
}

/** Calculadora de días hábiles para presentarse ante la autoridad de tránsito. */
export function Calculadora() {
  const hoy = useHoy();
  const [tipo, setTipo] = useState<TipoPlazo>('via');
  const [fecha, setFecha] = useState('');

  // Al cargar, propone la fecha de hoy para que el resultado se vea de inmediato.
  useEffect(() => {
    if (hoy) setFecha((actual) => (actual === '' ? hoy.aISO() : actual));
  }, [hoy]);

  const base = fechaDesdeTexto(fecha);
  const esFutura = Boolean(base && hoy && base.esPosterior(hoy));
  const resultado = base && !esFutura ? calcularPlazo(tipo, base) : null;
  const estado = resultado && hoy ? estadoPlazo(resultado, hoy) : null;
  const rotuloFecha = tipo === 'via' ? 'Fecha en que te entregaron el comparendo' : 'Fecha en que recibiste el comparendo';

  return (
    <div className="columnas columnas--2">
      <form className="formulario tarjeta" onSubmit={(evento) => evento.preventDefault()}>
        <fieldset>
          <legend>¿Cómo fue el comparendo?</legend>
          <div className="segmentos">
            <label className="segmento">
              <input type="radio" name="tipo-calculadora" checked={tipo === 'via'} onChange={() => setTipo('via')} />
              <span>En la vía</span>
            </label>
            <label className="segmento">
              <input type="radio" name="tipo-calculadora" checked={tipo === 'fotodeteccion'} onChange={() => setTipo('fotodeteccion')} />
              <span>Fotodetección</span>
            </label>
          </div>
        </fieldset>
        <Campo
          id="fecha-calculadora"
          rotulo={rotuloFecha}
          ayuda={
            tipo === 'via'
              ? `Desde el día siguiente se cuentan ${DIAS_VIA} días hábiles.`
              : `Desde el día siguiente al recibo se cuentan ${DIAS_FOTODETECCION} días hábiles. No se cuenta desde el día de la infracción.`
          }
          error={esFutura ? 'Esa fecha todavía no ha llegado. Revísala.' : undefined}
        >
          <input
            className="campo__control campo__control--mono"
            id="fecha-calculadora"
            type="date"
            value={fecha}
            max={hoy?.aISO()}
            onChange={(evento) => setFecha(evento.target.value)}
            aria-describedby={esFutura ? 'fecha-calculadora-error' : 'fecha-calculadora-ayuda'}
          />
        </Campo>
        <TarjetaNorma id={tipo === 'via' ? 'L769-2002-art135' : 'L1843-2017-art8'} />
      </form>

      <div className="resultado-plazo" aria-live="polite">
        {estado && resultado ? (
          <>
            <TarjetaPlazo estado={estado} tipo={tipo} />
            <div className="tarjeta">
              <p className="rotulo">Cómo se contó</p>
              <p>{resultado.explicacion}</p>
              {estado.clase === 'vencido' && (
                <p className="mensaje mensaje--error">
                  <Icono nombre="excl" />
                  El plazo para presentarte ya pasó. Consulta en tu organismo de tránsito en qué estado está el proceso.
                </p>
              )}
              <a className="boton boton--oscuro boton--ancho" href={`/mis-casos?fecha=${fecha}&tipo=${tipo}#registrar`}>
                <Icono nombre="plus" />
                Registrar este comparendo
              </a>
            </div>
          </>
        ) : (
          <div className="tarjeta tarjeta--borde">
            <p className="rotulo">Tu fecha límite</p>
            <p>Elige cómo fue el comparendo y la fecha. Aquí verás cuántos días hábiles te quedan y qué día vence tu plazo.</p>
          </div>
        )}
      </div>
    </div>
  );
}
