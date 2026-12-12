import { useRef, useState, type FormEvent } from 'react';
import { guardarArchivo } from '../../lib/almacen';
import { actualizarCaso, agregarCaso, agregarEvidencia, type Caso, type Comparendo } from '../../lib/casos';
import { MENSAJE_CODIGO_FORMATO, MENSAJE_CODIGO_NO_EXISTE, buscarInfraccion, normalizarCodigo } from '../../lib/datos';
import { idNuevo } from '../../lib/formato';
import { fechaDesdeTexto, type FechaCivil, type TipoPlazo } from '../../lib/plazos';
import { Campo } from '../Basicos';
import { Icono } from '../Icono';

const PATRON_PLACA = /^[A-Z]{3}(\d{3}|\d{2}[A-Z])$/;

type CampoFormulario = 'numero' | 'fecha' | 'placa' | 'codigo' | 'fechaNotificacion';

interface PropsFormulario {
  /** Caso al que se le agrega o edita el comparendo. Sin él, se crea un caso nuevo. */
  caso?: Caso;
  inicial?: Partial<Comparendo>;
  hoy: FechaCivil;
  alGuardar: (casoId: string) => void;
  alCancelar: () => void;
}

/** Formulario para registrar o editar un comparendo. */
export function FormularioComparendo({ caso, inicial, hoy, alGuardar, alCancelar }: PropsFormulario) {
  const previo = caso?.comparendo ?? inicial ?? {};
  const [numero, setNumero] = useState(previo.numero ?? '');
  const [fecha, setFecha] = useState(previo.fecha ?? '');
  const [placa, setPlaca] = useState(previo.placa ?? '');
  const [codigo, setCodigo] = useState(previo.codigo ?? '');
  const [tipo, setTipo] = useState<TipoPlazo>(previo.tipo ?? 'via');
  const [fechaNotificacion, setFechaNotificacion] = useState(previo.fechaNotificacion ?? '');
  const [foto, setFoto] = useState<File | null>(null);
  const [errores, setErrores] = useState<Partial<Record<CampoFormulario, string>>>({});
  const [fallo, setFallo] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);

  const infraccion = buscarInfraccion(codigo);

  // Al corregir un campo, su mensaje de error desaparece.
  const sinError = (campo: CampoFormulario) => setErrores((actuales) => ({ ...actuales, [campo]: undefined }));

  const validar = (): { comparendo: Comparendo | null; errores: Partial<Record<CampoFormulario, string>> } => {
    const encontrados: Partial<Record<CampoFormulario, string>> = {};
    const numeroLimpio = numero.replace(/[\s\-.]/g, '');
    if (numeroLimpio === '') encontrados.numero = 'Falta el número del comparendo.';
    else if (!/^\d{6,24}$/.test(numeroLimpio)) encontrados.numero = 'Revisa el número del comparendo. Escribe solo los números.';

    const fechaCivil = fechaDesdeTexto(fecha);
    if (!fechaCivil) encontrados.fecha = 'Falta la fecha del comparendo.';
    else if (fechaCivil.esPosterior(hoy)) encontrados.fecha = 'La fecha no puede ser posterior a hoy.';

    const placaLimpia = placa.toUpperCase().replace(/[\s\-.]/g, '');
    if (placaLimpia !== '' && !PATRON_PLACA.test(placaLimpia)) encontrados.placa = 'Revisa la placa. Son tres letras y tres números, por ejemplo, ABC123.';

    const codigoLimpio = normalizarCodigo(codigo);
    if (codigo.trim() === '') encontrados.codigo = 'Falta el código de la infracción.';
    else if (!codigoLimpio) encontrados.codigo = MENSAJE_CODIGO_FORMATO;
    else if (!buscarInfraccion(codigoLimpio)) encontrados.codigo = MENSAJE_CODIGO_NO_EXISTE;

    if (tipo === 'fotodeteccion') {
      const notificacion = fechaDesdeTexto(fechaNotificacion);
      if (!notificacion) encontrados.fechaNotificacion = 'Falta la fecha en que recibiste el comparendo.';
      else if (notificacion.esPosterior(hoy)) encontrados.fechaNotificacion = 'La fecha no puede ser posterior a hoy.';
      else if (fechaCivil && notificacion.esAnterior(fechaCivil)) encontrados.fechaNotificacion = 'La fecha de recibo no puede ser anterior a la de la infracción.';
    }

    if (Object.keys(encontrados).length > 0 || !codigoLimpio) return { comparendo: null, errores: encontrados };
    return {
      comparendo: {
        numero: numeroLimpio,
        fecha,
        placa: placaLimpia,
        codigo: codigoLimpio,
        tipo,
        ...(tipo === 'fotodeteccion' ? { fechaNotificacion } : {}),
      },
      errores: encontrados,
    };
  };

  const enviar = async (evento: FormEvent) => {
    evento.preventDefault();
    const resultado = validar();
    setErrores(resultado.errores);
    if (!resultado.comparendo) {
      // El foco va al primer campo con error.
      window.setTimeout(() => formulario.current?.querySelector<HTMLElement>('.campo--error .campo__control')?.focus(), 0);
      return;
    }
    setGuardando(true);
    setFallo(null);
    try {
      const comparendo = resultado.comparendo;
      let casoId: string;
      if (caso) {
        casoId = caso.id;
        actualizarCaso(caso.id, (actual) => ({ ...actual, comparendo }));
      } else {
        casoId = agregarCaso({ comparendo, evidencias: [] }).id;
      }
      if (foto) {
        const archivoId = idNuevo();
        await guardarArchivo(archivoId, foto);
        agregarEvidencia(casoId, { id: idNuevo(), tipo: 'foto', creadoEn: new Date().toISOString(), archivoId });
      }
      alGuardar(casoId);
    } catch {
      setFallo('No se pudo guardar en este navegador. Revisa si tienes espacio libre e inténtalo de nuevo.');
    } finally {
      setGuardando(false);
    }
  };

  const describir = (campo: CampoFormulario, id: string) => (errores[campo] ? `${id}-error` : `${id}-ayuda`);

  return (
    <form className="tarjeta formulario" onSubmit={enviar} ref={formulario} noValidate data-no-leer>
      <h3>{caso?.comparendo ? 'Editar comparendo' : 'Registrar comparendo'}</h3>
      <p className="secundario">Copia los datos del papel o del mensaje que recibiste.</p>

      <Campo id="comparendo-numero" rotulo="Número del comparendo" ayuda="Escribe solo los números." error={errores.numero}>
        <input
          className="campo__control campo__control--mono"
          id="comparendo-numero"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={numero}
          onChange={(evento) => {
            setNumero(evento.target.value);
            sinError('numero');
          }}
          aria-invalid={Boolean(errores.numero)}
          aria-describedby={describir('numero', 'comparendo-numero')}
        />
      </Campo>

      <div className="fila-campos">
        <Campo id="comparendo-fecha" rotulo="Fecha de la infracción" ayuda="El día que aparece en el comparendo." error={errores.fecha}>
          <input
            className="campo__control campo__control--mono"
            id="comparendo-fecha"
            type="date"
            max={hoy.aISO()}
            value={fecha}
            onChange={(evento) => {
              setFecha(evento.target.value);
              sinError('fecha');
            }}
            aria-invalid={Boolean(errores.fecha)}
            aria-describedby={describir('fecha', 'comparendo-fecha')}
          />
        </Campo>
        <Campo id="comparendo-placa" rotulo="Placa (opcional)" ayuda="Por ejemplo, ABC123." error={errores.placa}>
          <input
            className="campo__control campo__control--mono"
            id="comparendo-placa"
            type="text"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={7}
            value={placa}
            onChange={(evento) => {
              setPlaca(evento.target.value.toUpperCase());
              sinError('placa');
            }}
            aria-invalid={Boolean(errores.placa)}
            aria-describedby={describir('placa', 'comparendo-placa')}
          />
        </Campo>
      </div>

      <Campo
        id="comparendo-codigo"
        rotulo="Código de infracción"
        ayuda={infraccion ? `${infraccion.codigo}: ${infraccion.sencilla}` : 'Una letra y dos números, por ejemplo, C02.'}
        error={errores.codigo}
      >
        <input
          className="campo__control campo__control--mono"
          id="comparendo-codigo"
          type="text"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          maxLength={6}
          value={codigo}
          onChange={(evento) => {
            setCodigo(evento.target.value.toUpperCase());
            sinError('codigo');
          }}
          aria-invalid={Boolean(errores.codigo)}
          aria-describedby={describir('codigo', 'comparendo-codigo')}
        />
      </Campo>

      <fieldset>
        <legend>¿Cómo fue?</legend>
        <div className="segmentos">
          <label className="segmento">
            <input type="radio" name="comparendo-tipo" checked={tipo === 'via'} onChange={() => setTipo('via')} />
            <span>En la vía</span>
          </label>
          <label className="segmento">
            <input type="radio" name="comparendo-tipo" checked={tipo === 'fotodeteccion'} onChange={() => setTipo('fotodeteccion')} />
            <span>Fotodetección</span>
          </label>
        </div>
      </fieldset>

      {tipo === 'fotodeteccion' && (
        <Campo
          id="comparendo-notificacion"
          rotulo="Fecha en que recibiste el comparendo"
          ayuda="Desde ese día se cuenta tu plazo, no desde la infracción."
          error={errores.fechaNotificacion}
        >
          <input
            className="campo__control campo__control--mono"
            id="comparendo-notificacion"
            type="date"
            max={hoy.aISO()}
            value={fechaNotificacion}
            onChange={(evento) => {
              setFechaNotificacion(evento.target.value);
              sinError('fechaNotificacion');
            }}
            aria-invalid={Boolean(errores.fechaNotificacion)}
            aria-describedby={describir('fechaNotificacion', 'comparendo-notificacion')}
          />
        </Campo>
      )}

      <Campo
        id="comparendo-foto"
        rotulo="Foto del comparendo (opcional)"
        ayuda="La foto se guarda como evidencia en este navegador. Esta versión no lee los datos de la foto: escríbelos tú."
      >
        <input
          className="campo__control"
          id="comparendo-foto"
          type="file"
          accept="image/*"
          onChange={(evento) => setFoto(evento.target.files?.[0] ?? null)}
          aria-describedby="comparendo-foto-ayuda"
          style={{ paddingTop: '0.875rem' }}
        />
      </Campo>

      {fallo && (
        <p className="mensaje mensaje--error" role="alert">
          <Icono nombre="excl" />
          {fallo}
        </p>
      )}

      <div className="acciones">
        <button type="submit" className="boton" disabled={guardando}>
          {guardando ? 'Guardando…' : 'Guardar comparendo'}
        </button>
        <button type="button" className="boton boton--contorno" onClick={alCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
