export type SankalpKind = {
  id: string;
  name: string;
  hindi: string;
  line: string;
  about: string;
  /** Paath days to keep. */
  days: number;
  /** Only these weekdays count, 0 being Sunday. Every day when left out. */
  weekdays?: number[];
  /** A vow tied to a festival begins on this day. */
  startsOn?: string;
};

/** The vows on offer. Add one here and it appears on Home with its own page. */
export const SANKALPS: SankalpKind[] = [
  { id: 'days-11', name: '11-day sankalp', hindi: '११ दिन', line: 'A gentle first vow', days: 11, about: 'Read the Hanuman Chalisa every day for 11 days. A good first sankalp to build the habit of a daily paath.' },
  { id: 'days-21', name: '21-day sankalp', hindi: '२१ दिन', line: 'Make it a habit', days: 21, about: 'Three weeks of paath, morning or evening, at the same time each day if you can.' },
  { id: 'days-40', name: '40-day mandala', hindi: '४० दिन', line: 'One for every chaupai', days: 40, about: 'The traditional mandala of 40 days. Many devotees read daily for 40 days to seek strength and courage.' },
  { id: 'jayanti-2027', name: '40 days to Hanuman Jayanti', hindi: 'हनुमान जयंती', line: 'Begins 12 March 2027', days: 40, startsOn: '2027-03-12', about: 'Begin on 12 March 2027, and your 40th day is Hanuman Jayanti, 20 April 2027.' },
  { id: 'tue-sat', name: 'Tuesday and Saturday vow', hindi: 'मंगल · शनि', line: 'Eleven weeks of Hanuman’s days', days: 22, weekdays: [2, 6], about: 'Read on every Tuesday and Saturday for 11 weeks, the days traditionally devoted to Hanuman.' },
  { id: 'days-108', name: '108-day mala', hindi: '१०८ दिन', line: 'A full mala of days', days: 108, about: 'The deepest vow: 108 days, one for each bead of a mala.' },
];

export const sankalpKind = (id: string) => SANKALPS.find((s) => s.id === id);
