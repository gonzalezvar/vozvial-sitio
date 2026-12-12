import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cerrarSesion, iniciales, useCuenta } from '../lib/cuenta';
import { ENLACES } from '../lib/datos';
import { PAGINAS } from '../rutas';
import { Externo, Senal } from './Basicos';
import { Icono } from './Icono';

const PESTANAS = ['/', '/preguntar', '/mis-casos'];

function Usuario() {
  const { cuenta, sesionAbierta, cargado } = useCuenta();
  if (!cargado) return null;
  if (!cuenta) {
    return (
      <div className="usuario">
        <span className="usuario__avatar">
          <Icono nombre="user" className="icono--chico" />
        </span>
        <div>
          <p className="usuario__nombre">Sin cuenta</p>
          <a href="/ajustes#cuenta">Crear mi cuenta</a>
        </div>
      </div>
    );
  }
  return (
    <div className="usuario">
      <span className="usuario__avatar" aria-hidden="true">
        {iniciales(cuenta.nombre)}
      </span>
      <div>
        <p className="usuario__nombre">{cuenta.nombre}</p>
        {sesionAbierta ? (
          <button type="button" className="enlace-boton" style={{ fontWeight: 400 }} onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        ) : (
          <a href="/mis-casos">Entrar con mi PIN</a>
        )}
      </div>
    </div>
  );
}

interface PropsMarco {
  /** Ruta de la página actual, o null si no existe. */
  actual: string | null;
  children: ReactNode;
}

/** Estructura común de todas las páginas: menú, contenido, pie y barra inferior. */
export function Marco({ actual, children }: PropsMarco) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const botonMenu = useRef<HTMLAnchorElement>(null);
  const estabaAbierto = useRef(false);

  useEffect(() => {
    document.body.classList.toggle('menu-abierto', menuAbierto);
    if (!menuAbierto) {
      // Al cerrar el menú, el foco vuelve al botón que lo abrió.
      if (estabaAbierto.current) botonMenu.current?.focus();
      estabaAbierto.current = false;
      return;
    }
    estabaAbierto.current = true;
    menu.current?.querySelector<HTMLElement>('a')?.focus();
    const alPulsar = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') setMenuAbierto(false);
    };
    // Si la ventana pasa a tamaño de escritorio, el menú vuelve a ser lateral.
    const escritorio = window.matchMedia('(min-width: 64em)');
    const alCambiarTamano = () => {
      if (escritorio.matches) setMenuAbierto(false);
    };
    window.addEventListener('keydown', alPulsar);
    escritorio.addEventListener('change', alCambiarTamano);
    return () => {
      window.removeEventListener('keydown', alPulsar);
      escritorio.removeEventListener('change', alCambiarTamano);
    };
  }, [menuAbierto]);

  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <div className="marco">
        <header className={menuAbierto ? 'lateral lateral--abierto sobre-oscuro' : 'lateral sobre-oscuro'}>
          <div className="lateral__cabeza">
            <a className="marca" href="/" aria-label="VozVial, ir al inicio">
              <Senal forma="rombo" icono="mic" />
              VozVial
            </a>
            <button type="button" className="boton boton--contorno-claro boton--chico boton-cerrar-menu" onClick={() => setMenuAbierto(false)}>
              <Icono nombre="x" />
              Cerrar
            </button>
          </div>
          <nav className="menu" aria-label="Menú principal" id="menu-principal" ref={menu}>
            <ul className="menu__lista">
              {PAGINAS.map((pagina) => (
                <li key={pagina.ruta}>
                  <a
                    className={pagina.id === 'me-pararon' ? 'menu__enlace menu__enlace--urgente' : 'menu__enlace'}
                    href={pagina.ruta}
                    aria-current={pagina.ruta === actual ? 'page' : undefined}
                  >
                    <Icono nombre={pagina.icono} />
                    {pagina.etiqueta}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lateral__usuario">
            <Usuario />
          </div>
        </header>

        <div className="marco__principal" inert={menuAbierto || undefined}>
          <main className="pagina" id="contenido" tabIndex={-1}>
            {children}
          </main>

          <footer className="pie sobre-oscuro">
            <div className="pie__interior">
              <nav aria-label="Menú del sitio" id="menu-del-sitio">
                <h2>Menú del sitio</h2>
                <ul>
                  {PAGINAS.map((pagina) => (
                    <li key={pagina.ruta}>
                      <a href={pagina.ruta} aria-current={pagina.ruta === actual ? 'page' : undefined}>
                        {pagina.etiqueta}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div>
                <h2>Fuentes oficiales</h2>
                <ul>
                  <li>
                    <Externo href={ENLACES.codigoTransito}>Código Nacional de Tránsito (Ley 769 de 2002)</Externo>
                  </li>
                  <li>
                    <Externo href={ENLACES.ley1843}>Ley 1843 de 2017, fotodetección</Externo>
                  </li>
                  <li>
                    <Externo href={ENLACES.simit}>SIMIT: consulta de multas y comparendos</Externo>
                  </li>
                  <li>
                    <Externo href={ENLACES.runt}>RUNT: Registro Único Nacional de Tránsito</Externo>
                  </li>
                </ul>
              </div>
              <div>
                <h2>Sobre VozVial</h2>
                <p style={{ marginTop: '0.75rem', color: 'var(--gris-claro)' }}>
                  Proyecto académico de Diseño de Aplicaciones Web. Tus casos, audios y ajustes se guardan solo en este navegador.
                </p>
                <ul>
                  <li>
                    <a href="/ajustes#datos">Qué datos guarda VozVial</a>
                  </li>
                  <li>
                    <a href="/como-lo-hice">Cómo se hizo este sitio</a>
                  </li>
                </ul>
              </div>
              <p className="pie__aviso">
                <Icono nombre="info" />
                <span>
                  <strong>VozVial informa y organiza. No reemplaza a un abogado.</strong> Los textos de las normas se copiaron de sus fuentes oficiales; confirma siempre tu caso
                  con el organismo de tránsito.
                </span>
              </p>
            </div>
          </footer>
        </div>

        <nav className="barra-inferior no-imprimir" aria-label="Accesos rápidos" inert={menuAbierto || undefined}>
          <ul>
            {PAGINAS.filter((p) => PESTANAS.includes(p.ruta)).map((pagina) => (
              <li key={pagina.ruta}>
                <a className="pestana" href={pagina.ruta} aria-current={pagina.ruta === actual ? 'page' : undefined}>
                  <Icono nombre={pagina.icono} />
                  {pagina.etiqueta}
                </a>
              </li>
            ))}
            <li>
              {/* Sin JavaScript, el enlace lleva al menú completo que está en el pie. */}
              <a
                ref={botonMenu}
                className="pestana"
                href="#menu-del-sitio"
                role="button"
                aria-expanded={menuAbierto}
                aria-controls="menu-principal"
                onClick={(evento) => {
                  evento.preventDefault();
                  setMenuAbierto(true);
                }}
              >
                <Icono nombre="menu" />
                Menú
              </a>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}
