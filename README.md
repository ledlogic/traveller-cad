# Starship CAD

**A browser-based, text-command CAD tool for designing starship and submarine deck plans in the style of Traveller Starship Geomorphs 2.0.**

- **Started:** 2026-07-23
- **Current version:** v1.58
- **License:** Anthropic / CC BY-NC 4.0 (geomorph symbols derived from Pearce Design Studio, LLC)

---

## Overview

Starship CAD is a multi-file browser application. You type commands in a console panel on the left; the drawing updates live on the right. All coordinates are real-world units (default: metres). The tool is designed to produce deck plans that match the visual language of the Traveller Starship Geomorphs 2.0 series.

---

## Quick Start

```
title My Ship — Deck 1
units m
world -20, -15, 20, 15
grid 1.5
wallwidth 0.25
wallcolor #1e4a3d

rect -18, -10, 18, 10
wall -18, 10, 18, 10
label -10, -2, 10, 2, Cargo Bay
```

---

## Command Reference

| Command | Syntax | Notes |
|---|---|---|
| `title` | `title My Drawing` | Sets document title (Optima font in header). **The colon after any command name is optional**, including `^` commands: `rect -18 3 -10.5 -3` and `^text Bridge` work the same as the colon forms |
| `units` | `units m` | Cosmetic unit label only |
| `world` | `world x1, y1, x2, y2` | Defines the real-world bounding box |
| `grid` | `grid 1.5` | Structure interior grid spacing (default 1.5) |
| `wallwidth` | `wallwidth 0.2` | Default wall/outline stroke thickness in world units |
| `wallcolor` | `wallcolor #1e4a3d` | Wall/outline/label colour; 3- or 6-digit hex |
| `featurethickness` | `featurethickness 0.1` | Stroke width for door panel outlines |
| `componentthickness` | `componentthickness 0.03` | Stroke width for component shape outlines |
| `rect` | `rect x1, y1, x2, y2 [nowall] [#hex]` | Rectangle structure — white fill, grid, outline |
| `oval` | `oval x1, y1, x2, y2 [nowall] [#hex]` | Ellipse structure inside bounding box |
| `semicircle` | `semicircle x1, y1, x2, y2, dir [flags] [#hex]` | Half-ellipse; `dir` = flat edge side: `left right top bottom` |
| `arc` | `arc cx, cy, r, startDeg, endDeg [pie\|chord] [nowall] [#hex]` | Circular (or elliptical with `cx, cy, rx, ry, startDeg, endDeg`) arc. Angles are degrees CCW, 0 = +X (east), 90 = +Y (north). `pie` fills a wedge to the centre, `chord` fills to a straight chord, default strokes just the curve. Also a component primitive. |
| `wall` | `wall x1, y1, x2, y2 [, width] [#hex]` | Thick structural line |
| `polyroom` / `endpolyroom` | `polyroom` ... `wall:` lines ... `endpolyroom` | Fills a room of any shape. The `wall:` lines between the two commands must meet end to end (each point joins exactly two walls) and enclose the room. The inside is filled and gridded on the world grid, so it lines up with neighbouring `rect` rooms. A second closed loop inside the first becomes a hole, such as a pillar. Keep partition walls outside the block. `^text:`, `^opacity:`, `^wallcolor:`, `^wallwidth:` and `^icon: eye` after `endpolyroom` apply to the room and its walls |
| `door` | `door x1, y1, x2, y2 [#hex]` | Sliding door — wall line + hollow panel rect inset 0.3 m |
| `stairs` / `stair` | `stairs x1,y1,z1, x2,y2,z2, x3,y3,z3, x4,y4,z4 [, treadDepth] [nowall] [#hex]` | Stair run defined by four corners with elevation (z); `treadDepth` defaults to 0.3 |
| `hatch` | `hatch x1, y1, x2, y2, angle, spacing [#hex]` | Fills the box with parallel lines at `angle` degrees, `spacing` apart. See the `hatch-demo` drawing |
| `image` / `img` | `image x1, y1, x2, y2, url` | Places a raster image (URL or filename) inside the bounding box |
| `label` | `label x1, y1, x2, y2, text` | Uppercase centred text; box height controls font size (`text` is an alias) |
| `@component … @end` | See below | Define a reusable component in local coordinates |
| `place` | `place name, x, y [, scale [, angle]]` | Place a component at world position with optional scale and rotation |
| `#` or `//` | `# comment` | Ignored |

### `rect` / `oval` / `semicircle` flags

Append after coordinates in any order:

- `nowall` — suppress all outlines (fill + grid still draw). Works on `rect`, `oval`, and `semicircle`
- `#rrggbb` — per-shape colour override. Works on all three

Directional side suppression differs by shape:

- **`rect`** — `noleft`, `noright`, `notop`, `nobottom` (no `wall` suffix). `noleft`/`noright` suppress the screen-left (lower X) and screen-right (higher X) edges regardless of coordinate order; `notop`/`nobottom` suppress the highest and lowest world-Y edges. Each is also available as a caret command (see below)
- **`semicircle`** — `noleftwall`, `norightwall`, `notopwall`, `nobottomwall` suppress individual curved sides; `noflatwall` suppresses the closing straight edge
- **`oval`** — no directional flags; `nowall` only

### Caret (`^`) modifier commands

A line starting with `^` modifies the shape on the line above it (the colon after the name is optional). Boolean modifiers take no argument; the rest take one.

