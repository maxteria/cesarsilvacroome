export interface Propuesta {
  /** Ancla del enlace: no cambiarla una vez compartida. */
  id: string;
  titulo: string;
  texto: string[];
  cierre: string;
}

export const PROPUESTAS: Propuesta[] = [
  {
    id: 'turismo-y-trabajo',
    titulo: 'Más turismo, más trabajo',
    texto: [
      'Contrataremos una agencia profesional para promocionar Caviahue y Copahue durante todo el año, en Argentina y en el exterior.',
      'Destinaremos un presupuesto permanente, aprovecharemos el reconocimiento internacional de ONU Turismo y mediremos los resultados de cada campaña.',
    ],
    cierre: 'Cada turista que llega genera oportunidades de trabajo para nuestra comunidad.',
  },
  {
    id: 'turismo-365-dias',
    titulo: 'Turismo los 365 días',
    texto: [
      'Crearemos un calendario anual de eventos deportivos, gastronómicos, culturales y científicos.',
      'Organizaremos actividades especialmente en los meses de menor movimiento turístico, trabajando junto a comerciantes, prestadores e instituciones.',
    ],
    cierre: 'Queremos que haya motivos para visitarnos en cada estación del año.',
  },
  {
    id: 'verano',
    titulo: 'Recuperemos nuestro verano',
    texto: [
      'Pondremos en valor el balneario del lago Caviahue, mejorando sus accesos, limpieza, señalización y espacios de descanso.',
      'Impulsaremos actividades náuticas autorizadas, cuidando nuestro patrimonio natural.',
    ],
    cierre: 'Queremos volver a disfrutar de nuestro lago en familia.',
  },
  {
    id: 'estudiar',
    titulo: 'Estudiar sin tener que irse',
    texto: [
      'Trabajaremos para que en 2028 nuestros jóvenes tengan la posibilidad de comenzar una carrera universitaria a distancia desde el pueblo.',
      'Gestionaremos convenios, becas y un espacio equipado con computadoras, internet y acompañamiento educativo.',
    ],
    cierre: 'Que irse a estudiar sea una elección.',
  },
  {
    id: 'jovenes',
    titulo: 'Nuestros jóvenes, nuestra prioridad',
    texto: [
      'Crearemos una agenda permanente de actividades deportivas, culturales, recreativas y de capacitación en oficios.',
      'Acompañaremos la creación de un club de fútbol local y gestionaremos actividades junto al CEARART.',
      'Queremos escuchar a nuestros jóvenes, acompañarlos y generar espacios de prevención y contención.',
    ],
    cierre: 'Nuestros chicos necesitan oportunidades, proyectos y un futuro.',
  },
  {
    id: 'casa-del-volcan',
    titulo: 'La Casa del Volcán',
    texto: [
      'Gestionaremos ante Provincia y Nación los recursos necesarios para desarrollar el Centro Interpretativo Geológico del Alto Neuquén.',
      'Impulsaremos el Geoparque del Norte Neuquino, incorporando el turismo científico, educativo y geológico como una nueva fuente de actividad económica.',
    ],
    cierre: 'Nuestro volcán también puede ser un aula abierta al mundo.',
  },
  {
    id: 'centro-de-esqui',
    titulo: 'Recuperar nuestro centro de esquí',
    texto: [
      'Solicitaremos al Gobierno provincial que controle el cumplimiento de las obligaciones de la concesionaria.',
      'Gestionaremos un programa de recuperación de los medios de elevación, renovación del equipamiento y modernización de los servicios.',
      'Informaremos públicamente los avances y las gestiones realizadas.',
    ],
    cierre: 'El invierno se prepara en verano.',
  },
  {
    id: 'copahue',
    titulo: 'Copahue, protagonista del desarrollo',
    texto: [
      'Trabajaremos junto al Ente Provincial de Termas para fortalecer la promoción nacional e internacional de Copahue.',
      'Gestionaremos mejoras en los accesos, acompañaremos a sus comerciantes y prestadores e impulsaremos una mayor integración turística entre ambas localidades.',
    ],
    cierre: 'Copahue merece ocupar el lugar que le corresponde.',
  },
  {
    id: 'comercio-local',
    titulo: 'Apoyo al comercio y al emprendedor local',
    texto: [
      'Implementaremos el Pasaporte Turístico para incentivar el recorrido de nuestros atractivos y el consumo en los comercios adheridos.',
      'Simplificaremos las habilitaciones, eliminaremos trámites innecesarios y promoveremos nuevas inversiones que generen empleo.',
    ],
    cierre: 'Que el dinero del turismo circule y se quede en nuestro pueblo.',
  },
  {
    id: 'municipalidad-transparente',
    titulo: 'Una Municipalidad ordenada y transparente',
    texto: [
      'Publicaremos las compras, contrataciones y gastos municipales. Cada vecino podrá conocer qué se compra, a quién y cuánto se paga.',
      'Fortaleceremos la participación de los concejales, impulsaremos la continuidad del pavimento y gestionaremos ante el EPEN y el EPAS soluciones para la electricidad, el agua potable y las cloacas.',
    ],
    cierre: 'Administrar los recursos de todos es una responsabilidad que exige transparencia.',
  },
];
