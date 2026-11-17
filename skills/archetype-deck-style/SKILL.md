---
name: archetype-deck-style
description: Archetype Group's modern deck style, taken from the Marketing Dashboard launch video - fluid brand-gradient grounds (with an optional seamless moving-gradient video background), light mist grounds with a rising colour bloom and dot grid, frosted glass cards, tilted product UI illustrations, score dials, gradient numbers, Inter type and Morph transitions. Builds editable PowerPoint (.pptx) decks from a short content file with 18 ready layouts. Use this skill whenever someone at Archetype (or for archetype industry, archetype reality, archetype_y) wants slides, a deck, a presentation, a pitch, a briefing, a keynote, a cover slide, a section divider or a single slide that should look modern, premium, "like the launch video", Apple-keynote-like, or in the brand gradient - even if they only say "make this into slides" or "make it look better".
---

# Archetype deck style

A presentation look for Archetype Group built from the visual language of the Marketing Dashboard launch film:
bright, airy and calm, with the brand gradient behaving like a slow liquid, content floating on frosted glass, and
product screens tilted in 3D. It is a **modern layer on top of the official Brand Guidelines (2022)**: the official
logo, logo rules and brand colours stay exactly as they are; this skill adds grounds, glass, type scale, illustrations
and layouts for digital and marketing decks.

Where the archetype-writing skill refers to a companion "archetype-visual" skill and it is not installed, this skill
is the visual layer to use; the Brand Guidelines still win on anything about the logo.

Words on the slides follow the **archetype-writing** skill (company voice, verified facts, no em dashes, sentence
case). Load it whenever you write slide copy. For a single feature-overview bento slide, the **archetype-bento**
skill is the specialist; this skill's tokens match it.

## What to read, when

| When you are... | Read |
|---|---|
| starting any deck (always) | this file, then `references/design-language.md` |
| choosing layouts and writing the content file | `references/layouts.md` |
| building, adding a layout, an illustration or the moving background | `references/build.md` and `kit/README.md` |
| about to hand the deck over | `references/qa.md` |

## The look in eight rules

1. **Brand colours plus white, nothing else.** Green `#7FBC42` > cyan `#00B9EF` > light blue `#70CBF3`, in that
   order, plus white, a near-black ink (`#10242A`) and the official teal (`#055E63`) for small solid accents.
   No dark "depth" colours, no extra accents. Status red/amber/green only inside data and UI.
2. **Two grounds, alternating.** *Fluid* (the full brand gradient as soft liquid, white text) for covers,
   statements, quotes and big moments; *mist* (off-white with the gradient rising from the bottom and a fine dot
   grid, ink text) for content. A *glow* ground (colour swelling from the bottom middle) for the one big number;
   *white* for the closing logo. Never a flat colour fill, never a photo full-bleed behind text.
3. **Glass, not boxes.** Content sits on frosted glass: see-through white, a fine white edge, a soft brand-tinted
   shadow; the ground shows through. Solid white cards only for things that must read like UI (data cards, task
   cards, chart cards).
4. **Type does the hierarchy.** Inter Display SemiBold for headlines (tight tracking), Inter for text. One phrase per
   slide may be in the brand gradient, usually the payoff. Big, few words: a slide title is 2 to 8 words.
5. **Show the thing.** Product and data appear as live-looking illustrations: a tilted app window with a halo, a
   score dial, chart cards, a browser checking pages. Never a flat screenshot pasted on a slide.
6. **One idea per slide, lots of air.** 120 px side margins on the 1920 x 1080 canvas, nothing within 60 px of the
   bottom except the footer, never more than about 40 words on a slide.
7. **Everything editable.** Only grounds and illustrations are pictures. All text, glass, chips, pills, badges,
   columns and lines are native PowerPoint shapes, so anyone can change words and move things.
8. **Motion where PowerPoint allows it.** Morph transitions between slides (the video's continuous camera), and,
   on the cover or a statement slide, a seamless looping video of the fluid gradient (muted, starts by itself).

## Workflow

1. **Brief.** Audience, purpose, length, entity (Group / industry / reality / _y), what must be proven, where it will
   be shown (screen, PDF, print). Collect the facts and their sources; anything unverified goes into the slide notes
   under "FACTS TO CONFIRM".
2. **Storyline first** (`references/layouts.md` > Storylines): write slide titles as a story before choosing
   layouts. One message per slide.
3. **Content file.** Write `deck.json` (one object per slide: `layout` plus its fields). Copy wording rules from
   archetype-writing.
4. **Build.** From `kit/`: `node scripts/build_deck.cjs deck.json out/deck.pptx`, then
   `python3 scripts/post.py out/deck.pptx`, then `python3 scripts/preview.py out/deck.pptx`.
5. **Look.** Open the contact sheet, check every slide against `references/qa.md`, fix, rebuild. Validate with the
   pptx skill's `validate.py` before sending.
6. **Deliver** the .pptx (and the PDF if asked), with a short list: what is placeholder, which facts to confirm,
   that fonts must be installed (or the deck exported to PDF) on the presenting machine, and that the moving
   background and Morph need PowerPoint 2019 / 365.

## Decisions settled by testing

- **Titles**: content-slide titles may be claim-style action titles (the archetype-writing rule) up to about 12 words;
  the builder steps long titles down a size to keep them on one line. Cover and statement titles stay short.
- **Placeholder data**: illustrations draw convincing numbers, so a made-up figure in a chart, dial or app window
  reads as a real result. Pass `"sample": true` in the illustration's data to stamp it SAMPLE DATA, or keep
  unverified figures in text layouts with [brackets]. Never ship an unmarked placeholder inside a picture.
- **Entity decks** (archetype industry, reality, _y): the kit ships the Group logo only. Put the entity's official
  logo files (colour and white PNG) in `kit/assets/logo/` and call `logo()` with their names; until then, use the
  Group logo and say so in the hand-over.
- **Vietnamese**: Inter and Inter Display cover all Vietnamese diacritics (Bình Dương, Bắc Ninh render correctly). If
  a Vietnamese-language deck must follow the writing skill's Roboto rule, set `font.text` and `font.display` in
  `tokens.json` to Roboto before building.
- **Industrial and building content**: the illustrations are software screens. For projects use the `projects`
  layout (place pill, type, client descriptor, scope, size, status) and `bigNumber` / `cards`; site photos and maps
  are not yet templates (add them as new illustrations following `references/design-language.md` section 6).
- **Moving backgrounds cost ~2.5 to 3.5 MB each**: cover plus at most one or two statements.
- **Improving the kit**: layouts or illustrations added while working on a deck belong back in this skill's `kit/`
  (with an example in `deck.example.json`), so the next deck gets them.

## Defaults when the brief is thin

- 16:9, 10 to 15 slides, cover on a moving fluid ground, closing on white with the full colour logo.
- Alternate grounds: fluid for the cover, one statement and the quote; mist for the rest; glow for the one key number.
- Footer: "Archetype Group" (or the entity) and the slide number, small, muted.
- Speaker notes on every slide that carries a figure: the source and "FACTS TO CONFIRM" where needed.
