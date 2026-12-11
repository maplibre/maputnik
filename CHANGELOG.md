## main

### ✨ Features and improvements
- Keep the last loaded style URL in the Open dialog, so a style edited elsewhere can be reloaded with one click.
- Edit generated or promoted feature IDs for GeoJSON sources and promoted feature IDs for vector sources.
- Add Polish to the language selector
- Preview sprites in all sprite-backed dropdowns, including icon-image and pattern properties, with searchable names and keyboard selection
- Replace Cypress with Playwright for end-to-end tests and Vitest browser mode (Playwright provider) for component tests; drop the `@shellygo/cypress-test-utils` helper in favour of a `MaputnikDriver` page object
- Upgrade to MapLibre GL JS 6 and Vite 8, and update the remaining dependencies
- Remove the RTL text plugin, since MapLibre GL JS now renders right-to-left text natively
- Exported HTML now loads MapLibre GL JS as an ES module, since v6 no longer ships a UMD bundle
- Add `font-faces`, `sky`, `roll` and `centerAltitude` to the style settings modal
- The sidebar can now be resized, both as a whole and in the split between the layer list and the layer editor
- Allow viewing and changing the map's max zoom in the debug modal
- Edit `text-variable-anchor-offset` as a list of anchors, each with an x and y offset; it previously showed no input
- Set the min and max zoom of a PMTiles source, for example to overzoom past the last zoom level in the file
- Change a layer's type from the layer editor; properties the new type doesn't support are removed
- Add a "Line metrics" checkbox to GeoJSON sources, which `line-gradient` needs to render
- Add a "Use current map view" button to the style settings modal that fills center, zoom, bearing and pitch from the map
- Build the layer options menu with `downshift` instead of `react-aria-menubutton`; the menu now closes after an action, and "Move layer up" and "Move layer down" are now disabled for the first and last layer
- The debug modal is now called "Maplibre Settings" and is accessible from a responsive toolbar overflow menu next to the Maputnik logo that moves lower-priority buttons into the top bar as screen width increases
- Layer names in the layer list use the full width of the list, so widening it shows more of a long name, and show the full name on hover
- _...Add new stuff here..._

### 🐞 Bug fixes
- List the fonts in `text-font` for a glyph URL without a file extension, such as `/font/{fontstack}/{range}`, by reading `/font.json`.
- Write a hex color from the color picker when the color is fully opaque, so setting alpha back to 1 returns to hex instead of `rgba(…, 1)`.
- Connect Maputnik Desktop's editor to the host it was opened from instead of `localhost`, so `--watch` and saving work when the desktop server runs on another machine.
- Keep the color picker within the viewport when opening it near an edge, scrolling, or resizing.
- Open the color picker when clicking a color field's swatch, not only its text input.
- Apply layer renames when pressing Enter or leaving the ID field to avoid validating and saving the style on every keystroke.
- Add distinct screen reader labels for the anchor, X offset, and Y offset in each variable anchor offset row.
- Open `icon-padding` expressions in the expression editor so they can be viewed and edited.
- Fix `icon-padding` showing four inputs and only saving once all four were filled; it now uses the same add/remove list as other number arrays, up to four values
- Make small sprites easier to recognize in the sprite picker with fixed-size previews and high-resolution sprite assets
- Prevent a crash when converting a function to an expression
- Prevent a crash when deleting either stop from a function with two stops
- Preserve expanded layer groups when deleting layers, including the first layer of a group
- The map's data listener now fires on tile loads again, so source and vector layer field autocompletion is populated
- The `maputnik` desktop binary now opens the default browser automatically on startup (opt out with `--no-browser`)
- Keyboard shortcuts now keep working while the map has focus, instead of going dead until the map is blurred
- The map no longer stays blank on load until it is moved, when the style loads before the map is ready
- The debug modal now shows the MapLibre options for any renderer other than OpenLayers (e.g. `mbgljs`)
- Checkboxes for properties that default to `true` (e.g. `fill-antialias`, `text-keep-upright`) are now shown checked when the property is unset
- Global state values are now saved as JSON (numbers, booleans, arrays, objects) instead of always as strings
- Translate the variable anchor offset row labels, the feature ID fields and the "Use current map view" button in every language, and add a unit test that fails when a translation is missing
- _...Add new stuff here..._

## 3.1.0

### ✨ Features and improvements
- Added translation to "Links" in debug modal
- Add support for hillshade's color arrays and relief-color elevation expression
- Change layers icons to make them a bit more distinct
- Remove `@mdi` packages in favor of `react-icons`
- Add ability to control the projection of the map - either globe or mercator
- Add markdown support for doc related to the style-spec fields
- Added global state modal to allow editing the global state
- Added color highlight for problematic properties
- Upgraded codemirror from version 5 to version 6
- Add code editor to allow editing the entire style
- Add support for sprite object in setting modal
- Set the correct map view when opening a new style on an empty map
- Allow root-relative urls in the stylefile

### 🐞 Bug fixes

- Improved the local style open modal and local file upload.
- Fixed the Expression editor (for long expressions) being able to be float under other components further down
- Fixed an issue when clicking on a popup and then clicking on the map again
- Fix modal close button position
- Fixed an issue with the generation of translations
- Fix missing spec info when clicking next to a property
- Fix Firefox open file that stopped working due to react upgrade
- Fix issue with missing bottom error panel
- Fixed headers in left panes (Layers list and Layer editor) to remain visible when scrolling
- Fix error when using a source from localhost
- Fix an issue with scrolling when using the code editor

## 3.0.0

### ✨ Features and improvements
- Fix radio/delete filter buttons styling regression
- Add german translation
- Use same version number for web and desktop versions
- Add scheme type options for vector/raster tile
- Add `tileSize` field for raster and raster-dem tile sources
- Update Protomaps Light gallery style to v4
- Add support to edit local files on the file system if supported by the browser
- Upgrade to MapLibre LG JS v5
- Upgrade Vite 6 and Cypress 14 ([#970](https://github.com/maplibre/maputnik/pull/970))
- Upgrade OpenLayers from v6 to v10
- When loading a style into localStorage that causes a QuotaExceededError, purge localStorage and retry
- Remove react-autobind dependency
- Remove usage of legacy `childContextTypes` API
- Refactor Field components to use arrow function syntax
- Replace react-autocomplete with Downshift in the autocomplete component
- Add LocationIQ as supported map provider with access token field and gallery style
- Use maputnik go binary for the docker image to allow file watching
- Revmove support for `debug` and `localport` url parameters
- Replace react-sortable-hoc with dnd-kit to avoid react console warnings and also use a maintained library

### 🐞 Bug fixes

- Fix incorrect handing of network error response (#944)
- Show an error when adding a layer with a duplicate ID
- Replace deprecated `ReactDOM.render` usage with `createRoot` and drop the
  `DOMNodeRemoved` cleanup hack

## 2.1.1

### ✨ Features and improvements

- Add GitHub workflows for releasing new versions
- Update desktop build to pull from this repo (#922)

## 2.0.0

- Update MapLibre to version 4 (#872)
- Start continuous deployment of maputnik website

## 1.7.0

- See release notes at https://maputnik.github.io/blog/2020/04/23/release-v1.7.0
