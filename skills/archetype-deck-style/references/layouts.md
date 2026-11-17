# Layouts and storylines

The 18 layouts of `kit/scripts/build_deck.cjs`, what each is for, and its fields. A full working example of every
layout is `kit/deck.example.json` (its rendered contact sheet: `kit/example_sheet.jpg`).

## Contents
1. Storylines
2. Layout reference
3. Content limits
4. Adding a layout

## 1. Storylines

Write the slide titles as a story first; the titles alone should tell it. Then pick a layout per slide.

**Product or tool briefing (10 to 15 slides)**: cover > statement (the pain in one number) > agenda > problems >
chips (the sprawl) > showcase (the product) > feature x 2 to 3 > scores or charts (proof) > bigNumber (the saving)
> process (how to start) > closing.

**Project or sector update (8 to 12)**: cover > agenda (as takeaways) > statement or bigNumber (the headline result) > projects > cards (three outcomes)
> charts > compare (before / after) > quote (client, approved) > plan (next steps) > closing.

**Pitch (8 to 10)**: cover > statement (their challenge) > problems > cards (our answer) > showcase or feature
(proof in action) > bigNumber > quote > process (how we work with you) > closing.

Rhythm: never more than three mist slides in a row without a fluid, glow or showcase slide; one bigNumber per deck;
one quote per deck.

## 2. Layout reference

| Layout | Ground | Use for | Fields |
|---|---|---|---|
| `cover` | fluid (optional moving) | first slide | `title`, `kicker`, `subtitle`, `date`, `video` (bool), `seed`, `titleSize` |
| `statement` | fluid (optional moving) | the one thing to remember, the pain, a turn | `big` (1 to 3 characters or a short word), `rest`, `seed`, `video` |
| `section` | mist | chapter divider | `number`, `title`, `subtitle` |
| `agenda` | mist | 3 to 6 topics | `title`, `items[]` |
| `problems` | mist | 2 to 4 pains, the last one in focus | `title`, `items[]` (last = current) |
| `chips` | mist | tool sprawl, partner list, platforms | `number`, `line`, `chips[[name, letter, colour]]` (8 to 15) |
| `showcase` | mist (full lift) | the product in one shot | `title`, `gradient` (phrase), `art {template, data}`, `callouts[[label, x, y]]` |
| `feature` | mist | one capability: claim, 3 points, picture | `kicker`, `title`, `gradient`, `points[]` (3), `art {template, data}` |
| `cards` | mist | 3 or 4 parallel ideas | `title`, `subtitle`, `cards[{title, text, badge}]` |
| `scores` | mist | one or two scores and their parts | `title`, `gradient`, `dials[{value, label, delta, parts[[name, value]]}]`, `note` |
| `bigNumber` | glow | the one figure | `value`, `label`, `caption`, `size` |
| `charts` | mist | 2 or 3 metrics | `title`, `cards[{title, value, delta, up, series[], kind: line or bars, note}]` |
| `process` | mist | 3 to 5 steps | `title`, `steps[{title, text}]` |
| `plan` | fluid | next steps as a board | `title`, `columns[{name, cards[{tag, title, who}]}]`, `doneColumn` (default true: last column shows ticks; false for future work by owner) |
| `projects` | mist | 2 to 4 projects signed, delivered or in progress | `title`, `subtitle`, `projects[{place, title, client, rows[[label, value]]}]` (3 rows) |
| `compare` | mist | before / after, old / new | `title`, `before {label, items[]}`, `after {label, items[]}` |
| `quote` | fluid | an approved quote | `quote`, `name`, `role`, `seed` |
| `closing` | white | last slide | `tagline`, `contact` |
Every slide also takes `notes` (speaker notes: sources, FACTS TO CONFIRM). Write each item in the notes as a short
sentence ending with a full stop, so the archetype-writing linter reads them correctly.

Text fields accept a plain string or a list of runs: `[{"text": "Three new projects,", "br": true}, {"text": "one green goal"}]`
(`br` forces a line break after the run; `grad: true` puts a run in the brand gradient; `bold`, `color` also work).
Agenda items for update decks can be written as the takeaways themselves ("Three new projects signed").

Illustration templates for `art`: `ui-tilted` (data: `app`, `page`, `nav[]`, `kpis[[label, value, delta, up]]`,
`series[]`, `chartTitle`, `tilt[rx, ry, rz]`), `chart-card`, `dial`, `browser` (`url`, `counter`, `tilt`, `scan`).

## 3. Content limits (or the layout breaks)

| Layout | Limit |
|---|---|
| cover title | 8 words, 2 lines |
| statement | `big` up to ~5 characters at 230 px (shorten or lower `bigSize`), `rest` one line |
| any slide title | up to ~12 words (claim-style allowed); long titles step down to 44 px to stay on one line |
| agenda | 6 items, 5 words each |
| problems | 4 items; long items shrink automatically, keep them under 30 characters |
| cards | 3 cards: title 5 words, text 25 words; 4 cards: title 4 words, text 12 words |
| feature | title + gradient phrase 12 words; 3 points of 6 words |
| process | 5 steps; title 3 words, text 15 words |
| plan | 3 or 4 columns, 4 cards each, card title 6 words |
| compare | 5 items a side, 6 words each |
| quote | 30 words |
If content does not fit, split the slide; do not shrink the type.

## 4. Adding a layout

Add a function to `L` in `build_deck.cjs` using the building blocks (`bgSlide`, `display`, `text`, `glass`, `card`,
`pill`, `badge`, `logo`, `img`, `art`, `arrow`, `footer`). Keep: 120 px side margins, title at y 110 (left) or 70
(centred), content between y 250 and 960, footer at y 1010. Gradient text: a run with `grad: true`; gradient shape:
fill colour `C.GRAD`. Add an example to `deck.example.json`, rebuild, look at the sheet.
