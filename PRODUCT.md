# Product

<!-- impeccable:product-schema 1 -->

Working title: Dastoor. Record date: 25 November 2026.

Each item below has one of three marks.

- **[Confirmed]** The user decided this.
- **[Plan v0.1]** The plan proposes this. The user did not approve the plan yet.
- **[Open]** No decision exists. Do not invent one.

## Platform

web

## Stack

- **[Confirmed]** Requirement from the user: the site needs a lot of 3D animation and motion. In the user's words, it is "almost like a commercial with a lot of art and not just a static website".
- **Delegated for the prototype.** The stack question was asked on 25 November 2026. The user gave the motion requirement as the answer and did not select a framework. The first prototype (25 November 2026) uses Astro 7 with static output, three.js for the real-time 3D scene, plain CSS, and self-hosted fonts from Fontsource. Reason: three.js gives the scroll-driven 3D scene, and Astro gives the timetable page as plain HTML from the same data file.
- **[Open]** The stack for the full site. Decide it after the user accepts the art style.

## Users

- **[Confirmed]** Primary reader: the general public. These are educated readers who are not lawyers. The site must explain legal terms.
- **[Plan v0.1]** Secondary reader: researchers. They use a dense list view with citations.
- **[Plan v0.1]** Typical device: a mid-range Android phone on a 4G connection.

## Product Purpose

- **[Confirmed]** An interactive constitutional history of Pakistan, from 1947 to the Twenty-seventh Amendment (assent 13 November 2025).
- **[Confirmed]** The timeline is the home view.
- **[Confirmed]** The visitor starts at the Twenty-seventh Amendment and the creation of the Federal Constitutional Court. The visitor then travels back in time to 1947.
- **[Confirmed]** "Mind" means a rich linked record. It does not mean a mind-map view.
- **[Open]** No measure of success is defined.

## Positioning

- **[Plan v0.1]** Each statement of fact has a source and a confidence level.
- **[Plan v0.1]** Fact, interpretation and contested points stay in separate blocks.
- **[Confirmed]** For 2017 onward, the site shows each judge's votes and own stated reasons, side by side. It adds no label and no commentary.
- **[Plan v0.1]** A playable episode puts the visitor on the bench. The visitor knows only what was known on that day. The episode has no score and no "correct" answer.
- **[Confirmed]** No fact comes from the memory of an AI model. The user checks pinpoint citations on Pakistan Law Site and in printed reports.

## Operating Context

- **[Confirmed]** The author is a practising advocate. The author appears before the courts that the site describes. Accuracy and neutrality are the top rules.
- **[Confirmed]** The author worked on the Twenty-sixth Amendment litigation and the Islamabad High Court judges transfer case. Each entry gets a conflict check.
- **[Confirmed]** Order of design work: the basic idea and the art style come first. Detailed art comes later.
- **[Confirmed]** The user makes the art with image generation tools (ChatGPT image generation, Google Flow or Higgsfield).
- **[Confirmed]** The user builds the recent period first and works back to 1947. The first content is the Twenty-seventh Amendment and the creation of the Federal Constitutional Court.
- **[Confirmed]** Plan v0.1 is not final. The user changes it after the art style and the motion style are clear.
- **[Confirmed]** The site carries the author's name from the first day. It is the author's own project. The author's firm has no part in it.
- **[Confirmed]** The author has access to all the books that the research needs.
- **[Confirmed]** Do not plan around a limit on the author's hours.
- **[Plan v0.1]** The research pipeline has nine steps for each entry: source pack, extraction, second source, machine checks, blind check, print check, conflict check, sensitive review, sign-off.
- **[Plan v0.1]** A correction comes by email. A public log records each change of fact.

## Capabilities and Constraints

### Content

- **[Plan v0.1]** About 147 timeline entries in nine eras (era 0 to era 8).
- **[Plan v0.1]** Three depths of entry: full, short, and neutral record (era 8 only).
- **[Plan v0.1]** Linked records: entry, case, person, opinion, statement, question, claim, thread, source, episode.
- **[Plan v0.1]** End point: 31 December 2025.

### Views

- **[Confirmed]** Home view: a railway track, seen from above. A literal, detailed train moves along the track as the visitor scrolls.
- **[Confirmed]** The track before 14 August 1947 shows the British period.
- **[Plan v0.1]** The style of the track shows the constitutional order in force on that date. The track carries no other meaning.
- **[Plan v0.1]** Other areas: list view, era view, entry page, threads, people, constitutions and amendments, episodes, about, search, glossary.
- **[Plan v0.1]** A motion setting stops the animation. The list view gives the same content.

