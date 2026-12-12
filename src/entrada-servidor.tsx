import { renderToString } from 'react-dom/server';
import { App } from './App';
import { NO_ENCONTRADA, PAGINAS, buscarPagina } from './rutas';

// Entrada que usa scripts/prerrenderizar.mjs para generar un .html por página.

export const paginas = [...PAGINAS, NO_ENCONTRADA].map(({ ruta, archivo }) => ({ ruta, archivo }));

export function renderizar(ruta: string): { html: string; titulo: string; descripcion: string } {
  const pagina = buscarPagina(ruta) ?? NO_ENCONTRADA;
  return {
    html: renderToString(<App ruta={ruta} />),
    titulo: pagina.titulo,
    descripcion: pagina.descripcion,
  };
}
