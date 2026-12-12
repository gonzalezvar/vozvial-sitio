/**
 * Voz del navegador (Web Speech API): leer texto en voz alta y dictar
 * preguntas. No usa servicios propios de VozVial.
 */

export type FalloVoz = 'sin-soporte' | 'sin-voz-espanol' | 'error';

export const MENSAJES_VOZ: Readonly<Record<FalloVoz, string>> = {
  'sin-soporte': 'Este navegador no puede leer en voz alta. Prueba con Chrome, Edge o Safari.',
  'sin-voz-espanol': 'Tu dispositivo no tiene una voz en español instalada. Puedes agregarla en los ajustes de idioma de tu sistema.',
  error: 'No se pudo leer en voz alta. Inténtalo de nuevo.',
};

export function hayVoz(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

const PREFERENCIA_IDIOMA = ['es-co', 'es-419', 'es-us', 'es-mx', 'es-es'];

function elegirVoz(voces: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const enEspanol = voces.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('es'));
  if (enEspanol.length === 0) return null;
  for (const idioma of PREFERENCIA_IDIOMA) {
    const voz = enEspanol.find((v) => v.lang.toLowerCase().replace('_', '-') === idioma);
    if (voz) return voz;
  }
  return enEspanol[0] ?? null;
}

/** Las voces llegan de forma asíncrona en varios navegadores. */
function cargarVoces(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolver) => {
    const disponibles = window.speechSynthesis.getVoices();
    if (disponibles.length > 0) {
      resolver(disponibles);
      return;
    }
    let resuelto = false;
    const terminar = () => {
      if (resuelto) return;
      resuelto = true;
      window.speechSynthesis.removeEventListener('voiceschanged', terminar);
      resolver(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener('voiceschanged', terminar);
    window.setTimeout(terminar, 1200);
  });
}

/**
 * Parte un texto en frases cortas. Algunos navegadores cortan la lectura
 * cuando una sola frase dura demasiado.
 */
export function partirEnFrases(texto: string, maximo = 220): string[] {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (limpio === '') return [];
  const frases = limpio.match(/[^.!?;:]+[.!?;:]*\s*/g) ?? [limpio];
  const salida: string[] = [];
  let actual = '';
  for (const frase of frases) {
    if (actual !== '' && (actual + frase).length > maximo) {
      salida.push(actual.trim());
      actual = '';
    }
    actual += frase;
    while (actual.length > maximo) {
      const corte = actual.lastIndexOf(' ', maximo);
      const hasta = corte > 0 ? corte : maximo;
      salida.push(actual.slice(0, hasta).trim());
      actual = actual.slice(hasta);
    }
  }
  if (actual.trim() !== '') salida.push(actual.trim());
  return salida;
}

export interface OpcionesLectura {
  /** Se llama cuando empieza a leerse el bloque i. */
  alEmpezarBloque?: (indice: number) => void;
  alTerminar?: () => void;
  alFallar?: (fallo: FalloVoz) => void;
}

// Cada lectura nueva invalida la anterior: sus eventos tardíos se ignoran.
let lecturaActual = 0;
// Chrome puede recolectar los objetos antes de que suenen si no se guardan.
let frasesPendientes: SpeechSynthesisUtterance[] = [];

export function detenerVoz(): void {
  lecturaActual++;
  frasesPendientes = [];
  if (hayVoz()) window.speechSynthesis.cancel();
}

