import type { ComponentType } from 'react';
import { Marco } from './componentes/Marco';
import { ProveedorAjustes } from './lib/ajustes';
import { Ajustes } from './paginas/Ajustes';
import { ComoLoHice } from './paginas/ComoLoHice';
import { Comparendos } from './paginas/Comparendos';
import { Derechos } from './paginas/Derechos';
import { Inicio } from './paginas/Inicio';
import { MePararon } from './paginas/MePararon';
import { MisCasos } from './paginas/MisCasos';
import { NoEncontrada } from './paginas/NoEncontrada';
import { Preguntar } from './paginas/Preguntar';
import { buscarPagina } from './rutas';

// Componente de cada página, por el id definido en rutas.ts.
const COMPONENTES: Record<string, ComponentType> = {
  inicio: Inicio,
  'me-pararon': MePararon,
  derechos: Derechos,
  comparendos: Comparendos,
  preguntar: Preguntar,
  'mis-casos': MisCasos,
  ajustes: Ajustes,
  'como-lo-hice': ComoLoHice,
};

export function App({ ruta }: { ruta: string }) {
  const pagina = buscarPagina(ruta);
  const Pagina = (pagina && COMPONENTES[pagina.id]) || NoEncontrada;
  return (
    <ProveedorAjustes>
      <Marco actual={pagina?.ruta ?? null}>
        <Pagina />
      </Marco>
    </ProveedorAjustes>
  );
}
