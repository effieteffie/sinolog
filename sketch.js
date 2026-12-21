// SINOLOG — landing page tiles (p5.js version 2)
// A grid of tiles sits on top of the background video.
// The tiles are ONE color. Everything else is see-through, so the video shows.
// Tiles appear and disappear: at random, in drifting patches (Perlin noise),
// or only where the mouse has just been (a trace).
// Two pages use this file: index.html and trace.html.
//
// Parts of this file:
//   1. settings
//   2. setup: build the grid and take a "photo" of every tile
//   3. draw: show and hide the tiles (and the trace)
//   4. THE PANEL: sliders to try things out
//   5. THE TILES
//   6. HELPERS

// =====================================================================
// 1. SETTINGS
// These are the STARTING values. The panel on the page changes them while
// the page is open. When you find values you like in the panel, type them
// in here to keep them (the panel forgets everything when you refresh).
// =====================================================================

let INK = "#cfcfcf"; // the one color of the tiles
let TEXT_COLOR = "#f5f1e8"; // the color of the words
let BOX_COLS = 13; // the space for the words is this many text lines wide...
let BOX_ROWS = 7; // ...and this many text lines tall
// the text. these stay the same when you switch looks.
// sizes are in "em": 1 = the size of one line of text (one line is TEXT_SIZE tiles tall)
let LOGO_SIZE = 1.5; // how big the logo is
let MIRAS_SIZE = 0.7; // how big "miras" is
let MIRAS_FONT = "logic-monospace"; // the font of "miras" (see FONTS below)
let NOTE_SIZE = 0.32; // how big the newsletter line is
let NOTE_GAP = 0.5; // the empty space above the newsletter line, in lines
let NOTE_LEADING = 1.2; // the space between its two lines: 1 = tight, 2 = wide
let NOTE_FONT = "adriane"; // the font of the newsletter line
// the fonts from the Adobe kit (the typekit link in index.html)
let FONTS = ["adriane", "logic-monospace", "logic-monoscript", "neue-haas-unica", "firdevs"];

let SHOW_PANEL = false; // show the panel with the sliders. the P key shows and hides it

// The page starts with a LOOK (see "THE LOOKS" below). Every look picks a mode:
// "random" = single tiles blink
// "noise"  = tiles come and go in patches
// "trace"  = nothing is visible until the mouse passes over it
// "scatter" = single tiles, spread apart, fade in and out one by one
// PAGE_MODE comes from the page: index.html says "soft", trace.html says "trace"
let LOOK = PAGE_MODE; // the look in use, for example "soft" or "light" (all looks: see loadLook)
let MODE = "noise"; // the mode in use. loadLook() sets it
let LOOK_LIST = ["soft", "light"]; // the looks you can pick in the panel. key 1 = soft, key 2 = light

// ---- what every setting means ----
// The numbers on these lines are only the fallback (the "random" mode uses them).
// "noise" and "trace" each have their own LOOK further down, which replaces them.

// Sizes are NOT in pixels. They are counted in tiles, and the tiles are a share
// of the window. That way the page looks the same on a laptop and on a big screen.
let COLUMNS = 32; // how many tiles fit across the window
let MIN_TILE = 20; // ...but a tile is never smaller than this many pixels (for phones)
let TEXT_SIZE = 1.5; // how tall one line of text is, counted in tiles
let PATTERN = "lines"; // "checkerboard", "lines", "solid" or "mixed"

let SHOWN = 0.6; // how much of the grid is visible (0 = nothing, 1 = everything)
let HOVER_SIZE = 1.5; // tiles closer to the mouse than this disappear (0 = off, not used in trace mode)
let HOLE_TIME = 400; // milliseconds the mouse hole stays open after the mouse moved on (0 = no trail)
let HOLE_FADE = false; // true = the tiles fade back in, false = they pop back at once

// only used in "random" mode
let CHANGE_EVERY = 250; // milliseconds between changes
let CHANGE_PART = 0.04; // how many tiles are picked each time (0.04 = 4% of them)

// only used in "noise" mode
let NOISE_PATCH = 10; // about how many tiles wide one patch is
let NOISE_SPEED = 0.1; // how fast the patches drift (0 = frozen)
let NOISE_DETAIL = 4; // how ragged the patches are: 1 = smooth blobs, 8 = rough and busy
let NOISE_STRETCH = 1; // 1 = round patches, more = wide stripes, less = tall stripes
let NOISE_WIND = 0; // the patches flow sideways: minus = to the left, plus = to the right
let NOISE_GRAIN = 0; // 0 = clean edges, more = speckled, sandy edges
let NOISE_OUTLINE = 0; // 0 = filled patches, more = only a band along the edges of the patches
let NOISE_INVERT = false; // true = patches become holes, and holes become patches
let NOISE_ZONES = false; // true = whole areas share one tile design

// only used in "trace" mode
let TRACE_SIZE = 2.5; // how wide the trace is: tiles closer to the mouse than this light up
let TRACE_TIME = 1500; // milliseconds a tile stays visible after the mouse touched it
let TRACE_DENSITY = 1; // 1 = every touched tile lights up, 0.5 = only about half of them
let TRACE_FADE = true; // true = tiles fade out slowly, false = they switch off at once
let TRACE_SHUFFLE = false; // true = a tile gets a new design every time it lights up again

let NOISE_SOFT = 0; // 0 = tiles pop in and out, more = they fade in and out at the edges of the patches

// only used in "scatter" mode
let SCATTER_COUNT = 16; // about how many tiles are on screen at the same time
let SCATTER_GAP = 4; // two tiles are never closer than this many tiles
let SCATTER_LIFE = 5000; // milliseconds one tile lives, from fading in to gone
let SCATTER_FADE = 1500; // milliseconds it takes to fade in (and again to fade out)

let VIDEO_DARK = 0; // 0 = the video as it is, 0.4 = 40% darker
let OPACITY = 0.8; // 1 = solid tiles, 0 = invisible tiles
let BLEND = "overlay"; // how the tiles mix with the video: "normal", "difference", "overlay"...
let TEXT_BLEND = "normal"; // how the logo and the words mix with what is behind them

