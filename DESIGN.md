---
name: Nonce
description: A Content-Security-Policy evaluator drawn as a venue's door list on the night, with a plum awning, white list sheets on pavement grey, marker ticks and door-red strikes for every load, and a magenta wristband for credentials.
colors:
  ground: "#ebeae5"
  sheet: "#fdfdfb"
  sheet-2: "#f3f2ee"
  rule: "#c9c7bf"
  rule-2: "#e0ded7"
  ink: "#1d1b20"
  ink-2: "#4a4650"
  ink-3: "#66616b"
  plum: "#2b1838"
  plum-2: "#44294f"
  awning: "#f1eaf4"
  awning-2: "#cdbcd6"
  band: "#c2185b"
  band-tint: "#f9e1eb"
  band-ink: "#8c0f41"
  red: "#c4302b"
  red-ink: "#a3221e"
  pencil: "#5a6470"
typography:
  display:
    fontFamily: "'Hanken Grotesk', system-ui, sans-serif"
    fontSize: "clamp(1.5rem, 1.1rem + 1vw, 2.125rem)"
    fontWeight: 700
    lineHeight: 1.15
  wordmark:
    fontFamily: "'Hanken Grotesk', system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.5
  headline:
    fontFamily: "'Hanken Grotesk', system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "'Hanken Grotesk', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.5
  body:
    fontFamily: "'Hanken Grotesk', system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  body-sm:
    fontFamily: "'Hanken Grotesk', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Hanken Grotesk', system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.25
  button:
    fontFamily: "'Hanken Grotesk', system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1
  stat:
    fontFamily: "'Spline Sans Mono', ui-monospace, monospace"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.2
  code:
    fontFamily: "'Spline Sans Mono', ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
  data:
    fontFamily: "'Spline Sans Mono', ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.6
  chip:
    fontFamily: "'Spline Sans Mono', ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
rounded:
  none: "0"
  band: "11px"
  dot: "50%"
spacing:
  s-1: "4px"
  s-2: "8px"
  s-3: "12px"
  s-4: "16px"
  s-5: "24px"
  s-6: "32px"
components:
  header-band:
    backgroundColor: "{colors.plum}"
    textColor: "{colors.awning}"
    padding: "8px 24px"
    height: "56px"
  button-bar:
    backgroundColor: "{colors.plum}"
    textColor: "{colors.awning}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-bar-hover:
    backgroundColor: "{colors.plum-2}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-ink-hover:
    backgroundColor: "{colors.plum}"
  button-quiet:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "40px"
  button-quiet-hover:
    backgroundColor: "{colors.sheet-2}"
  segment:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "36px"
  segment-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
  input-code:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "12px"
  input-text:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "40px"
  panel:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
  panel-title:
    backgroundColor: "{colors.sheet-2}"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "12px 24px"
  wristband:
    backgroundColor: "{colors.band}"
    textColor: "#ffffff"
    typography: "{typography.chip}"
    rounded: "{rounded.band}"
    padding: "0 10px"
    height: "22px"
  wristband-wrong:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.band-ink}"
  severity-bypass:
    backgroundColor: "{colors.red}"
    textColor: "#ffffff"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  severity-breaks:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  source-matched:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
---

# Design System: Nonce

## Overview

**Creative North Star: "The Door List on the Night"**

Nonce draws a Content-Security-Policy as a venue's door policy. Every load the page makes arrives at the door; the policy is the guest list; a directive is the line of the list that covers that kind of guest, and when the line is missing the door reads the next one up. The shell is the venue's awning in deep plum with pale lettering, the work area is the pale pavement grey of the queue, and every panel is a white bond list sheet with a 1px rule. The decision is written the way a door person writes it: a black marker tick for in, a door-red strike for turned away, a grey pencil ring for let in but written down.

The interface is dense and literal. It is an operating tool for engineers with a header open in another tab, so everything re-decides as they type, data is set in a typed monospace face, and the page carries no ornament beyond the marks themselves. Colour is a state vocabulary, not decoration: door red belongs to refusals and bypasses, the Tyvek magenta wristband belongs to credentials (nonces, hashes, 'strict-dynamic' plus-ones), pencil grey belongs to report-only. Everything else is ink on paper.

The world refuses the category default for security tooling: a dark dashboard with shield icons, a letter grade and a red/green checklist. Nonce has no grade and no green; "allowed" is ink, because being let in is the ordinary case.

