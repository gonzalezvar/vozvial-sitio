import { useRef, useState, type FormEvent } from 'react';
import { useAjustes, type TamanoLetra } from '../lib/ajustes';
import { borrarArchivos, guardar, quitarTodo } from '../lib/almacen';
import {
  MENSAJE_AUTORIZACION,
  MENSAJE_CELULAR,
  MENSAJE_NOMBRE,
  MENSAJE_PIN,
  MENSAJE_PIN_DISTINTO,
  cerrarSesion,
  crearCuenta,
  esCelularValido,
  esPinValido,
  useCuenta,
} from '../lib/cuenta';
import { ENLACES } from '../lib/datos';
import { MENSAJES_VOZ, detenerVoz, leerEnVoz } from '../lib/voz';
import { Campo, Externo, Senal } from './Basicos';
import { Icono } from './Icono';

const TAMANOS: readonly { valor: TamanoLetra; nombre: string; muestra: string }[] = [
  { valor: 'normal', nombre: 'Normal', muestra: '1.125rem' },
  { valor: 'grande', nombre: 'Grande', muestra: '1.5rem' },
  { valor: 'muy-grande', nombre: 'Muy grande', muestra: '1.875rem' },
];

/** Tres tamaños de letra para toda la aplicación. */
export function PanelLetra() {
  const { ajustes, cambiar } = useAjustes();
  return (
    <fieldset>
      <legend className="rotulo">Tamaño de letra</legend>
      <div className="opciones-letra">
        {TAMANOS.map((tamano) => (
          <label className="opcion-letra" key={tamano.valor}>
            <input type="radio" name="tamano-letra" checked={ajustes.letra === tamano.valor} onChange={() => cambiar({ letra: tamano.valor })} />
            <span>
              <span className="opcion-letra__muestra" style={{ fontSize: tamano.muestra }} aria-hidden="true">
                Aa
              </span>
              {tamano.nombre}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Interruptor de lectura en voz alta y prueba de la voz. */
export function PanelVoz() {
  const { ajustes, cambiar } = useAjustes();
  const [aviso, setAviso] = useState<string | null>(null);

  const probar = () => {
    setAviso(null);
    leerEnVoz(['Hola. Así suena VozVial cuando lee en voz alta.'], { alFallar: (motivo) => setAviso(MENSAJES_VOZ[motivo]) });
  };

  return (
    <>
      <div className="fila-ajuste">
        <Senal forma="cuadro" tono="suave" icono="vol" />
        <span className="fila-ajuste__texto">
          <span className="fila-ajuste__titulo" id="rotulo-leer">
            Leer en voz alta
          </span>
          <span className="secundario">Botón «Escuchar» en cada página</span>
        </span>
        <button
          type="button"
          className="interruptor"
          role="switch"
          aria-checked={ajustes.leerEnVoz}
          aria-labelledby="rotulo-leer"
          onClick={() => {
            if (ajustes.leerEnVoz) detenerVoz();
            cambiar({ leerEnVoz: !ajustes.leerEnVoz });
          }}
        />
      </div>
      <button type="button" className="boton boton--suave" onClick={probar} disabled={!ajustes.leerEnVoz}>
        <Icono nombre="vol" />
        Probar la voz
      </button>
      {aviso && (
        <p className="mensaje mensaje--error" role="alert">
          {aviso}
        </p>
      )}
    </>
  );
}

type CampoCuenta = 'nombre' | 'celular' | 'pin' | 'repetido' | 'autorizacion';

/** Crear cuenta, ver la sesión y cerrarla. La cuenta vive solo en este navegador. */
export function PanelCuenta() {
  const { cuenta, sesionAbierta, cargado } = useCuenta();
  const [nombre, setNombre] = useState('');
  const [celular, setCelular] = useState('');
  const [pin, setPin] = useState('');
  const [repetido, setRepetido] = useState('');
  const [autorizo, setAutorizo] = useState(false);
  const [errores, setErrores] = useState<Partial<Record<CampoCuenta, string>>>({});
  const [fallo, setFallo] = useState<string | null>(null);
  const [creando, setCreando] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);

  // Al corregir un campo, su mensaje de error desaparece.
  const sinError = (campo: CampoCuenta) => setErrores((actuales) => ({ ...actuales, [campo]: undefined }));

  const crear = async (evento: FormEvent) => {
    evento.preventDefault();
    const encontrados: Partial<Record<CampoCuenta, string>> = {};
    if (nombre.trim() === '') encontrados.nombre = MENSAJE_NOMBRE;
    if (!esCelularValido(celular)) encontrados.celular = MENSAJE_CELULAR;
    if (!esPinValido(pin)) encontrados.pin = MENSAJE_PIN;
    else if (pin !== repetido) encontrados.repetido = MENSAJE_PIN_DISTINTO;
    if (!autorizo) encontrados.autorizacion = MENSAJE_AUTORIZACION;
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      window.setTimeout(() => formulario.current?.querySelector<HTMLElement>('.campo--error .campo__control')?.focus(), 0);
      return;
    }
    setCreando(true);
    setFallo(null);
    try {
      await crearCuenta(nombre, celular, pin);
      setPin('');
      setRepetido('');
    } catch (causa) {
      setFallo(causa instanceof Error ? causa.message : 'No se pudo crear la cuenta.');
    } finally {
      setCreando(false);
    }
  };

  if (!cargado) return <p className="secundario">Aquí puedes crear tu cuenta y proteger tus casos con un PIN.</p>;

  if (cuenta) {
    return (
      <>
        <div className="fila-ajuste">
          <Senal forma="cuadro" tono="oscuro" icono={sesionAbierta ? 'user' : 'lock'} />
          <span className="fila-ajuste__texto">
            <span className="fila-ajuste__titulo">{sesionAbierta ? `Sesión abierta como ${cuenta.nombre}` : `Sesión cerrada de ${cuenta.nombre}`}</span>
            <span className="secundario">
              Celular <span className="mono">{cuenta.celular}</span>
            </span>
          </span>
        </div>
        {sesionAbierta ? (
          <button type="button" className="boton boton--contorno" onClick={cerrarSesion}>
            <Icono nombre="out" />
            Cerrar sesión
          </button>
        ) : (
          <a className="boton" href="/mis-casos">
            <Icono nombre="lock" />
            Entrar con mi PIN
          </a>
        )}
        <p className="secundario">Con la sesión cerrada, Mis casos pide tu PIN antes de mostrar tus comparendos.</p>
      </>
    );
  }

  return (
    <form className="formulario" onSubmit={crear} ref={formulario} noValidate data-no-leer>
      <p>Solo tú podrás ver tus casos en este navegador.</p>
      <Campo id="cuenta-nombre" rotulo="Tu nombre" ayuda="Así te saluda VozVial." error={errores.nombre}>
        <input
          className="campo__control"
          id="cuenta-nombre"
          type="text"
          autoComplete="name"
          value={nombre}
          onChange={(evento) => {
            setNombre(evento.target.value);
            sinError('nombre');
          }}
          aria-invalid={Boolean(errores.nombre)}
          aria-describedby={errores.nombre ? 'cuenta-nombre-error' : 'cuenta-nombre-ayuda'}
        />
      </Campo>
      <Campo id="cuenta-celular" rotulo="Tu celular" ayuda="10 dígitos, por ejemplo, 3001234567." error={errores.celular}>
        <input
          className="campo__control campo__control--mono"
          id="cuenta-celular"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={celular}
          onChange={(evento) => {
            setCelular(evento.target.value);
            sinError('celular');
          }}
          aria-invalid={Boolean(errores.celular)}
          aria-describedby={errores.celular ? 'cuenta-celular-error' : 'cuenta-celular-ayuda'}
        />
      </Campo>
      <div className="fila-campos">
        <Campo id="cuenta-pin" rotulo="Tu PIN" ayuda="6 números que recuerdes." error={errores.pin}>
          <input
            className="campo__control campo__control--mono"
            id="cuenta-pin"
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            maxLength={6}
            value={pin}
            onChange={(evento) => {
              setPin(evento.target.value.replace(/\D/g, ''));
              sinError('pin');
            }}
            aria-invalid={Boolean(errores.pin)}
            aria-describedby={errores.pin ? 'cuenta-pin-error' : 'cuenta-pin-ayuda'}
          />
        </Campo>
        <Campo id="cuenta-repetido" rotulo="Repite tu PIN" ayuda="Para confirmar que quedó bien." error={errores.repetido}>
          <input
            className="campo__control campo__control--mono"
            id="cuenta-repetido"
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            maxLength={6}
            value={repetido}
            onChange={(evento) => {
              setRepetido(evento.target.value.replace(/\D/g, ''));
              sinError('repetido');
            }}
            aria-invalid={Boolean(errores.repetido)}
            aria-describedby={errores.repetido ? 'cuenta-repetido-error' : 'cuenta-repetido-ayuda'}
          />
        </Campo>
      </div>
      <div>
        <label className="casilla">
          <input type="checkbox" checked={autorizo} onChange={(evento) => {
              setAutorizo(evento.target.checked);
              sinError('autorizacion');
            }} />
          <span>
            Autorizo el tratamiento de mis datos (<Externo href={ENLACES.ley1581}>Ley 1581 de 2012</Externo>). <a href="#datos">Ver qué datos guarda VozVial</a>.
          </span>
        </label>
        {errores.autorizacion && (
          <p className="error-texto" role="alert" style={{ marginTop: '0.375rem' }}>
            <Icono nombre="excl" className="icono--chico" />
            {errores.autorizacion}
          </p>
        )}
      </div>
      {fallo && (
        <p className="mensaje mensaje--error" role="alert">
          {fallo}
        </p>
      )}
      <button type="submit" className="boton" disabled={creando}>
        {creando ? 'Creando la cuenta…' : 'Crear cuenta'}
      </button>
    </form>
  );
}

/** Borra casos, audios, fotos, cuenta y ajustes de este navegador, con confirmación. */
export function BorrarDatos() {
  const confirmacion = useRef<HTMLDialogElement>(null);
  const [resultado, setResultado] = useState<string | null>(null);

  const borrar = async () => {
    confirmacion.current?.close();
    detenerVoz();
    quitarTodo();
    // La lista queda vacía a propósito: así no vuelven a cargarse los casos de ejemplo.
    guardar('casos', []);
    try {
      await borrarArchivos();
      setResultado('Tus datos se borraron de este navegador.');
    } catch {
      setResultado('Se borraron tus casos, tu cuenta y tus ajustes. No se pudieron borrar los archivos de audio y foto: borra los datos del sitio desde tu navegador.');
    }
  };

  return (
    <>
      <button type="button" className="boton boton--peligro boton--ancho" onClick={() => confirmacion.current?.showModal()}>
        <Icono nombre="trash" />
        Borrar todos mis datos
      </button>
      {resultado && (
        <p className="mensaje mensaje--exito" role="status">
          <Icono nombre="check" />
          {resultado}
        </p>
      )}
      <dialog className="dialogo" ref={confirmacion} aria-labelledby="titulo-borrar">
        <h3 id="titulo-borrar">¿Borrar todos tus datos?</h3>
        <p>Se borran tus casos, audios, fotos, tu cuenta y tus ajustes de este navegador. No se puede deshacer.</p>
        <div className="acciones">
          <button type="button" className="boton boton--rojo" onClick={borrar}>
            Sí, borrar todo
          </button>
          <button type="button" className="boton boton--contorno" onClick={() => confirmacion.current?.close()}>
            Cancelar
          </button>
        </div>
      </dialog>
    </>
  );
}
