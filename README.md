# Three Knocks — a two-sentence story you can touch

A tiny interactive page for an events-and-listeners assignment.

> **Sentence 1 —** Every night at 3:00 a.m., someone knocks three times on the wall behind my bed.
>
> **Sentence 2 —** I live on the top floor — behind that wall there is nothing but the sky.

The page starts as a dark bedroom wall. You cannot read the story until you turn the lamp on, and you
cannot break the wall until you knock on it three times. When the third knock lands, the wall starts to
open — and scrolling pushes the camera through the hole until the room, and the second sentence, are gone.

## The four events

| Event | Handled on | What it does |
| --- | --- | --- |
| `keydown` | `document` | `L` switches the lamp on and off (revealing sentence 1), `R` restarts the story |
| `pointerenter` | `#wall` | Hovering the wall reveals three pale knock marks and asks you to knock |
| `click` | `#wall` | Each click is a knock: a synthesised sound, a shake, a dent, a counter 1/3 → 3/3. The third knock breaks the wall |
| `scroll` | `window` | Scrolling feeds a 0 → 1 progress value into CSS custom properties that open the hole in the wall and fade sentence 2 in |

The lamp itself is also clickable (and focusable, `Enter` / `Space`), so the page still works on a
touchscreen with no keyboard.

Nothing runs on `window.onload`: the script is loaded at the end of `<body>`, so no load event is used.

## Files

```
index.html   markup and the two sentences
style.css    the room, the wall mask, the sky, the typography
script.js    every event listener, the Web Audio knock, the scroll progress
```

## Running it

Open `index.html` in any modern browser — no build step, no dependencies, no assets.

## Notes

- The knock sound is generated with the Web Audio API, so there is no audio file to ship. Browsers only
  allow audio after a user gesture; the first knock is that gesture.
- If your browser blocks audio, the visual feedback still works.