// ---------------------------------------------------------------------
// THE LOOKS
// A "look" is a set of starting values, with a name. It is loaded when the
// page opens, and again every time you pick it in the panel (or press its number key).
// To make a new look: copy one block and give it a new name. Then add the name
// to the "look" list in makePanel(), and a number key in keyPressed() if you like.
//
// To keep values you found with the sliders: type them in here.
// You can add any setting from above to a look (for example INK = "#ff0000";
// to give one look its own color).
// ---------------------------------------------------------------------
function loadLook(look) {
  // KEY 1: like "light", but the tiles are solid and mix with the video
  // in soft-light, and the video is a bit darker
  if (look == "soft") {
    MODE = "noise";
    INK = "#e8e4dc";
    TEXT_COLOR = "#ffffff";
    COLUMNS = 32;
    MIN_TILE = 20;
    TEXT_SIZE = 1;
    PATTERN = "lines";
    SHOWN = 0.35;
    HOVER_SIZE = 1;
    HOLE_TIME = 250;
    HOLE_FADE = false;
    NOISE_PATCH = 4;
    NOISE_SPEED = 0.05;
    NOISE_DETAIL = 4;
    NOISE_STRETCH = 3.7;
    NOISE_WIND = 0.15;
    NOISE_GRAIN = 0;
    NOISE_OUTLINE = 0;
    NOISE_INVERT = false;
    NOISE_ZONES = false;
    NOISE_SOFT = 0.06;
    VIDEO_DARK = 0.5;
    OPACITY = 1;
    BLEND = "soft-light";
  }

  // KEY 2: the "light" look, further down

  // ---- the looks below are not on a key right now, kept for later ----
  // (to use one again: add its name to LOOK_LIST and give it a key in keyPressed)

  if (look == "noise") {
    MODE = "noise";
    INK = "#333333";
    TEXT_COLOR = "#ffffff";
    COLUMNS = 32; // big tiles, like the page zoomed to 200%
    MIN_TILE = 20;
    TEXT_SIZE = 1;
    PATTERN = "lines";
    SHOWN = 0.5;
    HOVER_SIZE = 1.5;
    HOLE_TIME = 400;
    HOLE_FADE = false;
    NOISE_PATCH = 6;
    NOISE_SPEED = 0.1;
    NOISE_DETAIL = 4;
    NOISE_STRETCH = 1;
    NOISE_WIND = 0;
    NOISE_GRAIN = 0;
    NOISE_OUTLINE = 0;
    NOISE_INVERT = false;
    NOISE_ZONES = false;
    NOISE_SOFT = 0;
    VIDEO_DARK = 0;
    OPACITY = 0.8;
    BLEND = "overlay";
  }

  // like noise, but stretched into long bands, and only their edges are drawn
  if (look == "stripes") {
    MODE = "noise";
    INK = "#333333";
    TEXT_COLOR = "#ffffff";
    COLUMNS = 32; // big tiles, like the page zoomed to 200%
    MIN_TILE = 20;
    TEXT_SIZE = 1;
    PATTERN = "lines";
    SHOWN = 0.5;
    HOVER_SIZE = 1;
    HOLE_TIME = 250;
    HOLE_FADE = false;
    NOISE_PATCH = 5;
    NOISE_SPEED = 0.1;
    NOISE_DETAIL = 4;
    NOISE_STRETCH = 5;
    NOISE_WIND = 0;
    NOISE_GRAIN = 0;
    NOISE_OUTLINE = 0.025;
    NOISE_INVERT = false;
    NOISE_ZONES = false;
    NOISE_SOFT = 0;
    VIDEO_DARK = 0;
    OPACITY = 0.85;
    BLEND = "overlay";
  }

  // like noise, but with small wide patches that the wind pushes sideways
  if (look == "flow") {
    MODE = "noise";
    INK = "#333333";
    TEXT_COLOR = "#ffffff";
    COLUMNS = 32; // big tiles, like the page zoomed to 200%
    MIN_TILE = 20;
    TEXT_SIZE = 1;
    PATTERN = "lines";
    SHOWN = 0.35; // fewer tiles
    HOVER_SIZE = 1;
    HOLE_TIME = 250;
    HOLE_FADE = false;
    NOISE_PATCH = 4;
    NOISE_SPEED = 0.05; // slower
    NOISE_DETAIL = 4;
    NOISE_STRETCH = 3.7;
    NOISE_WIND = 0.15; // slower
    NOISE_GRAIN = 0;
    NOISE_OUTLINE = 0;
    NOISE_INVERT = false;
    NOISE_ZONES = false;
    NOISE_SOFT = 0;
    VIDEO_DARK = 0;
    OPACITY = 0.8;
    BLEND = "overlay";
  }

  // KEY 2: like flow, but the video is darker and the tiles are light and faint,
  // and they fade in and out at the edges of the patches
  if (look == "light") {
    MODE = "noise";
    INK = "#e8e4dc";
    TEXT_COLOR = "#ffffff";
    COLUMNS = 32;
    MIN_TILE = 20;
    TEXT_SIZE = 1;
    PATTERN = "lines";
    SHOWN = 0.35;
    HOVER_SIZE = 1;
    HOLE_TIME = 250;
    HOLE_FADE = false;
    NOISE_PATCH = 4;
    NOISE_SPEED = 0.05;
    NOISE_DETAIL = 4;
    NOISE_STRETCH = 3.7;
    NOISE_WIND = 0.15;
    NOISE_GRAIN = 0;
    NOISE_OUTLINE = 0;
    NOISE_INVERT = false;
    NOISE_ZONES = false;
    NOISE_SOFT = 0.06;
    VIDEO_DARK = 0.4;
    OPACITY = 0.35;
    BLEND = "normal";
  }

  if (look == "trace") {
    MODE = "trace";
    INK = "#cfcfcf";
    TEXT_COLOR = "#f5f1e8";
    COLUMNS = 63; // about 24 pixels on a laptop
    MIN_TILE = 10;
    TEXT_SIZE = 3.25; // the tiles are small, so a line of text is more tiles tall
    PATTERN = "lines";
    TRACE_SIZE = 4.5;
    TRACE_TIME = 700;
    TRACE_DENSITY = 0.45;
    TRACE_FADE = true;
    TRACE_SHUFFLE = false;
    VIDEO_DARK = 0;
    OPACITY = 1;
    BLEND = "normal";
  }

  // single tiles here and there, with space between them, fading in and out
  if (look == "scatter") {
    MODE = "scatter";
    INK = "#e8e4dc"; // light: dark tiles get lost on the dark parts of the video
    TEXT_COLOR = "#ffffff";
    COLUMNS = 24; // bigger tiles than the other looks
    MIN_TILE = 20;
    TEXT_SIZE = 0.75; // the tiles are bigger, so fewer tiles make the same text size
    PATTERN = "lines";
    HOVER_SIZE = 1;
    HOLE_TIME = 250;
    HOLE_FADE = false;
    SCATTER_COUNT = 16;
    SCATTER_GAP = 4;
    SCATTER_LIFE = 5000;
    SCATTER_FADE = 1500;
    VIDEO_DARK = 0;
    OPACITY = 0.8;
    BLEND = "overlay";
  }

  // random keeps all the other values as they are
  if (look == "random") {
    MODE = "random";
  }
}

