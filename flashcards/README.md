# Flash cards

Interactive revision flash cards. Students choose one of three modes, which share the same
progress:

- `flip/`: flip and test (one card at a time, 3D flip, missed cards come back)
- `browse/`: browse decks (whole deck on one page, answers covered until clicked, print)
- `boxes/`: revision boxes (Leitner spaced practice)

## Progress and save codes

Progress is kept in the browser's localStorage under `fc:progress`:
`{ "decks": [chosen deck ids], "boxes": { "1.4.1#3": [box 1-3, last seen in ms] }, "deck": "last deck browsed" }`.
Card keys are `<deck id>#<card number>`, so keep card numbers stable when editing a deck
(add new cards at the end) or saved progress will point at the wrong cards.

Students can export progress as a save code (`H446FC-` followed by Base64 JSON with one digit per
card for each deck, e.g. `{"v":2,"b":{"1.4.1":"0120003"}}`) or a .txt file holding the same code, and load it on another computer, either replacing or combining with what
is there. No data leaves the student's computer.

## Cards and decks

- `cards/<deck>/<nn>.webp` holds one image per card: the question on the left half and the
  answer on the right half. They were cut from the original 3200 × 1600 card images.
- `decks.json` lists every deck in order:

```json
{ "decks": [
  { "id": "1.4.1", "title": "Data Types", "component": "01", "topic": "1.4",
    "topicTitle": "Data types, data structures and algorithms",
    "cards": [ { "img": "cards/1.4.1/01.webp" } ] }
] }
```

A card can also be plain text instead of an image: `{ "q": "Question", "a": "Answer" }`.
In text answers, lines that start with `- ` become bullet points.

Image cards also carry a text version, `"qt"` and `"at"`, taken from the deck text file. It is not
shown on the card. Screen readers read it, Browse searches it, and the enlarged view offers it as
selectable "Text version". Where a card's answer is a diagram or code, the text says
"[diagram or code: see the card]". `**bold**` in text becomes bold.
