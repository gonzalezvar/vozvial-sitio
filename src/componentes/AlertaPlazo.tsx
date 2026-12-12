import { casoMasUrgente, tituloCaso, useCasos, useHoy } from '../lib/casos';
import { useCuenta } from '../lib/cuenta';
import { fechaMedia } from '../lib/formato';
import { etiquetaPlazo } from '../lib/plazos';
import { Etiqueta, Senal } from './Basicos';
import { Icono } from './Icono';

/**
 * Alerta de Inicio: muestra siempre el plazo vigente más cercano de todos
 * los casos guardados, no un caso cualquiera.
 */
export function AlertaPlazo() {
  const { casos, cargado } = useCasos();
  const { bloqueado, cargado: cuentaCargada } = useCuenta();
  const hoy = useHoy();

  if (!cargado || !cuentaCargada || !hoy) {
    return (
      <div className="alerta alerta--neutra">
        <Senal forma="rombo" tono="gris" icono="clock" tamano="grande" />
        <span className="alerta__texto">
          <span className="alerta__titulo">Tu plazo más cercano</span>
          <span className="secundario">Aquí aparece el comparendo que vence primero.</span>
        </span>
      </div>
    );
  }

  if (bloqueado) {
    return (
      <a className="alerta alerta--neutra" href="/mis-casos">
        <Senal forma="cuadro" tono="oscuro" icono="lock" tamano="grande" />
        <span className="alerta__texto">
          <span className="alerta__titulo">Entra con tu PIN para ver tus plazos</span>
          <span className="secundario">Tus casos están protegidos en este navegador.</span>
        </span>
        <Icono nombre="chevR" />
      </a>
    );
  }

  const urgente = casoMasUrgente(casos, hoy);
  if (!urgente) {
    return (
      <a className="alerta alerta--neutra" href="/mis-casos#registrar">
        <Senal forma="rombo" tono="gris" icono="clock" tamano="grande" />
        <span className="alerta__texto">
          <span className="alerta__titulo">No tienes plazos por vencer</span>
          <span className="secundario">Registra un comparendo para ver cuántos días hábiles te quedan.</span>
        </span>
        <Icono nombre="chevR" />
      </a>
    );
  }

  const { caso, estado } = urgente;
  const venceHoy = estado.clase === 'vence-hoy';
  const limite = fechaMedia(estado.resultado.fechaLimite);
  return (
    <a className={venceHoy ? 'alerta alerta--urgente' : 'alerta'} href={`/mis-casos?caso=${encodeURIComponent(caso.id)}`}>
      {venceHoy ? <Senal forma="circulo" tono="rojo" icono="excl" tamano="grande" /> : <Senal forma="rombo" icono="excl" tamano="grande" />}
      <span className="alerta__texto">
        <span className="alerta__titulo">{venceHoy ? 'Tu plazo vence hoy' : 'Tu plazo vence pronto'}</span>
        <span>
          {venceHoy ? `Hoy, ${limite}, es el último día para presentarte.` : `${etiquetaPlazo(estado).replace(/^Queda/, 'Te queda')}. Vence el ${limite}.`}{' '}
          <span className="secundario">{tituloCaso(caso)}.</span>
        </span>
        {caso.ejemplo && (
          <span style={{ display: 'block', marginTop: '0.375rem' }}>
            <Etiqueta tono="contorno">Caso de ejemplo</Etiqueta>
          </span>
        )}
      </span>
      <Icono nombre="chevR" />
    </a>
  );
}