let tiles = [
  quatrefoilTile,
  ringsTile,
  latticeTile,
  petalsTile,
  octagonTile,
  diamondTile,
  ramHornTile,
  fretTile,
  starTile,
  knotTile,
  kilimStarTile,
];

// ---- memory (these keep their values between frames) ----
let across; // tiles across the screen
let rows; // tiles down the screen
let size; // size of one tile in pixels
let gridX, gridY; // where the grid's top-left corner is (0 or a bit less)
let boxCols, boxRows; // size of the box, counted in tiles
let boxCol, boxRow; // where the box starts, counted in tiles
let photos = []; // a picture of every tile: photos[3][0] = tile 3, photos[3][1] = tile 3 inverted
let spots = []; // one entry for every spot in the grid
let lastChange = 0;
let blooms = []; // scatter mode: the numbers of the spots that have a tile right now
let lastBloom = 0; // scatter mode: when the last new tile started
let now = 0; // the time of this frame, in milliseconds. the whole frame uses this one time
let mouseSeen = false; // becomes true the first time the mouse moves
let lastX, lastY; // where the mouse was one frame ago (the trace needs it)

// true while an inverted tile is being drawn: its two pens are swapped
let swapped = false;

// =====================================================================
// 2. SETUP
// =====================================================================

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.parent("tiles"); // put the canvas inside <div id="tiles"> in index.html
  pixelDensity(min(2, window.devicePixelRatio)); // sharp, but not too heavy on phones
  angleMode(DEGREES);
  loadLook(LOOK); // start with this page's look
  makePanel();
  makeGrid();
}

function makeGrid() {
  // ONE grid for everything: the tiles and the box both sit on it.

  // --- columns ---
  // COLUMNS tiles across the window, whatever the window's size is.
  // on a narrow phone that would make tiny tiles, so there we use fewer:
  // width / MIN_TILE = how many tiles of the smallest size fit
  across = round(min(COLUMNS, width / MIN_TILE));
  across = max(6, across);
  // the box for the words, counted in tiles. ceil = round up
  boxCols = min(ceil(BOX_COLS * TEXT_SIZE), across - 2); // on a narrow phone it gets narrower
  // the box can only sit exactly in the middle if the same number of columns
  // is left on both sides. so (across - boxCols) must be an even number
  if ((across - boxCols) % 2 == 1) across = across + 1;

  size = ceil(width / across); // a whole number of pixels, so there are no gaps between tiles

  // --- rows: the same idea ---
  rows = ceil(height / size);
  boxRows = min(ceil(BOX_ROWS * TEXT_SIZE), rows - 2);
  if ((rows - boxRows) % 2 == 1) rows = rows + 1;

  // the grid is a little bigger than the window. shift it so the extra
  // is cut off equally on both sides (these are 0 or a bit below 0)
  gridX = round((width - across * size) / 2);
  gridY = round((height - rows * size) / 2);

  // where the box starts, counted in tiles: the leftover tiles, split in half
  boxCol = (across - boxCols) / 2;
  boxRow = (rows - boxRows) / 2;

  placeBox();
  takePhotos();

  // every spot remembers a few things about itself
  spots = [];
  for (let i = 0; i < across * rows; i++) {
    spots.push({
      tile: floor(random(tiles.length)), // which tile design it has
      visible: random() < SHOWN, // true or false (random mode)
      flip: floor(random(2)), // a coin flip, 0 or 1 (the "mixed" pattern)
      luck: random(), // a number from 0 to 1 (the trace "density")
      seen: -999999, // when the mouse last touched it, in milliseconds. this means "never"
      gone: -999999, // when the mouse hole last passed over it (noise and random mode)
      born: -999999, // when its tile started to fade in (scatter mode)
    });
  }
  blooms = []; // a new grid starts without scatter tiles
}

// Move the box with the words (<div id="box"> in index.html) onto the grid
function placeBox() {
  let box = select("#box"); // select = find an element of the page by its id
  box.position(gridX + boxCol * size, gridY + boxRow * size);
  box.size(boxCols * size, boxRows * size);
  // one line of text is TEXT_SIZE tiles tall. in style.css, 1em = one line of text
  box.style("font-size", size * TEXT_SIZE + "px");
}

// Draw every tile ONCE and keep a picture of it.
// In draw() we only paste the pictures, which is much lighter than
// drawing all the shapes 60 times a second.
function takePhotos() {
  photos = [];
  for (let i = 0; i < tiles.length; i++) {
    clear();
    tiles[i](size / 2, size / 2, size, false);
    let normal = get(0, 0, size, size); // get = copy a piece of the canvas

    clear();
    tiles[i](size / 2, size / 2, size, true);
    let inverted = get(0, 0, size, size);

    photos.push([normal, inverted]);
  }
}

// =====================================================================
// 3. DRAW
// =====================================================================

