export type Locale = 'es' | 'en';
// Edit these entries to add, rename, reorder or hide categories.
// Products may belong to several categories; an empty category has a contact message.
export const categories = [
  { id: 'services', label: { es: 'Citas y servicios', en: 'Appointments and services' }, visible: true },
  { id: 'sales', label: { es: 'Ventas y caja', en: 'Sales and checkout' }, visible: true },
  { id: 'business', label: { es: 'Administración', en: 'Administration' }, visible: true },
  { id: 'personal', label: { es: 'Uso personal', en: 'Personal use' }, visible: true },
  { id: 'platforms', label: { es: 'IA y plataformas', en: 'AI and platforms' }, visible: true },
];
// The order here is the order of the cards on the home page.
export const assignments: Record<string, string[]> = {
  agenda: ['services'],
  restaurante: ['sales'],
  cotizaciones: ['services', 'business'],
  ordenes: ['services', 'business'],
  'easy-drink': ['sales'],
  openmultipos: ['sales', 'business'],
  finanzas: ['personal'],
  'akashic-vault': ['personal', 'platforms'],
  tasktone: ['services', 'platforms'],
  'akashic-tv': ['platforms'],
};
// The home "Software" section lists these; websites (the wedding invitation included) live in /paginas/.
export const softwareProjectIds = Object.keys(assignments);
export const siteConfig = {
  name: 'SD Tech Systems',
  author: 'SD Tech Systems',
  email: 'contacto@sdtechsystems.dev',
  github: 'https://github.com/SDTechSystems',
  // WhatsApp Business with country code, digits only (57 = Colombia).
  whatsapp: '573058147293',
  // Public profiles that belong to the business (Instagram, Facebook...). They go into the
  // structured data as "sameAs" so search engines link them to the site. Add only real ones.
  profiles: [] as string[],
  defaultLocale: 'es' as Locale,
};

// wa.me link that opens the chat with a pre-written message.
export const waLink = (text:string) => `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(text)}`;
export const waMessages = {
  portfolio: { es:'Hola Juan, estuve viendo el portafolio de SD Tech Systems y me gustaría hablar sobre un proyecto.', en:'Hi Juan, I was looking at the SD Tech Systems portfolio and would like to talk about a project.' },
  projects: { es:'Hola Juan, vi los proyectos de tu portafolio y quiero saber cuál solución se adapta a mi negocio.', en:'Hi Juan, I saw the projects in your portfolio and would like to know which solution fits my business.' },
  contact: { es:'Hola Juan, vengo de la sección de contacto de tu portafolio. Tengo una idea y me gustaría conversarla contigo.', en:'Hi Juan, I’m coming from the contact section of your portfolio. I have an idea and would like to discuss it with you.' },
  auditortech: { es:'Hola Juan, vi AuditorTech en tu portafolio y quiero la app para mi negocio.', en:'Hi Juan, I saw AuditorTech in your portfolio and I’d like the app for my business.' },
  auditortechHelp: { es:'Hola Juan, uso AuditorTech y necesito ayuda con la app.', en:'Hi Juan, I use AuditorTech and I need help with the app.' },
  quotes: { es:'Hola Juan, quiero cotizar un proyecto con SD Tech Systems, pero aún no sé cuál formulario llenar.', en:'Hi Juan, I’d like a quote from SD Tech Systems, but I’m not sure which form to fill in.' },
  project: (name:string,locale:Locale) => locale==='es'
    ? `Hola Juan, estuve viendo ${name} en tu portafolio y me interesa una solución así para mi negocio.`
    : `Hi Juan, I was looking at ${name} in your portfolio and I’m interested in a similar solution for my business.`,
  brands: { es:'Hola Juan, vi los diseños de marca de tu portafolio y quiero cotizar la identidad de mi negocio.', en:'Hi Juan, I saw the brand designs in your portfolio and I’d like a quote for my business identity.' },
  // Tells Juan exactly which showcase design the client liked, with its link.
  brand: (name:string,style:string,url:string,locale:Locale) => locale==='es'
    ? `Hola Juan, me gustó el diseño de marca «${name}» (${style.toLowerCase()}) de tu portafolio y quiero algo así para mi negocio: ${url}`
    : `Hi Juan, I liked the «${name}» brand design (${style.toLowerCase()}) in your portfolio and I’d like something like it for my business: ${url}`,
  sites: { es:'Hola Juan, vi las páginas web de ejemplo de tu portafolio y quiero cotizar una para mi negocio.', en:'Hi Juan, I saw the sample websites in your portfolio and I’d like a quote for my business.' },
  // Names the sample website the client liked, with its link.
  site: (name:string,kind:string,url:string,locale:Locale) => locale==='es'
    ? `Hola Juan, me gustó la ${kind.toLowerCase()} de ejemplo «${name}» de tu portafolio y quiero una así para mi negocio: ${url}`
    : `Hi Juan, I liked the «${name}» sample ${kind.toLowerCase()} in your portfolio and I’d like one like it for my business: ${url}`,
  // Names the sample chatbot the client tried.
  chatbot: (name:string,locale:Locale) => locale==='es'
    ? `Hola Juan, probé el chatbot de ejemplo de ${name} en tu portafolio y quiero uno así para mi negocio.`
    : `Hi Juan, I tried the ${name} sample chatbot in your portfolio and I’d like one like it for my business.`,
  demo: (name:string,locale:Locale) => locale==='es'
    ? `Hola Juan, estuve probando la demo de ${name} en tu portafolio y quiero saber más.`
    : `Hi Juan, I was trying the ${name} demo in your portfolio and would like to know more.`,
};

// Routes to full, anonymous product showcases (relative to each language root).
export const demoKinds = {
  agenda: 'example', restaurante: 'example', cotizaciones: 'example', ordenes: 'example', finanzas: 'example',
  'akashic-vault': 'reconstructed', openmultipos: 'adapted', 'easy-drink': 'reconstructed',
  'akashic-tv': 'reconstructed', tasktone: 'concept', invitacion: 'adapted',
} as const;
export const interactiveDemos: Record<string,string> = Object.fromEntries(
  Object.keys(demoKinds).map(id=>[id,`demos/${id}/`]),
);
export type SoftwareDemoId = Exclude<keyof typeof demoKinds, 'invitacion'>;
export const demoLabel = (id:string,locale:Locale) => id==='invitacion'
  ? (locale==='es'?'Ver sitio interactivo':'Explore interactive website')
  : (locale==='es'?'Explorar demo':'Explore demo');
