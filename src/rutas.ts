import type { NombreIcono } from './componentes/Icono';

export interface DefinicionPagina {
  ruta: string;
  id: string;
  /** Texto del menú. */
  etiqueta: string;
  icono: NombreIcono;
  /** Título del documento (pestaña del navegador). */
  titulo: string;
  descripcion: string;
  /** Archivo que genera el prerrenderizado. */
  archivo: string;
}

export const PAGINAS: readonly DefinicionPagina[] = [
  {
    ruta: '/',
    id: 'inicio',
    etiqueta: 'Inicio',
    icono: 'home',
    titulo: 'VozVial: tu voz frente a un comparendo',
    descripcion: 'VozVial te acompaña cuando recibes un comparendo de tránsito en Colombia: tus derechos, tus plazos y el registro de tu caso.',
    archivo: 'index.html',
  },
  {
    ruta: '/me-pararon',
    id: 'me-pararon',
    etiqueta: 'Me pararon',
    icono: 'rec',
    titulo: 'Me pararon: graba lo que pasa | VozVial',
    descripcion: 'Graba el audio del procedimiento, con fecha, hora y ubicación, y ten a la mano tus derechos clave.',
    archivo: 'me-pararon.html',
  },
  {
    ruta: '/derechos',
    id: 'derechos',
    etiqueta: 'Tus derechos',
    icono: 'book',
    titulo: 'Tus derechos cuando recibes un comparendo | VozVial',
    descripcion: 'Tabla de derechos del conductor con la norma que los respalda y los pasos para actuar si te para un agente de tránsito.',
    archivo: 'derechos.html',
  },
  {
    ruta: '/comparendos',
    id: 'comparendos',
    etiqueta: 'Comparendos y plazos',
    icono: 'clock',
    titulo: 'Comparendos y plazos: calcula tus días hábiles | VozVial',
    descripcion: 'Calculadora de días hábiles para presentarte ante la autoridad de tránsito, tipos de infracción y glosario.',
    archivo: 'comparendos.html',
  },
  {
    ruta: '/preguntar',
    id: 'preguntar',
    etiqueta: 'Preguntar',
    icono: 'mic',
    titulo: 'Preguntar: respuestas con la norma citada | VozVial',
    descripcion: 'Pregunta con tu voz o por escrito. Cada respuesta dice de qué ley sale y se puede escuchar.',
    archivo: 'preguntar.html',
  },
  {
    ruta: '/mis-casos',
    id: 'mis-casos',
    etiqueta: 'Mis casos',
    icono: 'folder',
    titulo: 'Mis casos: registra tu comparendo y mira tu plazo | VozVial',
    descripcion: 'Registra un comparendo, mira cuántos días hábiles te quedan, guarda evidencias y genera la solicitud de audiencia.',
    archivo: 'mis-casos.html',
  },
  {
    ruta: '/ajustes',
    id: 'ajustes',
    etiqueta: 'Ajustes',
    icono: 'sliders',
    titulo: 'Ajustes: letra, voz, cuenta y tus datos | VozVial',
    descripcion: 'Cambia el tamaño de la letra, activa la lectura en voz alta, protege tus casos con un PIN y borra tus datos.',
    archivo: 'ajustes.html',
  },
  {
    ruta: '/como-lo-hice',
    id: 'como-lo-hice',
    etiqueta: 'Cómo lo hice',
    icono: 'pen',
    titulo: 'Cómo lo hice: del wireframe al sitio | VozVial',
    descripcion: 'El proceso de diseño de VozVial: wireframes, sistema visual, base normativa y herramientas usadas.',
    archivo: 'como-lo-hice.html',
  },
];

export const NO_ENCONTRADA: DefinicionPagina = {
  ruta: '/404',
  id: 'no-encontrada',
  etiqueta: 'Página no encontrada',
  icono: 'info',
  titulo: 'Página no encontrada | VozVial',
  descripcion: 'La página que buscas no existe en VozVial.',
  archivo: '404.html',
};

/** "/derechos/", "/derechos.html" y "/derechos" son la misma página. */
export function normalizarRuta(ruta: string): string {
  const limpia = ruta.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/\/+$/, '');
  return limpia === '' ? '/' : limpia;
}

export function buscarPagina(ruta: string): DefinicionPagina | null {
  const normalizada = normalizarRuta(ruta);
  return PAGINAS.find((p) => p.ruta === normalizada) ?? null;
}