function draw() {
  readPanel(); // copy the slider values into the settings
  clear(); // wipe the canvas to see-through, so the video shows behind it
  now = millis();

  // RANDOM mode. the timer: every CHANGE_EVERY milliseconds, pick a few
  // random spots and decide again if each one should be visible or hidden
  if (MODE == "random" && millis() - lastChange > CHANGE_EVERY) {
    let count = ceil(spots.length * CHANGE_PART);
    for (let i = 0; i < count; i++) {
      let s = random(spots); // random(list) = one random thing from the list
      s.visible = random() < SHOWN;
    }
    lastChange = millis();
  }

  if (MODE == "scatter") updateScatter();

  // the mouse leaves marks on the spots it passes over.
  // in trace mode the marks SHOW tiles, in the other modes they HIDE tiles
  if (MODE == "trace") {
    leaveTrace(TRACE_SIZE, false);
  } else {
    leaveTrace(HOVER_SIZE, true);
  }

  // NOISE mode needs a few numbers:
  // noise() gives numbers that are mostly between 0.22 and 0.7, so SHOWN (0 to 1)
  // is squeezed into that range. map = move a number from one range to another
  let level = map(SHOWN, 0, 1, 0.22, 0.7);
  let time = (now / 1000) * NOISE_SPEED; // makes the patches change shape
  let flow = (now / 1000) * NOISE_WIND; // moves the patches sideways
  // noiseDetail = how many layers of noise are added together. more layers = rougher
  noiseDetail(NOISE_DETAIL, 0.5);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < across; col++) {
      let s = spots[row * across + col];

      // show this tile?
      let show = s.visible;
      let tileIndex = s.tile; // which tile design to draw
      let alpha = 1; // how solid the tile is drawn: 1 = solid, 0 = invisible
      if (MODE == "noise") {
        // noise() = Perlin noise. it is like random(), but spots that are close
        // together get similar numbers. that makes patches instead of single dots.
        // dividing by NOISE_PATCH stretches the patches over more tiles.
        // across (x) they can be stretched extra, and pushed sideways by the wind
        let x = col / (NOISE_PATCH * NOISE_STRETCH) - flow;
        let y = row / NOISE_PATCH;
        let n = noise(x, y, time); // the 3rd number is time

        // grain: every spot gets its own small push up or down (from its "luck"),
        // so near the edge some spots fall on the other side: a speckled edge
        n = n + (s.luck - 0.5) * NOISE_GRAIN;

        if (NOISE_OUTLINE > 0) {
          // only the spots close to the edge, where n is almost exactly the level.
          // abs = the distance between the two, without a minus sign
          show = abs(n - level) < NOISE_OUTLINE;
        } else {
          show = n < level;
        }
        if (NOISE_INVERT) show = !show; // ! = the opposite

        // soft edges: a tile is more see-through the closer it is to the edge of
        // its patch. as the patches drift, the tiles at the edges fade in and out
        if (NOISE_SOFT > 0 && NOISE_OUTLINE == 0) {
          let inside = level - n; // how far inside the patch: 0 = right on the edge
          if (NOISE_INVERT) inside = -inside;
          alpha = constrain(inside / NOISE_SOFT, 0, 1);
        }

        if (NOISE_ZONES) {
          // a second, bigger noise field picks the design, so whole areas share one.
          // + 100 = look at a different part of the noise, so it doesn't copy the patches.
          // constrain = keep a number between a smallest and a biggest value
          let z = noise(col / (NOISE_PATCH * 2) + 100, row / (NOISE_PATCH * 2) + 100, time);
          tileIndex = floor(constrain(map(z, 0.3, 0.65, 0, tiles.length), 0, tiles.length - 1));
        }
      }

      if (MODE == "trace") {
        let age = now - s.seen; // how long ago the mouse touched this spot
        show = age < TRACE_TIME && s.luck < TRACE_DENSITY;
        if (TRACE_FADE) alpha = 1 - age / TRACE_TIME; // goes from 1 down to 0
      }

      if (MODE == "scatter") {
        let age = now - s.born; // how long ago this tile started
        show = age < SCATTER_LIFE;
        // fade in at the start and out at the end.
        // min = the smaller number: the time since the start, or the time left
        if (SCATTER_FADE > 0) {
          alpha = constrain(min(age, SCATTER_LIFE - age) / SCATTER_FADE, 0, 1);
        }
      }

      // the mouse hole and its trail (not in trace mode, there the mouse SHOWS tiles)
      if (MODE != "trace") {
        let age = now - s.gone; // how long ago the hole passed over this spot
        if (age <= HOLE_TIME) {
          if (HOLE_FADE && HOLE_TIME > 0) {
            alpha = alpha * (age / HOLE_TIME); // the tile comes back slowly: from 0 up to 1
          } else {
            show = false;
          }
        }
      }

      if (show) {
        // which of the 2 photos: 0 = lines, 1 = solid square with the pattern cut out
        let inverted = (row + col) % 2; // checkerboard
        if (PATTERN == "lines") inverted = 0;
        if (PATTERN == "solid") inverted = 1;
        if (PATTERN == "mixed") inverted = s.flip;

        // drawingContext = the browser's own canvas tools, underneath p5.
        // globalAlpha makes what is drawn next see-through (0 to 1)
        drawingContext.globalAlpha = alpha;
        image(photos[tileIndex][inverted], gridX + col * size, gridY + row * size, size, size);
      }
    }
  }
  drawingContext.globalAlpha = 1; // back to normal
}

// SCATTER mode: single tiles here and there. Each one fades in, stays a while
// and fades out. New ones start at a random free spot, never too close to another.
function updateScatter() {
  // forget the tiles whose time is over
  let stillHere = [];
  for (let i = 0; i < blooms.length; i++) {
    if (now - spots[blooms[i]].born < SCATTER_LIFE) stillHere.push(blooms[i]);
  }
  blooms = stillHere;

  // start ONE new tile now and then, so they don't all come and go together.
  // if every tile lives SCATTER_LIFE ms, one new tile every SCATTER_LIFE / SCATTER_COUNT ms
  // keeps about SCATTER_COUNT of them on screen
  if (blooms.length < SCATTER_COUNT && now - lastBloom > SCATTER_LIFE / SCATTER_COUNT) {
    // try up to 30 random spots, and take the first free one
    for (let tries = 0; tries < 30; tries++) {
      let col = floor(random(across));
      let row = floor(random(rows));
      if (spotIsFree(col, row)) {
        let n = row * across + col; // the spot's number in the list
        spots[n].born = now;
        spots[n].tile = floor(random(tiles.length)); // a new design every time
        blooms.push(n);
        break; // found one: stop trying
      }
    }
    lastBloom = now;
  }
}

// can a scatter tile start at this spot?
function spotIsFree(col, row) {
  // not on the words (and keep one tile of space around them)
  let onBoxCols = col >= boxCol - 1 && col < boxCol + boxCols + 1;
  let onBoxRows = row >= boxRow - 1 && row < boxRow + boxRows + 1;
  if (onBoxCols && onBoxRows) return false;

  // not too close to a tile that is already there.
  // a spot's number is row * across + col, so % and floor give col and row back
  for (let i = 0; i < blooms.length; i++) {
    let otherCol = blooms[i] % across;
    let otherRow = floor(blooms[i] / across);
    if (dist(col, row, otherCol, otherRow) < SCATTER_GAP) return false;
  }
  return true;
}

// Mark the spots the mouse passed over since the last frame.
// radius = how wide the mark is, in tiles.
// hiding = true for the mouse hole, false for the trace (trace mode)
// A fast mouse jumps far between two frames. So we walk from where it was
// (lastX, lastY) to where it is now in small steps, and stamp at every step.
// That way the trace is a line without gaps.
function leaveTrace(radius, hiding) {
  if (!mouseSeen) return; // the mouse has not moved yet: nothing to do

  let far = dist(lastX, lastY, mouseX, mouseY);
  let steps = max(1, ceil(far / (size / 2))); // one step every half tile
  for (let i = 1; i <= steps; i++) {
    // lerp = a point between two values: 0 = the start, 1 = the end
    let x = lerp(lastX, mouseX, i / steps);
    let y = lerp(lastY, mouseY, i / steps);
    stamp((x - gridX) / size, (y - gridY) / size, radius, hiding);
  }

  lastX = mouseX;
  lastY = mouseY;
}

