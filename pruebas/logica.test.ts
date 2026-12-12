import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buscarRespuesta, TEMAS_PREGUNTAS } from '../src/lib/buscador';
import { casoMasUrgente, casosDeEjemplo, estadoCaso, ordenarCasos } from '../src/lib/casos';
import { buscarInfraccion, normalizarCodigo, NORMAS, PREGUNTAS } from '../src/lib/datos';
import { FechaCivil, calculadora, calcularPlazo, estadoPlazo, etiquetaPlazo, festivos } from '../src/lib/plazos';
import { partirEnFrases } from '../src/lib/voz';
import { GUIONES, duracionTotal, fraseEscena } from '../src/videos/guiones';

const f = (iso: string) => FechaCivil.desdeISO(iso);

describe('plazos en días hábiles', () => {
  // Tabla de casos de la base normativa (docs/base-normativa.md de la app).
  it.each([
    ['via', '2026-11-06', '2026-11-13'],
    ['via', '2026-11-13', '2026-11-23'],
    ['fotodeteccion', '2026-11-13', '2026-12-01'],
    ['via', '2026-12-04', '2026-12-14'],
    ['fotodeteccion', '2026-12-18', '2027-01-06'],
  ] as const)('%s desde %s vence el %s', (tipo, base, limite) => {
    expect(calcularPlazo(tipo, f(base)).fechaLimite.aISO()).toBe(limite);
  });

  it('cuenta los días hábiles que quedan', () => {
    const resultado = calcularPlazo('via', f('2026-11-13'));
    expect(etiquetaPlazo(estadoPlazo(resultado, f('2026-11-19')))).toBe('Quedan 2 días hábiles');
    expect(etiquetaPlazo(estadoPlazo(resultado, f('2026-11-20')))).toBe('Queda 1 día hábil');
    expect(etiquetaPlazo(estadoPlazo(resultado, f('2026-11-21')))).toBe('Queda 1 día hábil');
    expect(etiquetaPlazo(estadoPlazo(resultado, f('2026-11-23')))).toBe('Vence hoy');
    expect(etiquetaPlazo(estadoPlazo(resultado, f('2026-11-24')))).toBe('Plazo vencido');
  });

  it('conoce los festivos de 2026', () => {
    const fechas = festivos.festivosDelAnio(2026).map((x) => x.fecha.aISO());
    expect(fechas).toContain('2026-11-02');
    expect(fechas).toContain('2026-11-16');
    expect(fechas).toContain('2026-04-02');
    expect(fechas).toContain('2026-04-03');
    expect(fechas).toHaveLength(19);
  });

  // Incidencia #2: el 9 de julio de 2026 (Ley 2578 de 2026) cae en jueves y se traslada al lunes 13.
  describe('festivo del 13 de julio de 2026', () => {
    it('aparece en la tabla como festivo trasladado', () => {
      const festivo = festivos.festivosDelAnio(2026).find((x) => x.fecha.aISO() === '2026-07-13');
      expect(festivo?.trasladado).toBe(true);
      expect(festivo?.sustento).toContain('L2578-2026-art6');
      expect(festivos.festivosEnRevisionDelAnio(2026)).toHaveLength(0);
    });

    it('fotodetección desde el 3 de julio vence el miércoles 22 y no cuenta el 13 ni el 20', () => {
      const resultado = calcularPlazo('fotodeteccion', f('2026-07-03'));
      expect(resultado.fechaLimite.aISO()).toBe('2026-07-22');
      expect(resultado.festivosOmitidos.map((x) => x.fecha.aISO())).toEqual(['2026-07-13', '2026-07-20']);
    });

    it('en la vía desde el 9 de julio vence el viernes 17', () => {
      expect(calcularPlazo('via', f('2026-07-09')).fechaLimite.aISO()).toBe('2026-07-17');
    });

    it('la tabla y la calculadora usan el mismo calendario', () => {
      const deLaTabla = festivos.festivosDelAnio(2026).map((x) => x.fecha.aISO());
      for (let dia = f('2026-01-01'); dia.anio === 2026; dia = dia.sumarDias(1)) {
        if (dia.esFinDeSemana()) continue;
        expect(calculadora.esDiaHabil(dia)).toBe(!deLaTabla.includes(dia.aISO()));
      }
    });
  });
});

describe('casos de ejemplo', () => {
  it.each(['2026-11-19', '2026-11-21', '2026-11-22', '2026-12-25', '2027-01-01', '2027-07-09'])('muestran cada estado si hoy es %s', (iso) => {
    const hoy = f(iso);
    const casos = ordenarCasos(casosDeEjemplo(hoy, new Date(`${iso}T15:00:00`)), hoy);
    const estados = casos.map((c) => estadoCaso(c, hoy).clase);
    expect(estados[3]).toBe('vencido');
    expect(estados[2]).toBe('sin-comparendo');
    expect(['vence-hoy', 'en-plazo']).toContain(estados[0]);
    expect(estados[1]).toBe('en-plazo');
    expect(casoMasUrgente(casos, hoy)?.caso.id).toBe('ejemplo-fotodeteccion');
  });
});

