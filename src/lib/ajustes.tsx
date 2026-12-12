import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { useAlmacen } from './almacen';

export type TamanoLetra = 'normal' | 'grande' | 'muy-grande';

export interface Ajustes {
  letra: TamanoLetra;
  /** Muestra el botón Escuchar en cada página. */
  leerEnVoz: boolean;
}

const POR_DEFECTO: Ajustes = { letra: 'normal', leerEnVoz: true };

interface ContextoAjustes {
  ajustes: Ajustes;
  cambiar: (cambios: Partial<Ajustes>) => void;
}

const Contexto = createContext<ContextoAjustes>({ ajustes: POR_DEFECTO, cambiar: () => undefined });

export function ProveedorAjustes({ children }: { children: ReactNode }) {
  const [guardados, guardar, cargado] = useAlmacen<Partial<Ajustes>>('ajustes', POR_DEFECTO);
  const ajustes = useMemo<Ajustes>(() => ({ ...POR_DEFECTO, ...guardados }), [guardados]);

  useEffect(() => {
    // El tamaño de letra se aplica en <html>; el script de index.html ya lo puso antes de pintar.
    if (cargado) document.documentElement.setAttribute('data-letra', ajustes.letra);
  }, [ajustes.letra, cargado]);

  const cambiar = useCallback((cambios: Partial<Ajustes>) => guardar({ ...ajustes, ...cambios }), [ajustes, guardar]);
  const valor = useMemo(() => ({ ajustes, cambiar }), [ajustes, cambiar]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAjustes(): ContextoAjustes {
  return useContext(Contexto);
}
