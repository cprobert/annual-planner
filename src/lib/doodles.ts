export type DoodleKind = 'cake' | 'egg' | 'tent' | 'tree' | 'cap' | 'backpack' | 'music' | 'plane';

/** Edit this list to change which events get a doodle. Whole words, any case; first match wins. */
export const DOODLE_RULES: { words: string[]; doodle: DoodleKind }[] = [
  { words: ['birthday'], doodle: 'cake' },
  { words: ['easter'], doodle: 'egg' },
  { words: ['camp', 'camping', 'festival'], doodle: 'tent' },
  { words: ['christmas', 'christmas day', 'xmas'], doodle: 'tree' },
  { words: ['graduation'], doodle: 'cap' },
  { words: ['back to school', 'term starts'], doodle: 'backpack' },
  { words: ['concert', 'gig'], doodle: 'music' },
  { words: ['holiday abroad', 'flight', 'city break'], doodle: 'plane' },
];

export function doodleFor(title: string): DoodleKind | undefined {
  // Substitute days for bank holidays mention Christmas but aren't the day itself.
  if (/bank holiday/i.test(title)) return undefined;
  return DOODLE_RULES.find(({ words }) =>
    words.some((word) => new RegExp(`\\b${word}\\b`, 'i').test(title)),
  )?.doodle;
}
