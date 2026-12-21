/**
 * Everything the public introduction page says about people. Fill in the empty
 * strings; anything left empty is simply not shown.
 */
export const developer = {
  name: 'Rafsanul Islam Rafin',
  role: 'Developer of Tally',
  bio: 'Four straight lines and one slash: that is how you count to five, and how I ended up building an exam tracker. I am the ghost behind the bytes. If you are reading this instead of studying, the countdown has noticed.',
  /** A file in public/, e.g. 'developer.jpg'. */
  photo: '',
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
