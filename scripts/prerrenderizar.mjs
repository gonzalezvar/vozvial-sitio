// Genera un archivo .html por página a partir de la compilación de Vite.
// Cada página queda con su contenido completo en el código fuente.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(raiz, 'dist');
const plantilla = readFileSync(join(dist, 'index.html'), 'utf8');
const { paginas, renderizar } = await import(pathToFileURL(join(raiz, 'dist-ssr', 'entrada-servidor.js')).href);

const escapar = (texto) => texto.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

for (const pagina of paginas) {
  const { html, titulo, descripcion } = renderizar(pagina.ruta);
  const documento = plantilla
    .replace('<!--contenido-->', html)
    .replace(/<title>[^<]*<\/title>/, `<title>${escapar(titulo)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${escapar(descripcion)}$2`);
  if (documento === plantilla) throw new Error(`La plantilla no cambió para ${pagina.ruta}`);
  const destino = join(dist, pagina.archivo);
  mkdirSync(dirname(destino), { recursive: true });
  writeFileSync(destino, documento);
  console.log(`${pagina.ruta.padEnd(16)} -> dist/${pagina.archivo} (${documento.length} bytes)`);
}

rmSync(join(raiz, 'dist-ssr'), { recursive: true, force: true });
