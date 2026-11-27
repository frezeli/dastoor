// The linked record below the line: the "mind".
// Zoom level 2 shows the nodes of one station as blips. Level 3 shows the links of one node. Level 4 shows its paper.
//
// TEST BUILD. Three kinds of content are here:
// 1. Entry and statement nodes. They repeat the station data, which repeats plan v0.1.
// 2. Thread nodes. They join statements that plan v0.1 makes in different rows. They add no new fact.
// 3. Test nodes and test contradiction marks. They use invented names ("Person A (test)") and state no fact.
// No node is print-checked.

import { stations, type Check, type Station } from './line';

/** The data model accepts all subjects from the start. The first content is constitution and politics. */
export type Subject = 'constitution' | 'politics' | 'economy' | 'war' | 'society' | 'culture';

export const SUBJECT_LABEL: Record<Subject, string> = {
  constitution: 'Constitution',
  politics: 'Politics',
  economy: 'Economy',
  war: 'War',
  society: 'Society',
  culture: 'Culture',
};

export type NodeKind = 'entry' | 'statement' | 'thread' | 'institution' | 'place' | 'contradiction' | 'test';

export const NODE_LABEL: Record<NodeKind, string> = {
  entry: 'Entry',
  statement: 'Statement',
  thread: 'Thread',
  institution: 'Institution',
  place: 'Place',
  contradiction: 'Contradiction mark',
  test: 'Test blip',
};

export interface Para {
  text: string;
  check?: Check;
  /** Index into the sources of the node, from 1. */
  note?: number;
}

export interface Section {
  heading: string;
  paras: Para[];
}

export interface Source {
  text: string;
  check: Check;
}

export interface MindNode {
  id: string;
  /** Home station. The blip of the node shows at this station. */
  station: string;
  kind: NodeKind;
  subject: Subject;
  title: string;
  short: string;
  check: Check;
  sections: Section[];
  sources: Source[];
  test?: boolean;
  /** Id of the contradiction mark that this node shows. */
  mark?: string;
}

export interface Link {
  a: string;
  b: string;
  /** How a relates to b, in plain words. */
  rel: string;
}

/** One dated record of a person, a party or an institution. */
export interface RecordRef {
  date: string;
  text: string;
  source: string;
  check: Check;
}

export interface Contradiction {
  id: string;
  station: string;
  /** The person, party or institution. The same test applies to each. */
  subject: string;
  a: RecordRef;
  b: RecordRef;
  test?: boolean;
}

/** The one sentence that a contradiction mark uses. It has no adjective and no word of motive. */
export const MARK_SENTENCE = 'Record B does not agree with Record A.';

/** A mark shows only when an official source or a report text supports each of the two records. */
export const markShows = (c: Contradiction): boolean => c.a.check === 'P' && c.b.check === 'P';

const PLAN = 'Dastoor, Project Plan v0.1, section 1';
const place = (n: number): Para => ({ text: `Test paragraph ${n}. This text holds the place of the research text. It states no fact.` });
const PLACEHOLDER: Section = { heading: 'Research text', paras: [place(1), place(2), place(3)] };

const nodes: MindNode[] = [];
const links: Link[] = [];

// 1. One entry node for each station, and one statement node for each statement.
for (const st of stations) {
  const worst: Check = st.claims.some((c) => c.check === 'U') ? 'U' : st.claims.some((c) => c.check === 'S') ? 'S' : 'P';
  const sources: Source[] = [{ text: `${PLAN}, era ${st.era}.`, check: 'S' }, ...st.cites.map((c) => ({ text: c, check: worst }))];
  nodes.push({
    id: st.id,
    station: st.id,
    kind: 'entry',
    subject: 'constitution',
    title: st.title,
    short: st.summary,
    check: worst,
    sections: [
      { heading: 'Record', paras: st.claims.map((c) => ({ text: c.text, check: c.check, note: 1 })) },
      ...(st.why ? [{ heading: 'Why it is on the line', paras: [{ text: st.why, check: worst, note: 1 }] }] : []),
      PLACEHOLDER,
    ],
    sources,
  });
  st.claims.forEach((c, k) => {
    const id = `${st.id}.s${k + 1}`;
    nodes.push({
      id,
      station: st.id,
      kind: 'statement',
      subject: 'constitution',
      title: c.text.length > 64 ? `${c.text.slice(0, 61).trimEnd()}...` : c.text,
      short: c.text,
      check: c.check,
      sections: [{ heading: 'Statement', paras: [{ text: c.text, check: c.check, note: 1 }] }, PLACEHOLDER],
      sources: [{ text: `${PLAN}, era ${st.era}.`, check: 'S' }],
    });
    links.push({ a: id, b: st.id, rel: 'is part of' });
  });
}

