// Which sample sites have a chatbot, and how it dresses: each one uses the colours and letters of its business.
export type ChatLook = {
  /** Header background and the colour of its text. */
  head: string; headInk: string;
  /** Main colour, for the button and what the visitor writes, and its text. */
  accent: string; accentInk: string;
  paper: string; ink: string; bubble: string; line: string; muted: string;
  title: string; body: string; radius: string; upper?: boolean;
};
export const chatLooks: Record<string, ChatLook> = {
  pompon: {
    head: 'radial-gradient(circle at 88% -30%,#FFE066 0 24%,#0000 24.5%),radial-gradient(circle at 76% 135%,#5BB8EC 0 22%,#0000 22.5%),#FF8FB1', headInk: '#2b1d5c', accent: '#4E3A8E', accentInk: '#fff',
    paper: '#FFF8EC', ink: '#3f2d78', bubble: '#fff', line: '#e8dcf0', muted: '#66578f', title: '"Baloo 2",sans-serif', body: 'Quicksand,sans-serif', radius: '24px',
  },
  'brasa-brava': {
    head: 'linear-gradient(100deg,#B8260F,#D8401A)', headInk: '#fff', accent: '#FFC12E', accentInk: '#1B1615',
    paper: '#1B1615', ink: '#FFF3E2', bubble: '#2d2422', line: '#55423c', muted: '#cdb9a8', title: 'Anton,Impact,sans-serif', body: 'Barlow,sans-serif', radius: '6px', upper: true,
  },
  arco: {
    head: 'linear-gradient(120deg,#1C5DB0,#17508f)', headInk: '#fff', accent: '#1C5DB0', accentInk: '#fff',
    paper: '#F4F9FC', ink: '#2B3443', bubble: '#fff', line: '#cfdeeb', muted: '#52627a', title: '"Plus Jakarta Sans",sans-serif', body: '"Nunito Sans",sans-serif', radius: '18px',
  },
  'villa-serena': {
    head: 'linear-gradient(120deg,#2F3E4E,#3d5063)', headInk: '#FAF8F4', accent: '#2F3E4E', accentInk: '#FAF8F4',
    paper: '#FAF8F4', ink: '#2F3E4E', bubble: '#fff', line: '#ddd2c0', muted: '#5f6b77', title: '"Tenor Sans",sans-serif', body: 'Montserrat,sans-serif', radius: '4px',
  },
  'hacienda-magnolia': {
    head: 'linear-gradient(120deg,#23392F,#31503f)', headInk: '#F2EBDF', accent: '#23392F', accentInk: '#F2EBDF',
    paper: '#F2EBDF', ink: '#23392F', bubble: '#fffaf1', line: '#d9c9ae', muted: '#566358', title: '"Cormorant Garamond",serif', body: 'Montserrat,sans-serif', radius: '14px',
  },
  fosforo: {
    head: 'radial-gradient(circle at 60% 175%,#FFAA55 0 30%,#0000 30.5%),#4A203D', headInk: '#FFEDCA', accent: '#4A203D', accentInk: '#FFEDCA',
    paper: '#FFEDCA', ink: '#4A203D', bubble: '#fff8e8', line: '#e8c795', muted: '#74495f', title: '"Baloo 2",sans-serif', body: '"DM Sans",sans-serif', radius: '22px',
  },
  castelar: {
    head: 'linear-gradient(120deg,#13233F,#1d3357)', headInk: '#F3EFE6', accent: '#13233F', accentInk: '#F3EFE6',
    paper: '#F3EFE6', ink: '#13233F', bubble: '#fff', line: '#d6ccb8', muted: '#525a69', title: '"Libre Caslon Display",serif', body: '"Source Sans 3",sans-serif', radius: '2px',
  },
  sereno: {
    head: 'linear-gradient(120deg,#DCCFBE,#e8dfd2)', headInk: '#2E2E2C', accent: '#2E2E2C', accentInk: '#F4F0EA',
    paper: '#F4F0EA', ink: '#2E2E2C', bubble: '#fff', line: '#d8ccbb', muted: '#62625c', title: 'Jost,sans-serif', body: 'Karla,sans-serif', radius: '26px',
  },
  aurelia: {
    head: 'linear-gradient(120deg,#0F3B32,#165246)', headInk: '#F3EDE1', accent: '#C9A45C', accentInk: '#0c2620',
    paper: '#0F3B32', ink: '#F3EDE1', bubble: '#184a3f', line: '#3f6b5f', muted: '#b9cbc4', title: 'Cinzel,serif', body: 'Montserrat,sans-serif', radius: '3px',
  },
  orbita: {
    head: 'linear-gradient(110deg,#5636e6,#6C4CFF)', headInk: '#fff', accent: '#29D3F5', accentInk: '#0B0F2A',
    paper: '#0B0F2A', ink: '#EEF1FF', bubble: '#181e45', line: '#353d72', muted: '#aeb6dd', title: '"Space Grotesk",sans-serif', body: 'Inter,sans-serif', radius: '16px',
  },
  'la-navaja': {
    head: 'repeating-linear-gradient(120deg,#7A1F2B 0 26px,#861f2d 26px 52px)', headInk: '#F1E6D2', accent: '#7A1F2B', accentInk: '#F1E6D2',
    paper: '#F1E6D2', ink: '#1E2A3A', bubble: '#fbf4e6', line: '#d3c0a0', muted: '#535c68', title: '"Alfa Slab One",serif', body: 'Oswald,sans-serif', radius: '4px', upper: true,
  },
  'michi-firulais': {
    head: 'radial-gradient(circle at 90% 130%,#18A5A7 0 30%,#0000 30.5%),#FF8A3D', headInk: '#1F2D4A', accent: '#1F2D4A', accentInk: '#FFF6E9',
    paper: '#FFF6E9', ink: '#1F2D4A', bubble: '#fff', line: '#f1d9b9', muted: '#5a657d', title: 'Fredoka,sans-serif', body: 'Nunito,sans-serif', radius: '24px',
  },
  ebano: {
    head: 'linear-gradient(120deg,#121212,#2a2622)', headInk: '#F4EEE4', accent: '#C9A96E', accentInk: '#121212',
    paper: '#121212', ink: '#F4EEE4', bubble: '#211f1c', line: '#454039', muted: '#BDB7AE', title: '"Bodoni Moda",serif', body: 'Raleway,sans-serif', radius: '0px',
  },
};
/** The look as CSS variables, for `style`. */
export const lookVars = (slug: string) => {
  const l = chatLooks[slug];
  return `--cb-head:${l.head};--cb-head-ink:${l.headInk};--cb-accent:${l.accent};--cb-accent-ink:${l.accentInk};--cb-paper:${l.paper};--cb-ink:${l.ink};--cb-bubble:${l.bubble};--cb-line:${l.line};--cb-muted:${l.muted};--cb-title:${l.title};--cb-body:${l.body};--cb-r:${l.radius}`;
};
/** Letters of the looks, for pages that show several businesses. The files are in public/muestras/_fonts. */
const fonts: [family: string, weights: number[]][] = [
  ['Baloo 2', [800]], ['Quicksand', [500, 700]], ['Anton', [400]], ['Barlow', [400, 600, 700]], ['Plus Jakarta Sans', [800]], ['Nunito Sans', [400, 700]],
  ['Tenor Sans', [400]], ['Montserrat', [400, 600]], ['Cormorant Garamond', [600]], ['DM Sans', [400, 700]], ['Libre Caslon Display', [400]], ['Source Sans 3', [400, 600]],
  ['Jost', [500]], ['Karla', [400, 600]], ['Cinzel', [600]], ['Space Grotesk', [700]], ['Inter', [400, 600]], ['Alfa Slab One', [400]], ['Oswald', [400, 600]],
  ['Fredoka', [700]], ['Nunito', [400, 700]], ['Bodoni Moda', [500]], ['Raleway', [400, 500]],
];
/** Each letter is downloaded only when something on the page uses it. */
export const lookFonts = (base: string) => fonts.flatMap(([family, weights]) => weights.map(w =>
  `@font-face{font-family:"${family}";src:url("${base}muestras/_fonts/${family.toLowerCase().replaceAll(' ', '-')}-latin-${w}-normal.woff2") format("woff2");font-weight:${w};font-display:swap}`)).join('');