// mark every spot that is closer than radius to this point (counted in tiles)
function stamp(centerCol, centerRow, radius, hiding) {
  // only look at the few tiles around the point, not at the whole grid
  let firstCol = max(0, floor(centerCol - radius));
  let lastCol = min(across - 1, floor(centerCol + radius));
  let firstRow = max(0, floor(centerRow - radius));
  let lastRow = min(rows - 1, floor(centerRow + radius));

  for (let row = firstRow; row <= lastRow; row++) {
    for (let col = firstCol; col <= lastCol; col++) {
      // dist = the distance between two points. col + 0.5 = the middle of this tile
      if (dist(col + 0.5, row + 0.5, centerCol, centerRow) < radius) {
        let s = spots[row * across + col];
        if (hiding) {
          s.gone = now; // "the hole was here right now"
        } else {
          // was this spot dark? then it can get a new design before it lights up
          if (TRACE_SHUFFLE && now - s.seen > TRACE_TIME) {
            s.tile = floor(random(tiles.length));
          }
          s.seen = now; // "the mouse was here right now"
        }
      }
    }
  }
}

function mouseMoved() {
  if (!mouseSeen) {
    // the very first move: start the trace here, not at the corner of the page
    lastX = mouseX;
    lastY = mouseY;
  }
  mouseSeen = true;
}

// moving with the mouse button held down (or a finger on a phone) counts too
function mouseDragged() {
  mouseMoved();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  makeGrid(); // the tile size changed, so build the grid and the photos again
}

// =====================================================================
// 4. THE PANEL — sliders to try things out
// makePanel() builds it once. readPanel() runs every frame and copies
// what the sliders say into the settings from part 1.
// =====================================================================

let panel;
let panelOpen = SHOW_PANEL;
let section; // the part of the panel that new lines are added to
let amountPart, randomPart, noisePart, tracePart, scatterPart; // parts that are only shown in some modes

let inkPicker, textPicker;
let inkBeforeSwap = "#333333"; // the tile color before R changed it
let columnsSlider, textSlider, patternSelect;
let lookSelect;
let shownSlider, hoverSlider, holeTimeSlider, holeFadeBox;
let everySlider, partSlider;
let patchSlider, speedSlider, detailSlider, stretchSlider, windSlider;
let grainSlider, outlineSlider, invertBox, zonesBox;
let traceSizeSlider, traceTimeSlider, traceDensitySlider, traceFadeBox, traceShuffleBox;
let opacitySlider, blendSelect, textBlendSelect;
let softSlider, darkSlider;
let countSlider, gapSlider, lifeSlider, fadeSlider;
let logoSlider, mirasSlider, mirasFontSelect, noteSlider, noteGapSlider, leadingSlider, noteFontSelect;

function makePanel() {
  panel = createDiv(); // createDiv = make a new empty box on the page
  panel.id("panel"); // so style.css can style it as #panel
  if (!panelOpen) panel.hide();

  addSection("colors");
  inkPicker = addColor("tiles", INK);
  textPicker = addColor("words", TEXT_COLOR);
  INK = inkPicker.value(); // the picker writes colors its own way, like "#cfcfcf"

  addSection("grid");
  columnsSlider = addSlider("tiles across", 8, 220, COLUMNS, 1);
  textSlider = addSlider("text size", 0.5, 5, TEXT_SIZE, 0.25);
  patternSelect = addSelect("pattern", ["checkerboard", "lines", "solid", "mixed"], PATTERN);

  addSection("text");
  logoSlider = addSlider("logo size", 1, 6, LOGO_SIZE, 0.1);
  mirasSlider = addSlider("miras size", 0.3, 2, MIRAS_SIZE, 0.05);
  mirasFontSelect = addSelect("miras font", FONTS, MIRAS_FONT);
  noteSlider = addSlider("newsletter size", 0.2, 1.2, NOTE_SIZE, 0.01);
  noteGapSlider = addSlider("space above it", 0, 4, NOTE_GAP, 0.25);
  leadingSlider = addSlider("line spacing", 0.8, 2.5, NOTE_LEADING, 0.05);
  noteFontSelect = addSelect("newsletter font", FONTS, NOTE_FONT);

  addSection("appear and disappear");
  // the looks in the menu. a page can start with a look that is not in the list
  // (trace.html starts with "trace"), so then that one is added to the menu too
  let lookNames = LOOK_LIST.slice(); // slice() = a copy, so LOOK_LIST itself stays the same
  if (!lookNames.includes(LOOK)) lookNames.push(LOOK); // includes = is it in the list?
  lookSelect = addSelect("look", lookNames, LOOK);

  amountPart = addSection("amount");
  shownSlider = addSlider("visible", 0, 1, SHOWN, 0.01);
  hoverSlider = addSlider("mouse hole", 0, 10, HOVER_SIZE, 0.5);
  holeTimeSlider = addSlider("hole trail (ms)", 0, 3000, HOLE_TIME, 50);
  holeFadeBox = addCheck("trail fades in", HOLE_FADE);

  randomPart = addSection("random mode");
  everySlider = addSlider("every (ms)", 30, 2000, CHANGE_EVERY, 10);
  partSlider = addSlider("how many", 0.01, 1, CHANGE_PART, 0.01);

  noisePart = addSection("noise mode");
  patchSlider = addSlider("patch size", 1, 40, NOISE_PATCH, 0.5);
  speedSlider = addSlider("drift speed", 0, 2, NOISE_SPEED, 0.05);
  windSlider = addSlider("wind", -3, 3, NOISE_WIND, 0.1);
  stretchSlider = addSlider("stretch", 0.2, 5, NOISE_STRETCH, 0.1);
  detailSlider = addSlider("roughness", 1, 8, NOISE_DETAIL, 1);
  grainSlider = addSlider("grain", 0, 0.4, NOISE_GRAIN, 0.01);
  outlineSlider = addSlider("outline", 0, 0.15, NOISE_OUTLINE, 0.005);
  invertBox = addCheck("invert", NOISE_INVERT);
  zonesBox = addCheck("design zones", NOISE_ZONES);
  softSlider = addSlider("soft edges", 0, 0.15, NOISE_SOFT, 0.005);

  scatterPart = addSection("scatter mode");
  countSlider = addSlider("how many", 1, 150, SCATTER_COUNT, 1);
  gapSlider = addSlider("space between", 0, 12, SCATTER_GAP, 0.5);
  lifeSlider = addSlider("lives (ms)", 500, 15000, SCATTER_LIFE, 100);
  fadeSlider = addSlider("fade (ms)", 0, 5000, SCATTER_FADE, 100);

  tracePart = addSection("trace mode");
  traceSizeSlider = addSlider("trace width", 0.5, 12, TRACE_SIZE, 0.5);
  traceTimeSlider = addSlider("stays (ms)", 100, 10000, TRACE_TIME, 100);
  traceDensitySlider = addSlider("density", 0.05, 1, TRACE_DENSITY, 0.05);
  traceFadeBox = addCheck("fade out", TRACE_FADE);
  traceShuffleBox = addCheck("shuffle", TRACE_SHUFFLE);

  addSection("style");
  darkSlider = addSlider("video darker", 0, 0.9, VIDEO_DARK, 0.05);
  opacitySlider = addSlider("opacity", 0, 1, OPACITY, 0.01);
  blendSelect = addSelect(
    "blend",
    ["normal", "difference", "exclusion", "overlay", "soft-light", "screen", "multiply"],
    BLEND
  );
  textBlendSelect = addSelect(
    "text blend",
    ["normal", "difference", "exclusion", "overlay", "soft-light", "screen", "multiply"],
    TEXT_BLEND
  );

  let button = createButton("new tiles");
  button.parent(panel);
  button.mousePressed(makeGrid); // when the button is clicked, run makeGrid

  let hint = createDiv("P = hide / show this panel<br>1 2 = soft, light<br>R = black tiles, press again to undo");
  hint.class("hint");
  hint.parent(panel);
}

