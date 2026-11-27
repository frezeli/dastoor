// Station data for the line. The line runs forward: 14 August 1947 to November 2025.
// The stations before 14 August 1947 are the colonial section. The visitor reaches them in reverse from the first station.
// Source of each statement: "Dastoor - Project Plan v0.1", section 1.
// No statement comes from model recall. No entry is print-checked.

/** P: official source or report text seen. S: secondary sources only. U: not verified. */
export type Check = 'P' | 'S' | 'U';

/** instrument: amendment, constitution or statute. court: decision of a court. office: appointment, oath or transfer. event: all other dated events. */
export type Kind = 'instrument' | 'court' | 'office' | 'event';

/** A station where the picture reacts. emergency: screens go dark. break: the film breaks. takeover and dissolution: a wait card. */
export type Signal = 'emergency' | 'break' | 'takeover' | 'dissolution';

export interface Claim {
  text: string;
  check: Check;
}

export interface VoteGroup {
  label: string;
  n: number;
}

export interface Station {
  id: string;
  /** Era number, 0 to 8. See eras.ts. */
  era: number;
  /** True when the source gives the year only. */
  yearOnly?: boolean;
  /** "Why it matters" in plan v0.1. */
  why?: string;
  signal?: Signal;
  /** ISO date used for order and for the count of days. */
  iso: string;
  /** Date as shown on the nameboard. */
  board: string;
  boardUr: string;
  /** Date as shown in text. */
  date: string;
  title: string;
  kind: Kind;
  /** Court or instrument line. */
  body: string;
  cites: string[];
  summary: string;
  claims: Claim[];
  votes?: VoteGroup[];
  voteNote?: string;
}

export const KIND_LABEL: Record<Kind, string> = {
  instrument: 'Instrument',
  court: 'Court decision',
  office: 'Appointment or oath',
  event: 'Event',
};

export const CHECK_LABEL: Record<Check, string> = {
  P: 'Official source seen',
  S: 'Secondary sources only',
  U: 'Not verified',
};