/** Lee una lista de bloques de texto, uno tras otro. */
export function leerEnVoz(bloques: readonly string[], opciones: OpcionesLectura = {}): void {
  if (!hayVoz()) {
    opciones.alFallar?.('sin-soporte');
    return;
  }
  detenerVoz();
  const turno = lecturaActual;

  void cargarVoces().then((voces) => {
    if (turno !== lecturaActual) return;
    const voz = elegirVoz(voces);
    if (!voz && voces.length > 0) {
      opciones.alFallar?.('sin-voz-espanol');
      return;
    }
    const cola: { texto: string; bloque: number; primera: boolean }[] = [];
    bloques.forEach((bloque, indice) => {
      partirEnFrases(bloque).forEach((texto, i) => cola.push({ texto, bloque: indice, primera: i === 0 }));
    });
    if (cola.length === 0) {
      opciones.alTerminar?.();
      return;
    }
    frasesPendientes = cola.map((item, posicion) => {
      const frase = new SpeechSynthesisUtterance(item.texto);
      frase.lang = voz?.lang ?? 'es-CO';
      if (voz) frase.voice = voz;
      frase.rate = 0.95;
      frase.onstart = () => {
        if (turno === lecturaActual && item.primera) opciones.alEmpezarBloque?.(item.bloque);
      };
      frase.onend = () => {
        if (turno === lecturaActual && posicion === cola.length - 1) {
          frasesPendientes = [];
          opciones.alTerminar?.();
        }
      };
      frase.onerror = (evento) => {
        if (turno !== lecturaActual) return;
        if (evento.error === 'canceled' || evento.error === 'interrupted') return;
        lecturaActual++;
        frasesPendientes = [];
        opciones.alFallar?.(evento.error === 'language-unavailable' || evento.error === 'voice-unavailable' ? 'sin-voz-espanol' : 'error');
      };
      return frase;
    });
    for (const frase of frasesPendientes) window.speechSynthesis.speak(frase);
  });
}

// --- Dictado (reconocimiento de voz) ---

interface ResultadoDictado {
  readonly isFinal: boolean;
  readonly [indice: number]: { readonly transcript: string };
}

interface EventoDictado {
  readonly resultIndex: number;
  readonly results: { readonly length: number; readonly [indice: number]: ResultadoDictado };
}

interface Reconocedor {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((evento: EventoDictado) => void) | null;
  onerror: ((evento: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type ConstructorReconocedor = new () => Reconocedor;

function constructorDictado(): ConstructorReconocedor | null {
  if (typeof window === 'undefined') return null;
  const ventana = window as unknown as { SpeechRecognition?: ConstructorReconocedor; webkitSpeechRecognition?: ConstructorReconocedor };
  return ventana.SpeechRecognition ?? ventana.webkitSpeechRecognition ?? null;
}

export function hayDictado(): boolean {
  return constructorDictado() !== null;
}

export const MENSAJES_DICTADO: Readonly<Record<string, string>> = {
  'not-allowed': 'No hay permiso para usar el micrófono. Actívalo en tu navegador o escribe tu pregunta.',
  'service-not-allowed': 'No hay permiso para usar el micrófono. Actívalo en tu navegador o escribe tu pregunta.',
  'no-speech': 'No te escuché. Toca el micrófono y habla cerca del celular, o escribe tu pregunta.',
  'audio-capture': 'No encontré un micrófono. Escribe tu pregunta.',
  network: 'El dictado necesita conexión a internet. Escribe tu pregunta.',
};
export const MENSAJE_DICTADO_GENERICO = 'No pude escucharte. Inténtalo de nuevo o escribe tu pregunta.';

export interface OpcionesDictado {
  alEscuchar: (texto: string, final: boolean) => void;
  alFallar: (mensaje: string) => void;
  alTerminar: () => void;
}

/** Empieza a escuchar. Devuelve la función que detiene el dictado. */
export function dictar(opciones: OpcionesDictado): () => void {
  const Constructor = constructorDictado();
  if (!Constructor) {
    opciones.alFallar('Este navegador no tiene dictado por voz. Escribe tu pregunta.');
    opciones.alTerminar();
    return () => undefined;
  }
  const reconocedor = new Constructor();
  reconocedor.lang = 'es-CO';
  reconocedor.interimResults = true;
  reconocedor.continuous = false;
  reconocedor.maxAlternatives = 1;
  reconocedor.onresult = (evento) => {
    let texto = '';
    let final = false;
    for (let i = 0; i < evento.results.length; i++) {
      const resultado = evento.results[i];
      if (!resultado) continue;
      texto += resultado[0]?.transcript ?? '';
      if (resultado.isFinal) final = true;
    }
    opciones.alEscuchar(texto.trim(), final);
  };
  reconocedor.onerror = (evento) => {
    if (evento.error === 'aborted') return;
    opciones.alFallar(MENSAJES_DICTADO[evento.error] ?? MENSAJE_DICTADO_GENERICO);
  };
  reconocedor.onend = () => opciones.alTerminar();
  try {
    reconocedor.start();
  } catch {
    opciones.alFallar(MENSAJE_DICTADO_GENERICO);
    opciones.alTerminar();
  }
  return () => {
    try {
      reconocedor.stop();
    } catch {
      // Ya estaba detenido.
    }
  };
}
