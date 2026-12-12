import type { ReactNode } from 'react';
import { BotonEscuchar } from './BotonEscuchar';

interface PropsCabecera {
  titulo: string;
  bajada: ReactNode;
}

/** Encabezado de página: título, frase de apoyo y el botón Escuchar. */
export function Cabecera({ titulo, bajada }: PropsCabecera) {
  return (
    <header className="cabecera">
      <div className="cabecera__texto">
        <h1>{titulo}</h1>
        <p className="cabecera__bajada">{bajada}</p>
      </div>
      <BotonEscuchar />
    </header>
  );
}