**Key Characteristics:**
- Plum awning header band; pavement-grey ground; white sheets with 1px rules; square corners.
- Three hand-drawn marks (tick, strike, pencil ring), each always paired with its word.
- Two fonts with fixed roles: Hanken Grotesk for words, Spline Sans Mono for anything typed from a policy or a page.
- Colour only carries state: red for refusals and bypasses, magenta for credentials, pencil for report-only.
- No shadows, no gradients, no fluid mono sizes.

## Colors

Ink on white bond under a plum awning, with three reserved state colours that each mean exactly one thing.

### Primary
- **Awning Plum** (plum): the header band, the browser theme colour and the favicon ground; also the hover fill of ink buttons and the global focus outline colour. The venue's identity.
- **Awning Plum, Lit** (plum-2): hover fill of the header's outlined bar buttons.
- **Awning Lettering** (awning): text, wordmark and button borders-in-focus on the plum band.
- **Awning Lettering, Dim** (awning-2): the tagline and the 1px outline of bar buttons on plum.

### Secondary
- **Tonight's Wristband** (band): the filled credential chip on a door-list row: nonce, hash, plus-one. Nowhere else as a fill.
- **Wristband Ink** (band-ink): text of the outlined "old nonce" chip, a guest wearing a wristband the policy does not list.
- **Wristband Tint** (band-tint): currently only the text selection colour (see the drift note in Don'ts).

### Tertiary
- **Door Red** (red): marker strokes only: the row strike, the tick and strike glyphs of refused and gatecrashing loads, and the filled Bypass severity tag.
- **Door Red Ink** (red-ink): red as text: the bypass verdict headline, the "Turned away" and "Got in" mark words, the gatecrasher tally when any get in, "no source", a bad count in the verdict facts.
- **Pencil** (pencil): report-only. The pencil-ring mark, its italic word, and the "reports only" labels on policies.

### Neutral
- **Queue Pavement** (ground): page background and scrollbar track.
- **White Bond** (sheet): every panel, input and opened decision path.
- **Bond, Shaded** (sheet-2): panel title strips, the opened row, a lit finding, quiet-button hover, the strict header block, the unselected tabs.
- **Sheet Rule** (rule): panel borders, input borders, the verdict fact grid, the decision-path spine.
- **Faint Rule** (rule-2): row separators in the door list, policy list, findings and change list.
- **Ink** (ink): body text, the tick, primary buttons, selected segment, matched source, heavy table head rule, emphasis borders on alerts and the opened path.
- **Ink, Second** (ink-2): intros, hints, column heads, fact labels, guest kinds.
- **Ink, Third** (ink-3): counts, finding numbers, unset directives, disabled segment text.

### Named Rules
**The One Meaning Rule.** Door red means refused or bypassed, magenta means a credential, pencil means report-only. A colour that carries one of these meanings never appears as decoration, and no state is told by colour alone: every mark carries its word or a visually hidden one.

**The No Green Rule.** Admitted is drawn in ink. The system has no success colour; the ordinary outcome stays quiet so refusals and bypasses carry the page.

## Typography

**Body Font:** Hanken Grotesk (with system-ui, sans-serif), weights 400 and 700 loaded.
**Label/Mono Font:** Spline Sans Mono (with ui-monospace, monospace), weights 400 and 600 loaded.

**Character:** A plain, slightly warm grotesque for every word, and a typed monospace for every directive, source, URL and number from the data, so what came from the policy or the page always reads as typed on the list. Body numerals are tabular throughout.

### Hierarchy
- **Display** (700, clamp(1.5rem, 1.1rem + 1vw, 2.125rem), 1.15, balanced): the verdict sentence only ("Injected script can run"); in door-red ink when the verdict is a bypass.
- **Wordmark** (700, 1.375rem): "Nonce" beside its wristband glyph in the header. The empty-state heading uses the same size.
- **Headline** (700, 1.1875rem, 1.3): panel titles on their shaded strip.
- **Title** (700, 1rem): sub-titles, the opened row's title, field labels.
- **Body** (400, 1rem, 1.5): running text; intros capped at 75ch, findings at 80ch, the verdict line at 48ch.
- **Body Small** (400, 0.9375rem): hints, the syntax key, policy facts, finding fixes, footer.
- **Label** (700, 0.875rem, 1.25): column heads, guest kinds, mark words.
- **Button** (700, 0.9375rem, 1): every button and segment; tabs use 1rem.
- **Stat** (mono 600, 1.5rem, 1.2): the four verdict counts.
- **Code** (mono 400, 0.875rem): inline directives and sources in prose.
- **Data** (mono 400, 0.8125rem, 1.6): policy and page textareas, door-list cells, step names, the strict header.
- **Chip** (mono 600, 0.75rem, 1): wristband chips; source chips use 0.75rem at 400.

### Named Rules
**The Typed List Rule.** Anything copied from a header or a page (directive, source, URL, nonce, count) is set in Spline Sans Mono; every word Nonce writes itself is Hanken Grotesk.

**The Whole Step Rule.** The mono face sits at fixed steps (0.75, 0.8125, 0.875, 1.5rem) and never scales fluidly. Only the display verdict uses clamp().

## Layout

A sticky plum header band (min 56px, 8px by 24px padding) holds the wordmark, the tagline and three outlined actions on the right (Examples, Share, Explain). Below it the work area is a 12-part grid capped at 1600px with 24px gutters and padding: inputs on the left 4 parts (Policy, the example story, What the page loads, the policies summary, Share and explain), decisions on the right 8 (verdict band, At the door, Gatecrashers, Findings, Strict policy). Panels in a column stack with 24px between them.

The verdict band splits 5 to 6: the sentence on the left, a 2 by 2 grid of counts on the right separated by 1px rules. The door list is a fixed-layout table inside its panel: mark column 140px, load column fluid (min 240px), line-of-the-policy column 182px, let-in-by column 212px, and one 84px labelled column per policy when there is more than one.

At 1180px and below the work area becomes one column and the two column wrappers dissolve, so the order is inputs first (Policy, the example story, What the page loads), then every decision panel, then the policies summary and the share and explain tabs. At 760px and below the header wraps with the three actions filling one row, the verdict stacks with its facts under the sentence, panel padding drops to 16px, and each door-list row becomes a stacked entry: the mark and a per-policy strip of small marks on the first line, then the load, the line and the source full width.

Spacing steps are 4, 8, 12, 16, 24 and 32px. Panel bodies use 16px top and 24px sides and bottom; title strips 12px by 24px; table cells 8px vertical with 12px to the right.

## Elevation & Depth

Flat. Depth is told by tone and rule only: ground, white sheet, shaded title strip, and the ink border that marks something as decided or urgent (the verdict band, the opened decision path, alerts, the strict header). The single box-shadow in the system is an inset 3px ink rule on top of the selected tab, which is a rule, not elevation.

### Named Rules
**The Paper Stack Rule.** Nothing floats. A surface is raised by a darker border (rule to ink) or a shaded strip, never by a shadow or a gradient. The Examples menu is a white sheet with a 1px ink border, no shadow.

## Shapes

Square sheets. Panels, inputs, buttons, segments, tags and chips are all square-cornered with 1px borders. The one rounded form is the wristband: a pill chip with fully rounded 11px ends, and the wordmark and favicon draw the same pill. The decision-path spine uses small 10px circles as its control points. Borders are 1px everywhere except the 2px ink rule under the door-list head and the 2px spine of the decision path; the "old nonce" wristband uses a 1.5px outline. A dashed 1px border marks the Note severity tag.

The marks are drawn strokes in a 26 by 20 box with round caps and joins: a tick (3px), a slanted strike (3px) and an open pencil ring (1.4px).

## Components

### Buttons
Square, bold, plain.
- **Shape:** square (0), 40px tall, 0 16px padding, 1px border, button type.
- **Bar:** on the plum band, transparent with a dim lettering outline; hover fills with lit plum; focus outline switches to lettering colour so it shows on plum. Each carries a 16px stroke icon before its word.
- **Ink:** the primary action in a panel (Copy header, Make a link, Explain). Ink fill, sheet text; hover turns plum.
- **Quiet:** secondary action (Show it at the door, Delete). Rule outline on sheet; hover shades to sheet-2.
- **Disabled:** 55% opacity, not-allowed cursor.
- **Motion:** background and border colour change over 160ms on the shared ease; nothing moves.

### Segmented switch
Two square buttons inside a 1px ink box, split by a 1px ink rule, 36px tall. The selected one is filled ink with sheet text and carries aria-pressed. Used for As written / Strict policy above the door list.

### Tabs
Share and Explain sit as two full-width 44px tabs. Unselected tabs are shaded sheet in second ink; the selected tab is white with ink text and a 3px inset ink rule on its top edge.

### Cards / Containers (panels)
- **Corner Style:** square.
- **Background:** white sheet on the pavement ground.
- **Border:** 1px rule; ink on the verdict band.
- **Title strip:** headline type on sheet-2 with a 1px rule beneath; a panel head carries a control (segment, tally) on the right of the strip.
- **Internal Padding:** 16px top, 24px sides and bottom (16px sides on phones).

### Inputs / Fields
- **Code textarea:** white sheet, 1px rule, 12px padding, data type, resizable vertically; Policy 150px tall, Page 210px.
- **Text and mono inputs:** 40px tall, 1px rule, 0 12px padding.
- **Focus:** border turns ink, no outline ring.
- **Problems / errors:** a list or line in a 1px ink box on sheet-2, each problem led by its mono line number. Errors are ink and bold, not red; red is reserved for the door.

### Navigation
The header band is the only navigation: wordmark home link on the left, tagline (hidden on phones), and the three bar buttons. Examples opens a 380px menu of white sheet with 1px ink border, each item a bold title over a second-ink description, shaded on hover and focus.

### The Door List (signature)
One table row per load on a white sheet. Columns: the door's mark and word, the load (its kind in bold label over its URL or note in mono), the line of the policy that decided it written as a fallback chain (script-src-elem → script-src, breaking only between directives), and what let it in (the matched source in mono, a wristband chip, or "no source" in door-red ink). With several policies, one labelled column per policy shows each policy's own mark without a word, the report-only column head in italic pencil. A turned-away row is struck end to end with a 2.5px door-red bar at 85% opacity through every cell; on phones the strike moves onto the load text itself as a 2.5px red line-through. Clicking the load opens the row (shaded sheet-2) and its decision path below the table.

Gatecrashers use the same table, decided by the same door, with "Attempt" in place of "Load"; an attempt that gets in takes the red tick and the word "Got in".

### Door marks
Three marks, one per state, each always with its word (or a visually hidden word in policy columns): **In** is an ink tick; **Turned away** is a red slanted strike with red-ink word; **In, written down** is an open pencil ring with an italic, regular-weight pencil word; **Got in** (a gatecrasher admitted) is the tick drawn in door red.

### Wristband
A 22px pill in magenta with white mono text: "nonce", "hash", "plus-one". The outlined variant (transparent, magenta border, wristband-ink text, "old nonce") marks a nonce the policy does not list.

### Decision path
The opened row, in a white box with a 1px ink border inset from the panel edge. Its title is the guest kind and URL; its verdict line repeats the mark. For each policy, a vertical spine (2px rule) walks from the effective directive through each fallback; unset steps are third ink with "not in this policy, so the door reads the next line"; the deciding step turns its spine and dot ink and its name semibold. Sources sit as small square mono chips with a 1px rule; the matched one is filled ink.

### Verdict band
The sentence in display type with a 48ch explanation under it, beside four counts (Let in, Turned away, Written down, Gatecrashers in) in mono stat type, bad counts in door-red ink.

### Severity tag
A square tag with a 1px border and bold 0.8125rem text: Bypass filled door red with white text, Breaks the page filled ink, Note dashed, Weak and Mistake outlined in second ink. Findings list worst first, each with a third-ink mono number (F1), the tag, a bold title, detail, and a Fix line; a finding cited from Explain lights in sheet-2 over 300ms.

## Do's and Don'ts

### Do:
- **Do** write every load's decision as a mark plus its word; a new state gets a new mark, never a new colour.
- **Do** keep door red for refusals and bypasses, magenta for credentials, pencil for report-only, and ink for everything admitted.
- **Do** set directives, sources, URLs and counts in Spline Sans Mono at its fixed steps; set everything Nonce says in Hanken Grotesk.
- **Do** separate surfaces with 1px rules and shaded strips, and promote urgency with an ink border.
- **Do** break the fallback chain only between directives and let long hosts wrap anywhere rather than overflow.
- **Do** order a single column inputs first, then decisions.

### Don't:
- **Don't** add a success green, a letter grade, shield icons or a dark security-dashboard shell.
- **Don't** add shadows, gradients or rounded corners to sheets, buttons or inputs; the only rounded forms are the wristband pill and the path's control dots.
- **Don't** use door red for form errors or decoration; errors are ink in a bordered box.
- **Don't** use the wristband magenta as an accent outside credential chips.
- **Don't** scale the mono face fluidly or set mono at weights the build does not load (400 and 600 only).