// Written newest first. The export below puts all stations in order of date, oldest first.
const recent: Omit<Station, 'era'>[] = [
  {
    id: 'fcc-first-oath',
    iso: '2025-11-14',
    board: '14 NOV 2025',
    boardUr: '۱۴ نومبر ۲۰۲۵',
    date: '14 November 2025',
    title: 'The Federal Constitutional Court starts',
    kind: 'office',
    body: 'Federal Constitutional Court',
    cites: [],
    summary: 'The first Chief Justice of the new court takes oath.',
    claims: [
      { text: 'The first Chief Justice of the Federal Constitutional Court is appointed on 13 November 2025.', check: 'S' },
      { text: 'The first Chief Justice takes oath on 14 November 2025.', check: 'S' },
      { text: 'The first judges of the Court take oath between 13 and 17 November 2025.', check: 'S' },
      { text: 'Resignations of judges are recorded in the same days.', check: 'S' },
    ],
  },
  {
    id: 'twenty-seventh-amendment',
    iso: '2025-11-13',
    board: '13 NOV 2025',
    boardUr: '۱۳ نومبر ۲۰۲۵',
    date: '13 November 2025',
    title: 'Twenty-seventh Amendment',
    kind: 'instrument',
    body: 'Act XXXII of 2025',
    cites: ['Act XXXII of 2025'],
    summary: 'The Act sets up the Federal Constitutional Court.',
    claims: [
      { text: 'Senate: 10 November 2025. National Assembly: 12 November 2025. Senate again: 13 November 2025.', check: 'P' },
      { text: 'Assent and Gazette: 13 November 2025.', check: 'P' },
      { text: 'The Act sets up the Federal Constitutional Court.', check: 'P' },
      { text: 'The Act changes Articles 175A, 200, 243 and 248.', check: 'P' },
      { text: 'The Act omits Articles 184, 186, 186A and 191A.', check: 'P' },
      { text: 'Article 204 now includes the Federal Constitutional Court.', check: 'P' },
    ],
  },
  {
    id: 'reserved-seats-review',
    iso: '2025-06-27',
    board: '27 JUN 2025',
    boardUr: '۲۷ جون ۲۰۲۵',
    date: '27 June 2025',
    title: 'Reserved seats: the review',
    kind: 'court',
    body: 'Supreme Court of Pakistan',
    cites: ['C.R.P. 312 of 2024', 'C.A. 333 of 2024'],
    summary: 'Sunni Ittehad Council v Election Commission of Pakistan. The short order on the review petitions.',
    claims: [
      { text: 'The Court decides the review petitions by a short order on 27 June 2025.', check: 'P' },
      { text: 'The decision under review is dated 12 July 2024.', check: 'P' },
      { text: 'Two judges dismissed the review petitions on 6 May 2025.', check: 'P' },
    ],
    votes: [
      { label: 'Allowed the review petitions', n: 7 },
      { label: 'Allowed, with a direction to the Election Commission to examine 80 candidates again', n: 2 },
      { label: 'Allowed in part', n: 1 },
      { label: 'Dismissed the review petitions (6 May 2025)', n: 2 },
      { label: 'Recused', n: 1 },
    ],
    voteNote: 'Positions as the short order shows them.',
  },
  {
    id: 'transfer-decision',
    iso: '2025-06-19',
    board: '19 JUN 2025',
    boardUr: '۱۹ جون ۲۰۲۵',
    date: '19 June 2025',
    title: 'Transfer of judges: the decision',
    kind: 'court',
    body: 'Supreme Court of Pakistan',
    cites: [],
    summary: 'The Court decides the case on the transfer of three judges to the Islamabad High Court.',
    claims: [
      { text: 'The Supreme Court decides the case on 19 June 2025.', check: 'S' },
      { text: 'The split is 3 to 2.', check: 'S' },
      { text: 'The case concerns Article 200 and seniority.', check: 'S' },
      { text: 'The position of each judge is not entered in this record yet.', check: 'U' },
    ],
  },
  {
    id: 'military-courts-appeal',
    iso: '2025-05-07',
    board: '7 MAY 2025',
    boardUr: '۷ مئی ۲۰۲۵',
    date: '7 May 2025',
    title: 'Military courts: the appeal',
    kind: 'court',
    body: 'Supreme Court of Pakistan',
    cites: ['PLD 2024 SC 337'],
    summary: 'Jawwad S. Khawaja v Federation of Pakistan. The intra-court appeal on the trial of civilians by military courts.',
    claims: [
      { text: 'The first decision is reported as PLD 2024 SC 337.', check: 'P' },
      { text: 'An order in the intra-court appeal is dated 13 December 2023. The split is 5 to 1.', check: 'P' },
      { text: 'The intra-court appeal is decided on 7 May 2025.', check: 'P' },
      // Plan v0.1, era 8: this row gives "7 May 2025 (5 to 2)" with check code P.
      { text: 'The split on 7 May 2025 is 5 to 2.', check: 'P' },
      { text: 'The position of each judge is not entered in this record yet.', check: 'U' },
    ],
  },
  {
    id: 'transfer-of-judges',
    iso: '2025-02-01',
    board: '1 FEB 2025',
    boardUr: '۱ فروری ۲۰۲۵',
    date: '1 February 2025',
    title: 'Three judges move to the Islamabad High Court',
    kind: 'office',
    body: 'Islamabad High Court',
    cites: [],
    summary: 'Three judges are transferred to the Islamabad High Court.',
    claims: [
      { text: 'Three judges are transferred to the Islamabad High Court on 1 February 2025.', check: 'S' },
    ],
  },
  {
    id: 'chief-justice-new-process',
    iso: '2024-10-26',
    board: '26 OCT 2024',
    boardUr: '۲۶ اکتوبر ۲۰۲۴',
    date: '26 October 2024',
    title: 'A Chief Justice under the new process',
    kind: 'office',
    body: 'Supreme Court of Pakistan',
    cites: [],
    summary: 'The first Chief Justice appointed under the new process takes oath.',
    claims: [
      { text: 'The first Chief Justice appointed under the new process takes oath on 26 October 2024.', check: 'S' },
      { text: 'This is the first use of the Special Parliamentary Committee.', check: 'S' },
    ],
  },
  {
    id: 'twenty-sixth-amendment',
    iso: '2024-10-21',
    board: '21 OCT 2024',
    boardUr: '۲۱ اکتوبر ۲۰۲۴',
    date: '21 October 2024',
    title: 'Twenty-sixth Amendment',
    kind: 'instrument',
    body: 'Act XXVI of 2024',
    cites: ['Act XXVI of 2024'],
    summary: 'Constitutional Benches. A new appointment process for the Chief Justice.',
    claims: [
      { text: 'The Twenty-sixth Amendment is Act XXVI of 2024, dated 21 October 2024.', check: 'P' },
      { text: 'The Act provides for Constitutional Benches.', check: 'P' },
      { text: 'The Act sets a new appointment process for the Chief Justice.', check: 'P' },
    ],
  },
];

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTH_UR = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
const urNum = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

