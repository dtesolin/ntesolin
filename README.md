# ntesolin slide deck

A dependency-free HTML/CSS/JavaScript presentation deck.

## View the slides

Open `index.html` in a browser, or serve the directory locally:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Presenting controls

- `Right Arrow`, `Page Down`, or `Space`: next slide
- `Left Arrow`, `Page Up`, or `Backspace`: previous slide
- `Home` / `End`: first or last slide
- `N`: show or hide speaker notes
- `F`: enter or exit fullscreen

The slide number in the URL updates as you move through the deck, so you can
link directly to a slide with `#slide-3`.

## Customize the deck

- Edit slide copy in `index.html`.
- Add a new slide by duplicating an `<article class="slide">` block.
- Put presenter-only prompts inside each slide's `<aside class="speaker-notes">`.
- Adjust colors, type, spacing, and print styles in `styles.css`.
- Tune navigation behavior in `slides.js`.

## Export to PDF

Use the browser print dialog and choose "Save to PDF." The print stylesheet
renders each slide as its own page and hides the on-screen controls.
