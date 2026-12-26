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
};
