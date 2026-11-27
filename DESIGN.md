---
name: Dastoor
description: The constitutional history of Pakistan as a painted railway line that the visitor rides from 1947 to 2025.
colors:
  paper: "#f4f5ef"
  paper-shade: "#e4e6dd"
  ink: "#1d1a1c"
  ink-soft: "#4b4549"
  carmine: "#c4253a"
  ultra: "#2443b6"
  sepia: "#5d3b2c"
  green: "#1f7a4d"
  board: "#1d1a1c"
  board-text: "#f4efe2"
  shade: "#2f2128"
  letter-cream: "#fbf6e6"
  sky: "#5c8198"
  sky-mid: "#a7bcb3"
  straw: "#e9d7a4"
  scene-ground: "#d6b673"
  scene-boiler: "#3b2a36"
  scene-cab-green: "#4b6a4a"
  scene-buffer-red: "#c5412c"
  scene-coach: "#8b3a30"
  scene-brass: "#cda349"
  scene-cream: "#f1e7c9"
  scene-hill-far: "#a3b3b8"
typography:
  display:
    fontFamily: "'Pacifico', 'Brush Script MT', cursive"
    fontSize: "clamp(3.6rem, 7.6vw, 6.6rem)"
    fontWeight: 400
    lineHeight: 1.2
  headline:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 7vw, 4.5rem)"
    fontWeight: 850
    lineHeight: 1
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 122"
  date:
    fontFamily: "'Besley Variable', 'Besley', Georgia, serif"
    fontSize: "clamp(1.75rem, 2.6vw, 2.3rem)"
    fontWeight: 640
    lineHeight: 1.05
    fontFeature: "'lnum'"
  title:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 780
    lineHeight: 1.2
    fontVariation: "'wdth' 96"
  body:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 750
    lineHeight: 1.5
    letterSpacing: "0.04em"
    fontVariation: "'wdth' 112"
  urdu:
    fontFamily: "'Noto Nastaliq Urdu Variable', 'Noto Nastaliq Urdu', serif"
    fontWeight: 600
    lineHeight: 2
rounded:
  none: "0"
  full: "50%"
spacing:
  pad: "clamp(14px, 2.4vw, 32px)"
  tap: "44px"
  slip-x: "1.5rem"
  slip-y: "1.6rem"
  rule-gap: "2.2rem"
components:
  board-button:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-text}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.55em 1.05em"
    height: "{spacing.tap}"
  board-button-hover:
    backgroundColor: "#37313a"
    textColor: "{colors.board-text}"
  caption-slip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "1.6rem 1.5rem 1.5rem"
    width: "min(25.5rem, calc(100vw - 2 * var(--pad) - 44px))"
  travel-plate:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-text}"
    rounded: "{rounded.none}"
    padding: "0.7rem 1rem 0.75rem"
  route-stop:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.full}"
    size: "20px"
  route-stop-active:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.full}"
    size: "20px"
  route-label:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.2em 0.55em"
  record-sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "clamp(1.4rem, 4vw, 2.6rem)"
    width: "min(35rem, 100vw)"
  close-button:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-text}"
    rounded: "{rounded.none}"
    size: "{spacing.tap}"
  status-note:
    backgroundColor: "{colors.paper-shade}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "1rem 1.1rem"
---

# Design System: Dastoor

## Second prototype: one look for each era (25 November 2026)

This section records the test build of 25 November 2026. Where it conflicts with a section below, this section applies. The sections below record the first prototype, which is now the look of era 1 only.