| Modifier | Example | Effect |
|---|---|---|
| `^nowall` | `^nowall` | Suppress the previous shape's outline |
| `^noleft` `^noright` `^notop` `^nobottom` | `^notop` | Suppress one edge of the previous `rect` (screen-left/right, highest/lowest world-Y) |
| `^locked` | `^locked` | Lock a `door` so it isn't drag-selected or moved (doors only) |
| `^text` | `^text Bridge` | Centred label on the shape |
| `^text2` | `^text2 Deck 3` | Smaller secondary label below the main label |
| `^textcolor` | `^textcolor #690000` | Label colour |
| `^textoffset` | `^textoffset 0 -1.2` | Nudge the label by `dx dy` |
| `^rotate-text` | `^rotate-text 90` | Rotate the label in degrees |
| `^rotate` | `^rotate 45` or `^rotate 45, cx, cy` | Rotate the shape, optional pivot |
| `^translate` | `^translate 2 0` | Move the shape by `dx dy` |
| `^opacity` | `^opacity 0.4` | Fill opacity 0..1 |
| `^elev` | `^elev 3` | Elevation tag for the shape |
| `^wallwidth` | `^wallwidth 0.3` | Outline width override |
| `^wallcolor` | `^wallcolor #1e4a3d` | Outline colour override |
| `^bg` | `^bg #d8e8ff` | Fill colour |
| `^img` | `^img panel.png` | Image fill for the shape |
| `^icon` | `^icon eye` | Icon centred on the shape: `eye`, `camera`, `restricted`, `star`, `warning` (`eye` also marks it staff-only) |

### `place` — angle convention

Angle is **degrees CCW from +X axis**, matching standard mathematical convention:

| Angle | Direction |
|---|---|
| 0° | Component faces right (+X) |
| 90° | Component faces up (+Y) |
| 180° | Component faces left (−X) |
| 270° | Component faces down (−Y) |

### `@component` blocks

```
@component chair_rect
  rect -0.22, -0.22,  0.22,  0.22
  rect -0.22,  0.22,  0.22,  0.32
  rect -0.30, -0.10, -0.22,  0.22
  rect 0.22, -0.10,  0.30,  0.22
@end

place chair_rect, 5, 3, 1, 90
```

Supports `rect`, `oval`, `wall`, `label` inside. Origin at component centre.

**Built-in components** (geomorphs-style furniture and fixtures, all facing +Y at angle 0):

- Staterooms and furniture: `bed`, `bunk_beds`, `desk`, `desk_l`, `couch`, `chair_rect`, `chair_round`, `locker`, `weapons_locker`
- Restroom and fresher: `toilet`, `sink`, `shower`, `fresher`
- Medical: `low_berth`, `autodoc`, `medical_bed`
- Lounge and commons: `table_round`, `table_square`, `mess_table`, `pool_table`, `galley`
- Shipboard: `console`

See the "Component Gallery" drawing in the selector for all of them laid out with labels. A `place:` with an unknown name draws a red X so you can spot typos.

---

## Viewport Controls

| Action | Effect |
|---|---|
| Scroll wheel | Zoom centred on viewport centre |
| `+` / `-` keys | Zoom in / out |
| `1` key | Reset zoom to fit |
| **Shift** + click drag | Pan the viewport |
| Click drag (empty space) | Pan the viewport |
| Click (component) | Select component — teal dashed ring |
| **Shift** + click (component) | Add/remove from selection |
| Click drag (selected component) | Move all selected; coordinates written to script on release |
| Move the mouse over the drawing | Thin light-orange horizontal and vertical guide lines follow the pointer. Where they meet the top and left rulers a darker orange tick (half the length of the ruler ticks) and a `-12m` or `+15m` label show the pointer's position, rounded to the nearest metre (shown as inches, for example `+14"`, when the `in` toggle is on). Guides are an overlay, never exported to PNG |
| `Escape` | Deselect all |
| `R` | Rotate selected — prompt for new θ in degrees (CCW, mathematical convention) |
| `C` | Copy selected — duplicates `place:` lines; copies become new selection |
| `Q` | Quantize selected to nearest 0.75 m grid point |
| `⊕ Anchors` button | Toggle anchor display — crosses at shape corners/centres, orientation arrow on components |

---

## Toolbar

| Button | Action |
|---|---|
| Drawing dropdown | Load any drawing from `json/drawings.json` |
| New | New blank drawing (prompts confirmation) |
| Load | Load a saved `.json` file |
| Save JSON | Save script + metadata as `.json` (same format as `json/` files) |
| Export PNG | Render full world extent at 1800px long edge to PNG |
| ⊕ Anchors | Toggle anchor/debug overlay |
| ＋ / － / 1:1 | Zoom in / out / reset |

---

## Files

| File | Description |
|---|---|
| `index.html` | Main application HTML |
| `css/cad.css` | All styles — variables, layout, editor, canvas, buttons |
| `js/cad-constants.js` | Constants, `parseHex`, `SAMPLE_SCRIPT`, `BUILTIN_COMPONENTS` |
| `js/cad-state.js` | Application state variables and DOM refs |
| `js/cad-parser.js` | `parseNumbers`, `parseScript` — all command cases |
| `js/cad-components.js` | Built-in components and `drawPlacements` |
| `js/cad-render.js` | All draw/render functions |
| `js/cad-ui.js` | `syncGutter`, `runScript`, `escapeHtml`, `fmtDate` |
| `js/cad-actions.js` | Events, zoom, selection/drag/keyboard, toolbar, PNG export, init |
| `json/drawings.json` | Index of all available drawings shown in the dropdown |
| `json/submarine.json` | Instellarms 'Shield' Submarine deck plan |
| `json/tower.json` | Station Tower Level 3 |
| `component-editor.html` | Standalone component editor — visual canvas, shape list, coord fields, @component output |

---

## JSON Drawing Format

Saved files and `json/` drawing files share the same format:

```json
{
  "id": "my-drawing",
  "title": "My Drawing",
  "description": "Optional description.",
  "created": "2026-07-23T00:00:00.000Z",
  "modified": "2026-07-23T00:00:00.000Z",
  "script": "title: My Drawing\nunits: m\n..."
}
```

---

## Version History