### Editorial rules

- **[Confirmed]** No commentary on a serving judge. No labels such as "reversed".
- **[Confirmed]** Writing: plain language, British spelling, no em dashes.
- **[Plan v0.1]** No adjectives for judges, benches or judgments. No verbs of motive.
- **[Plan v0.1]** No symbols that comment. Example: no snake on a coup and no ladder on a judgment.
- **[Plan v0.1]** The site has no comments, no accounts and no personal data.
- **[Plan v0.1]** The About page says that the site is not an official record and not legal advice.

### Terminology

Use one word for one thing.

| Term | Meaning |
|---|---|
| The Line | The home timeline |
| Station | One entry on the track |
| Entry | One event, case, instrument or act on the timeline |
| Era | One of nine periods |
| Thread | An ordered line of entries on one doctrine |
| Claim | One statement on the page, of kind fact, interpretation or contested |
| Episode | A playable case with a cut-off date |
| Neutral record | The entry form for 2017 onward |

### Release

- **[Confirmed]** One launch. The recent period (2017 to 2025) does not wait for a separate release.
- **[Confirmed]** Conflict default: the author stated no preference between a facts-only record and exclusion ("Doesn't matter").

### Open decisions

- **[Open]** The stack (see Stack).
- **[Open]** The visual direction. The user decides it after the art and motion references are examined.
- **[Open]** The episode. The plan selects Federation of Pakistan v Maulvi Tamizuddin Khan. The user decides after the art style is clear.
- **[Open]** The scope and order of the content that follows the first station. Plan v0.1 starts research at era 1. The reverse order changes this.
- **[Open]** The heavy 3D motion requirement and the plan's speed target (the timeline loads in under 2 seconds on a mid-range Android phone on 4G) are in tension.
- **[Open]** Four questions in section 10 of plan v0.1 have no written answer: the name, the end date (31 December 2025), interpretation in era 8, and the rule for persons who are not judges.
- **[Open]** Senior review, and the use of a research assistant. The written answers do not address these.

## Brand Commitments

- **[Open]** Name. "Dastoor" is a working title. No domain check is done.
- **[Confirmed]** The user wants heavy motion and an Apple-like interface.
- **[Confirmed]** The train is literal and detailed. It is not an abstract mark.
- **[Open]** No visual direction is selected. Plan v0.1 shows three directions (A Survey Sheet, B Night Mail, C Station Board). These directions are older than the motion requirement.
- **[Plan v0.1]** Urdu appears in titles, era markers and nameboards in version 1. A person who reads Urdu checks each Urdu string.
- No logo exists.

## Evidence on Hand

- `Dastoor - Project Plan v0.1.docx` and `Dastoor - Project Plan v0.1.pdf` in the project folder.
- Design directions canvas: https://claude.ai/artifact/75iZeSkT25Y2JWT4zpDmVM
- `Inspiration video.mp4` in the project folder (not in git). The user named the part that starts at 9:35 as the motion reference. That part runs to about 10:58. It shows a website where scroll moves a 3D car along a road through a painted landscape.

Absences. Do not fabricate these.

- No entry is verified. Each scope row in the plan has a check code (P, S or U), and no row is final.
- No final art and no logo exist. The scene in the prototype is drawn in code.
- `Partition-Archive-Images/` holds 42 archive images that the user collected as the style source.
- `Partition-Visual-Archive-1940-1950.md` is the catalogue of 116 archive records, with links and a rights column. Most rights entries say "not verified". Use the images as style reference only. Do not publish an image before its rights are checked.
- A prototype exists: eight stations from 14 November 2025 back to 21 October 2024 (`src/`). Its statements come from plan v0.1 only.
- No reviews, endorsements or user tests exist. Senior lawyers can review one time at most, or not at all.

## Product Principles

1. **Source first.** A statement appears only when a source supports it. An unverified point is marked or left out.
2. **Show the record. Do not judge it.** The site states what a court or a person did. The design adds no comment, in words or in pictures.
3. **The recent period gets the strictest rules.** Votes and stated reasons only.
4. **The public reader comes first.** Use plain words. Do not simplify in a way that changes the law.
5. **Motion tells the story. Content does not depend on motion.** Each fact is also available without animation.

## Accessibility & Inclusion

- **[Plan v0.1]** Target: WCAG 2.2 AA.
- **[Plan v0.1]** A motion setting stops the animation. The list view works without scripts.
- **[Plan v0.1]** The marks for fact, interpretation and contested points differ in shape, not only in colour.
- **[Plan v0.1]** The layout uses logical CSS properties from the first day, for a later Urdu (right-to-left) edition.
