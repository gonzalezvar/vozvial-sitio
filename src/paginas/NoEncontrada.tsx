import { Senal } from '../componentes/Basicos';
import { PAGINAS } from '../rutas';

export function NoEncontrada() {
  return (
    <section className="seccion seccion--tarjeta no-encontrada">
      <Senal forma="rombo" icono="excl" tamano="enorme" />
      <h1>Esta página no existe</h1>
      <p>La dirección que abriste no corresponde a ninguna página de VozVial. Puedes ir a una de estas:</p>
      <ul className="lista">
        {PAGINAS.map((pagina) => (
          <li key={pagina.ruta}>
            <a href={pagina.ruta}>{pagina.etiqueta}</a>
          </li>
        ))}
      </ul>
      <a className="boton" href="/">
        Ir al inicio
      </a>
    </section>
  );
}