// 2. Threads. Each sentence repeats a row of plan v0.1.
interface Thread {
  id: string;
  station: string;
  kind: NodeKind;
  subject: Subject;
  title: string;
  short: string;
  check: Check;
  /** Station id and the relation of the thread to it. */
  to: [string, string][];
}

const threads: Thread[] = [
  {
    id: 'article-58-2-b',
    station: 'eighth-amendment',
    kind: 'thread',
    subject: 'constitution',
    title: 'Article 58(2)(b)',
    short: 'The Article enters the Constitution with the Eighth Amendment. The President uses it on 29 May 1988. The Eighteenth Amendment removes it.',
    check: 'S',
    to: [
      ['eighth-amendment', 'enters the Constitution with'],
      ['dissolution-1988', 'is used for the first time in'],
      ['achakzai-1997', 'is in the amendment that the Court holds valid in'],
      ['eighteenth-amendment', 'is removed by'],
    ],
  },
  {
    id: 'article-175a',
    station: 'eighteenth-amendment',
    kind: 'thread',
    subject: 'constitution',
    title: 'Article 175A',
    short: 'The Eighteenth Amendment adds this Article. The Twenty-seventh Amendment changes it.',
    check: 'P',
    to: [
      ['eighteenth-amendment', 'is added by'],
      ['twenty-seventh-amendment', 'is changed by'],
    ],
  },
  {
    id: 'necessity',
    station: 'nusrat-bhutto',
    kind: 'thread',
    subject: 'constitution',
    title: 'The doctrine of necessity',
    short: 'The Court accepts necessity in 1977. The Court applies it again in 2000.',
    check: 'P',
    to: [
      ['nusrat-bhutto', 'is accepted in'],
      ['zafar-ali-shah', 'is applied again in'],
      ['asma-jilani', 'follows the decision that overrules State v Dosso:'],
      ['sindh-high-court-bar-2009', 'comes before the decision on the acts of 3 November 2007:'],
    ],
  },
  {
    id: 'abeyance',
    station: 'martial-law-1977',
    kind: 'thread',
    subject: 'constitution',
    title: 'The Constitution is held in abeyance',
    short: 'Plan v0.1 uses these words for 5 July 1977 and for 12 October 1999.',
    check: 'P',
    to: [
      ['martial-law-1977', 'describes'],
      ['takeover-1999', 'describes'],
      ['constitution-1973', 'concerns'],
    ],
  },
  {
    id: 'amendments',
    station: 'constitution-1973',
    kind: 'thread',
    subject: 'constitution',
    title: 'Amendments on this line',
    short: 'The amendments of the 1973 Constitution that have a station in this test build.',
    check: 'S',
    to: [
      ['constitution-1973', 'starts at'],
      ['eighth-amendment', 'includes'],
      ['eighteenth-amendment', 'includes'],
      ['district-bar-2015', 'includes the Twenty-first Amendment, decided in'],
      ['twenty-sixth-amendment', 'includes'],
      ['twenty-seventh-amendment', 'includes'],
    ],
  },
  {
    id: 'military-courts',
    station: 'district-bar-2015',
    kind: 'thread',
    subject: 'constitution',
    title: 'Military courts',
    short: 'Two stations on this line concern military courts: the 2015 decision and the 2025 appeal.',
    check: 'P',
    to: [
      ['district-bar-2015', 'is a subject of'],
      ['military-courts-appeal', 'is a subject of'],
    ],
  },
  {
    id: 'federal-constitutional-court',
    station: 'fcc-first-oath',
    kind: 'institution',
    subject: 'constitution',
    title: 'Federal Constitutional Court',
    short: 'The Twenty-seventh Amendment sets up the Court. Its first Chief Justice takes oath on 14 November 2025.',
    check: 'S',
    to: [
      ['twenty-seventh-amendment', 'is set up by'],
      ['fcc-first-oath', 'starts with'],
    ],
  },
  {
    id: 'article-200',
    station: 'transfer-decision',
    kind: 'thread',
    subject: 'constitution',
    title: 'Article 200',
    short: 'The transfer case concerns Article 200 and seniority. The Twenty-seventh Amendment changes the Article.',
    check: 'S',
    to: [
      ['transfer-of-judges', 'is the Article in the case on'],
      ['transfer-decision', 'is decided in'],
      ['twenty-seventh-amendment', 'is changed by'],
    ],
  },
  {
    id: 'chief-justice-appointment',
    station: 'twenty-sixth-amendment',
    kind: 'thread',
    subject: 'constitution',
    title: 'Appointment of the Chief Justice',
    short: 'The Twenty-sixth Amendment sets a new appointment process. The first oath under it is on 26 October 2024.',
    check: 'S',
    to: [
      ['twenty-sixth-amendment', 'is changed by'],
      ['chief-justice-new-process', 'is first used in'],
    ],
  },
  {
    id: 'interim-constitution',
    station: 'independence',
    kind: 'thread',
    subject: 'constitution',
    title: 'The 1935 Act as the interim constitution',
    short: 'The Government of India Act 1935, as adapted, is the interim constitution from 1947. The Constitution of 1956 is the first constitution made in Pakistan.',
    check: 'S',
    to: [
      ['government-of-india-act-1935', 'starts with'],
      ['independence-act-1947', 'follows'],
      ['independence', 'takes effect at'],
      ['constitution-1956', 'ends with'],
    ],
  },
  {
    id: 'east-pakistan',
    station: 'fall-of-dacca',
    kind: 'place',
    subject: 'politics',
    title: 'East Pakistan',
    short: 'The first general election is on 7 December 1970. Its result is not carried into effect. Dacca falls on 16 December 1971.',
    check: 'P',
    to: [
      ['election-1970', 'votes in'],
      ['fall-of-dacca', 'is the place of'],
    ],
  },
];

