# Contributing to OME

Thank you for helping this atlas grow. The most valuable help comes from people who speak these languages and live these traditions.

## Corrections to phrases are top priority

Spelling, tone marks and dialects vary. If a greeting is wrong, unnatural or missing its proper diacritics:

1. Open `js/data.js` and find the entry
2. Fix `phrase` and/or `meaning`
3. In the pull request, say which dialect or region your form comes from

## Adding a culture

Each entry needs:

| Field | What to write |
|---|---|
| `id` | short lowercase slug, unique |
| `people`, `country`, `place` | who and where |
| `region` | `nigeria`, `west`, `central`, `east`, `southern` or `north` (add new entries to `js/data-more.js`) |
| `language` | language name; note a lingua franca if you use one |
| `phrase`, `meaning` | a simple everyday sentence and its English meaning |
| `culture` | 2–3 sentences on traditions, in your own words |
| `cloth` | `{ name, text }`: the textile and how it is made |
| `preset` | palette (5 hex colours, ground first), motifs, layout and finish |

Please:
- Write in your own words. Don't paste text from websites or books.
- Don't add sacred or restricted designs, or anything a community has asked not to be shared.
- Keep the tone respectful and specific, not exotic.

We especially welcome more peoples from every country — Africa has thousands of cultures and this atlas has only begun.

## Code

No build tools. Open `index.html` and edit. Keep it dependency-free.
