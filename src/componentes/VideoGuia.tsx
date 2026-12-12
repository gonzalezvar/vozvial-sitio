import { duracionTotal, guion, tituloConPunto } from '../videos/guiones';

/**
 * Video explicativo de una página, con subtítulos y la transcripción visible.
 * No se reproduce solo y no descarga nada hasta que la persona toca «Reproducir».
 */
export function VideoGuia({ id }: { id: string }) {
  const datos = guion(id);
  const segundos = Math.round(duracionTotal(datos));
  const idTitulo = `titulo-video-${id}`;
  const idTranscripcion = `transcripcion-${id}`;

  return (
    <section className="seccion" aria-labelledby={idTitulo}>
      <h2 id={idTitulo}>{datos.titulo}</h2>
      <p className="prosa">
        Video sin sonido, de unos {segundos} segundos. Tiene subtítulos y, debajo, el texto de cada escena.
      </p>
      <figure className="figura video-guia">
        <video
          controls
          preload="none"
          playsInline
          width={960}
          height={540}
          poster={`/video/${id}.png`}
          aria-labelledby={idTitulo}
          aria-describedby={idTranscripcion}
        >
          <source src={`/video/${id}.webm`} type="video/webm" />
          <track kind="captions" src={`/video/${id}.vtt`} srcLang="es" label="Español" />
          Tu navegador no puede reproducir este video. Debajo tienes lo que muestra.
        </video>
      </figure>
      <div className="transcripcion" id={idTranscripcion}>
        <h3>Lo que muestra el video</h3>
        <ol className="pasos">
          {datos.escenas.map((escena) => (
            <li key={escena.titulo + escena.texto}>
              <strong>{tituloConPunto(escena)}</strong> {escena.texto}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
