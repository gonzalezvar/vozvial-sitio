import { useCallback, useEffect, useState } from 'react';
import { entrar } from '../../lib/cuenta';
import { Senal } from '../Basicos';
import { Icono } from '../Icono';

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

/** Pantalla de entrada: teclado grande para escribir el PIN de 6 números. */
export function EntradaPin({ nombre }: { nombre: string }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [comprobando, setComprobando] = useState(false);

  const escribir = useCallback((digito: string) => {
    setError(null);
    setPin((actual) => (actual.length < 6 ? actual + digito : actual));
  }, []);
  const borrar = useCallback(() => setPin((actual) => actual.slice(0, -1)), []);

  // Con los 6 números escritos se comprueba el PIN. Si es correcto, la sesión
  // se abre y esta pantalla deja de mostrarse.
  useEffect(() => {
    if (pin.length !== 6) return;
    setComprobando(true);
    entrar(pin)
      .then((correcto) => {
        if (correcto) return;
        setError('Ese PIN no es correcto. Inténtalo de nuevo.');
        setPin('');
      })
      .catch((causa: unknown) => {
        setError(causa instanceof Error ? causa.message : 'No se pudo comprobar el PIN.');
        setPin('');
      })
      .finally(() => setComprobando(false));
  }, [pin]);

  // El PIN también se puede escribir con el teclado físico.
  useEffect(() => {
    const alPulsar = (evento: KeyboardEvent) => {
      if (evento.target instanceof HTMLInputElement || evento.target instanceof HTMLTextAreaElement) return;
      if (/^\d$/.test(evento.key)) escribir(evento.key);
      else if (evento.key === 'Backspace') borrar();
    };
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  }, [escribir, borrar]);

  return (
    <div className="entrada-pin" data-no-leer>
      <span style={{ width: 'auto' }}>
        <Senal forma="rombo" icono="lock" tamano="enorme" />
      </span>
      <h2>Hola de nuevo, {nombre.split(/\s+/)[0]}</h2>
      <p>Escribe tu PIN de 6 números para ver tus casos.</p>
      <div className="pin-puntos" role="img" aria-label={`${pin.length} de 6 números escritos`}>
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className={i < pin.length ? 'lleno' : undefined} />
        ))}
      </div>
      <p className="error-texto" role="alert" style={{ justifyContent: 'center', minHeight: '1.5rem' }}>
        {error}
      </p>
      <div className="teclado">
        {TECLAS.map((tecla) => (
          <button key={tecla} type="button" className="tecla" onClick={() => escribir(tecla)} disabled={comprobando}>
            {tecla}
          </button>
        ))}
        <span />
        <button type="button" className="tecla" onClick={() => escribir('0')} disabled={comprobando}>
          0
        </button>
        <button type="button" className="tecla" onClick={borrar} disabled={comprobando} aria-label="Borrar el último número">
          <Icono nombre="del" />
        </button>
      </div>
      <a href="/ajustes#olvide-pin" className="enlace-boton" style={{ width: 'auto' }}>
        Olvidé mi PIN
      </a>
    </div>
  );
}
