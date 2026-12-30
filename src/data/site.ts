export const SITE = {
  name: 'César Silva Croome',
  title: 'César Silva Croome · Candidato a intendente de Caviahue-Copahue',
  description:
    'Las 10 propuestas de César Silva Croome, candidato a intendente de Caviahue-Copahue, Neuquén, por La Libertad Avanza. Se vota el 14 de febrero de 2027.',
  electionDate: '2027-02-14',
  electionLabel: 'Domingo 14 de febrero de 2027',
};

/** Contacto de campaña. Lo que quede vacío no se muestra en el sitio. */
export const CONTACT = {
  /** Solo números, con código de país. Ej.: 5492942000000 */
  whatsapp: '5491150095024',
  email: 'hola@cesarsilvacroome.ar',
  instagram: '',
  facebook: '',
};

/** Abre WhatsApp para reenviar el texto a quien la persona elija. */
export const shareOnWhatsapp = (text: string) =>
  `https://wa.me/?text=${encodeURIComponent(text)}`;
