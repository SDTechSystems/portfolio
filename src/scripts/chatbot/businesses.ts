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
};
