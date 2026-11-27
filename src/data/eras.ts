// The nine eras of the line, oldest first. Era 0 is the colonial section before the line opens.
// Years and titles: "Dastoor - Project Plan v0.1", section 1.
// Looks: proposal 2 of 25 November 2026. The user accepted the rule "the medium of the era".
// Locomotives: the reference photos in Partition-Archive-Images/Railway-Eras (see Sources.md there).

/** How the visitor enters this era from the older era. cut: a break of the constitutional order. blend: a lawful change. */
export type Entry = 'start' | 'cut' | 'blend';

export interface Era {
  id: number;
  years: string;
  /** Short label for the route line. */
  tick: string;
  title: string;
  /** Name of the look. */
  look: string;
  /** The medium through which people saw the era. */
  medium: string;
  /** Form of a blip at zoom level 2. */
  blip: string;
  /** Locomotive class in the reference photos. */
  loco: string;
  locoNote: string;
  entry: Entry;
}

export const eras: Era[] = [
  {
    id: 0,
    years: 'To 1947',
    tick: '1858',
    title: 'Under the Crown',
    look: 'Survey sheet of the Crown',
    medium: 'Engraved survey map, with imperial red',
    blip: 'Survey point',
    loco: 'SPS',
    locoNote: 'Reference: No. 3157. The same class, with small changes.',
    entry: 'start',
  },
  {
    id: 1,
    years: '1947 to 1958',
    tick: '1947',
    title: 'Founding and first breakdown',
    look: 'Gouache poster',
    medium: 'Painted poster and postage stamp',
    blip: 'Stamp perforation',
    loco: 'SPS',
    locoNote: 'Reference: No. 3157',
    entry: 'blend',
  },
  {
    id: 2,
    years: '1958 to 1971',
    tick: '1958',
    title: 'Martial law, the 1962 Constitution, and 1971',
    look: 'Colour film',
    medium: 'Cinema film of the 1960s',
    blip: 'Film frame',
    loco: 'ALCo DL500',
    locoNote: 'Reference: No. 3806',
    entry: 'cut',
  },
  {
    id: 3,
    years: '1972 to 1977',
    tick: '1972',
    title: 'The 1973 settlement',
    look: 'Painted hoarding',
    medium: 'Hand-painted cinema hoarding',
    blip: 'Painted flower',
    loco: 'GMU-30',
    locoNote: 'Reference: No. 4734',
    entry: 'cut',
  },
  {
    id: 4,
    years: '1977 to 1988',
    tick: '1977',
    title: 'Martial law and the Eighth Amendment',
    look: 'Black and white',
    medium: 'Censored newsprint',
    blip: 'Halftone dot',
    loco: 'HBU-20',
    locoNote: 'Reference: No. 8075',
    entry: 'cut',
  },
  {
    id: 5,
    years: '1988 to 1999',
    tick: '1988',
    title: 'The Article 58(2)(b) decade',
    look: 'Video tape',
    medium: 'Video cassette',
    blip: 'Tape counter mark',
    loco: 'PHA-20',
    locoNote: 'Reference: No. 8318',
    entry: 'blend',
  },
  {
    id: 6,
    years: '1999 to 2009',
    tick: '1999',
    title: 'Provisional orders, emergency and restoration',
    look: 'Private news channels',
    medium: 'A wall of television sets',
    blip: 'Pixel',
    loco: 'RGE-24',
    locoNote: 'Reference: No. 5206',
    entry: 'cut',
  },
  {
    id: 7,
    years: '2009 to 2017',
    tick: '2009',
    title: 'The Eighteenth Amendment and after',
    look: 'The 8 pm talk show',
    medium: 'Split-screen television',
    blip: 'Ticker item',
    loco: 'HGMU-30',
    locoNote: 'Reference: No. 8203',
    entry: 'blend',
  },
  {
    id: 8,
    years: '2017 to 2025',
    tick: '2017',
    title: 'The recent period',
    look: 'The live feed',
    medium: 'Phone screen',
    blip: 'Notification dot',
    loco: 'ZCU-30',
    locoNote: 'Reference: No. 6354',
    entry: 'blend',
  },
];

export const eraById = (id: number): Era => eras.find((e) => e.id === id)!;
