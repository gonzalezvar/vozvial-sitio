import { useEffect, useRef, useState } from 'react';
import { cargarEjemplos, estadoCaso, ordenarCasos, quitarEjemplos, tituloCaso, useCasos, useHoy, type Caso, type Comparendo, type EstadoCaso } from '../../lib/casos';
import { useCuenta } from '../../lib/cuenta';
import { fechaCorta } from '../../lib/formato';
import { etiquetaPlazo, type FechaCivil, type TipoPlazo } from '../../lib/plazos';
import { Etiqueta, Senal } from '../Basicos';
import { Icono } from '../Icono';
import { DetalleCaso } from './DetalleCaso';
import { EntradaPin } from './EntradaPin';
import { FormularioComparendo } from './FormularioComparendo';
import { SolicitudAudiencia } from './SolicitudAudiencia';

type Panel =
  | { vista: 'ninguno' }
  | { vista: 'detalle'; id: string }
  | { vista: 'registrar'; id?: string; inicial?: Partial<Comparendo> }
  | { vista: 'solicitud'; id: string };

function SenalEstado({ estado }: { estado: EstadoCaso }) {
  if (estado.clase === 'vence-hoy') return <Senal forma="circulo" tono="rojo" icono="excl" />;
  if (estado.clase === 'en-plazo') return <Senal forma="rombo" icono="clock" />;
  if (estado.clase === 'sin-comparendo') return <Senal forma="cuadro" tono="suave" icono="mic" />;
  if (estado.clase === 'sin-notificacion') return <Senal forma="rombo" tono="gris" icono="clock" />;
  return <Senal forma="cuadro" tono="gris" icono="clock" />;
}

function EtiquetaEstado({ caso, estado }: { caso: Caso; estado: EstadoCaso }) {
  if (estado.clase === 'vence-hoy') return <Etiqueta tono="rojo">Vence hoy</Etiqueta>;
  if (estado.clase === 'en-plazo') return <Etiqueta tono="amarillo">{etiquetaPlazo(estado)}</Etiqueta>;
  if (estado.clase === 'vencido') return <Etiqueta>Plazo vencido</Etiqueta>;
  if (estado.clase === 'sin-notificacion') return <Etiqueta>Falta una fecha</Etiqueta>;
  return <Etiqueta tono="azul">{caso.evidencias.some((e) => e.tipo === 'audio') ? 'Grabación guardada' : 'Caso guardado'}</Etiqueta>;
}

function detalleCaso(caso: Caso, estado: EstadoCaso): string {
  if (!caso.comparendo) return 'Sin comparendo todavía';
  const como = caso.comparendo.tipo === 'via' ? 'En la vía' : 'Fotodetección';
  if (estado.clase === 'vence-hoy') return `${como}, vence hoy, ${fechaCorta(estado.resultado.fechaLimite)}`;
  if (estado.clase === 'en-plazo') return `${como}, vence el ${fechaCorta(estado.resultado.fechaLimite)}`;
  if (estado.clase === 'vencido') return `${como}, venció el ${fechaCorta(estado.resultado.fechaLimite)}`;
  return `${como}, falta la fecha de recibo`;
}

/** Lee de la dirección qué caso o qué formulario se pidió abrir. */
function panelDesdeDireccion(casos: readonly Caso[]): Panel | null {
  const parametros = new URLSearchParams(window.location.search);
  const id = parametros.get('caso');
  const caso = id ? casos.find((c) => c.id === id) : undefined;
  if (parametros.get('registrar') === '1') return { vista: 'registrar', id: caso?.id };
  if (caso) return { vista: 'detalle', id: caso.id };
  const fecha = parametros.get('fecha');
  const tipo = parametros.get('tipo');
  if (fecha || window.location.hash === '#registrar') {
    const tipoValido: TipoPlazo = tipo === 'fotodeteccion' ? 'fotodeteccion' : 'via';
    const inicial: Partial<Comparendo> = fecha ? (tipoValido === 'via' ? { tipo: tipoValido, fecha } : { tipo: tipoValido, fechaNotificacion: fecha }) : {};
    return { vista: 'registrar', inicial };
  }
  return null;
}

