// English strings. Keys match ru.js.
// In each test, hint says what to do; good and bad describe a normal panel and a defect,
// so both can be recognised even on a monitor that has no defects.

const num = (v, d = 1) => v.toFixed(d);

export default {
  num,

  groups: {
    fills: ['Solid colors', 'Dead and stuck pixels, backlight uniformity, tint near the edges.'],
    shadows: ['Shadows and bleed', 'IPS glow in the corners, backlight bleed along the edges, detail in dark and bright areas.'],
    color: ['Gradients and color', 'Banding in smooth ramps, neutral grays, saturation and the sRGB mode.'],
    sharp: ['Sharpness', 'Pixel patterns, gamma and text. Check them at 100% zoom.'],
    motion: ['Motion', 'Trails behind moving objects, text readability and the frame rate in the browser.'],
    images: ['Scenes', 'The game screenshots come from 8K originals and the Tears of Steel frames from a 4K film. The site picks a version 2560 or 1920 pixels wide for your screen.'],
  },

  fill: {
    color: {
      hint: 'Look for dots of a different color. Switch to another fill and check the same spot.',
      good: 'Even color across the whole screen.',
      bad: 'A dot stays in one spot. On white, look for a black or colored dot. On black, look for a white, red, green or blue dot. Switch colors and check the same spot.',
    },
    gray: {
      hint: 'Compare the center, the corners and the edges.',
      good: 'Even gray. Slightly darker corners are normal on almost every monitor.',
      bad: 'Visible blotches, bands, “dirty” streaks, a pink or green tint along one edge. On OLED, the outline of a keyboard or status bar shows through.',
    },
    nearBlack: {
      hint: 'Dim the lights and compare with the black fill (K key).',
      good: 'Even dark gray. On IPS, the darkest one (RGB 5) can look almost black. That is normal.',
      bad: 'A bright patch at the edge that stays put when you lean to the side and shows in dark scenes at your usual brightness.',
    },
  },

  tests: {
    black: {
      title: 'Black',
      hint: 'Look for glowing dots. Then check the corners and edges and lean a little to the side.',
      good: 'Black looks even. On an IPS monitor in a dark room, a faint glow in the corners changes as you move your head.',
      bad: 'A colored or white dot. Bright patches along the edge that you see head-on and that do not change as you move your head.',
    },
    white: {
      title: 'White',
      hint: 'Look for dark dots. Compare the center and the edges.',
      good: 'Even white. The edges can be slightly darker than the center.',
      bad: 'A dark dot that stays in the same place. Yellow or gray blotches, bands.',
    },
    red: { title: 'Red' },
    green: { title: 'Green' },
    blue: { title: 'Blue' },
    cyan: { title: 'Cyan' },
    magenta: { title: 'Magenta' },
    yellow: { title: 'Yellow' },
    gray75: { title: '75% gray' },
    gray50: { title: '50% gray' },
    gray25: { title: '25% gray' },

    space: {
      title: 'Nebula', sub: 'drawn to fit your window',
      hint: 'Look at the dark corners, then at the edge of the planet.',
      good: 'The corners are black or show faint IPS glow. Light on the planet fades smoothly into shadow.',
      bad: 'Bright patches along the screen edge. The planet’s shadow breaks into steps or blotches.',
    },
    'black-levels': {
      title: 'Black levels', sub: '1 to 40 on a background of 0',
      hint: 'Dim the lights and find the square with the lowest number that still stands out from the background.',
      good: 'In a dim room you can make out the outline of squares 2–5. The darkest ones are easy to miss. That is normal.',
      bad: 'Squares 8 and 10 blend into black: you’ll lose detail in dark scenes. Check the RGB range, gamma and shadow boost in your monitor’s menu.',
    },
    'white-levels': {
      title: 'White levels', sub: '210 to 254 on a background of 255',
      hint: 'Find the square with the highest number that still stands out from the white background.',
      good: 'You can still see square 250. You may only just make out the outline of square 253.',
      bad: 'Even 240 and 244 look as white as the background: clouds and snow lose texture. Check the RGB range and try lowering contrast.',
    },
    nb10: { title: 'Near black' },
    nb5: { title: 'Near black' },
    nb2: { title: 'Near black' },

    'grad-gray': {
      title: 'Gray gradient', sub: 'smooth, 32 and 16 steps',
      hint: 'Look at the smooth ramp at the top. The steps at the bottom are drawn on purpose.',
      good: 'A smooth, neutral ramp. Barely visible steps are acceptable.',
      bad: 'Sharp vertical bands or pink and green patches in the top half. At the bottom, several neighboring steps merge into one.',
    },
    'grad-dark': {
      title: 'Shadow gradient', sub: '0 to 48',
      hint: 'Dim the lights and look at the ramp from black to dark gray.',
      good: 'The gray gets lighter from left to right without colored patches. Thin steps are expected here, especially in the bottom half.',
      bad: 'Colored patches, abrupt jumps or a wide band on the left that merges with black.',
    },
    'grad-rgb': {
      title: 'Color gradients',
      hint: 'Follow each band from left to right.',
      good: 'Each band gets lighter smoothly without changing hue.',
      bad: 'Sharp steps. Red drifts toward orange, blue toward purple.',
    },
    'grad-hue': {
      title: 'Spectrum',
      hint: 'Follow the transitions between colors.',
      good: 'Colors blend into each other smoothly.',
      bad: 'Hard edges or wide areas of one flat color.',
    },
    'color-bars': {
      title: 'Color bars and skin tones',
      hint: 'Look at the steps at the bottom, then compare the skin swatches at the top right in the standard mode and in sRGB.',
      good: 'You can see the edges between the colored steps at the bottom. At the top right there are six distinct skin tones, from light peach to dark brown.',
      bad: 'The bright steps at the bottom have merged. The skin swatches look noticeably more orange than in sRGB mode: the monitor oversaturates faces.',
    },

    'pixel-grid': {
      title: 'Pixel patterns', sub: 'fine lines and checkerboards',
      hint: 'Look at the checkerboards and lines up close, then step back a couple of paces. The rings at the bottom right shimmer on purpose.',
      good: 'Checkerboards and lines are crisp and look like flat gray from a distance. The yellow frame is visible on all four sides.',
      bad: 'If straight lines look wavy or form broad bands, check your resolution and scaling. If the lines have double edges, lower sharpness in your monitor’s menu.',
    },
    gamma: {
      title: 'Gamma', sub: 'target around 2.2',
      hint: 'Squint and find the sample whose gray center blends into the stripes.',
      good: 'In the 2.2 sample, the gray center almost disappears into the stripes.',
      bad: 'If the center blends in at 1.8, the image looks washed out. If it blends in at 2.6, shadows look too dark. Check gamma in your monitor’s menu.',
    },
    text: {
      title: 'Text', sub: 'letters and digits from 10 to 24 px',
      hint: 'Look at the small letters on both the dark and light backgrounds.',
      good: 'From your usual viewing distance, you can tell adjacent letters apart equally well on the white and dark backgrounds.',
      bad: 'From your usual viewing distance, letters have double edges or colored fringes. Check your monitor’s sharpness setting and your system’s font smoothing.',
    },

    motion: {
      title: 'Motion trails and dropped frames', sub: 'change speed with ↑ and ↓',
      hint: 'Follow the block with your eyes on all three backgrounds and switch response time modes in the monitor menu.',
      good: 'The block moves smoothly. You can make out its white border on all three backgrounds. A short, soft trail behind it is normal.',
      bad: 'If a blurry copy trails the white border, turn overdrive up one step. If a sharp light or dark fringe appears around it, turn overdrive down one step.',
    },
    'motion-text': {
      title: 'Moving text', sub: 'readability',
      hint: 'Follow one line with your eyes. Change the speed with ↑ and ↓.',
      good: 'At medium speed you can read the line.',
      bad: 'Letters smear together in every overdrive mode.',
    },

    '0ad-city': {
      title: 'Chinese city, 0 A.D.',
      hint: 'Press Z until you see “pixel for pixel”. Look at the houses in the center and the black area along the left edge.',
      good: 'The houses have crisp outlines. The black area has no isolated bright patches.',
      bad: 'An isolated bright patch near the left edge (check that spot on the black fill). Double or smeared outlines on the roofs.',
    },
    '0ad-palace': {
      title: 'Palace, 0 A.D.',
      hint: 'Look at the light sand and the dark roof tiles.',
      good: 'Footprints and texture show in the sand, and details are visible in the shade under the walls.',
      bad: 'The sand looks like one flat bright patch. The dark roof tiles blend into black.',
    },
    'veloren-valley': {
      title: 'Valley, Veloren',
      hint: 'Compare the foliage in the standard mode and in sRGB, if your monitor has it.',
      good: 'You can see several shades of green. The haze fades smoothly.',
      bad: 'The foliage all looks the same neon green. You can see bands in the haze.',
    },
    'veloren-town': {
      title: 'Town, Veloren',
      hint: 'Watch the red roofs as you switch picture modes.',
      good: 'You can tell the red roofs from the brown ones in the distance. The white steps and blue shadows in the snow are part of the original scene.',
      bad: 'Neighboring red and brown roofs look like the same color. Compare them in the standard mode and in sRGB.',
    },
    'tos-room': {
      title: 'Overgrown room, Tears of Steel',
      hint: 'Look at the bricks and leaves away from the lamps.',
      good: 'You can make out the texture of the bricks and leaves in the shadows.',
      bad: 'To the right of the people the dark bricks merge into one patch with no visible joints. Compare with the Black levels test.',
    },
    'tos-harbor': {
      title: 'City in blue haze, Tears of Steel',
      hint: 'Look at the sky, then at the roofs in the foreground.',
      good: 'The sky changes color smoothly. You can see detail in the roofs.',
      bad: 'Bands or rings in the sky.',
    },
    'tos-skyline': {
      title: 'Beam over an industrial zone, Tears of Steel',
      hint: 'Follow the beam as it fades into the haze.',
      good: 'The beam fades smoothly into the haze. You can make out the buildings at the bottom.',
      bad: 'Bands surround the beam. The bottom of the frame blends into one dark patch.',
    },
    'tos-scrap': {
      title: 'Robot scrapyard, Tears of Steel',
      hint: 'Look at the edges of the metal parts.',
      good: 'Outlines are crisp, without halos.',
      bad: 'Light or dark halos around outlines: lower sharpness in the monitor menu.',
    },
  },

  credits: {
    '0ad': 'Wildfire Games (game), PantheraLeo1359531 (screenshot)',
    veloren: 'Veloren community and team (game), PantheraLeo1359531 (screenshot)',
    tos: '(CC) Blender Foundation, mango.blender.org',
  },
  licDeed: 'en',

  videos: {
    UXqq0ZvbOnk: { by: 'Blender Studio', what: 'Look at the detail in dark scenes and the motion against the snow.' },
    WhWc3b3KhnY: { by: 'Blender Studio', what: 'Check whether colors in the fog change smoothly or show bands.' },
    R6MlUcmOul8: { by: 'Blender Foundation', what: 'Dark scenes with bright light sources and fine detail.' },
    'aqz-KE-bpKQ': { title: 'Big Buck Bunny, 4K 60 fps', by: 'Blender Foundation', what: '60 frames per second. Follow the motion and look at the fur and grass.' },
    LXb3EKWsInQ: { by: 'Jacob and Katie Schwarz', what: 'Foliage, birds and saturated greens. On a monitor without HDR, YouTube plays the standard version.' },
  },

  textTest: {
    sample: 'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. 0123456789',
    size: (n) => `${n} px`,
    serif: 'Serif, 13 px. Hamburgefonstiv, 1Il|O0 {}[]()',
    mono: 'Monospace, 13 px. Hamburgefonstiv, 1Il|O0 {}[]()',
    colored: ['Red on blue', 'Blue on red', 'Green on magenta'],
    preview: 'Hamburgefonstiv',
    motionPreview: 'The quick brown fox jumps',
  },

  ui: {
    key: (k) => `Key ${k}`,
    authors: 'Credits',
    license: 'License',
    original: 'Original size',
    loadPlayer: 'Load player',
    loadPlayerAria: (t) => `Load the YouTube player: ${t}`,
    iframeTitle: (t) => `${t} on YouTube`,
    watch: 'Watch on YouTube',
    fsFail: 'The browser did not switch to full screen. Press F11 (Windows) or ⌃⌘F (macOS).',
    scale1: 'One page pixel maps to one screen pixel.',
    scaleInt: 'Your browser draws the pattern in physical screen pixels.',
    scaleFrac: 'If fine lines look blurry, reset browser zoom to 100% and check the scaling in your system settings.',
    sceneNote: (W, H) => `The browser renders this scene at window size, without compression. Size ${W}×${H} px.`,
    fillMeta: (c) => `Color ${c}. Switch tests with the ← and → keys.`,
    drawFail: 'Your browser couldn’t display the test. Reload the page and try again.',
    sceneDrawing: 'Rendering the scene…',
    motionMeta: 'The frame rate at the top usually comes close to your monitor’s refresh rate. If it’s much lower, close other tabs and reopen the test.',
    imgLoading: 'Loading the image…',
    imgFail: 'The image did not load. Check your connection or open the original via the Source link.',
    imgMeta: (w, h, W, H, mode, author) => `Image ${w}×${h}, window ${W}×${H}. Press Z to change the scale (currently “${mode}”). Credits: ${author}.`,
    good: 'Normal',
    bad: 'Bad',
    source: (lic) => `Source, ${lic}`,
    pos: (i, n) => `${i} of ${n}`,
    modes: { fit: 'fit', fill: 'fill', '1:1': 'pixel for pixel' },
    zoomFlash: (m) => `Scale: ${m}`,
    screen: (w, h) => `Screen about ${w}×${h} px according to the browser`,
    p3: 'P3 gamut supported',
    hdr: 'HDR supported',
    measuring: 'Measuring frame rate…',
    hz: (n) => `The browser updates the frame about ${n} times per second`,
    noHz: 'The frame rate could not be measured. Open “Motion trails and dropped frames” to try again',
    deepLink: 'Press F to show the test full screen. Esc closes it.',
  },

  patterns: {
    blackTitle: 'Black background (0). Find the lowest-numbered square you can still see.',
    whiteTitle: 'White background (255). Find the highest-numbered square you can still see.',
    grayTop: 'Smooth ramp, levels 0–255',
    gray32: '32 steps',
    gray16: '16 steps',
    darkTop: 'Smooth ramp from black to dark gray, levels 0–48',
    darkBottom: '49 steps from black, one level lighter at each step',
    bands: ['Red', 'Green', 'Blue', 'Cyan', 'Magenta', 'Yellow', 'White'],
    skin: 'Skin tones',
    gammaTop: 'Step back or squint. Find the sample whose gray center blends into the stripes. Target around 2.2.',
    gammaBottom: 'If the stripes look blurry, set browser zoom to 100%.',
    grid: ['Checkerboard 1×1 px', 'Vertical lines, 1 px', 'Horizontal lines, 1 px', 'RGB color columns', 'Checkerboard 2×2 px', 'Concentric rings'],
  },

  motion: {
    hz: (n) => `${n} frames per second`,
    measuring: 'measuring…',
    step: (v) => `, ${num(v)} px per frame`,
    line: (hz, speed, step) => `Browser: ${hz}. Speed ${speed} px/s${step}. Change speed with ↑ and ↓.`,
    pause: 'P pauses.',
    resume: 'P resumes.',
    badge: 'Hz',
    phrase: 'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs 0123456789. ',
  },
};
