# VozVial · sitio web

Sitio web de VozVial. Acompaña a los conductores en Colombia cuando reciben un comparendo de tránsito: les explica sus derechos, calcula los plazos para impugnar y les permite registrar sus casos. Está pensado primero para celular y para adultos mayores.

Actividad 4 de Diseño de aplicaciones web.

**Sitio publicado:** https://sitio-production-975ea511.up.railway.app

> VozVial informa y organiza. No reemplaza a un abogado.

## Páginas

| Página | Ruta | Qué tiene |
| --- | --- | --- |
| Inicio | `/` | Qué es VozVial, alerta del plazo más cercano y accesos. |
| Me pararon | `/me-pararon` | Grabación de audio con fecha, hora y ubicación. |
| Tus derechos | `/derechos` | Tabla de derechos con su norma y qué hacer si te para un agente. |
| Comparendos y plazos | `/comparendos` | Calculadora de días hábiles, festivos, tipos de infracción y glosario. |
| Preguntar | `/preguntar` | Asistente por voz o texto con respuestas verificadas y norma citada. |
| Mis casos | `/mis-casos` | Registro de comparendos, plazo, evidencias y solicitud de audiencia. |
| Ajustes | `/ajustes` | Tamaño de letra, lectura en voz alta, cuenta con PIN y borrado de datos. |
| Cómo lo hice | `/como-lo-hice` | Proceso, wireframes de la Actividad 2 y herramientas. |

## Tecnología

- React, Vite y TypeScript. `npm run build` genera un archivo `.html` por página con su contenido completo (`scripts/prerrenderizar.mjs`).
- No hay servidor de datos: lo que guarda el sitio queda en el navegador (localStorage e IndexedDB).
- Fuentes: Overpass para la interfaz, Overpass Mono para cifras y Source Serif 4 para las citas de normas.
- Pruebas con Vitest (`pruebas/`).

## Cómo correrlo

Requiere Node 22 o superior.

```bash
npm install
npm run dev       # servidor de desarrollo
npm test          # pruebas de plazos, festivos, datos y buscador
npm run build     # revisa tipos, compila y genera dist/
npm run preview   # sirve dist/ en el puerto 4173
```

## Videos de las páginas

Cada página tiene un video corto, sin sonido, con subtítulos y la transcripción visible debajo. No se reproducen solos y usan `preload="none"`.

- Los guiones están en `src/videos/guiones.json`. De ahí salen el video, los subtítulos (`.vtt`) y la transcripción.
- Los videos se dibujan en un canvas (`herramientas/grabar-videos.js`) y se graban con el Chrome instalado, sin dependencias extra:

```bash
node scripts/grabar-videos.mjs                    # graba los 8 videos en public/video
node scripts/grabar-videos.mjs comparendos        # graba solo uno
node scripts/grabar-videos.mjs --muestras <carpeta>   # guarda un cuadro por escena para revisar
```

Si Chrome no está en `google-chrome`, se indica la ruta con la variable `CHROME`.

## Contenido legal

- Ningún artículo, plazo ni valor de multa se inventa. Los textos legales salen de la base verificada de la app VozVial (carpeta `data` del repositorio [gonzalezvar/vozvial](https://github.com/gonzalezvar/vozvial)).
- `src/datos` se regenera con `node scripts/generar-datos.mjs "<carpeta data>" src/datos`. No se edita a mano.
- Las citas textuales pasan por `fragmentoLiteral()`: si una palabra no coincide con el texto de la norma, la compilación falla.
- Los valores de las multas no se ponen fijos: se remite a SIMIT.

## Publicación

El sitio corre en Railway (proyecto `vozvial-sitio`, servicio `sitio`). Para publicar:

```bash
railway up --service sitio
```

## Limitaciones conocidas

- **Primera carga lenta después de un rato sin visitas.** El plan gratuito de Railway puede suspender el servicio cuando no tiene tráfico. La primera visita después de un tiempo tarda unos segundos; las siguientes son rápidas. Se acepta como limitación del hosting gratuito (incidencia #5).

## Cómo trabajamos (Sprint 3)

El trabajo se organiza en el tablero Kanban del proyecto, en la pestaña [Projects](https://github.com/gonzalezvar/vozvial-sitio/projects) de este repositorio.

**Sprint 3:** del 7 al 13 de diciembre de 2026. Meta: corregir errores, mejorar la accesibilidad y la multimedia, y dejar el trabajo organizado en GitHub.

| Columna | Límite WIP | Cuándo entra una tarjeta |
| --- | --- | --- |
| Pendiente | — | Incidencia registrada y priorizada. |
| En desarrollo | 2 | Se creó la rama y se está trabajando. |
| En revisión | 2 | El PR está abierto y falta verificar en el sitio publicado. |
| Terminado | — | PR integrado, publicado en Railway y criterio de aceptación comprobado. |

- **Flujo de una incidencia:** reportada → analizada → en corrección → en verificación → cerrada (o reabierta si falla la verificación).
- **Prioridad (MoSCoW):** Debe (M), Debería (S), Podría (C), No entra (W).
- **Ramas:** `fix/...` para errores y `feature/...` para mejoras.
- **Pull requests:** cada PR cierra su incidencia con `Closes #N`.
