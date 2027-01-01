export type DoodleKind =
  | 'cake' | 'egg' | 'tent' | 'tree' | 'cap' | 'backpack' | 'music' | 'plane' | 'briefcase' | 'palm'
  | 'cyclist' | 'runner' | 'hiker' | 'rocket' | 'house' | 'gift' | 'firework' | 'ticket' | 'mask' | 'food' | 'pumpkin' | 'heart' | 'car' | 'tooth' | 'palette';

interface Rule {
  words: string[];
  doodle: DoodleKind;
  /** Also look in the description and location, for events titled with just an act or a place. */
  details?: true;
}

/** Edit this list to change which events get a doodle. Whole words or their plurals, any case; first match wins. */
export const DOODLE_RULES: Rule[] = [
  { words: ['birthday'], doodle: 'cake' },
  { words: ['easter'], doodle: 'egg' },
  { words: ['christmas', 'xmas'], doodle: 'tree' },
  { words: ['boxing day'], doodle: 'gift' },
  { words: ["new year's eve", 'new year', 'fireworks', 'bonfire night'], doodle: 'firework' },
  { words: ['halloween', 'pumpkin'], doodle: 'pumpkin' },
  { words: ['wedding', 'anniversary', "valentine's day"], doodle: 'heart' },
  { words: ['graduation'], doodle: 'cap' },
  { words: ['back to school', 'term starts', 'parents evening', "parents' evening"], doodle: 'backpack' },
  { words: ['triathlon', 'ironman', 'cycling', 'bike ride'], doodle: 'cyclist' },
  { words: ['marathon', 'tough mudder', 'parkrun', 'fun run', '5k', '10k', 'race'], doodle: 'runner' },
  { words: ['walking', 'hike', 'hiking'], doodle: 'hiker' },
  { words: ['comedy', 'comedian', 'stand-up'], doodle: 'mask', details: true },
  { words: ['concert', 'gig', 'guitar', 'orchestra'], doodle: 'music', details: true },
  { words: ['hobby', 'hobbies', 'craft', 'crafting', 'pottery', 'ceramics', 'art class', 'knitting', 'crochet', 'sewing'], doodle: 'palette' },
  { words: ['camp', 'camping', 'festival'], doodle: 'tent' },
  { words: ['holiday abroad', 'flight', 'airport', 'city break'], doodle: 'plane' },
  { words: ['holiday', 'vacation', 'beach', 'cottage', 'half term'], doodle: 'palm', details: true },
  { words: ['theatre', 'cinema', 'ticket', 'seat', 'arena', 'school play'], doodle: 'ticket', details: true },
  { words: ['launch', 'runup', 'run-up'], doodle: 'rocket' },
  { words: ['board', 'meeting', 'conference', 'interview'], doodle: 'briefcase' },
  { words: ['mortgage', 'moving house', 'house move'], doodle: 'house' },
  { words: ['meal', 'lunch', 'dinner', 'bbq', 'barbecue', 'restaurant'], doodle: 'food' },
  { words: ['mot', 'car service'], doodle: 'car' },
  { words: ['dentist', 'hygienist', 'orthodontist'], doodle: 'tooth' },
];

const mentions = (text: string, words: string[]) =>
  words.some((word) => new RegExp(`\\b${word}s?\\b`, 'i').test(text.replaceAll('’', "'")));

/** The title decides if it can; the details are only a fallback. */
export function doodleFor(title: string, details = ''): DoodleKind | undefined {
  // Substitute days for bank holidays mention Christmas but aren't the day itself.
  if (/bank holiday/i.test(title)) return undefined;
  const rule =
    DOODLE_RULES.find(({ words }) => mentions(title, words)) ??
    DOODLE_RULES.find((r) => r.details && mentions(details, r.words));
  return rule?.doodle;
}
