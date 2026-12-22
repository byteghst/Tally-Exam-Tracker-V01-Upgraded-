/**
 * Everything the public introduction page says about people. Fill in the empty
 * strings; anything left empty is simply not shown.
 */
export const developer = {
  name: 'Rafsanul Islam Rafin',
  role: 'Developer of Tally',
  bio: 'I build simple, focused tools. Tally keeps your exams, scores and deadlines clear, so you can give your time to studying.',
  /** A file in public/, e.g. 'developer.jpg'. */
  photo: 'developer.jpg',
  email: 'rafsan.rafin2009@gmail.com',
  /** Full profile links, e.g. 'https://t.me/username'. */
  telegram: 'https://t.me/byteghst',
  threads: 'https://www.threads.com/@_byteghst_',
  instagram: 'https://www.instagram.com/_byteghst_',
  github: 'https://github.com/byteghst'
};

export interface Collaborator {
  name: string;
  /** What they do with Tally. */
  role: string;
  url?: string;
}

export const collaborators: Collaborator[] = [];