function ListaCasos({ casos, hoy, seleccionado, alElegir }: { casos: readonly Caso[]; hoy: FechaCivil; seleccionado: string | null; alElegir: (id: string) => void }) {
  return (
    <ul className="casos">
      {casos.map((caso) => {
        const estado = estadoCaso(caso, hoy);
        return (
          <li key={caso.id}>
            <button type="button" className="caso" aria-current={caso.id === seleccionado ? 'true' : undefined} onClick={() => alElegir(caso.id)}>
              <SenalEstado estado={estado} />
              <span className="caso__texto">
                <span className="caso__etiquetas">
                  <EtiquetaEstado caso={caso} estado={estado} />
                  {caso.ejemplo && <Etiqueta tono="contorno">Ejemplo</Etiqueta>}
                </span>
                <span className="caso__titulo">{tituloCaso(caso)}</span>
                <span className="caso__detalle">{detalleCaso(caso, estado)}</span>
              </span>
              <Icono nombre="chevR" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Mis casos: entrada con PIN, lista ordenada por urgencia, detalle, registro y solicitud. */
export function GestorCasos() {
  const { casos, cargado } = useCasos();
  const { cuenta, bloqueado, cargado: cuentaCargada } = useCuenta();
  const hoy = useHoy();
  const [panel, setPanel] = useState<Panel>({ vista: 'ninguno' });
  const [iniciado, setIniciado] = useState(false);
  const zonaPanel = useRef<HTMLDivElement>(null);

  const ordenados = hoy ? ordenarCasos(casos, hoy) : [];

  // Al cargar: abre lo que pide la dirección o, si no pide nada, el caso más urgente.
  useEffect(() => {
    if (iniciado || !cargado || !hoy || bloqueado) return;
    const pedido = panelDesdeDireccion(casos);
    const primero = ordenarCasos(casos, hoy)[0];
    setPanel(pedido ?? (primero ? { vista: 'detalle', id: primero.id } : { vista: 'ninguno' }));
    setIniciado(true);
    if (pedido) window.setTimeout(() => zonaPanel.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 100);
  }, [iniciado, cargado, hoy, bloqueado, casos]);

  const abrir = (nuevo: Panel) => {
    setPanel(nuevo);
    // En celular el panel queda debajo de la lista: se lleva a la vista.
    window.setTimeout(() => {
      zonaPanel.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      zonaPanel.current?.focus({ preventScroll: true });
    }, 50);
  };

  if (!cargado || !cuentaCargada || !hoy) {
    return (
      <div className="tarjeta tarjeta--borde">
        <p className="rotulo">Tus casos</p>
        <p>Aquí aparecen tus comparendos y grabaciones, ordenados por el plazo que vence primero.</p>
      </div>
    );
  }

  if (bloqueado && cuenta) return <EntradaPin nombre={cuenta.nombre} />;

  const casoDelPanel = 'id' in panel && panel.id ? casos.find((c) => c.id === panel.id) : undefined;
  const hayEjemplos = casos.some((c) => c.ejemplo);

  return (
    <div className="columnas columnas--2">
      <div className="seccion">
        {ordenados.length > 0 ? (
          <ListaCasos casos={ordenados} hoy={hoy} seleccionado={casoDelPanel?.id ?? null} alElegir={(id) => abrir({ vista: 'detalle', id })} />
        ) : (
          <div className="tarjeta tarjeta--borde">
            <p className="rotulo">Aún no tienes casos</p>
            <p>Registra tu primer comparendo o graba lo que pasa con «Me pararon».</p>
            <button type="button" className="enlace-boton" onClick={cargarEjemplos}>
              Cargar casos de ejemplo
            </button>
          </div>
        )}
        <button type="button" className="boton boton--oscuro boton--ancho" id="registrar" onClick={() => abrir({ vista: 'registrar' })}>
          <Icono nombre="plus" />
          Registrar un comparendo
        </button>
        {hayEjemplos && (
          <div>
            <p className="secundario">Los casos marcados como «Ejemplo» son de muestra y sus datos no son reales.</p>
            <button
              type="button"
              className="enlace-boton"
              onClick={() => {
                quitarEjemplos();
                setPanel({ vista: 'ninguno' });
              }}
            >
              Quitar los ejemplos
            </button>
          </div>
        )}
        {!cuenta && (
          <a className="alerta alerta--neutra" href="/ajustes#cuenta">
            <Senal forma="cuadro" tono="oscuro" icono="lock" />
            <span className="alerta__texto">
              <span className="alerta__titulo">Protege tus casos con un PIN</span>
              <span className="secundario">Crea tu cuenta en Ajustes.</span>
            </span>
            <Icono nombre="chevR" />
          </a>
        )}
      </div>

      <div ref={zonaPanel} tabIndex={-1} style={{ scrollMarginTop: '1rem' }} aria-live="polite">
        {panel.vista === 'detalle' && casoDelPanel && (
          <DetalleCaso
            key={casoDelPanel.id}
            caso={casoDelPanel}
            hoy={hoy}
            alRegistrar={() => abrir({ vista: 'registrar', id: casoDelPanel.id })}
            alSolicitar={() => abrir({ vista: 'solicitud', id: casoDelPanel.id })}
            alEliminar={() => setPanel({ vista: 'ninguno' })}
          />
        )}
        {panel.vista === 'registrar' && (
          <FormularioComparendo
            key={panel.id ?? 'nuevo'}
            caso={casoDelPanel}
            inicial={panel.inicial}
            hoy={hoy}
            alGuardar={(id) => abrir({ vista: 'detalle', id })}
            alCancelar={() => setPanel(casoDelPanel ? { vista: 'detalle', id: casoDelPanel.id } : { vista: 'ninguno' })}
          />
        )}
        {panel.vista === 'solicitud' && casoDelPanel && (
          <SolicitudAudiencia key={casoDelPanel.id} caso={casoDelPanel} hoy={hoy} alVolver={() => abrir({ vista: 'detalle', id: casoDelPanel.id })} />
        )}
        {(panel.vista === 'ninguno' || (panel.vista !== 'registrar' && !casoDelPanel)) && (
          <div className="tarjeta tarjeta--borde">
            <p className="rotulo">Detalle del caso</p>
            <p>Elige un caso de la lista para ver su plazo, sus datos y sus evidencias.</p>
          </div>
        )}
      </div>
    </div>
  );
}