**Final test (the user's rule):** each picture must be true to the Pakistani identity. A picture that can belong to a different country fails.

**Rule for the looks (accepted by the user):** each era has the look of the medium through which people saw it. One full-screen lens (`src/scene/lens.ts`) draws the same 3D scene through that medium. The plate colours of the page change with the era (`html[data-era]` in `src/pages/index.astro`).

| Era | Years | Lens | Plate | Locomotive (reference photo) | Blip |
|---|---|---|---|---|---|
| 8 | 2017 to 2025 | Tall phone picture. The sides are sharp and quiet, so that a nameboard at the side reads | White card, round corners | ZCU-30, No. 6354 | Notification dot |
| 7 | 2009 to 2017 | One large window and two small windows on a studio ground | Blue plate, red bar | HGMU-30, No. 8203 | Ticker item |
| 6 | 1999 to 2009 | One large television set with the full picture, and small sets beside it. The small sets go dark at the 2007 emergency | Dark plate, amber line, news ticker | RGE-24, No. 5206 | Pixel |
| 5 | 1988 to 1999 | Video tape. The tape rewinds while the train moves | Black plate, white frame | PHA-20, No. 8318 | Tape counter mark |
| 4 | 1977 to 1988 | Fine newsprint: a sharp black picture, fine dots in the middle tones, hard ink outlines. Two blank spaces in one lower corner. No colour | Newsprint, double rule | HBU-20, No. 8075 | Halftone dot |
| 3 | 1972 to 1977 | Flat strong colour with a dark outline | Cream panel, red and mustard border | GMU-30, No. 4734 | Painted flower |
| 2 | 1958 to 1971 | Faded colour film of the 1960s, with grain and a thin gate. The film breaks at 1971 | Cinema curtain red, cream letters, gold board | ALCo DL500, No. 3806 | Film frame |
| 1 | 1947 to 1958 | None: the gouache scene as painted | Perforated paper slip | SPS, No. 3157 | Stamp perforation |
| 0 | To 1947 | Survey sheet of the Crown: engraved lines on paper, solid ink in the dark tones, a red graticule. Red paint prints in imperial red | Ivory notice with a crown and "Under the Crown", imperial red board | SPS, with the letters N W R | Survey point |

**Direction (user decision, 26 November 2026).** The line runs forward: 14 August 1947 to November 2025. A scroll up moves the train back along the line. Era 0 is not on the line. It is the colonial section, a hidden extra: at the first station, a scroll up, a pull down or the Up key moves the train back, to 18 July 1947 and then to 1935. `PRELUDE` in `src/data/line.ts` is the count of those stations.

**Named rules**
- **The Cut Rule.** A break of the constitutional order cuts the lens in one frame, with one roll and one flash (1958, 1971 to 1972, 1977, 1999). A lawful change blends the two lenses (1947, 1988, 2009, 2017).
- **The Nameboard Rule.** At each station the nameboard must read, on a wide screen and on a phone. The view from above and the far views are for the journey only. No lens covers, cuts or blurs the nameboard.
- **The One Dark Era Rule.** Era 4 is the only era without colour. No other era is black and white.
- **The Zoom Rule.** Four levels: 1 the line, 2 the station with blips, 3 the links of one detail, 4 the paper. A layer that the reader leaves grows. A layer that the reader enters starts small.
- **The Plain Paper Rule.** The paper of level 4 has the same plain form in each era.
- **The Two Records Rule.** A contradiction mark shows two dated records and one fixed sentence: "Record B does not agree with Record A." It shows only when an official source supports each record. The same test applies to each person, party and institution.
- **The No Colour Rule.** Era 4 has no colour in the lens and no colour on a plate.

**Objects of each era at a station** (`src/scene/props.ts`). The lens gives the medium. The objects give the place. The words on an object are station data or plain names.

| Era | Large board behind the platform | Small object on the platform | Special |
|---|---|---|---|
| 8 | Three lanes: Parliament, elections, courts. The lane of the station is lit | None | A branch track to a board "Federal Constitutional Court" at the Twenty-seventh Amendment |
| 7 | None | Television camera. Dish on the roof | Four branch tracks with province boards at the Eighteenth Amendment |
| 6 | None | Stack of television sets. Dish on the roof | The sets are dark at the 2007 emergency |
| 5 | Wall with election posters and chalk | None | An "Order" paper covers the posters at the 1999 takeover |
| 4 | None | Newspaper stand. Each sheet has blank spaces | None |
| 3 | Painted hoarding with the name and the date of the station | None | The Constitution as a book at 14 August 1973. Bills cover the hoarding at 5 July 1977 |
| 2 | Two route boards: West Pakistan and East Pakistan | Ballot box (1970). Plan of Islamabad on an easel (1962) | The east board is off its frame at 16 December 1971 |
| 1 | Enamel sign "Karachi · Dacca" | Trunks and a bedroll with luggage tags | None |
| 0 | Imperial red board: a crown above "N. W. R." | Surveying instrument. Red pillar box with a crown and "G R I" | Union flag on the tower of the station |

**Open points**
- The user did not examine these looks and these objects yet. That each object belongs to its era is not verified.
- The objects have no persons. The women's march and the journalists of era 4 are not drawn.
- A person who reads Urdu must check the Urdu on the objects: پارلیمان, انتخابات, عدالتیں, وفاقی آئینی عدالت, پنجاب, سندھ, خیبر پختونخوا, بلوچستان, ووٹ, حکم نامہ, اخبار, آئینِ پاکستان, مغربی پاکستان, مشرقی پاکستان, عام انتخابات, اسلام آباد, and the city names.
- The coach colours of eras 0 and 1 are not verified.
- A person who reads Urdu must check the four Urdu strings of the frames: براہِ راست, رات ۸ بجے, تازہ ترین, انتظار فرمائیے.

## Overview

**Creative North Star: "The Painted Line"**

This file records the first prototype. The user has not accepted this art style. Each value here is open to change. The scene is drawn in code, and the user will supply the final art later.

The site is a 1945 gouache railway poster that moves. A real-time 3D scene fills the screen. One painted steam train is always in view, and scroll is travel. The interface is print from the same years. It uses black station nameboards, cool white paper slips with perforated edges, single stamp inks, a circular postmark and a timetable. The picture carries the mood. The paper carries the record.

The record is neutral, so the interface is quiet. Colour on paper has one job: it names the type of event. No picture and no colour comments on a court, a judge or a decision. Each fact on the moving page is also on the timetable page, which works without scripts and without motion.

The stack is Astro 7 with static output, three.js for the scene and plain CSS. No raster image ships. The scene textures are drawn on a canvas at run time. The archive images in `Partition-Archive-Images/` are style reference only. Their rights are not verified, and none ships.

**Key Characteristics:**
- One painted world: a slate-blue sky that falls to straw, ochre ground, an aubergine boiler, a bottle-green cab, a red buffer beam.
- Four flat tones on each painted surface, as in a gouache poster. No gloss and no gradient shading on objects.
- Print interface: nameboards, paper slips, stamp inks, a postmark, a timetable.
- Square corners on each surface. Circles only for stops, dots and check marks.
- Three stamp inks by event type. Each ink has its own mark shape.
- Scroll is distance. The camera sweeps between named positions and rests at each station.
- English and Urdu stand together on the nameboards and the title.

## Colors

The palette has two parts: the painted scene, which is warm and dusty, and the print interface, which is cool white paper with black boards and single stamp inks.

### Primary
- **Stamp Carmine** (#c4253a): The ink for an amendment or other instrument. It colours the date, the type line, the check marks and the postmark of that station. It also colours the route line, the train marker on the route line and the text selection.

### Secondary
- **Stamp Ultramarine** (#2443b6): The ink for a court decision. It has the same uses as carmine on a court station. It is also the focus ring for each control (3px solid, 3px offset).

### Tertiary
- **Stamp Sepia** (#5d3b2c): The ink for an appointment or an oath. It has the same uses as carmine on an office station.
- **Stamp Green** (#1f7a4d): Defined and held. It is for a future "print-checked" mark. No entry is print-checked, so no surface uses it.

### Neutral
- **Cool White Paper** (#f4f5ef): The ground of each slip, the record sheet, the route labels and the timetable page.
- **Paper Shade** (#e4e6dd): Hairlines between rows on the record sheet, and the ground of the status note and the legend.
- **Board Black** (#1d1a1c): Body text, the 3px and 4px rules, the nameboard ground and the stop rings. The tokens `ink` and `board` hold the same value.
- **Soft Ink** (#4b4549): Summaries, notes and other second-level text on paper.
- **Board White** (#f4efe2): Letters and the inner line on each nameboard surface. It is warmer than the paper.
- **Letter Shade** (#2f2128): The dark edge and the shade of the painted script title.
- **Letter Cream** (#fbf6e6): The fill of the painted script title. It is a literal value in the build, not a CSS variable.

### Scene
- **Slate Sky** (#5c8198), **Sky Mid** (#a7bcb3), **Straw Horizon** (#e9d7a4): The sky falls from slate blue to straw. Straw is also the page ground before the canvas draws, and the fog colour. Slate Sky is the browser theme colour and the top band of the timetable page.
- **Ochre Ground** (#d6b673): The land beside the track.
- **Aubergine Boiler** (#3b2a36), **Bottle Green** (#4b6a4a), **Buffer Red** (#c5412c), **Indian Red** (#8b3a30), **Brass** (#cda349), **Scene Cream** (#f1e7c9): The train. The boiler is aubergine, not black.
- **Far Hill** (#a3b3b8): The most distant hills take the sky colour.
- The full scene table is the object `C` in `src/scene/util.ts`. Add a scene colour there, not in a component.

### Named Rules
**The One Ink Rule.** A station has one ink. The type of event sets it: carmine for an amendment, ultramarine for a court decision, sepia for an appointment or an oath. Do not mix two inks on one slip or one sheet.

**The Shape And Ink Rule.** Ink never carries meaning alone. Each event type has its own mark shape (square, circle, diamond). Each check state has its own mark (full circle, half circle, dashed ring) and a text label.

**The Held Green Rule.** Green stays out of the interface until an entry is print-checked. Then it marks that state and nothing else.

**The Two Greens Rule.** Stamp Green is an interface ink. Bottle Green is scene paint. Do not exchange them.

## Typography

**Display Font:** Pacifico (with Brush Script MT, cursive)
**Body Font:** Archivo Variable with the width axis (with Archivo, system-ui, sans-serif)
**Label/Mono Font:** Archivo Variable at a wide setting. Besley Variable (with Georgia, serif) for dates and counts. Noto Nastaliq Urdu Variable for Urdu.

**Character:** A brush script title in the manner of the 1945 booklet cover, above a sans serif that changes width by role: wide capitals for nameboards and labels, a slightly narrow cut for titles. A Clarendon-style serif gives dates the look of a printed timetable. All four families are self-hosted through Fontsource.

### Hierarchy
- **Display** (400, clamp(3.6rem, 7.6vw, 6.6rem), 1.2): The script title "Dastoor" on the first screen. Letter Cream fill, a Letter Shade edge (0.05em) and a hard shade below and to the right. The Urdu title stands beside it at 0.4em in Nastaliq (600).
- **Headline** (850, width 122%, clamp(2.6rem, 7vw, 4.5rem), 1, capitals, -0.01em): The page title on the timetable.
- **Date** (Besley 640, clamp(1.75rem, 2.6vw, 2.3rem), 1.05, lining numerals): The date on a caption slip, in the station ink. On the record sheet it is clamp(2.1rem, 5vw, 3rem). On a timetable row it is 1.625rem. Vote counts use the same face at 1.375rem.
- **Title** (780, width 96%, 1.3125rem, 1.2, balanced wrap): The event title on a slip. On the record sheet it is 800, width 92%, 1.625rem, 1.15. On a timetable row it is 800, width 94%, 1.375rem.
- **Body** (400, 1rem, 1.5): Summaries and statements. The line length limit is 34ch on a slip, 58ch on the record sheet and 62ch to 68ch on the timetable. Summaries use pretty wrap.
- **Label** (750, width 112%, 0.875rem, 0.04em, capitals): Nameboard buttons. Route labels use 0.8125rem at width 108%. Section headings on the record sheet use 800, width 116%, 0.9375rem, 0.05em. The travel plate uses 800, width 118%, 1.5rem with tabular numerals.
- **Type line** (650, 0.875rem, in the station ink): The event type and the body, with the mark shape before it.
- **Urdu** (Noto Nastaliq Urdu, line height 2): Each element with `lang="ur"`. The same face is drawn on the nameboard textures at weight 600.

### Named Rules
**The Width Is Role Rule.** Change the width axis of Archivo by role. Wide (108% to 122%) with capitals means a board or a label. Narrow (92% to 96%) means an event title. Body text stays at normal width. Set width with `font-stretch`.

**The Script Once Rule.** The brush script is for the name "Dastoor" only. Do not set a heading, a button or a sentence in it.

**The Printed Date Rule.** A date or a count that is a display element uses Besley. Small dates in running text and in labels stay in Archivo.

## Layout

The moving page has no document flow. The canvas is fixed and fills the viewport. Each interface part is fixed to an edge and sits on the picture.

- The edge gutter is one value for all parts: clamp(14px, 2.4vw, 32px).
- Top left: the script title and a small paper slip with the one-sentence description (first screen only). Top right: the Timetable button. After the first scroll, a small script mark replaces the title at top left.
- Bottom left: the caption slip when the train stands at a station. The travel plate takes the same place while the train moves.
- Right edge, centred on the height: the route line (height min(46vh, 400px)).
- Bottom centre: the scroll cue (first screen only, not on small screens).
- The record sheet enters from the right edge and is min(35rem, 100vw) wide. On screens wider than 1000px the scene shifts left so that the nameboard stays in view.
- A tall, empty element gives the scroll length: 135svh for each station step.
- Each control is at least 44px high.

The timetable page is a normal document. The content column is 62rem at most. Each row is a grid of two columns: the date column (11rem to 15rem) and the event column, with a 2.4rem gap. A 4px ink rule opens the list, and a 1.5px ink rule closes each row.

Small screens. At 700px and below on the moving page: the route line moves up (top 36%, height min(27vh, 230px)), its labels hide, the stops are 16px, and the slip type and padding step down. On a tall screen the scene shows its subject in the upper part and the camera stands back, because the slip covers the lower part. At 640px and below the timetable rows become one column.

Spacing rhythm inside paper: 0.3rem to 0.6rem between the lines of one block, 1.1rem before actions, 2.2rem before a section heading.

## Elevation & Depth

Depth comes from the scene, not from the interface. The 3D scene has real perspective, one sun with soft cast shadows, distance fog in the straw colour, and four flat paint tones on each surface. A fixed paper-grain layer (multiply, 40% opacity) covers the whole picture so that scene and interface look like one print.

Interface surfaces are flat pieces of paper or board that lie on the picture. Paper slips cast one soft, warm shadow. Boards cast none. The record sheet casts none.

### Shadow Vocabulary
- **Paper lift** (`filter: drop-shadow(0 10px 18px rgb(50 36 20 / 0.32))`): Caption slips, the end slip and the fallback slip. It is a filter so that it follows the perforated edge.
- **Board line** (`box-shadow: inset 0 0 0 2px var(--board), inset 0 0 0 3.5px var(--board-text)`): The thin white inner line of a nameboard button. The travel plate uses 3px and 4.5px.
- **Paper halo** (`box-shadow: 0 0 0 2px var(--paper)`): A paper edge around the route line (2px) and the train marker (3px), so that they read on any part of the picture.
- **Painted letter shade** (`-webkit-text-stroke: 0.05em var(--shade); paint-order: stroke fill; text-shadow: 0.05em 0.07em 0 var(--shade)`): The script title only.

### Named Rules
**The Paper Lies Flat Rule.** One soft shadow for paper on the picture. No shadow on a part that sits on paper. No stacked shadows and no glow.

**The Lettering Shade Rule.** The hard shade belongs to the painted script title, as on the 1945 cover. Do not put a hard offset shadow on a slip, a board, a button or any other box.

## Shapes

Corners are square. No surface has a corner radius. The only round forms are the things that are round in the source material: stops on the route line, vote dots, check marks, the train marker and the postmark.

Paper has perforated edges, cut with a CSS mask of repeated half circles. A slip has them on the top and the bottom edge (radius 5px, pitch 17px). The record sheet has them on its left edge (radius 6px, pitch 20.4px).

Boards are black rectangles with a thin white line set inside the edge.

Rules are solid ink: 4px to open a table, 3px under a section heading, 1.5px between rows (ink on the timetable, Paper Shade on the record sheet). Links have a 1.5px underline.

Paper is not always straight. The description slip sits at -1 degree. The postmark sits at -9 degrees. A caption slip enters from -1.2 degrees and comes to rest level.

Icons are small inline SVG marks drawn with a 2px to 2.4px stroke: three event marks, three check marks, an arrow and a cross.

## Components

### Buttons
- **Nameboard button.** Looks like a station nameboard. Board Black ground, Board White wide capitals (750, width 112%, 0.875rem, 0.04em), square corners, the Board line inside the edge, padding 0.55em 1.05em, at least 44px high. One per slip at most. It is also the Timetable link at top right.
- **Hover / Active / Focus:** The ground lightens to #37313a in 0.2s. On press it moves down 1px and scales to 0.985. Focus shows the 3px ultramarine ring with a 3px offset.
- **Text link button.** The second action on a slip ("Next: 13 Nov 2025"). Ink text (680, 0.9375rem), a 1.5px underline at 0.25em, a small arrow that moves 3px down on hover, at least 44px high.
- **Close button.** A 44px Board Black square with a Board White cross. It stays at the top right of the record sheet. On press it scales to 0.94.

### Cards / Containers
- **Caption slip.** The station caption. Paper ground, perforated top and bottom, Paper lift shadow, padding 1.6rem 1.5rem 1.5rem, width min(25.5rem, viewport less the gutters and the route line). Content order: date (Besley, station ink), title, type line with mark, summary (Soft Ink, 34ch), actions. It shows only while the train stands. It enters from 26px below with a -1.2 degree turn (opacity 0.3s, transform 0.55s).
- **Description slip.** A small paper slip under the title, at -1 degree, with no perforation and no shadow.
- **Status note.** A flat Paper Shade block at the foot of a record and of the timetable. It says that the entry is a draft and is not an official record.

### Navigation
- **Route line.** A vertical railway-map line on the right edge. A 4px carmine line with a paper halo. One stop for each station: a 20px paper circle with a 4px ink ring. The stop nearest the train fills with ink and scales to 1.15. A 12px carmine marker with a paper halo shows the train position. A paper label with the short date shows for the current stop and on hover or focus. Each stop is a button with a 44px target.
- **Top bar.** No bar ground. The script mark stands at the left and the Timetable button at the right, directly on the picture. On the timetable page the bar has a Slate Sky ground.

### Travel plate
A small nameboard at bottom left while the train moves. The first line is the count of days travelled back ("1 DAY EARLIER", 800, width 118%, 1.5rem, tabular numerals). The second line names the next station (560, 0.875rem). It has the Board line at 3px and 4.5px.

### Record sheet
The full record of one station. A paper sheet that enters from the right (transform 0.6s) with a perforated left edge. Content order: postmark, date (Besley, station ink), title, type line, citations (600, tabular numerals), summary, then sections. A section heading is wide capitals above a 3px ink rule. The Votes section gives each position one row: a line of 13px ink dots (one for each judge), the count in Besley, and the label. The Record section gives each statement one row: the check mark in the station ink, the statement, and the check label below it. Opening the sheet moves the camera in to the nameboard. Escape and the close button close it, and focus goes back to the button that opened it.

### Postmark
A circular cancel in the station ink: two rings, "DASTOOR" on the upper arc, "DRAFT RECORD" on the lower arc, the date in the centre, and four wavy lines to the right. An SVG filter breaks the ink so that it looks stamped. It sits at -9 degrees and 86% opacity. When the sheet opens it is struck: it scales down from 1.5 and loses a 3px blur in 0.5s after a 0.32s delay.

### Nameboard in the scene
A black board on two posts at each station. The date is in wide white capitals, with a white rule, above the same date in Nastaliq. It is a canvas texture in the 3D scene, and the interface boards copy it.

### Timetable row
One station as a plain row. Left: the date in Besley in the station ink, and the days since the row above. Right: title, type line, citations, votes as counts, then each statement with its check mark. A legend explains the three check marks.

### Motion
- One easing for interface movement: `cubic-bezier(0.16, 1, 0.3, 1)`. Opacity changes take 0.2s to 0.5s. Position changes take 0.25s to 0.7s.
- Scroll is distance. The train holds at each station for 15% of a step at each end. Wheels and rods turn with distance. Steam follows speed. Signal arms drop when the train leaves.
- The camera moves between named positions and rests at each station. The scroll value is damped, so the train does not jump.
- With reduced motion: the damping stops, the camera keeps one calm position, the steam stops, the postmark does not animate and interface transitions are instant.
- Without WebGL: a paper slip points to the timetable.

## Do's and Don'ts

### Do:
- **Do** set the station ink from the event type, and use that one ink for the date, the type line, the check marks and the postmark.
- **Do** pair each ink with its mark shape and each check state with its mark and its text label.
- **Do** keep each corner square. Use a circle only for a stop, a dot, a check mark or a postmark.
- **Do** make a new surface from the existing materials: a paper slip, a nameboard or the record sheet.
- **Do** use wide capitals for a board or a label and Besley for a display date.
- **Do** give each control a 44px target and the 3px ultramarine focus ring.
- **Do** put each fact from the moving page on the timetable page also.
- **Do** honour reduced motion in each new animation.
- **Do** add a scene colour to the table `C` in `src/scene/util.ts` and paint with the four-tone ramp.
- **Do** set Urdu in Noto Nastaliq Urdu with `lang="ur"`, `dir="rtl"` and a line height of 2.

### Don't:
- **Don't** treat this file as final. It records the first prototype, and the user has not accepted the art style.
- **Don't** use green in the interface before an entry is print-checked.
- **Don't** use a stamp ink as decoration, or mix two inks on one slip or one sheet.
- **Don't** let a picture, a symbol or a colour comment on a court, a judge or a decision.
- **Don't** ship an image from `Partition-Archive-Images/`. The rights are not verified.
- **Don't** set anything other than the name "Dastoor" in the brush script.
- **Don't** put a hard offset shadow on a box. The hard shade is for the script title only.
- **Don't** add a corner radius, a gradient or a glow to an interface surface.
- **Don't** add gloss, realistic materials or smooth shading to the scene. Each surface has four flat tones.
- **Don't** make content depend on motion or on WebGL.
