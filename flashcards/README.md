# Flash cards (prototypes)

Three trial versions of an interactive flash card resource. Nothing here is linked from the
main menu yet: once one design is chosen, it will be tidied up and linked from the home page
and the topic pages.

- `prototype-a/`: flip and test (one card at a time, 3D flip, missed cards come back)
- `prototype-b/`: browse decks (whole deck on one page, answers covered until clicked, print)
- `prototype-c/`: revision boxes (Leitner spaced practice, progress saved in the browser)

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