function readPanel() {
  // a different look was picked in the panel
  if (lookSelect.value() != LOOK) {
    switchLook(lookSelect.value());
  }

  // these three need extra work when they change, so first check IF they changed
  if (inkPicker.value() != INK) {
    INK = inkPicker.value();
    takePhotos(); // the photos have the old color, so take them again
  }
  if (columnsSlider.value() != COLUMNS || textSlider.value() != TEXT_SIZE) {
    COLUMNS = columnsSlider.value();
    TEXT_SIZE = textSlider.value();
    makeGrid(); // a different tile size means a whole new grid
  }
  if (shownSlider.value() != SHOWN) {
    SHOWN = shownSlider.value();
    // decide again for every spot, so you see the new amount right away
    for (let i = 0; i < spots.length; i++) {
      spots[i].visible = random() < SHOWN;
    }
  }

  // the rest: just copy the value
  TEXT_COLOR = textPicker.value();
  PATTERN = patternSelect.value();
  HOVER_SIZE = hoverSlider.value();
  HOLE_TIME = holeTimeSlider.value();
  HOLE_FADE = holeFadeBox.checked();
  CHANGE_EVERY = everySlider.value();
  CHANGE_PART = partSlider.value();
  NOISE_PATCH = patchSlider.value();
  NOISE_SPEED = speedSlider.value();
  NOISE_WIND = windSlider.value();
  NOISE_STRETCH = stretchSlider.value();
  NOISE_DETAIL = detailSlider.value();
  NOISE_GRAIN = grainSlider.value();
  NOISE_OUTLINE = outlineSlider.value();
  NOISE_INVERT = invertBox.checked();
  NOISE_ZONES = zonesBox.checked();
  NOISE_SOFT = softSlider.value();
  VIDEO_DARK = darkSlider.value();
  SCATTER_COUNT = countSlider.value();
  SCATTER_GAP = gapSlider.value();
  SCATTER_LIFE = lifeSlider.value();
  SCATTER_FADE = fadeSlider.value();
  TRACE_SIZE = traceSizeSlider.value();
  TRACE_TIME = traceTimeSlider.value();
  TRACE_DENSITY = traceDensitySlider.value();
  TRACE_FADE = traceFadeBox.checked(); // a checkbox gives true or false
  TRACE_SHUFFLE = traceShuffleBox.checked();
  OPACITY = opacitySlider.value();
  BLEND = blendSelect.value();
  TEXT_BLEND = textBlendSelect.value();
  LOGO_SIZE = logoSlider.value();
  MIRAS_SIZE = mirasSlider.value();
  MIRAS_FONT = mirasFontSelect.value();
  NOTE_SIZE = noteSlider.value();
  NOTE_GAP = noteGapSlider.value();
  NOTE_LEADING = leadingSlider.value();
  NOTE_FONT = noteFontSelect.value();

  // these are not drawn by p5. they are CSS, set on parts of the page
  select("#box").style("color", TEXT_COLOR);
  // the text sizes and fonts
  setStyle("#box .logo img", "height", LOGO_SIZE + "em");
  setStyle("#box .miras", "font-size", MIRAS_SIZE + "em");
  setStyle("#box .miras", "font-family", MIRAS_FONT);
  setStyle("#box .note", "margin-top", NOTE_GAP + "em");
  // max = the bigger of the two: the letters are never smaller than 12px (for phones)
  setStyle("#box .note p", "font-size", "max(" + NOTE_SIZE + "em, 12px)");
  setStyle("#box .note p", "line-height", "" + NOTE_LEADING); // "" + = turn the number into text
  setStyle("#box .note p", "font-family", NOTE_FONT);
  select("#tiles").style("opacity", OPACITY);
  // brightness(0.6) = 60% as bright as the real video
  select("#video").style("filter", "brightness(" + (1 - VIDEO_DARK) + ")");
  select("#tiles").style("mix-blend-mode", BLEND);
  // the blend goes on the whole text layer (#content), not on #box inside it:
  // a blend only mixes with what is behind it inside the same layer
  select("#content").style("mix-blend-mode", TEXT_BLEND);

  // only show the parts of the panel that do something in this mode
  showIf(amountPart, MODE != "trace");
  showIf(randomPart, MODE == "random");
  showIf(noisePart, MODE == "noise");
  showIf(tracePart, MODE == "trace");
  showIf(scatterPart, MODE == "scatter");
}

// set one CSS value on a part of the page. select() takes any CSS selector, like in style.css.
// if that part is not on the page, do nothing (instead of stopping with an error)
function setStyle(selector, property, value) {
  let element = select(selector);
  if (element) element.style(property, value);
}

function showIf(part, yes) {
  if (yes) {
    part.show();
  } else {
    part.hide();
  }
}

// ---- small helpers that build the panel ----

// start a new part of the panel, with a title. the lines added after it go inside
function addSection(words) {
  section = createDiv();
  section.class("section");
  section.parent(panel);

  let title = createDiv(words);
  title.class("title");
  title.parent(section);
  return section;
}

// one line: a name on the left, the control on the right
function addRow(name) {
  let row = createDiv();
  row.class("row");
  row.parent(section);
  createSpan(name).parent(row);
  return row;
}

