# Outside In brand guidelines: what Online follows

Source: "Outside In Brand Guidelines", v1.0, Nov 2026 (supplied by the owner, 30 Nov 2026). This is the
platform's default look, used until a business sets its own colours and logo. Each business changes the
**colours and logo** only; type, layout and components follow these rules for everyone.

## Colour: Terracotta Rose

| Role in Online | Guideline colour | Hex | Guideline use |
|---|---|---|---|
| Page (`canvas`) | Off-white | `#F4EFE8` | Page background, ~40% |
| Text and hairlines (`ink`) | Brown | `#3B1E19` | Body text, rules, outlines |
| Action (`action`) | Orange (Terracotta) | `#E0421E` | Buttons, headings on light, the mark |
| Feature band (`brand`) | Maroon | `#6D0101` | Full-width feature bands and CTAs only |
| Highlight on the band (`highlight`) | Pink | `#F9B8CD` | Type on maroon, tags, soft accents |
| Calm surfaces (`soft`) | Pale blue | `#D7E6F2` | Calm sections, forms, cards |
| Text on colour | Cream | `#FBF7F2` | Text on orange or maroon |
| Not used in the app | Hot pink | `#F5719C` | Social and campaigns only |

Rules applied: maroon only as a full band or card, **at most one maroon band per screen** (Today's
greeting); never orange on maroon; pink on maroon is the signature moment.

**Accessibility adjustment:** the guidelines accept cream on orange at 4.0:1 for 16 px+ text, and orange
on off-white at 3.7:1 for 24 px+ headings. Online keeps WCAG 2.2 AA (4.5:1) for all text, so the theme
engine uses the nearest deeper orange for buttons, links and small labels. Everything else is used as given.

## Typography

- **Inter Tight** for everything (headings 500 with negative tracking, body 400, labels 500 uppercase
  with +8–10% tracking). Numbers use tabular figures.
- **Instrument Serif Italic** for the turn in a sentence: one moment per headline, at most one per
  section (`<em class="moment">`). No other fonts.

## Layout and graphic language

- Premium comes from restraint: generous space, thin rules, a few confident details.
- 1 px brown hairlines separate items; **no drop shadows, no gradients**.
- Bracket labels: `[ 01 ] Focus`, `[ Settings ]`.
- Pills: buttons and tags fully rounded; primary solid, secondary 1.5 px outline.
- Sections alternate off-white → pale blue → maroon band.
- **Square corners** for cards and images; rounded only for pills.

## The mark

The OI mark (`src/components/oi-mark.tsx`): an O and an I, each cut by one horizontal slice shifted
right. One colour only, from the approved pairings; at least 24 px tall; clear space of one slice band;
never closed, outlined, rotated or locked up with a wordmark in another typeface.

## Motion and voice

- Motion is a version of the slice (shift sideways, small overshoot, settle). Inside the app, motion is
  minimal and always respects reduced-motion settings.
- Voice: a smart friend who happens to be an expert. Direct, practical, warm; NZ English; promise only
  what can be proven.