for (const t of threads) {
  nodes.push({
    id: t.id,
    station: t.station,
    kind: t.kind,
    subject: t.subject,
    title: t.title,
    short: t.short,
    check: t.check,
    sections: [{ heading: 'On this line', paras: [{ text: t.short, check: t.check, note: 1 }] }, PLACEHOLDER],
    sources: [{ text: `${PLAN}.`, check: 'S' }],
  });
  for (const [to, rel] of t.to) links.push({ a: t.id, b: to, rel });
}

// A direct link where one row of the plan names a different station.
links.push({ a: 'reserved-seats-review', b: 'twenty-sixth-amendment', rel: 'is the station before' });
links.push({ a: 'sindh-high-court-bar-2009', b: 'emergency-2007', rel: 'decides on the acts of' });
links.push({ a: 'restoration-of-judges', b: 'emergency-2007', rel: 'returns the judges who left office in' });

// 3. Test blips for the subjects that have no content yet.
const TESTS: [string, Subject][] = [
  ['twenty-seventh-amendment', 'economy'],
  ['twenty-seventh-amendment', 'society'],
  ['eighteenth-amendment', 'economy'],
  ['emergency-2007', 'culture'],
  ['nawaz-sharif-1993', 'economy'],
  ['eighth-amendment', 'society'],
  ['constitution-1973', 'culture'],
  ['fall-of-dacca', 'war'],
  ['independence', 'society'],
  ['government-of-india-act-1935', 'economy'],
];
for (const [station, subject] of TESTS) {
  const id = `test.${subject}.${station}`;
  nodes.push({
    id,
    station,
    kind: 'test',
    subject,
    title: `Test blip: ${SUBJECT_LABEL[subject].toLowerCase()}`,
    short: `This blip holds the place of a detail on the subject "${SUBJECT_LABEL[subject]}". It has no data.`,
    check: 'U',
    sections: [PLACEHOLDER],
    sources: [],
    test: true,
  });
  links.push({ a: id, b: station, rel: 'is a test detail of' });
}

