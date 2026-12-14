# A-Level Computer Science resources

A simple website of revision resources and interactive animations for students taking
OCR A-level Computer Science (H446). It is plain HTML, CSS and JavaScript with no build step,
so it works directly on GitHub Pages.

## How the site is organised

| Folder | What is in it |
| --- | --- |
| `index.html` | Home page |
| `component-01/` | Computer systems (spec section 1.1 to 1.5), one page per topic |
| `component-02/` | Algorithms and programming (spec section 2.1 to 2.3), one page per topic |
| `animations/` | Interactive animations, one folder each (for example `animations/bubble-sort/`). Students reach them from the topic pages, not from the menu. |
| `files/` | Downloadable resources, one subfolder per spec point |
| `flashcards/` | Interactive flash cards (flip and test, browse decks, revision boxes). Card images are in `flashcards/cards/`, listed in `flashcards/decks.json`. See `flashcards/README.md`. |
| `assets/css/style.css` | Shared styles for every page |

## Adding a resource

1. Upload the file to `files/<spec point>/`, for example `files/1.4.1/twos-complement.pdf`.
   You can do this on GitHub with **Add file → Upload files**.
2. Open the matching topic page, for example `component-01/1-4-data-types-structures.html`,
   and click the pencil icon to edit it.
3. Find the section for that spec point. In its "Resources" list, replace the
   `Resources coming soon.` line with a link such as:

   ```html
   <li><span class="tag">PDF</span><a href="../files/1.4.1/twos-complement.pdf">Two's complement worksheet</a></li>
   ```

4. Commit the change. GitHub Pages updates within a minute or two.

## Adding an animation

Copy the `animations/bubble-sort/` folder, rename it, and change the HTML and JavaScript.
Then link to it from the "Resources" list of the matching topic page, using the `Animation` tag.
In the animation's breadcrumbs, point back to its component and topic page.
Each animation works out every step in advance, so the step back button is always exact.

To bring in an animation that was first made as a standalone page, keep its HTML and JavaScript,
put it in the site page shell, and link `animations/standalone.css` (house-style buttons, inputs and
panels, scoped to `.am`) plus its own CSS file that recolours it with the site palette.
The maze, recursion trace and basket data mining pages are examples.

## Turning on GitHub Pages

In the repository go to **Settings → Pages**. Under "Build and deployment" choose
**Deploy from a branch**, pick the `main` branch and the `/ (root)` folder, then save.
The site appears at the address GitHub shows at the top of that page.

## Accessibility

Pages use semantic headings, a skip link, visible keyboard focus, text colours checked for contrast,
and reduced motion. Animation colours are always paired with a text label or symbol, and the
current step is announced to screen readers. Pages print on A4.

## Look and feel

The site has its own Computer Science department identity. It echoes the school's house style
(dark slate backgrounds, orange buttons and a Gotham-style typeface) but adds a teal department
accent (`#35c2b0`) and its own logo.

- `assets/img/cs-logo.svg` is the square logo mark (a `>_` command prompt), used in the header.
- `assets/img/cs-logo-full.svg` is the mark with the words "Computer Science Department", used in
  the footer. You can also use it on worksheets and slides.

The site uses Montserrat (free, SIL Open Font Licence, stored in `assets/fonts`) as a close match
for Gotham. All colours are set as variables at the top of `assets/css/style.css`.