interface Old {
  id: string;
  era: number;
  /** ISO date. For a year-only entry, the first day of the year, with yearOnly. */
  iso: string;
  yearOnly?: boolean;
  title: string;
  kind: Kind;
  body: string;
  cites?: string[];
  summary: string;
  why: string;
  /** Check code of the row in plan v0.1. */
  check: Check;
  claims: string[];
  /** Claims with a check code that differs from the row. */
  open?: string[];
  votes?: VoteGroup[];
  voteNote?: string;
  signal?: Signal;
}

/** Make a station from one row of plan v0.1. The dates on the nameboard come from the ISO date. */
function old(o: Old): Station {
  const [y, m, d] = o.iso.split('-').map(Number);
  return {
    id: o.id,
    era: o.era,
    iso: o.iso,
    yearOnly: o.yearOnly,
    board: o.yearOnly ? String(y) : `${d} ${MON[m - 1]} ${y}`,
    boardUr: o.yearOnly ? urNum(y) : `${urNum(d)} ${MONTH_UR[m - 1]} ${urNum(y)}`,
    date: o.yearOnly ? String(y) : `${d} ${MONTH[m - 1]} ${y}`,
    title: o.title,
    kind: o.kind,
    body: o.body,
    cites: o.cites ?? [],
    summary: o.summary,
    why: o.why,
    claims: [...o.claims.map((text) => ({ text, check: o.check })), ...(o.open ?? []).map((text) => ({ text, check: 'U' as Check }))],
    votes: o.votes,
    voteNote: o.voteNote,
    signal: o.signal,
  };
}

// Eras 7 to 0. Each statement repeats a row of plan v0.1, section 1. Two to four rows for each era, as test content.
// No row is print-checked. The check code is the code of the row in the plan.
const SC = 'Supreme Court of Pakistan';
const SPLIT_NOTE = 'The split is from plan v0.1. The position of each judge is not entered in this record yet.';