function addSlider(name, low, high, start, step) {
  let row = addRow(name);
  let slider = createSlider(low, high, start, step);
  slider.parent(row);

  // the number next to the slider
  let number = createSpan(start);
  number.class("number");
  number.parent(row);
  // input(...) = "run this function every time the slider moves"
  slider.input(function () {
    number.html(slider.value());
  });
  return slider;
}

function addColor(name, start) {
  let row = addRow(name);

  // the color written as a code, like "#333333", so you can copy it into a look
  let code = createSpan("");
  code.class("code");
  code.parent(row);

  let picker = createColorPicker(start);
  picker.parent(row);

  code.html(picker.value());
  picker.input(function () {
    code.html(picker.value());
  });
  return picker;
}

// a drop-down list
function addSelect(name, choices, start) {
  let row = addRow(name);
  let list = createSelect();
  for (let i = 0; i < choices.length; i++) {
    list.option(choices[i]);
  }
  list.selected(start);
  list.parent(row);
  return list;
}

// a box you can tick: on or off
function addCheck(name, start) {
  let row = addRow(name);
  let box = createCheckbox("", start);
  box.parent(row);
  return box;
}

// load a look, then build the panel again so its sliders start at the look's values
function switchLook(name) {
  LOOK = name;
  loadLook(LOOK);
  panel.remove(); // remove = take it off the page
  makePanel();
  makeGrid();
}

function keyPressed() {
  // the number keys switch between the looks
  if (key == "1") switchLook("soft");
  if (key == "2") switchLook("light");

  // R = tiles change color: black in the looks with light tiles (soft, light, trace, scatter),
  // white in all the other looks. press R again to get the old color back
  if (key == "r" || key == "R") {
    let swapColor = "#ffffff";
    if (LOOK == "soft" || LOOK == "light" || LOOK == "trace" || LOOK == "scatter") swapColor = "#000000";

    if (INK != swapColor) {
      inkBeforeSwap = INK; // remember the color, so a second R can bring it back
      inkPicker.value(swapColor);
    } else {
      inkPicker.value(inkBeforeSwap);
    }
    // pretend the color was picked by hand, so the color code in the panel updates too
    inkPicker.elt.dispatchEvent(new Event("input"));
    // readPanel() sees the picker changed and takes new photos of the tiles
  }

  if (key == "p" || key == "P") {
    panelOpen = !panelOpen; // ! = the opposite: true becomes false, false becomes true
    if (panelOpen) {
      panel.show();
    } else {
      panel.hide();
    }
  }
}

// =====================================================================
// 5. THE TILES — each one is drawn in a 300 x 300 box around (0, 0)
// ink() = draw with the color, paper() = rub out (make see-through)
// =====================================================================

// 1. Outlined 4-leaf shape with a cross cut out of it
function quatrefoilTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);
  corners(46);
  ink();
  lobes(4, 60, 80); // big 4-leaf shape
  paper();
  lobes(4, 52, 66); // cut it smaller -> leaves an outline
  ink();
  lobes(4, 44, 54); // filled 4-leaf shape inside
  paper();
  for (let i = 0; i < 4; i++) {
    push();
    rotate(i * 90);
    petal(88, 46); // cross cut out of it
    pop();
  }
  ink();
  circle(0, 0, 18);
  endTile();
}

// 2. Four rings around a dot
function ringsTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);

  // 4 rings: all the big circles first, THEN the holes
  // (otherwise the next circle would cover the last hole)
  ink();
  for (let i = 0; i < 4; i++) {
    push();
    rotate(i * 90);
    circle(0, -62, 104);
    pop();
  }
  paper();
  for (let i = 0; i < 4; i++) {
    push();
    rotate(i * 90);
    circle(0, -62, 52);
    pop();
  }
  circle(0, 0, 30);
  ink();
  for (let i = 0; i < 4; i++) {
    push();
    rotate(i * 90);
    circle(0, -62, 20); // dots in the holes
    pop();
  }
  circle(0, 0, 14);
  endTile();
}

// 3. Chinese character-like lattice inside a frame
function latticeTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);
  inkLine(14);
  square(-128, -128, 256); // frame
  noStroke();

  ink();
  rect(-62, -105, 32, 210); // 2 standing bars
  rect(30, -105, 32, 210);
  rect(-100, -82, 200, 28); // 3 lying bars
  rect(-76, -14, 152, 28);
  rect(-100, 54, 200, 28);
  endTile();
}

// 4. Four big leaves to the corners (an X)
function petalsTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);
  for (let i = 0; i < 4; i++) {
    push();
    rotate(45 + i * 90);
    ink();
    petal(205, 120);
    paper();
    petal(150, 26); // vein inside each leaf
    pop();
  }

  paper();
  circle(0, 0, 30);
  ink();
  circle(0, 0, 14);
  endTile();
}

// 5. Kilim octagon: dotted band, stepped cross, diamond in the middle
function octagonTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);
  ink();
  polygon(8, 145, 22.5);
  paper();
  for (let i = 0; i < 16; i++) {
    push();
    rotate(i * 22.5);
    circle(0, -122, 14); // ring of dots
    pop();
  }
  polygon(8, 102, 22.5);

  // stepped cross = 2 bars + a square
  ink();
  rect(-82, -24, 164, 48);
  rect(-24, -82, 48, 164);
  square(-48, -48, 96);

  paper();
  for (let i = 0; i < 4; i++) {
    push();
    rotate(i * 90);
    triangle(0, -74, -10, -58, 10, -58); // arrows at the ends of the cross
    pop();
  }
  diamond(0, 0, 60);
  ink();
  diamond(0, 0, 32);
  paper();
  circle(0, 0, 10);
  endTile();
}

// 6. Diamond with an "8" of two holes, notches on the sides
function diamondTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);
  corners(46);
  ink();
  diamond(0, 0, 144);
  paper();
  circle(0, -40, 64); // the "8"
  circle(0, 40, 64);
  diamond(-102, 0, 40); // side notches
  diamond(102, 0, 40);
  diamond(0, 0, 18);
  ink();
  circle(0, -40, 26);
  circle(0, 40, 26);
  diamond(0, -116, 22);
  diamond(0, 116, 22);
  endTile();
}

// 7. Ram's horn: a diamond with two curled horns on top
function ramHornTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);
  corners(46);

  // the horns are thick lines (stroke), not filled shapes
  inkLine(30);
  arc(-58, -50, 86, 86, 135, 360); // left horn: from the curl, over the top, to the middle
  arc(58, -50, 86, 86, 180, 405); // right horn: the mirror image
  noStroke();

  ink();
  diamond(0, 22, 110);
  paper();
  diamond(0, 20, 34);
  ink();
  diamond(0, 20, 12);
  endTile();
}

