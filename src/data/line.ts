// Station data for the recent section of the line.
// Source of each statement: "Dastoor - Project Plan v0.1", section 1, era 8.
// No statement comes from model recall. No entry is print-checked.

/** P: official source or report text seen. S: secondary sources only. U: not verified. */
export type Check = 'P' | 'S' | 'U';

/** instrument: amendment or statute. court: decision of a court. office: appointment, oath or transfer. */
export type Kind = 'instrument' | 'court' | 'office';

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
  instrument: 'Amendment',
  court: 'Court decision',
  office: 'Appointment or oath',
};

export const CHECK_LABEL: Record<Check, string> = {
  P: 'Official source seen',
  S: 'Secondary sources only',
  U: 'Not verified',
};

// Order: newest first. The visitor travels back in time.
export const stations: Station[] = [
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

/** Whole days from station a back to station b. */
export function daysBetween(a: Station, b: Station): number {
  const ms = Date.parse(a.iso) - Date.parse(b.iso);
  return Math.round(ms / 86400000);
}
