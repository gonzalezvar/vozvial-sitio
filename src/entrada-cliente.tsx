import '@fontsource-variable/overpass';
import '@fontsource-variable/overpass/wght-italic.css';
import '@fontsource-variable/overpass-mono';
import '@fontsource-variable/source-serif-4';
import './estilos/base.css';
import './estilos/estructura.css';
import './estilos/componentes.css';
import './estilos/vistas.css';

import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';

const raiz = document.getElementById('raiz');
if (raiz) {
  const aplicacion = (
    <StrictMode>
      <App ruta={window.location.pathname} />
    </StrictMode>
  );
  // Las páginas publicadas ya traen su HTML: React solo las activa.
  // En desarrollo el contenedor llega vacío y React lo pinta todo.
  if (raiz.firstElementChild) hydrateRoot(raiz, aplicacion);
  else createRoot(raiz).render(aplicacion);
}
