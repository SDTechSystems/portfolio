// Loads what each sample business knows, only when its chat opens.
import type { Business } from './engine';
export const businesses: Record<string, () => Promise<() => Business>> = {
  pompon: async () => {
    const [{ pompon }, db, { builtInPhotos }] = await Promise.all([import('../../data/chatbots/pompon'), import('../pompon-db'), import('../../data/samples/pompon')]);
    const photo = (id: string) => Object.hasOwn(builtInPhotos, id) ? `muestras/pompon/${id}.webp` : db.photos.all().find(p => p.id === id)?.src ?? '';
    return () => pompon({ content: db.read(db.published), units: db.units, photo });
  },
  'brasa-brava': async () => (await import('../../data/chatbots/brasa-brava')).brasaBrava,
  arco: async () => (await import('../../data/chatbots/arco')).arco,
  'villa-serena': async () => {
    const [{ villaSerena }, { table }] = await Promise.all([import('../../data/chatbots/villa-serena'), import('../villa-db')]);
    return () => villaSerena(table.all());
  },
  'hacienda-magnolia': async () => (await import('../../data/chatbots/hacienda-magnolia')).haciendaMagnolia,
  fosforo: async () => (await import('../../data/chatbots/fosforo')).fosforo,
  castelar: async () => (await import('../../data/chatbots/castelar')).castelar,
  sereno: async () => (await import('../../data/chatbots/sereno')).sereno,
  aurelia: async () => (await import('../../data/chatbots/aurelia')).aurelia,
  orbita: async () => (await import('../../data/chatbots/orbita')).orbita,
  'la-navaja': async () => (await import('../../data/chatbots/la-navaja')).laNavaja,
  'michi-firulais': async () => (await import('../../data/chatbots/michi-firulais')).michiFirulais,
  ebano: async () => (await import('../../data/chatbots/ebano')).ebano,
};