// 8. Chinese fret: one square spiral, mirrored into all 4 corners
function fretTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);
  inkLine(16);
  for (let i = 0; i < 4; i++) {
    push();
    if (i == 1 || i == 3) scale(-1, 1); // scale(-1, 1) = mirror left <-> right
    if (i >= 2) scale(1, -1); // scale(1, -1) = mirror top <-> bottom
    spiral();
    pop();
  }
  line(0, -80, 0, 80);
  line(-24, 0, 24, 0);
  noStroke();
  paper();
  diamond(0, 0, 10);
  endTile();
}

// one square spiral in the top-left corner (used by fretTile)
function spiral() {
  beginShape();
  vertex(0, -112);
  vertex(-112, -112);
  vertex(-112, -16);
  vertex(-48, -16);
  vertex(-48, -80);
  vertex(-80, -80);
  vertex(-80, -48);
  endShape(); // no CLOSE: it's an open line
}

// 9. Kilim 8-point star with a frame
function starTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);
  inkLine(10);
  square(-132, -132, 264); // frame line
  noStroke();

  // 8-point star = a square + the same square turned 45 degrees
  ink();
  star8(164);
  paper();
  star8(132); // cut out -> star outline
  ink();
  star8(88);
  paper();
  diamond(0, 0, 26);
  endTile();
}

// 10. Chinese knot: square-in-square in each corner, linked by a middle square
function knotTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);
  inkLine(12);
  for (let i = 0; i < 4; i++) {
    push();
    rotate(i * 90);
    square(-110, -110, 96); // corner square
    square(-84, -84, 32); // small square inside it
    pop();
  }
  square(-32, -32, 64); // the middle square links the 4 corners
  noStroke();
  ink();
  diamond(0, 0, 20);
  endTile();
}

// 11. Kilim star: a 6-point star stretched tall, inside a frame
function kilimStarTile(x, y, size, inverted) {
  beginTile(x, y, size, inverted);

  inkLine(22);
  square(-139, -139, 278); // thick frame
  inkLine(6);
  square(-116, -116, 232); // thin line inside the frame
  noStroke();

  // the star, stretched a bit taller (like the woven one)
  push();
  scale(1, 1.15);
  ink();
  starShape(6, 104, 52);
  paper();
  starShape(6, 78, 34); // cut out -> star outline
  ink();
  starShape(6, 58, 24); // filled star inside
  pop();

  // middle: paper diamond with an ink dot
  paper();
  diamond(0, 0, 34);
  ink();
  diamond(0, 0, 12);
  endTile();
}

// =====================================================================
// 6. HELPERS
// =====================================================================

// start a tile: move to (x, y), scale the 300 box to "size", pick the pens
function beginTile(x, y, size, inverted) {
  push();
  translate(x, y);
  scale(size / 300);
  noStroke();

  swapped = inverted;
  if (inverted) {
    // inverted: start with a full square of color, and swap the pens.
    // now ink() rubs the pattern OUT of the square
    noErase();
    fill(INK);
    square(-150, -150, 300);
  }
}

function endTile() {
  noErase();
  pop();
}

// The two "pens". There is only ONE color:
//   painting  = draw with the color
//   rubbing   = erase() mode: shapes make a see-through hole, like an eraser
// In a normal tile ink() paints and paper() rubs. In an inverted tile it's the other way round.
function ink() {
  noStroke();
  fill(INK);
  rubOut(swapped);
}

function paper() {
  noStroke();
  fill(INK);
  rubOut(!swapped);
}

// thick ink line (stroke) instead of a fill
function inkLine(weight) {
  noFill();
  stroke(INK);
  strokeWeight(weight);
  strokeCap(SQUARE); // flat line ends
  strokeJoin(MITER); // sharp corners
  rubOut(swapped);
}

// switch the eraser on or off
function rubOut(on) {
  if (on) {
    erase();
  } else {
    noErase();
  }
}

// quarter circles in the 4 corners of the tile
function corners(r) {
  ink();
  for (let i = 0; i < 4; i++) {
    push();
    rotate(i * 90);
    arc(-150, -150, r * 2, r * 2, 0, 90, PIE);
    pop();
  }
}

// a square turned 45 degrees, centered on (x, y)
function diamond(x, y, s) {
  push();
  translate(x, y);
  rotate(45);
  square(-s / 2, -s / 2, s);
  pop();
}

// 8-point star: a square + a diamond of the same size
function star8(s) {
  square(-s / 2, -s / 2, s);
  diamond(0, 0, s);
}

// star with n points: the corners take turns being far (tips) and near (dips)
function starShape(n, outer, inner) {
  beginShape();
  for (let i = 0; i < n * 2; i++) {
    let r = inner; // odd corners = dips
    if (i % 2 == 0) r = outer; // even corners = tips
    let angle = (i * 180) / n;
    vertex(r * cos(angle), r * sin(angle));
  }
  endShape(CLOSE);
}

// a leaf from (0, 0) up to (0, -len), w wide: two curves back to back
function petal(len, w) {
  let h = w / 2;
  let c = len / 2;
  let r = (c * c + h * h) / (2 * h); // radius of the circle each side comes from
  let g = asin(c / r); // how much of that circle we use
  beginShape();
  arcPoints(r - h, -c, r, 180 - g, 180 + g); // left side
  arcPoints(-(r - h), -c, r, -g, g); // right side
  endShape(CLOSE);
}

// n circles (radius r, d away from the middle) merged into ONE outline.
// n = 4 gives a quatrefoil.
function lobes(n, d, r) {
  let half = 180 / n;
  // where two neighbor circles meet (the notch between two leaves)
  let s = d * cos(half) + sqrt(r * r - sq(d * sin(half)));
  let notchX = s * sin(half);
  let notchY = -s * cos(half);
  let b = atan2(notchX, -(notchY + d)); // how far each circle's arc goes from its tip
  beginShape();
  for (let i = 0; i < n; i++) {
    let a = -90 + (i * 360) / n;
    arcPoints(d * cos(a), d * sin(a), r, a - b, a + b);
  }
  endShape(CLOSE);
}

// regular shape with n corners (8 = octagon), r = middle to corner
function polygon(n, r, turn) {
  beginShape();
  for (let i = 0; i < n; i++) {
    let angle = turn + (i * 360) / n;
    vertex(r * sin(angle), -r * cos(angle));
  }
  endShape(CLOSE);
}

// points along a circle (center cx, cy, radius r) from angle a0 to a1,
// used inside beginShape() to make curved edges
function arcPoints(cx, cy, r, a0, a1) {
  let steps = 14;
  for (let i = 0; i <= steps; i++) {
    let a = lerp(a0, a1, i / steps);
    vertex(cx + r * cos(a), cy + r * sin(a));
  }
}
