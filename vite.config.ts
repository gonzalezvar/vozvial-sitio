import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  define: {
    // Año de compilación: el HTML prerrenderizado y la primera pintura del
    // navegador deben coincidir; después el navegador usa su fecha real.
    __ANIO_COMPILACION__: new Date().getFullYear(),
  },
  build: {
    target: 'es2022',
  },
});
