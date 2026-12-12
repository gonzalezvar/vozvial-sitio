import { useCallback, useEffect, useRef, useState } from 'react';
import { useAjustes } from '../lib/ajustes';
import { MENSAJES_VOZ, detenerVoz, leerEnVoz } from '../lib/voz';
import { Icono } from './Icono';

// Bloques de texto que se leen, en el orden en que aparecen.
const SELECTOR = 'h1,h2,h3,h4,p,li,tr,blockquote,figcaption,summary,dt,dd,caption';

function limpio(texto: string): string {
  return texto.replace(/\s+/g, ' ').trim();
}

function textoDe(elemento: HTMLElement): string {
  if (elemento instanceof HTMLTableRowElement) {
    // En una fila de tabla cada celda se lee como una frase, con su pausa.
    return Array.from(elemento.cells, (celda) => limpio(celda.innerText).replace(/[.:;,]+$/, ''))
      .filter((texto) => texto !== '')
      .join('. ')
      .concat('.');
  }
  return limpio(elemento.innerText);
}

function bloquesLegibles(raiz: Element): HTMLElement[] {
  return Array.from(raiz.querySelectorAll<HTMLElement>(SELECTOR)).filter(
    (elemento) =>
      !elemento.closest('[data-no-leer]') &&
      // Visible: no está dentro de un plegable cerrado ni oculto.
      elemento.offsetParent !== null &&
      // Si contiene otro bloque, se lee el de adentro.
      elemento.querySelector(SELECTOR) === null &&
      textoDe(elemento) !== '',
  );
}

interface PropsEscuchar {
  /** Selector del contenido que se lee. Por defecto, toda la página. */
  selector?: string;
  etiqueta?: string;
}

/** Botón que lee el contenido en voz alta y resalta el bloque que va leyendo. */
export function BotonEscuchar({ selector = '#contenido', etiqueta = 'Escuchar' }: PropsEscuchar) {
  const { ajustes } = useAjustes();
  const [leyendo, setLeyendo] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  const resaltado = useRef<HTMLElement | null>(null);

  const quitarResaltado = useCallback(() => {
    resaltado.current?.classList.remove('leyendo');
    resaltado.current = null;
  }, []);

  const detener = useCallback(() => {
    detenerVoz();
    quitarResaltado();
    setLeyendo(false);
  }, [quitarResaltado]);

  useEffect(() => {
    // Al salir de la página la lectura se detiene.
    window.addEventListener('pagehide', detener);
    return () => {
      window.removeEventListener('pagehide', detener);
      detenerVoz();
      quitarResaltado();
    };
  }, [detener, quitarResaltado]);

  const alternar = () => {
    if (leyendo) {
      detener();
      return;
    }
    const raiz = document.querySelector(selector);
    if (!raiz) return;
    const bloques = bloquesLegibles(raiz);
    setFallo(null);
    setLeyendo(true);
    leerEnVoz(bloques.map(textoDe), {
      alEmpezarBloque: (indice) => {
        quitarResaltado();
        const actual = bloques[indice];
        if (!actual) return;
        actual.classList.add('leyendo');
        resaltado.current = actual;
        actual.scrollIntoView({ block: 'center', behavior: 'smooth' });
      },
      alTerminar: () => {
        quitarResaltado();
        setLeyendo(false);
      },
      alFallar: (motivo) => {
        quitarResaltado();
        setLeyendo(false);
        setFallo(MENSAJES_VOZ[motivo]);
      },
    });
  };

  if (!ajustes.leerEnVoz) return null;

  return (
    <div className="no-imprimir" data-no-leer>
      <button type="button" className="escuchar" aria-pressed={leyendo} onClick={alternar}>
        <Icono nombre={leyendo ? 'stop' : 'vol'} />
        {leyendo ? 'Detener' : etiqueta}
      </button>
      {fallo && (
        <p className="mensaje mensaje--error" role="alert" style={{ marginTop: '0.5rem', maxWidth: '18rem' }}>
          {fallo}
        </p>
      )}
    </div>
  );
}
