# Sinolog

Landing page for Sinolog magazine: a full-window video with Turkish and Chinese tiles appearing and disappearing on top.

Live: https://effieteffie.github.io/sinolog/ (trace version: https://effieteffie.github.io/sinolog/trace.html)

## How to open it

There are two versions of the page. Double-click one and it opens in your browser:

- `index.html`: tiles appear and disappear on their own
- `trace.html`: nothing is visible until you move the mouse. The tiles show up as a trace behind it

Both pages use the same `sketch.js`. The only difference is the mode they start in.

## The files

- `index.html` and `trace.html`: the 3 layers of the page (video, tiles, logo)
- `style.css`: how the layers are stacked, and the fonts
- `sketch.js`: the tiles (p5.js). The settings are at the top
- `assets/background.mp4`: the video, made smaller for the web (no sound)
- `assets/poster.jpg`: a still image shown while the video loads

## The panel

Press `P` to show or hide the panel (it is hidden when the page opens). It has sliders to try out colors, tile size, and how the tiles appear and disappear.

A "look" is a saved set of values. Keys `1` and `2` switch between the two looks in use right now: `soft` and `light`. `R` turns the tiles black (press again to undo). More looks (noise, stripes, flow, scatter...) are kept in `loadLook` in `sketch.js`, but are not on a key at the moment.

The panel forgets everything when you refresh. To keep values you like, type them into that look in the `loadLook` function near the top of `sketch.js`.
