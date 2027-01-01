import type { Colour, PlannerEvent } from './types';

/** Invented events, not a disguised copy of anyone's calendar: change the dates as well as the names. Bank holiday dates are the real ones for England and Wales. */
export const SAMPLE_YEAR = 2027;

type Extra = Partial<Pick<PlannerEvent, 'time' | 'location' | 'notes'>>;
let next = 0;
const on = (date: string, title: string, colour: Colour, extra: Extra = {}): PlannerEvent => ({
  id: `sample-${next++}`, title, start: date, end: date, colour, ...extra,
});
const span = (start: string, end: string, title: string, colour: Colour, extra: Extra = {}): PlannerEvent => ({
  id: `sample-${next++}`, title, start, end, colour, ...extra,
});

export const sampleEvents: PlannerEvent[] = [
  // Bank holidays
  on('2027-01-01', "New Year's Day bank holiday", 'teal'),
  on('2027-03-26', 'Good Friday bank holiday', 'teal'),
  on('2027-03-29', 'Easter Monday bank holiday', 'teal'),
  on('2027-05-03', 'Early May bank holiday', 'teal'),
  on('2027-05-31', 'Spring bank holiday', 'teal'),
  on('2027-08-30', 'Summer bank holiday', 'teal'),
  on('2027-12-27', 'Christmas bank holiday (substitute day)', 'teal'),
  on('2027-12-28', 'Boxing Day bank holiday (substitute day)', 'teal'),
  // Work
  ...['01-27', '04-21', '07-20', '10-06'].map((d) => on(`2027-${d}`, 'Team meeting', 'crimson', { location: 'Head office' })),
  span('2027-03-15', '2027-03-19', 'Website launch', 'crimson'),
  span('2027-06-21', '2027-06-25', 'Summer launch', 'crimson'),
  span('2027-09-14', '2027-09-17', 'Conference', 'crimson'),
  // Holidays
  span('2027-02-13', '2027-02-21', 'Half term', 'amber'),
  span('2027-03-25', '2027-04-09', 'Easter holidays', 'amber'),
  span('2027-05-28', '2027-06-05', 'Beach week', 'green', { notes: 'Pick up the keys after 16:00.' }),
  span('2027-06-11', '2027-06-13', 'Festival', 'plum'),
  span('2027-07-31', '2027-08-14', 'Summer holiday in Brittany', 'green', { notes: 'Check passports in May.' }),
  span('2027-08-27', '2027-08-30', 'Camping', 'green'),
  span('2027-10-22', '2027-10-26', 'City break', 'green'),
  span('2027-10-23', '2027-10-31', 'Half term', 'amber'),
  span('2027-12-18', '2028-01-03', 'Christmas holidays', 'green'),
  // Family and fun
  on('2027-01-05', 'Term starts', 'teal'),
  on('2027-01-23', "Mia's birthday", 'violet'),
  on('2027-02-06', 'Craft fair', 'rust'),
  on('2027-02-26', 'Cinema trip', 'amber'),
  on('2027-03-07', "Mother's Day", 'plum'),
  on('2027-03-13', "Priya and Tom's wedding", 'plum'),
  on('2027-03-28', 'Easter Sunday', 'green'),
  on('2027-04-17', "Leo's birthday", 'crimson'),
  on('2027-05-16', 'Park fun run', 'rust'),
  on('2027-05-21', 'Folk concert', 'teal'),
  on('2027-06-17', 'Sports day', 'violet'),
  on('2027-07-17', 'Street party BBQ', 'rust'),
  on('2027-07-24', 'Wedding anniversary', 'plum'),
  on('2027-08-19', "Grandad's birthday", 'violet'),
  on('2027-09-02', 'Back to school', 'violet'),
  on('2027-09-12', 'Charity bike ride', 'rust'),
  on('2027-10-09', 'Comedy night', 'teal'),
  span('2027-10-16', '2027-10-17', 'Walking weekend', 'green'),
  on('2027-10-31', 'Halloween party', 'rust'),
  on('2027-11-05', 'Bonfire night', 'crimson'),
  on('2027-11-13', "Ava's birthday", 'violet'),
  on('2027-11-18', 'Parents evening', 'amber'),
  on('2027-11-27', 'Theatre trip to see a very long play', 'amber'),
  on('2027-12-03', 'Work Christmas lunch', 'crimson'),
  on('2027-12-25', 'Christmas Day', 'rust'),
  on('2027-12-26', 'Boxing Day', 'teal'),
  on('2027-12-31', "New Year's Eve", 'plum'),
  // Timed: can be hidden
  on('2027-01-21', 'Dentist', 'plum', { time: '09:30', location: 'High Street' }),
  on('2027-06-24', 'Car MOT', 'amber', { time: '08:15' }),
  on('2027-07-08', 'School play', 'violet', { time: '18:30' }),
  on('2027-09-23', 'Haircut', 'plum', { time: '14:00' }),
  on('2027-11-13', 'Dinner out', 'plum', { time: '18:00' }),
  on('2027-12-14', 'Carol concert', 'teal', { time: '19:00' }),
];