const older: Station[] = [
  // Era 7
  old({
    id: 'district-bar-2015',
    era: 7,
    iso: '2015-08-05',
    title: 'Twenty-first Amendment: the decision',
    kind: 'court',
    body: SC,
    cites: ['PLD 2015 SC 401'],
    summary: 'District Bar Association, Rawalpindi v Federation of Pakistan. Military courts, and the limits on the power to amend.',
    why: 'Military courts. Limits on the power to amend.',
    check: 'P',
    claims: [
      'The Twenty-first Amendment is dated 7 January 2015.',
      'The Court decides the case on 5 August 2015.',
      'Seventeen judges sit.',
      'The decision has three vote splits: 13 to 4, 14 to 3 and 11 to 6.',
    ],
    open: ['The question of each vote split is not entered in this record yet.'],
  }),
  old({
    id: 'eighteenth-amendment',
    era: 7,
    iso: '2010-04-19',
    title: 'Eighteenth Amendment',
    kind: 'instrument',
    body: 'Act X of 2010',
    cites: ['Act X of 2010'],
    summary: 'Article 58(2)(b) is removed. Provinces gain power. Article 175A is added.',
    why: 'Article 58(2)(b) is removed. Provinces gain power. Article 175A is added.',
    check: 'P',
    claims: ['The Eighteenth Amendment is Act X of 2010, dated 19 April 2010.', 'The Act removes Article 58(2)(b).', 'Provinces gain power.', 'The Act adds Article 175A.'],
  }),
  old({
    id: 'sindh-high-court-bar-2009',
    era: 7,
    iso: '2009-07-31',
    title: 'The acts of 3 November 2007: the decision',
    kind: 'court',
    body: SC,
    cites: ['PLD 2009 SC 789', 'PLD 2009 SC 879'],
    summary: 'Sindh High Court Bar Association v Federation of Pakistan.',
    why: 'The acts of 3 November 2007 are unconstitutional.',
    check: 'P',
    claims: ['The short order is reported as PLD 2009 SC 789.', 'The judgment is reported as PLD 2009 SC 879.', 'The Court holds that the acts of 3 November 2007 are unconstitutional.'],
  }),
  // Era 6
  old({
    id: 'restoration-of-judges',
    era: 6,
    iso: '2009-03-22',
    title: 'The judges return to office',
    kind: 'office',
    body: SC,
    summary: 'The restoration of the judges.',
    why: "End of the lawyers' movement.",
    check: 'S',
    claims: ['The restoration of the judges is announced on 16 March 2009.', 'The judges resume office on 22 March 2009.'],
  }),
  old({
    id: 'emergency-2007',
    era: 6,
    iso: '2007-11-03',
    title: 'Emergency',
    kind: 'event',
    body: 'Proclamation of Emergency',
    cites: ['Provisional Constitution Order No. 1 of 2007'],
    summary: 'Emergency. Provisional Constitution Order No. 1 of 2007. Seven judges make an order on the same day.',
    why: 'Judges are removed from office.',
    check: 'P',
    claims: [
      'An emergency is proclaimed on 3 November 2007.',
      'Provisional Constitution Order No. 1 of 2007 is made.',
      'Seven judges of the Supreme Court make an order on the same day.',
      'Judges are removed from office.',
    ],
    signal: 'emergency',
  }),
  old({
    id: 'zafar-ali-shah',
    era: 6,
    iso: '2000-05-12',
    title: 'Zafar Ali Shah: the decision',
    kind: 'court',
    body: SC,
    cites: ['PLD 2000 SC 869'],
    summary: 'Syed Zafar Ali Shah v General Pervez Musharraf.',
    why: 'Necessity again. Power to amend, with a time limit.',
    check: 'P',
    claims: ['The Court decides the case on 12 May 2000.', 'The Court applies the doctrine of necessity.', 'The Court gives a power to amend the Constitution, with a time limit.'],
  }),
  // Era 5
  old({
    id: 'takeover-1999',
    era: 5,
    iso: '1999-10-12',
    title: 'Military takeover',
    kind: 'event',
    body: 'Military takeover',
    summary: 'The Constitution is held in abeyance.',
    why: 'The Constitution is held in abeyance.',
    check: 'P',
    claims: ['A military takeover occurs on 12 October 1999.', 'The Constitution is held in abeyance.'],
    signal: 'takeover',
  }),
  old({
    id: 'achakzai-1997',
    era: 5,
    iso: '1997-01-12',
    title: 'The Eighth Amendment: the decision',
    kind: 'court',
    body: SC,
    cites: ['PLD 1997 SC 426'],
    summary: 'Mahmood Khan Achakzai v Federation of Pakistan.',
    why: 'The Eighth Amendment is valid. Salient features.',
    check: 'P',
    claims: ['The Court decides the case on 12 January 1997.', 'The Court holds that the Eighth Amendment is valid.', 'The judgment refers to the salient features of the Constitution.'],
  }),
  old({
    id: 'nawaz-sharif-1993',
    era: 5,
    iso: '1993-05-26',
    title: 'A dissolved Assembly returns',
    kind: 'court',
    body: SC,
    cites: ['PLD 1993 SC 473'],
    summary: 'Mian Muhammad Nawaz Sharif v President of Pakistan.',
    why: 'First restoration of a dissolved Assembly.',
    check: 'P',
    claims: ['The Court decides the case on 26 May 1993.', 'The split is 10 to 1.', 'This is the first restoration of a dissolved Assembly.'],
    votes: [
      { label: 'Majority', n: 10 },
      { label: 'Dissent', n: 1 },
    ],
    voteNote: SPLIT_NOTE,
  }),
  // Era 4
  old({
    id: 'dissolution-1988',
    era: 4,
    iso: '1988-05-29',
    title: 'The President dissolves the National Assembly',
    kind: 'event',
    body: 'President of Pakistan',
    summary: 'First use of Article 58(2)(b).',
    why: 'First use of Article 58(2)(b).',
    check: 'P',
    claims: ['The President dissolves the National Assembly on 29 May 1988.', 'This is the first use of Article 58(2)(b).'],
    signal: 'dissolution',
  }),
  old({
    id: 'eighth-amendment',
    era: 4,
    iso: '1985-11-09',
    title: 'Eighth Amendment',
    kind: 'instrument',
    body: 'Eighth Amendment',
    cites: ['P.O. 14 of 1985'],
    summary: 'Article 58(2)(b) and Article 2A enter the Constitution.',
    why: 'Article 58(2)(b) and Article 2A enter the Constitution.',
    check: 'S',
    claims: [
      'A referendum is held on 19 December 1984.',
      'The Revival of the Constitution Order is P.O. 14 of 1985.',
      'The Eighth Amendment gets assent on 9 November 1985.',
      'Martial law ends on 30 December 1985.',
      'Article 58(2)(b) and Article 2A enter the Constitution.',
    ],
  }),
  old({
    id: 'nusrat-bhutto',
    era: 4,
    iso: '1977-11-10',
    title: 'Nusrat Bhutto: the decision',
    kind: 'court',
    body: SC,
    cites: ['PLD 1977 SC 657'],
    summary: 'Begum Nusrat Bhutto v Chief of Army Staff.',
    why: 'The Court accepts necessity. It includes a power to amend the Constitution.',
    check: 'P',
    claims: ['The Court decides the case on 10 November 1977.', 'The Court accepts the doctrine of necessity.', 'The Court holds that this includes a power to amend the Constitution.'],
  }),
  // Era 3
  old({
    id: 'martial-law-1977',
    era: 3,
    iso: '1977-07-05',
    title: 'Martial law',
    kind: 'event',
    body: 'Martial law',
    summary: 'The Constitution is held in abeyance.',
    why: 'The Constitution is held in abeyance.',
    check: 'P',
    claims: ['Martial law starts on 5 July 1977.', 'The Constitution is held in abeyance.'],
    signal: 'takeover',
  }),
  old({
    id: 'constitution-1973',
    era: 3,
    iso: '1973-08-14',
    title: 'The Constitution of 1973 comes into force',
    kind: 'instrument',
    body: 'Constitution of 1973',
    summary: 'The Constitution now in force.',
    why: 'The Constitution now in force.',
    check: 'P',
    claims: [
      'The Constitution is passed on 10 April 1973.',
      'The Constitution is authenticated on 12 April 1973.',
      'The Constitution comes into force on 14 August 1973.',
      'This is the Constitution now in force.',
    ],
  }),
  old({
    id: 'asma-jilani',
    era: 3,
    iso: '1972-04-20',
    title: 'Asma Jilani: the decision',
    kind: 'court',
    body: SC,
    cites: ['PLD 1972 SC 139'],
    summary: 'Asma Jilani v Government of the Punjab.',
    why: 'The Court overrules Dosso. It holds the 1969 martial law illegal.',
    check: 'P',
    claims: ['The Court decides the case on 20 April 1972.', 'The Court overrules State v Dosso.', 'The Court holds that the 1969 martial law is illegal.'],
  }),
  // Era 2
  old({
    id: 'fall-of-dacca',
    era: 2,
    iso: '1971-12-16',
    title: 'The state divides',
    kind: 'event',
    body: 'Fall of Dacca',
    summary: 'The Assembly session is postponed on 1 March 1971. Dacca falls on 16 December 1971.',
    why: 'The state divides.',
    check: 'P',
    claims: ['The Assembly session is postponed on 1 March 1971.', 'Dacca falls on 16 December 1971.', 'The state divides.'],
    signal: 'break',
  }),
  old({
    id: 'election-1970',
    era: 2,
    iso: '1970-12-07',
    title: 'First general election',
    kind: 'event',
    body: 'General election',
    summary: 'The result is not carried into effect.',
    why: 'Its result is not carried into effect.',
    check: 'P',
    claims: ['The first general election is held on 7 December 1970.', 'Its result is not carried into effect.'],
  }),
  old({
    id: 'constitution-1962',
    era: 2,
    iso: '1962-03-01',
    title: 'Constitution of 1962',
    kind: 'instrument',
    body: 'Constitution of 1962',
    summary: 'A presidential constitution.',
    why: 'Presidential constitution.',
    check: 'P',
    claims: ['The Constitution of 1962 is promulgated on 1 March 1962.', 'It comes into force on 8 June 1962.', 'It is a presidential constitution.'],
  }),
  // Era 1
  old({
    id: 'proclamation-1958',
    era: 1,
    iso: '1958-10-07',
    title: 'The Constitution is abrogated',
    kind: 'event',
    body: 'Proclamation of 7 October 1958',
    summary: 'First national martial law.',
    why: 'The Constitution is abrogated. First national martial law.',
    check: 'P',
    claims: [
      'A Proclamation is made on 7 October 1958.',
      'The Laws (Continuance in Force) Order is dated 10 October 1958.',
      'Ayub Khan becomes President on 27 October 1958.',
      'The Constitution is abrogated.',
    ],
    signal: 'takeover',
  }),
  old({
    id: 'constitution-1956',
    era: 1,
    iso: '1956-03-23',
    title: 'Constitution of 1956',
    kind: 'instrument',
    body: 'Constitution of 1956',
    summary: 'The first constitution made in Pakistan.',
    why: 'First constitution made in Pakistan.',
    check: 'P',
    claims: ['The Constitution is passed on 29 February 1956.', 'It gets assent on 2 March 1956.', 'It comes into force on 23 March 1956.', 'It is the first constitution made in Pakistan.'],
  }),
  old({
    id: 'tamizuddin-khan',
    era: 1,
    iso: '1955-03-21',
    title: 'Tamizuddin Khan: the decision',
    kind: 'court',
    body: 'Federal Court of Pakistan',
    cites: ['PLD 1955 FC 240'],
    summary: 'Federation of Pakistan v Maulvi Tamizuddin Khan.',
    why: 'Assent is necessary for constitutional laws. Cornelius J dissents.',
    check: 'P',
    claims: ['The Federal Court decides the case on 21 March 1955.', 'The split is 4 to 1.', 'The Court holds that assent is necessary for constitutional laws.', 'Cornelius J dissents.'],
    votes: [
      { label: 'Majority', n: 4 },
      { label: 'Dissent: Cornelius J', n: 1 },
    ],
    voteNote: SPLIT_NOTE,
  }),
  old({
    id: 'independence',
    era: 1,
    iso: '1947-08-14',
    title: 'Independence',
    kind: 'event',
    body: 'Pakistan (Provisional Constitution) Order 1947',
    summary: 'The Government of India Act 1935, as adapted, becomes the interim constitution.',
    why: 'The 1935 Act, as adapted, becomes the interim constitution.',
    check: 'S',
    claims: ['Independence: 14 to 15 August 1947.', 'The Pakistan (Provisional Constitution) Order 1947 is made.', 'The Government of India Act 1935, as adapted, becomes the interim constitution.'],
  }),
  // Era 0
  old({
    id: 'independence-act-1947',
    era: 0,
    iso: '1947-07-18',
    title: 'Indian Independence Act 1947',
    kind: 'instrument',
    body: 'Indian Independence Act 1947',
    summary: 'Royal Assent.',
    why: 'Sections 6 and 8 are the ground of the 1955 cases.',
    check: 'S',
    claims: ['The Indian Independence Act 1947 gets Royal Assent on 18 July 1947.', 'Sections 6 and 8 are the ground of the 1955 cases.'],
  }),
  old({
    id: 'government-of-india-act-1935',
    era: 0,
    iso: '1935-01-01',
    yearOnly: true,
    title: 'Government of India Act 1935',
    kind: 'instrument',
    body: 'Government of India Act 1935',
    summary: 'Its text, as adapted, became the first constitution of Pakistan.',
    why: 'Its text, as adapted, became the first constitution of Pakistan.',
    check: 'U',
    claims: ['The Government of India Act is dated 1935.', 'Its text, as adapted, became the first constitution of Pakistan.'],
  }),
];

/** All stations, oldest first. */
export const stations: Station[] = [...recent.map((s) => ({ ...s, era: 8 })), ...older].sort((a, b) => a.iso.localeCompare(b.iso));

/** Number of stations before 14 August 1947. The line opens after them. The visitor reaches them in reverse. */
export const PRELUDE = stations.filter((s) => s.era === 0).length;

export const stationById = (id: string): Station | undefined => stations.find((s) => s.id === id);

/** Whole days from station a back to station b. Station a is the later station. */
export function daysBetween(a: Station, b: Station): number {
  const ms = Date.parse(a.iso) - Date.parse(b.iso);
  return Math.round(ms / 86400000);
}

/** The time from station a back to station b, in words. */
export function gapText(a: Station, b: Station): string {
  if (a.yearOnly || b.yearOnly) {
    const y = Number(a.iso.slice(0, 4)) - Number(b.iso.slice(0, 4));
    return y === 1 ? '1 year' : `${y} years`;
  }
  const n = daysBetween(a, b);
  if (n === 1) return '1 day';
  if (n < 730) return `${n} days`;
  return `${Math.round(n / 365.25)} years`;
}