describe('datos', () => {
  it('cada pregunta cita normas que existen y pertenece a un tema', () => {
    const enTemas = TEMAS_PREGUNTAS.flatMap((t) => t.preguntas);
    for (const p of PREGUNTAS) {
      for (const cita of p.citas) expect(NORMAS[cita], `${p.id} cita ${cita}`).toBeDefined();
      expect(enTemas, p.id).toContain(p.id);
    }
    expect(new Set(enTemas).size).toBe(enTemas.length);
    expect(enTemas).toHaveLength(PREGUNTAS.length);
  });

  // Incidencia #3: las respuestas propias dicen el plazo de caducidad en palabras; las citas literales no cambian.
  it('explica la caducidad sin números entre paréntesis', () => {
    const caducidad = PREGUNTAS.find((p) => p.pregunta === '¿Qué es la caducidad de un comparendo?');
    expect(caducidad?.respuesta).toContain('caduca después de un año');
    expect(caducidad?.citas).toContain('L769-2002-art161');
    for (const p of PREGUNTAS) expect(p.respuesta, p.id).not.toMatch(/al año \(1\)/);
    expect(NORMAS['L769-2002-art161'].literal).toContain('caduca al año (1)');
  });

  it('normaliza códigos de infracción', () => {
    expect(normalizarCodigo('c-2')).toBe('C02');
    expect(normalizarCodigo('C.29')).toBe('C29');
    expect(normalizarCodigo('hola')).toBeNull();
    expect(buscarInfraccion('c 02')?.sencilla).toBe('Parquear en un sitio prohibido.');
    expect(buscarInfraccion('Z99')).toBeNull();
  });
});

describe('buscador de preguntas', () => {
  it.each([
    ['¿Cómo pido la audiencia para impugnar el comparendo?', 'PV-005'],
    ['puedo grabar al agente', 'PV-002'],
    ['me pueden inmovilizar el carro', 'PV-020'],
    ['cuantos dias tengo para la fotomulta', 'PV-010'],
    ['cuánto cuesta la multa por pasarme un semáforo', 'PV-VALOR'],
    ['qué pasa si no me presento', 'PV-007'],
    ['necesito abogado', 'PV-008'],
    ['cuando prescribe la multa', 'PV-028'],
    ['hay descuento si pago rapido', 'PV-024'],
    ['no quiero firmar el comparendo', 'PV-040'],
  ])('"%s" responde %s', (texto, id) => {
    const resultado = buscarRespuesta(texto);
    expect(resultado.respuesta?.id, `puntaje ${resultado.puntaje.toFixed(2)}, sugerencias ${resultado.sugerencias.map((s) => s.id)}`).toBe(id);
  });

  it.each(['receta de arepas con queso', 'quién ganó el partido de ayer', 'cómo saco el pasaporte', 'hola', ''])('se abstiene con "%s"', (texto) => {
    const resultado = buscarRespuesta(texto);
    expect(resultado.respuesta, `puntaje ${resultado.puntaje.toFixed(2)}`).toBeNull();
  });
});

describe('voz', () => {
  it('parte textos largos en frases cortas sin perder palabras', () => {
    const texto = 'Si no estás de acuerdo con el comparendo, preséntate ante la autoridad de tránsito dentro de los 5 días hábiles siguientes. '.repeat(6);
    const frases = partirEnFrases(texto);
    expect(frases.every((x) => x.length <= 220)).toBe(true);
    expect(frases.join(' ').replace(/\s+/g, ' ')).toBe(texto.trim().replace(/\s+/g, ' '));
  });
});

// Incidencia #1: un video por página, con subtítulos y archivos livianos.
describe('videos de las páginas', () => {
  const paginas = ['inicio', 'me-pararon', 'derechos', 'comparendos', 'preguntar', 'mis-casos', 'ajustes', 'como-lo-hice'];
  const archivo = (nombre: string) => new URL(`../public/video/${nombre}`, import.meta.url);

  it('hay un guion para cada una de las 8 páginas', () => {
    expect(GUIONES.map((g) => g.id).sort()).toEqual([...paginas].sort());
  });

  it.each(paginas)('%s tiene video de menos de 3 MB, póster y subtítulos iguales al guion', (id) => {
    expect(statSync(archivo(`${id}.webm`)).size).toBeLessThan(3 * 1024 * 1024);
    expect(existsSync(archivo(`${id}.png`))).toBe(true);
    const guion = GUIONES.find((g) => g.id === id)!;
    const vtt = readFileSync(archivo(`${id}.vtt`), 'utf8');
    expect(vtt.startsWith('WEBVTT')).toBe(true);
    const textos = vtt.trim().split(/\n\n/).slice(1).map((bloque) => bloque.split('\n').slice(2).join(' '));
    expect(textos).toEqual(guion.escenas.map(fraseEscena));
    expect(vtt).toContain(`--> 00:00:${String(duracionTotal(guion)).padStart(2, '0')}`);
  });

  it('el ejemplo del calendario coincide con la calculadora', () => {
    const resultado = calcularPlazo('via', f('2026-07-10'));
    expect(resultado.fechaLimite.aISO()).toBe('2026-07-21');
    expect(resultado.festivosOmitidos.map((x) => x.fecha.aISO())).toEqual(['2026-07-13', '2026-07-20']);
    const textos = GUIONES.find((g) => g.id === 'comparendos')!.escenas.map((e) => e.texto).join(' ');
    expect(textos).toContain('viernes 10 de julio de 2026');
    expect(textos).toContain('martes 21 de julio');
  });
});