// Test contradiction marks. The names are invented. The records state no fact.
export const contradictions: Contradiction[] = [
  {
    id: 'mark-1',
    station: 'twenty-seventh-amendment',
    subject: 'Person A (test)',
    a: { date: '1 January 2020 (test date)', text: 'Person A says: "I support rule X."', source: 'Test source 1, page 1', check: 'P' },
    b: { date: '1 January 2025 (test date)', text: 'Person A votes against rule X.', source: 'Test source 2, page 2', check: 'P' },
    test: true,
  },
  {
    id: 'mark-2',
    station: 'nawaz-sharif-1993',
    subject: 'Institution C (test)',
    a: { date: '1 January 1990 (test date)', text: 'Institution C decides that act Y is not lawful.', source: 'Test source 3, page 10', check: 'P' },
    b: { date: '1 January 1996 (test date)', text: 'Institution C decides that the same act Y is lawful.', source: 'Test source 4, page 20', check: 'P' },
    test: true,
  },
  {
    id: 'mark-3',
    station: 'eighth-amendment',
    subject: 'Party B (test)',
    a: { date: '1 January 1980 (test date)', text: 'Party B writes in its manifesto: "We will not do Z."', source: 'Test source 5, page 3', check: 'P' },
    b: { date: '1 January 1986 (test date)', text: 'Party B does Z.', source: 'Test source 6, page 4', check: 'P' },
    test: true,
  },
  {
    id: 'mark-4',
    station: 'eighteenth-amendment',
    subject: 'Person D (test)',
    a: { date: '1 January 2008 (test date)', text: 'Person D says: "I will resign if W occurs."', source: 'Test source 7, page 5', check: 'P' },
    b: { date: '1 January 2011 (test date)', text: 'W occurs. Person D stays in office.', source: 'Test source 8, a newspaper report', check: 'S' },
    test: true,
  },
];

for (const c of contradictions) {
  nodes.push({
    id: c.id,
    station: c.station,
    kind: 'contradiction',
    subject: 'politics',
    title: `Contradiction mark: ${c.subject}`,
    short: markShows(c) ? MARK_SENTENCE : 'This mark is held. One record has no official source yet.',
    check: markShows(c) ? 'P' : 'S',
    sections: [],
    sources: [
      { text: c.a.source, check: c.a.check },
      { text: c.b.source, check: c.b.check },
    ],
    test: c.test,
    mark: c.id,
  });
  links.push({ a: c.id, b: c.station, rel: 'is recorded at' });
}

export const mindNodes = nodes;
export const mindLinks = links;

const index = new Map(nodes.map((n) => [n.id, n]));
export const nodeById = (id: string): MindNode | undefined => index.get(id);
export const markById = (id: string): Contradiction | undefined => contradictions.find((c) => c.id === id);

/** The blips of one station. The entry node is first. */
export function nodesAt(stationId: string): MindNode[] {
  return nodes.filter((n) => n.station === stationId);
}

export interface Neighbour {
  node: MindNode;
  /** A sentence part: "<this title> <rel> <that title>". */
  rel: string;
  /** True when this node is the first term of the relation. */
  out: boolean;
}

/** The nodes that one node links to, in both directions. */
export function neighbours(id: string): Neighbour[] {
  const out: Neighbour[] = [];
  for (const l of links) {
    if (l.a === id && index.has(l.b)) out.push({ node: index.get(l.b)!, rel: l.rel, out: true });
    else if (l.b === id && index.has(l.a)) out.push({ node: index.get(l.a)!, rel: l.rel, out: false });
  }
  return out;
}

export const marksAt = (stationId: string): Contradiction[] => contradictions.filter((c) => c.station === stationId);
export const stationOf = (n: MindNode): Station => stations.find((s) => s.id === n.station)!;