| Version | Date | Changes |
|---|---|---|
| v1.84 | 2026-12-26 | Halcourt apron: unwalled open-ground pad (`rect 88, -34, 136, 34, nowall`) under Pale Meridian, so the fat trader sits on paper and shows in the dark editor view, not only in exported PNGs |
| v1.83 | 2026-12-26 | Halcourt apron: berth 7, Last Honest Debt, is now drawn as a far trader (`ship_far_trader`), matching the Chapter 6 apron table |
| v1.82 | 2026-12-26 | New `ship_fat_trader` component (Type R, 44.0 x 63.25 m, from the fat-trader hull). Halcourt apron: Pale Meridian moved off berths 10 and 11 to open ground outside the dome, east of the shipyard, nose north; berths 10 and 11 now empty; world widened to x = 140; legend updated |
| v1.81 | 2026-12-26 | New `fat-trader` drawing (Ship: Fat Trader): the Core Rulebook 2022 Type R Subsidised Merchant deck plan at true scale (grid measured at 59.06 px per 1.5 m square, image placed so its squares land on the 1.5 m grid), with the main-deck hull traced, snapped to 0.25 m and mirrored about x = 25.5 into a closed 46-wall loop, 44.0 x 63.25 m |
| v1.80 | 2026-12-26 | Ships to true scale. `ship_free_trader` (21.5 x 38.0 m) and `ship_far_trader` (21.0 x 33.8 m, from the far-trader plan's grid: squares 70.86 px) rebuilt at true scale, joining `ship_scout` and `ship_cargo_shuttle`. Beowulf hull closed across the stern notch. Halcourt apron redrawn at scale 1: each ship takes its marked berth plus a neighbour, parked along the row nose east (Patient Margin 2-3, Quiet Arithmetic 4-5, Last Honest Debt 6-7, Ginger Hollow 8-9, Pale Meridian 10-11, Sedimental Value 12-13); the Halcourt lighter stays nose-in at 14. Cache-bust 224 |
| v1.79 | 2026-12-26 | `ship_scout` rebuilt at true scale (22.75 x 31.5 m) from the traced, mirrored Scout-Courier hull, replacing the old oval-and-line arrowhead. Ginger Hollow (berth 9) placed at 0.52, the same real-to-display factor as the free traders, so the two classes keep true proportions. Cache-bust 223 |
| v1.78 | 2026-12-25 | `courier` (Ship: Scout-Courier) map now carries the hull: the traced left half mirrored about the centreline x = 11.875 (aft airlock measured at 11.84), gaps closed into one 52-wall loop, all on the 0.25 m grid. Restored its `wallcolor #3d85c6`, which an earlier rescale had dropped |
| v1.77 | 2026-12-25 | `courier` (Ship: Scout-Courier) map rescaled from measurements: x 1/1.03, then x 12/11.85. Now about 33.88 x 32.91 m, plan squares about 1.48 m |
| v1.76 | 2026-12-25 | `beowulf` (Ship: Free Trader Beowulf) map scaled by 15/17.95 to true size, image and traced hull together, about the centreline so it stays symmetric; hull re-snapped to 0.25 m and the bow arc re-fitted to the new wall ends. `ship_free_trader` rebuilt from the new trace (still normalised to 22 m, so the apron is unchanged). Cache-bust 222 |
| v1.75 | 2026-12-25 | All four `Ship:` drawings now set `wallcolor #3d85c6` (added to Free Trader Beowulf and Scout-Courier) |
| v1.74 | 2026-12-25 | `courier` (Ship: Scout-Courier) map rescaled to true size: the plan's 1.5 m squares measure 32.04 px, so the image now spans 34.46 x 33.47 m (was 102.9 x 100), placed so its squares land on the 1.5 m grid; the 0-5 m scale bar reads 5.1 m, within a pixel of blur |
| v1.73 | 2026-12-25 | Reference ship drawings retitled `Ship: <name>` (Cargo Shuttle, Far Trader, Free Trader Beowulf, Scout-Courier) in both `drawings.json` and each file's `title` line, so they sort together in the drawing picker; scenario ships stay under their scenario prefix |
| v1.72 | 2026-12-25 | `cargo-shuttle` drawing rotated nose-up (plan image and traced hull together, (x, y) -> (30 - y, x)), matching the other ship maps; image renamed `img/cargo-shuttle-up.png` so browsers fetch the new file. The component was already nose-up and is unchanged |
| v1.71 | 2026-12-25 | Added `ship_cargo_shuttle` (Small Craft Catalogue p.17), traced from the deck plan by contour, snapped to 0.25 m and mirrored about the centreline, true scale 33 m x 20 m with delta wings. New `cargo-shuttle` drawing (plan image placed so its squares land on the 1.5 m grid, hull overlaid). The Halcourt lighter in berth 14 of the apron now uses it. Cache-bust 221 |
| v1.70 | 2026-12-25 | Rebuilt `ship_free_trader` from the traced Beowulf hull (wall + arc outline, mirrored symmetric about its centre axis, bow arc aligned to the 0.25 grid), replacing the old ovoid; the four free-trader berths on the Halcourt apron now use it. Saved both traced hulls into the build as drawings (`far-trader`, `beowulf`, now map + hull). Cache-bust 220 |
| v1.69 | 2026-12-25 | Arrow keys pan the view (content follows the arrow, like dragging the canvas); hold Shift for a coarser step. Cache-bust 219 |
| v1.68 | 2026-12-25 | Added a polyline **Wall** tool (`✏️ Wall`): click to drop connected wall vertices with a live rubber-band preview and per-segment lengths, right-click or Esc to finish (writes one `wall` line per segment into the script). New **Snap** button quantises clicks, default 0.5 m, cycling 0.25/0.5/1/1.5/3 m or off. Cache-bust 218 |
| v1.67 | 2026-12-24 | Closed the `ship_far_trader` hull outline into a continuous loop (bridged 6 traced gaps); centred every ship in its berth on the Halcourt apron and made the trader footprints uniform (0.9); reverted the four free-trader berths to `ship_free_trader` so the far-trader hull is used only for Sedimental Value. Cache-bust 217 |
| v1.66 | 2026-12-24 | Rebuilt `ship_far_trader` from a traced hull outline (wall + arc primitives) instead of stacked ovals, and used it for all five trader berths on the Halcourt apron (`meridian-halcourt-apron`); the scout keeps its own silhouette. Cache-bust 216 |
| v1.65 | 2026-12-24 | New `arc` command and matching component primitive: a stroked circular or elliptical arc from startDeg to endDeg (CCW, 0 = +X, 90 = +Y), with `pie` (wedge to centre) and `chord` fill modes, `nowall`, and per-shape colour. Registered in the cursor-highlight and formatter shape lists. Cache-bust 215 |
| v1.64 | 2026-12-24 | Added three top-down ship-hull silhouette components (`ship_free_trader`, `ship_far_trader`, `ship_scout`) from the new reference deck plans, and used them on the Halcourt apron (`meridian-halcourt-apron`) in place of the generic ovals: Sedimental Value as a far trader, Ginger Hollow as a scout, the rest as free traders, each nose to the taxi lane. Cache-bust 214 |
| v1.63 | 2026-12-24 | Added a 📏 Measure tool: click points to lay a polyline, right-click to finish, total shown in metres and inches (1.5 m = 1 in); Esc cancels and leaves measure mode; overlay only, nothing written to the script. Registered the three reference-map drawings (Far Trader, Free Trader Beowulf, Scout-Courier) in `drawings.json` so they appear in the dropdown (image files were already under `img/`). Cache-bust bumped to 213 |
| v1.62 | 2026-12-22 | Header title box (`.doc-title-wrap` / `#titleDisplay`) removed from the main page: the drawing dropdown, which sized itself to its longest title and squeezed the box, now fills the freed header space and truncates long titles with an ellipsis. The current drawing's title now shows in the browser tab (`Title · Starship CAD`, or `Untitled Drawing` after New). The `.doc-title-wrap` styles stay for the component editor header. Cache-bust bumped to 212 |
| v1.61 | 2026-12-22 | Scenario names added to drawing titles so each scenario groups together in the dropdown: Pi Building floors become `Operation Ashfall: Pi Building, …`; Parkside Annex and Alizarin Garage become `Are Old Friends Electric: …`; Halcourt Downport, Sedimental Value and the dropship wreck join the zones under `Meridian Concourse: …`. Changed in both drawings.json and the `.tc3` title lines; ids, file names, URL hashes and descriptions unchanged; all 40 drawings parse to the same shape counts. No code changes |
| v1.60 | 2026-12-22 | Drawing titles straightened out so the alphabetical dropdown reads in order and every drawings.json title matches its `.tc3` `title` line: Pi Building floors renamed `The Pi Building: Basement (Subfloor)` and `Floor 0 (Ground)` to `Floor 6 (Roof)` (also `pi-building-5-reduced`, which is not in the dropdown); Meridian zones renamed `Zone 1`, `Zone 2`, `Zone 3`; Meridian, Halcourt, Sedimental Value and dropship drawings take their fuller `.tc3` titles in drawings.json; `Eol10 All That Glitters: Venue`, `Instellarms 'Shield' Submarine: Deck Plan`, `Station Tower: Level 3` and `Star Bird: Upper Deck Plan` use a colon in place of the dash. Only title lines changed: ids, file names, URL hashes and descriptions are unchanged, and all 40 drawings parse to the same shape counts as before. The title also names Save and Export PNG files, so those default names follow the new titles. No code changes |
| v1.59 | 2026-12-22 | Drawing dropdown now sorts by title (case-insensitive, numbers in natural order) in `initDrawings`, whatever the order in drawings.json; drawings.json itself sorted alphabetically by title; the two Schaut drawings retitled to match the other scenarios (`Novem portus spatiales: Survey Tower, First Landing (1090)` and `Novem portus spatiales: Glasshouse Station`, in both drawings.json and the `.tc3` title lines); cache-bust bumped to 211 |
| v1.58 | 2026-12-22 | Added nine drawings for the scenario No Contact (`no-contact-motel`, `no-contact-reserve-gate`, `no-contact-ranger-tower`, `no-contact-tower-basement`, `no-contact-feed-terminal`, `no-contact-maintenance-yard`, `no-contact-orchard`, `no-contact-terrace`, `no-contact-soft-landing`, all in `tc3/`); drawings.json updated. No code changes |
| v1.57 | 2026-12-22 | Hover guides: thin light-orange horizontal and vertical lines follow the mouse across the canvas; where they meet the top and left rulers a stronger orange tick (half the ruler tick length) and a `-12m` / `+15m` coordinate label appear, rounded to the nearest unit and shown in inches when the `in` toggle is on. Drawn on a separate `#hover-canvas` overlay (`drawHoverGuides()` in `cad-render.js`), so moving the mouse does not redraw the drawing; not included in PNG export |
| v1.56 | 2026-12-22 | Added seven drawings for the scenario The Meridian Concourse: `meridian-zone1-apron`, `meridian-zone2-concourse`, `meridian-zone3-infrastructure`, `meridian-section`, `meridian-sedimental-value`, `meridian-halcourt-apron`, `meridian-dropship-locker` (all in `tc3/`); drawings.json updated. No code changes |
| v1.55 | 2026-12-22 | Added `tc3/alizarin-garage.tc3` (garage ground floor: entry ramp, drive aisle, parking and service bays, fuel store, office, paint bay, cargo lift and stairs) and `tc3/alizarin-berth-roof.tc3` (rooftop berth with the Star Bird hull footprint from `star-bird-1.tc3`) for the scenario Are Old Friends Electric; both added to `json/drawings.json` |
| v1.54 | 2026-12-22 | Removed a duplicate `⚬ Components` toolbar link in `index.html` (two identical links opened the component editor; kept the one grouped with the view toggles that opens in a new tab) |
| v1.53 | 2026-12-22 | README accuracy pass: corrected the `rect`/`oval`/`semicircle` flag docs (rects use `noleft`/`noright`/`notop`/`nobottom`, not `...wall`; only `semicircle` uses the `...wall` spelling; `oval` has none); added `hatch`, `stairs`, and `image`/`img` to the command table with their real signatures; added a full caret (`^`) modifier reference |
| v1.52 | 2026-12-21 | Added 20 built-in furniture and fixture components from the *Starship Geomorphs 2.0* symbol legend (`desk`, `bunk_beds`, `couch`, `toilet`, `sink`, `shower`, `fresher`, `low_berth`, `autodoc`, `table_round`, `pool_table`, and more); new `component-gallery` drawing; `noleft`/`noright` on `rect` now suppress the screen-left/right edge regardless of coordinate order; cache-bust bumped to v=210 |
| v1.51 | 2026-10-07 | Removed the optional colon after command names from every example: the built-in sample script, the README Quick Start, component example and command table, the in-app reference panel, and the component editor's generated output. The one pair of colon examples left in the reference panel is the note that explains colons are optional. Version history rows keep their original wording. Cache-bust bumped |
| v1.50 | 2026-10-07 | Removed the now-optional colon after command names from the 16 example drawings in `tc3/` (983 colons; colons inside label and title text kept). Output verified identical to before. `star-bird-1.tc3` left as written |
| v1.49 | 2026-10-07 | The colon after a `^` command name is now optional (`^text Bridge`, `^textcolor #690000`, `^opacity 0.4`, and so on); main commands already allowed it; reference panel and cache-bust updated |
| v1.48 | 2026-10-07 | New `polyroom` ... `endpolyroom` command: interconnected `wall:` lines define a closed shape that is filled and gridded on the world grid (even-odd fill, so inner loops become holes); errors for open loops, T-junctions and unclosed blocks; properties on a following `^` line pass to the walls; hover, anchors and PNG export handle it; `polyroom-demo.tc3` added; cache-bust bumped |
| v1.47 | 2026-10-07 | `parkside-annex-1.tc3`: added the surface apron and six-tube mail launch rack outside the cargo lock |
| v1.46 | 2026-10-07 | Added `tc3/parkside-annex-locker.tc3`, a close-up of the Level 3 vestibule and containment locker (scenario section 5.2); drawings.json updated |
| v1.45 | 2026-10-07 | Added Parkside Annex Levels 1-3 (`tc3/parkside-annex-1.tc3`, `-2`, `-3`) for the scenario Are Old Friends Electric; drawings.json updated |
| v1.44 | 2026-08-19 | Removed created/revised date display from toolbar |
| v1.43 | 2026-08-19 | Save button renamed from "Save JSON" to "Save TC3" |
| v1.42 | 2026-08-19 | Fixed `notop`/`nobottom` on rect — `notop` now correctly suppresses the highest world-Y edge, `nobottom` the lowest |
| v1.41 | 2026-08-19 | Migrated from JSON to `.tc3` plain-text script files; drawings.json updated; Save writes `.tc3`; Load accepts `.tc3` |
| v1.40 | 2026-08-19 | Structural hatch blocks copied to floors 3, 4, and 5 |
| v1.39 | 2026-08-19 | Hatch structure blocks (NW, W, SW, NE, SE, E) copied from floor 1 to floor 2 |
| v1.38 | 2026-08-19 | Pi Building floors 1-5 standardised to floor rect -45,-18,45,18 and world -50,-20,50,20; elevators unchanged |
| v1.37 | 2026-08-19 | `in` toolbar button toggles ruler and HUD between metres and inches (1.5m = 1in); button shows current unit |
| v1.36 | 2026-08-19 | drawings.json updated with Pi Building floors 0-5; all pi-building json files added |
| v1.35 | 2026-08-19 | Cache-busting `?v=1.35` on all script tags; confirmed `^wallwidth:` and `^opacity:` work correctly on walls via parser test |
| v1.34 | 2026-08-19 | `drawWall` minimum lineWidth uses `0.5/dpr` to properly respect DPI scaling |
| v1.33 | 2026-08-10 | Wall minimum lineWidth lowered to 0.1px so `^wallwidth:` thin values render closer to true width |
| v1.32 | 2026-08-10 | `wall:` now honours `^opacity:`; minimum line width lowered to 0.3px |
| v1.31 | 2026-08-10 | Fixed `^wallwidth:` not working on `wall:` — was reading wrong field and clamping to 2.5px minimum |
| v1.30 | 2026-08-10 | `hatch:` now honours `^wallwidth:` for the outer frame thickness |
| v1.29 | 2026-07-28 | `door:` now honours `^opacity:` — applies globalAlpha to entire door rendering including wall line, panel, and padlock |
| v1.28 | 2026-07-28 | venue.json updated; hatch-demo.json added to drawings — demonstrates 45/-45° hatch, crosshatch, restricted zones, partitions |
| v1.27 | 2026-07-28 | PNG export honours Staff toggle — staff corridors hidden in export when toggle is off |
| v1.26 | 2026-07-28 | venue.json updated; anchor points for rotated labels now show rotated bounding box |
| v1.25 | 2026-07-28 | venue.json updated from upload |
| v1.24 | 2026-07-27 | `^text:` and `^text2:` labels inherit `staffOnly` from parent shape — hidden with room when Staff toggle is off |
| v1.23 | 2026-07-27 | `^icon: eye` on a door marks it staffOnly without drawing the eye symbol — door hidden/shown by Staff toggle |
| v1.22 | 2026-07-27 | Padlock rotates CCW (-90°) for vertical doors so shackle faces left |
| v1.21 | 2026-07-27 | `^text2:` now renders smaller than `^text:` — 1m tall box vs 2m, 0.28 font multiplier vs 0.35 |
| v1.20 | 2026-07-27 | `👁 Staff` toolbar toggle — hides all `^icon: eye` shapes (security/staff corridors) and their labels for a guest-view export; button highlights when staff view is hidden |
| v1.19 | 2026-07-27 | `^opacity:` now applies to wall outline as well as fill — whole shape fades together |
| v1.18 | 2026-07-27 | venue.json — all `^bg:` background colours removed |
| v1.17 | 2026-07-27 | venue.json updated from upload; east security corridor confirmed present; duplicate door removed |
| v1.16 | 2026-07-27 | world updated to -60,-40,60,45; removed duplicate door in security corridor; fixed corridor 3 and lift corridor labels |
| v1.15 | 2026-07-27 | Export PNG resolution selector — dropdown next to Export PNG button: 10/15/30/50/100/150 px/m; large export confirmation dialog |
| v1.14 | 2026-07-27 | venue.json updated — security corridors, east staff corridor, guest corridor, additional locked doors |
| v1.13 | 2026-07-27 | `noleft` `noright` `notop` `nobottom` flags on `rect:` suppress individual sides |
| v1.12 | 2026-07-27 | `^text2:` inherits `textRotation` from the preceding `^text:` label so both lines rotate together |
| v1.11 | 2026-07-27 | Anchor-mode click-to-select now picks smallest enclosing shape by area — thin corridors beat large ballroom |
| v1.10 | 2026-07-27 | venue.json — security corridor added: north corridor (runway→east wall) + east corridor (east wall→VR alcove) with locked doors into runway, ballroom, and VR alcove |
| v1.09 | 2026-07-27 | venue.json colour scheme changed to naval blue/aqua — wallcolor #1e4a6e, fills from #4a8fa8 (primary) through #6db4c8 (secondary) #a8d8e8 (tertiary) to #d4eef5 (lightest) |
| v1.08 | 2026-07-27 | venue.json updated — arches, pods, lifts, observation terraces, staff corridors, security hub; fixed `^rotatetext` typo |
| v1.07 | 2026-07-27 | Click on shape in Anchor mode jumps editor caret to that shape's line and scrolls it into view |
| v1.06 | 2026-07-27 | `^wallcolor: #hex` per-shape outline colour override |
| v1.05 | 2026-07-27 | `^text2: text` secondary label below main label at smaller size; `^icon: name` draws eye/camera/restricted/star/warning symbol centred on shape |
| v1.04 | 2026-07-27 | Fixed `^wallwidth:` not working — `Math.max(2, ...)` was clamping all outlines to 2px minimum; lowered to 0.5px so thin values like 0.05 take effect |
| v1.03 | 2026-07-27 | Padlock symbol rotates 90° automatically for vertical locked doors |
| v1.02 | 2026-07-27 | Auto-rotate label text for vertical doors and walls — no need for `^rotate-text: 90` when the shape is taller than wide; explicit `^rotate-text:` still overrides |
| v1.01 | 2026-07-27 | Fixed `lw is not defined` crash in `drawDoor` padlock rendering |
| v1.00 | 2026-07-27 | Fixed labels not showing — `drawLabel` was bailing on small screen pixel sizes; now checks world units instead; fontSize minimum lowered to 2px |
| v0.99 | 2026-07-27 | Fixed missing labels — `^nowall` was unknown causing a parse error; added `^nowall` as a valid `^` modifier; also added `^nowall` to reference |
| v0.98 | 2026-07-27 | venue.json updated from uploaded file |
| v0.97 | 2026-07-27 | `^locked` attribute on `door:` draws a padlock symbol at the door midpoint |
| v0.96 | 2026-07-27 | `door:` now supports `^text:`, `^textoffset:`, `^rotate-text:` etc; `^text:` uses longer dimension for label width on thin shapes (doors/walls); `hatch` and `stairs` added to ^ and cursor-highlight shape lists |
| v0.95 | 2026-07-27 | `^textoffset: dx, dy` shifts label centre in world units before `^rotate-text:` rotation |
| v0.94 | 2026-07-27 | `hatch: x1,y1,x2,y2,angle,spacing` — diagonal line fill for solid walls/structural zones; angle in degrees, spacing in world units |
| v0.93 | 2026-07-27 | venue.json merged — uploaded layout (stairs, doors, curtain, chat rooms, catering) combined with purple colour scheme |
| v0.92 | 2026-07-27 | venue.json purple colour scheme applied — wallcolor #5c3d7a, fills from #7b5a9e (feature) through #a88cc4 (ballroom) #cdb8e0 (secondary) to #e8dcf5 (tertiary) |
| v0.91 | 2026-07-27 | `nowall` flag on `stairs:` suppresses the outer frame while keeping tread lines and gradient |
| v0.90 | 2026-07-27 | Stair tread lines made much thinner — fixed scale-relative width capped at 1.2px so inner lines are clearly distinct from the outer frame |
| v0.89 | 2026-07-27 | venue.json updated from uploaded file |
| v0.88 | 2026-07-27 | Stair tread count now uses standard 0.19m riser height per building code — z=1m→6 treads, z=3m→16 treads, z=5m→27 treads |
| v0.87 | 2026-07-27 | `^bg: #hex` replaces `^#hex`; `^textcolor: #hex` is a new separate command replacing trailing `#hex` on `^text:`; venue.json converted |
| v0.86 | 2026-07-27 | `^text: text` replaces bare `^ text` — all `^` commands now use `^command:` syntax; reference panel updated; venue.json converted |
| v0.85 | 2026-07-27 | venue.json updated from uploaded file |
| v0.84 | 2026-07-27 | `^opacity: 0..1` sets fill transparency on previous shape; outline stays fully opaque; 0=transparent fill, 1=solid |
| v0.83 | 2026-07-27 | Stairs gradient fill — linear gradient from soft blue-tint at low end to near-white at high end, conveying elevation change visually |
| v0.82 | 2026-07-27 | `stairs` renderer rewritten — finds low/high edges by actual Z values on all 4 edges, correctly handles east-west/any-orientation stairs, smarter endpoint pairing avoids crossed tread lines |
| v0.81 | 2026-07-27 | Cursor highlight tightened — only fires on shape lines or `^` modifier lines directly attached to a shape; no longer grabs nearby shapes through loose line-number tolerance |
| v0.80 | 2026-07-27 | venue.json merged — Cocktail Alcove, West Arch, West Corridor, repositioned lounges/chats from v2 layout merged with colour treatments (red Morph/Security, grey kitchen/corridors) from v1 |
| v0.79 | 2026-07-27 | Editor cursor highlight — amber dashed outline drawn around the shape on the cursor line; updates on click/keyup; ±3 line tolerance catches `^` modifier lines |
| v0.78 | 2026-07-27 | `stairs: x1,y1,z1, x2,y2,z2, x3,y3,z3, x4,y4,z4 [, treadDepth]` — stair block with tread lines auto-derived from Z difference, direction arrow at low end; works at any angle |
| v0.77 | 2026-07-27 | Auto-format extended — blank line inserted between consecutive shape commands (rect, oval, wall, etc.) so each object gets visual separation in the editor |
| v0.76 | 2026-07-27 | `^elev: meters` — elevation tinting; higher = lighter blue-white fill, lower = darker; relative across all elevated shapes; elevation shown in hover info bar |
| v0.75 | 2026-07-27 | Auto-format on render — exactly one blank line inserted before `# ──` section comments; consecutive blank lines collapsed to one; cursor position preserved |
| v0.74 | 2026-07-27 | `^wallwidth: value` overrides global wall thickness for the previous shape only |
| v0.73 | 2026-07-27 | `^rotate-text: angleDeg` — rotates the most recent label's text around its own centre without moving the box; useful for vertical corridor labels |
| v0.72 | 2026-07-27 | venue.json updated — VR Pod Alcove resized, lounge colours added (`^#d9daea`), runway colour updated |
| v0.71 | 2026-07-27 | `^translate: dx, dy` and `^rotate: angleDeg [, cx, cy]` replace standalone commands; `^` handler skips labels when finding previous shape |
| v0.70 | 2026-07-27 | Removed venue title labels from venue.json |
| v0.69 | 2026-07-27 | `⬡ Components` link in toolbar opens `component-editor.html` |
| v0.68 | 2026-07-27 | `rotate: angleDeg [, cx, cy]` rotates previous shape bbox around its centre or given point; `translate: dx, dy` shifts previous shape; venue.json updated with `^#hex` background colours |
| v0.67 | 2026-07-27 | `^text #hex` — optional trailing hex on `^` label lines sets text colour (e.g. `^ Main Ballroom #ffffff` for white on dark background) |
| v0.66 | 2026-07-27 | `^#hex` sets background fill colour on previous shape; `^img: url` sets background image — both drawn under the grid, clipped to shape outline |
| v0.65 | 2026-07-27 | Info bar moved to fixed upper-right corner of canvas frame so coordinate HUD never grows or shifts; separate `#infoBar` element with its own CSS |
| v0.64 | 2026-07-27 | HUD info bar — selected component shows name and scaled width × height; hovering over a rect/oval/semicircle shows its dimensions; multi-select shows count |
| v0.63 | 2026-07-27 | Untitled document numbering via localStorage — each New increments to next unclaimed name: `Untitled Drawing`, `Untitled Drawing (1)`, `Untitled Drawing (2)`, etc. |
| v0.62 | 2026-07-27 | App starts with blank untitled document; dropdown shows "— Open drawing… —" placeholder with nothing selected; New button clears hash and resets dropdown; `SAMPLE_SCRIPT` is now a true blank |
| v0.61 | 2026-07-27 | URL hash routing — switching drawings updates `#id` in URL; reload/F5 restores the last viewed drawing; `index.html#venue` etc. are bookmarkable |
| v0.60 | 2026-07-27 | `^text` auto-label command — centres a 2m-tall label on the previous shape, no coordinates needed; venue.json rebuilt using `^` labels with no dimension text |
| v0.59 | 2026-07-23 | HUD coordinate display hidden entirely when mouse leaves canvas; shown on entry; hidden on load |
| v0.58 | 2026-07-23 | `image: x1, y1, x2, y2, url` command — loads image from URL or relative path, draws scaled to rect; loading/error placeholders; drawn below structures so walls/labels overlay it; `img:` alias |
| v0.57 | 2026-07-23 | World border — thin teal hairline rect drawn at exact world extents, on top of all shapes; also included in PNG export |
| v0.56 | 2026-07-23 | `component-editor.html` — separate visual component editor with canvas preview, shape list, coordinate fields, nowall toggle, add/delete shapes, copy `@component` output to clipboard |
| v0.55 | 2026-07-23 | Bed placement set to 0° (head faces right) |
| v0.54 | 2026-07-23 | `line:` command inside `@component` blocks — detail line using `componentthickness` with round caps; distinct from `wall:` (structural, square caps, `wallwidth`); bed mid-rail updated to use `line:` |
| v0.53 | 2026-07-23 | `bed` built-in component — outer frame, sleeping field, mid rail, foot section, pillow oval; 0.9 m × 2.0 m, head faces +Y at angle=0 |
| v0.52 | 2026-07-23 | Univers font loaded from cdnfonts.com CDN (`font-weight: 300`); `LABEL_FONT` updated to `'Univers', sans-serif` |
| v0.51 | 2026-07-23 | Chair positions updated to `(-14.25, ±2.25)` |
| v0.50 | 2026-07-23 | `submarine.json` set to definitive Instellarms 'Shield' script with centred geometry and Stern label at `18, -1, 22, 1` |
| v0.49 | 2026-07-23 | Submarine geometry re-centred to (0,0) by shifting all X coords +5.25 m |
| v0.48 | 2026-07-23 | Save JSON now writes unified drawing format (`id`, `title`, `description`, `script`) matching `json/` files; Load accepts both formats |
| v0.47 | 2026-07-23 | `json/drawings.json` index + `json/submarine.json` + `json/tower.json`; toolbar dropdown loads drawings; async init fetches index on startup |
| v0.46 | 2026-07-23 | `SAMPLE_SCRIPT` replaced with blank drawing default; full submarine script moved to `json/submarine.json` |
| v0.45 | 2026-07-23 | Ruler `niceStep` rewritten to prefer human-readable steps (5, 10, 15, 20…) with penalty against non-multiples of 5 |
| v0.44 | 2026-07-23 | JS split into 7 files under `js/`: `cad-constants`, `cad-state`, `cad-parser`, `cad-components`, `cad-render`, `cad-ui`, `cad-actions`; outer IIFE removed |
| v0.43 | 2026-07-23 | CSS moved to `css/cad.css`; `index.html` (renamed from `starship-cad.html`) references it via `<link>` |
| v0.42 | 2026-07-23 | `Ctrl+R` / `Cmd+R` no longer intercepted — browser reload works normally |
| v0.41 | 2026-07-23 | `Q` key — quantize selected components to nearest 0.75 m grid point (half a 1.5 m grid square) on both axes |
| v0.40 | 2026-07-23 | CSS extracted to `css/cad.css`; HTML references it via `<link rel="stylesheet" href="css/cad.css">` |
| v0.39 | 2026-07-23 | Fixed `R` key not working — replaced fragile optional-group regex in `syncPlacementAngle` with simple canonical rewrite |
| v0.38 | 2026-07-23 | Fixed `draggingPlacement is not defined` error — stale reference in mousemove replaced with `dragState` |
| v0.37 | 2026-07-23 | `Escape` key — deselects all components |
| v0.36 | 2026-07-23 | `C` key — copy selected components; new `place:` lines inserted after originals; copies become new selection |
| v0.35 | 2026-07-23 | `R` key — prompt to set new angle θ (degrees, CCW from +X); updates all selected; prompt clarifies mathematical delta theta convention |
| v0.34 | 2026-07-23 | Multi-drag — dragging a selected component moves all selected together; offsets preserved per component |
| v0.33 | 2026-07-23 | Selection system — `selectedIndices` Set; click selects, Shift+click multi-selects, click empty deselects; teal dashed ring on selected components |
| v0.32 | 2026-07-23 | `featurethickness:` wired into `drawDoor` as panel outline stroke; `DEFAULT_FEATURE_THICKNESS = 0.1` |
| v0.31 | 2026-07-23 | `wallcolor:` added to default submarine script; `door:` repositioned to bulkhead wall |
| v0.30 | 2026-07-23 | Default drawing set to submarine deck plan demonstrating semicircle, nowall, noflatwall, door, labels, and chair components |
| v0.29 | 2026-07-23 | Geomorph extraction — 427 individual tile PNGs split from 214 source sheets; symbol library with 63 named symbols |
| v0.28 | 2026-07-23 | Component drag — click near component centre to grab and drag; Shift+drag pans; coordinates written back to script on release |
| v0.27 | 2026-07-23 | Component orientation arrow — dashed arrow from centre showing local 0° direction in anchors mode |
| v0.26 | 2026-07-23 | Component anchor overlay — crosshair + circle at placement origin when anchors mode on; highlights on hover |
| v0.25 | 2026-07-23 | `componentthickness:` command — separate line width for component shapes (default 0.03 m) |
| v0.24 | 2026-07-23 | `chair_rect` built-in component (seat, backrest, two armrests) defined in script as `@component` block |
| v0.23 | 2026-07-23 | `@component … @end` block syntax and `place:` command — local coordinate components with position, scale, rotation |
| v0.22 | 2026-07-23 | Export PNG fixed — renders to offscreen canvas at full world extent (1800px long edge), white background, independent of browser window size or zoom/pan |
| v0.21 | 2026-07-23 | `featurethickness:` command controls door panel outline stroke (default 0.1 m) |
| v0.20 | 2026-07-23 | `door:` command — sliding door symbol: wall line + hollow panel rect inset 0.3 m from ends, works at any angle |
| v0.19 | 2026-07-23 | Label hover highlight — dashed red box + text colour change when mouse enters label bounding box |
| v0.18 | 2026-07-23 | `wallcolor:` command — sets global wall/outline/label colour; per-shape `#hex` override on rect/oval/semicircle/wall |
| v0.17 | 2026-07-23 | Canvas cursor set to crosshair; switches to grabbing hand while panning |
| v0.16 | 2026-07-23 | Canvas frame decorations — corner brackets, midpoint edge ticks, centre crosshair |
| v0.15 | 2026-07-23 | Scroll wheel zoom fixed — keeps viewport centre stable, scales panX/panY proportionally |
| v0.14 | 2026-07-23 | Click-drag pan; zoom/pan reset on New and Load |
| v0.13 | 2026-07-23 | Zoom: `+`/`-`/`1` keys, ＋/－/1:1 toolbar buttons, scroll wheel zoom centred on viewport centre |
| v0.12 | 2026-07-23 | `noflatwall`, `noleftwall`, `norightwall`, `notopwall`, `nobottomwall` flags on semicircle |
| v0.11 | 2026-07-23 | `semicircle:` command with `left/right/top/bottom` direction; fill, grid clip, and per-edge wall suppression flags |
| v0.10 | 2026-07-23 | Anchor hover highlight — nearest anchor brightens and grows when mouse is within 18px |
| v0.09 | 2026-07-23 | `⊕ Anchors` toggle button — red plus marks at corners, centres, and midpoints of all shapes |
| v0.08 | 2026-07-23 | Removed `labelsize:` command — box height is the only size control |
| v0.07 | 2026-07-23 | Label font size driven purely by box height in world units for consistent sizing |
| v0.06 | 2026-07-23 | Label font set to `"Univers Normal"` only |
| v0.05 | 2026-07-23 | `label:` / `text:` command — uppercase, centred in box, box height controls font size |
| v0.04 | 2026-07-23 | Wall endpoints use square linecap — stop at exact coordinates, miter at shared corners |
| v0.03 | 2026-07-23 | Removed decorative dot texture from canvas background |
| v0.02 | 2026-07-23 | Ruler ticks now snap to grid multiples so numbers align with actual grid lines |
| v0.01 | 2026-07-23 | Initial build — world coordinates, units, grid, rect, oval, wall commands; live text console with gutter; HUD cursor coords; dark UI with teal accent |

---

## Geomorph Symbol Library

63 symbols extracted from *Starship Geomorphs 2.0* (Pearce Design Studio, LLC, CC BY-NC 4.0):

**Furniture & Staterooms** — bed, bed w/storage, bunk beds, steerage triple bunk, desks, couch, chairs, mini-stateroom B/D
**Bathroom / Fresher** — combo toilet/sink/shower, toilet, sinks, showers
**Shipboard Equipment** — lockers, weapons locker, holotable, control panels, workstation, window/security glass, repair bench
**Medical** — medical bed, autodoc, privacy screen, restraint bed, low berth
**Lounge / Commons** — round/rect tables+chairs, mess hall table, gaming table, small galley
**Plants & Landscape** — bushes/trees, stone path, bench, boulders, fountain, landscape area
**Engineering** — machinery/drives, batteries, computers, engineering section
**Circulation** — elevator, stairs down, stairwell
**Airlocks & Doors** — A/L airlock, iris valve (wall/up/down/both), hatch (wall/up/down/both), sliding door
**Weapons & Sensors** — missile launch tube, probe launch tube, manned turret
**Cargo** — 10×20, 10×10, 5×5, small cargo, special climate cargo

---

*Starship Geomorphs 2.0 © 2020 Pearce Design Studio, LLC — CC BY-NC 4.0*
