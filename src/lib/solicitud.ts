import { descripcionEvidencia, type Caso } from './casos';
import { buscarInfraccion, citaLarga, norma } from './datos';
import { FechaCivil } from './dominio/FechaCivil';
import { fechaDesdeTexto } from './plazos';

/** Arma el texto de la solicitud de audiencia pública de impugnación. */

export interface Conductor {
  nombre: string;
  cedula: string;
  celular: string;
  ciudad: string;
  direccion: string;
  correo: string;
}

export const CONDUCTOR_VACIO: Conductor = { nombre: '', cedula: '', celular: '', ciudad: '', direccion: '', correo: '' };

export type CampoConductor = keyof Conductor;

export const AVISO = 'VozVial informa y organiza. No reemplaza a un abogado.';

function enMinuscula(texto: string): string {
  return texto.charAt(0).toLowerCase() + texto.slice(1);
}

/** Devuelve un mensaje por cada dato que falta o está mal escrito. */
export function validarConductor(c: Conductor): Partial<Record<CampoConductor, string>> {
  const errores: Partial<Record<CampoConductor, string>> = {};
  if (c.nombre.trim() === '') errores.nombre = 'Falta tu nombre completo.';
  if (c.cedula.trim() === '') errores.cedula = 'Falta tu número de cédula.';
  else if (!/^\d{5,10}$/.test(c.cedula.trim())) errores.cedula = 'Revisa tu número de cédula. Escribe solo números, sin puntos.';
  if (c.celular.trim() === '') errores.celular = 'Falta tu número de celular.';
  else if (!/^3\d{9}$/.test(c.celular.replace(/\s/g, ''))) errores.celular = 'Escribe tu celular de 10 dígitos, por ejemplo, 3001234567.';
  if (c.correo.trim() !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.correo.trim())) {
    errores.correo = 'Revisa tu correo. Debe ser como nombre@correo.com.';
  }
  return errores;
}

export interface Solicitud {
  titulo: string;
  /** Líneas del encabezado de la carta. */
  destinatario: string[];
  secciones: { titulo: string; parrafos: string[] }[];
  evidencias: string[];
  normas: { cita: string; url: string }[];
  aviso: string;
}

export function armarSolicitud(caso: Caso, conductor: Conductor, razones: string, hoy: FechaCivil): Solicitud | null {
  const comparendo = caso.comparendo;
  if (!comparendo) return null;
  const c = conductor;
  const ciudad = c.ciudad.trim();
  const direccion = c.direccion.trim();
  const correo = c.correo.trim();

  const identificacion = [`Mi nombre es ${c.nombre.trim()}.`, `Mi cédula de ciudadanía es la número ${c.cedula.trim()}.`, `Mi celular es ${c.celular.trim()}.`];
  if (direccion) identificacion.push(`Mi dirección es ${direccion}${ciudad ? `, ${ciudad}` : ''}.`);
  else if (ciudad) identificacion.push(`Vivo en ${ciudad}.`);
  if (correo) identificacion.push(`Mi correo es ${correo}.`);

  const fecha = fechaDesdeTexto(comparendo.fecha);
  const infraccion = buscarInfraccion(comparendo.codigo);
  const datos = [`Número del comparendo: ${comparendo.numero}.`];
  if (fecha) datos.push(`Fecha de la infracción: ${fecha.formatoLargo()}.`);
  if (comparendo.placa) datos.push(`Placa del vehículo: ${comparendo.placa}.`);
  datos.push(infraccion ? `Código de la infracción: ${comparendo.codigo} (${enMinuscula(infraccion.literal.replace(/\.$/, ''))}).` : `Código de la infracción: ${comparendo.codigo}.`);
  const notificacion = fechaDesdeTexto(comparendo.fechaNotificacion);
  if (comparendo.tipo === 'fotodeteccion') {
    datos.push('Tipo: por fotodetección (cámara o medio electrónico).');
    if (notificacion) datos.push(`Fecha en que recibí la notificación: ${notificacion.formatoLargo()}.`);
  } else {
    datos.push('Tipo: impuesto en la vía por un agente de tránsito.');
  }

  const peticion = [
    'Pido que se fije fecha y hora para la audiencia pública de impugnación de este comparendo.',
    'Impugnar quiere decir que no estoy de acuerdo con el comparendo y pido que se revise.',
    'Quiero asistir a la audiencia para presentar mis explicaciones y mis pruebas.',
  ];
  if (razones.trim() !== '') peticion.push(`Mis razones: ${razones.trim()}`);

  const evidencias = caso.evidencias.map((e) => (e.tipo === 'nota' && e.texto ? `${descripcionEvidencia(e)}: ${e.texto}` : descripcionEvidencia(e)));
  const pruebas =
    evidencias.length > 0
      ? [`Aporto ${evidencias.length === 1 ? 'la prueba que aparece' : `las ${evidencias.length} pruebas que aparecen`} en la lista de evidencias de este documento.`]
      : ['Por ahora no aporto pruebas. Las presentaré en la audiencia si las tengo.'];

  const idsNormas = comparendo.tipo === 'fotodeteccion' ? ['L1843-2017-art8', 'L769-2002-art136'] : ['L769-2002-art135', 'L769-2002-art136'];
  const contacto = [`Celular: ${c.celular.trim()}.`];
  if (correo) contacto.push(`Correo: ${correo}.`);
  if (direccion) contacto.push(`Dirección: ${direccion}${ciudad ? `, ${ciudad}` : ''}.`);

  return {
    titulo: `Solicitud de audiencia pública de impugnación del comparendo n.º ${comparendo.numero}`,
    destinatario: ['Señores', 'Organismo de tránsito que impuso el comparendo'],
    secciones: [
      { titulo: 'Fecha y lugar', parrafos: [`${ciudad ? `${ciudad}, ` : ''}${hoy.dia} de ${hoy.nombreMes()} de ${hoy.anio}`] },
      { titulo: 'Quién hace la solicitud', parrafos: identificacion },
      { titulo: 'Datos del comparendo', parrafos: datos },
      { titulo: 'Lo que pido', parrafos: peticion },
      { titulo: 'Pruebas', parrafos: pruebas },
      { titulo: 'Normas en que me baso', parrafos: ['Me baso en las normas de la lista de normas citadas, copiadas de su fuente oficial.'] },
      { titulo: 'Dónde recibo respuesta', parrafos: contacto },
      { titulo: 'Firma', parrafos: ['Atentamente,', c.nombre.trim(), `C. C. ${c.cedula.trim()}`] },
    ],
    evidencias,
    normas: idsNormas.map((id) => ({ cita: citaLarga(id), url: norma(id).url })),
    aviso: AVISO,
  };
}

/** Versión en texto plano, para copiar o pegar en un correo. */
export function solicitudComoTexto(s: Solicitud): string {
  const lineas: string[] = [s.titulo, '', ...s.destinatario, ''];
  for (const seccion of s.secciones) {
    lineas.push(seccion.titulo.toUpperCase(), ...seccion.parrafos, '');
  }
  if (s.evidencias.length > 0) {
    lineas.push('LISTA DE EVIDENCIAS', ...s.evidencias.map((e, i) => `${i + 1}. ${e}`), '');
  }
  lineas.push('NORMAS CITADAS', ...s.normas.map((n) => `- ${n.cita}: ${n.url}`), '', s.aviso);
  return lineas.join('\n');
}
