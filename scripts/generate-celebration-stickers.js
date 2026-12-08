/**
 * Writes the animated celebration stickers (Lottie JSON) to assets/lottie/celebration-stickers/.
 * Each file is named after its sticker key, which is what the API stores with a wish, so a key must
 * never be renamed once shipped. The app lists them in src/features/celebrations/utils/stickers.ts.
 *
 * Shapes only (no images, no text layers), so the files are small and render the same on iOS and Android.
 *
 * Run after changing a sticker:  npm run stickers
 */
/* global __dirname */
const fs = require("fs");
const path = require("path");

const SIZE = 200;
const FPS = 30;
const FRAMES = 72; // 2.4 s, looped

const outDir = path.join(__dirname, "..", "assets", "lottie", "celebration-stickers");

// ---------------------------------------------------------------------------------------------
// Lottie building blocks

const hex = (value) => {
  const number = parseInt(value.slice(1), 16);
  return [((number >> 16) & 255) / 255, ((number >> 8) & 255) / 255, (number & 255) / 255, 1].map(
    (part) => Math.round(part * 1000) / 1000,
  );
};
const round = (value) => {
  if (Array.isArray(value)) return value.map(round);
  if (typeof value === "number") return Math.round(value * 100) / 100;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, part]) => [key, round(part)]));
  return value;
};
const fixed = (value) => ({ a: 0, k: round(value) });

/** Keyframes as [frame, value] pairs; eases in and out between each. */
function animated(keyframes, ease = "inOut") {
  const outX = ease === "out" ? 0.2 : 0.33;
  const inX = ease === "out" ? 0.4 : 0.67;
  // Keep one keyframe per frame (a zero delay repeats frame 0): the later one wins.
  const unique = keyframes.filter(([frame], index) => index === keyframes.length - 1 || keyframes[index + 1][0] !== frame);
  if (unique.some(([frame], index) => index > 0 && frame < unique[index - 1][0])) {
    throw new Error(`Keyframes out of order: ${unique.map(([frame]) => frame).join(", ")}`);
  }
  return {
    a: 1,
    k: unique.map(([frame, value], index) => {
      const values = Array.isArray(value) ? value : [value];
      const key = { t: frame, s: round(values) };
      if (index < unique.length - 1) {
        key.o = { x: values.map(() => outX), y: values.map(() => 0) };
        key.i = { x: values.map(() => inX), y: values.map(() => 1) };
      }
      return key;
    }),
  };
}

const fill = (color) => ({ ty: "fl", c: fixed(hex(color)), o: fixed(100), r: 1, nm: "Fill" });
const stroke = (color, width) => ({ ty: "st", c: fixed(hex(color)), o: fixed(100), w: fixed(width), lc: 2, lj: 2, nm: "Stroke" });
const ellipse = (width, height, at = [0, 0]) => ({ ty: "el", p: fixed(at), s: fixed([width, height]), nm: "Ellipse" });
const rect = (width, height, radius = 0) => ({ ty: "rc", p: fixed([0, 0]), s: fixed([width, height]), r: fixed(radius), nm: "Rect" });
const star = (points, outer, inner) => ({
  ty: "sr", sy: 1, p: fixed([0, 0]), r: fixed(0), pt: fixed(points), ir: fixed(inner), is: fixed(0), or: fixed(outer), os: fixed(0), nm: "Star",
});
/** A path from vertices with in/out tangents relative to each vertex. */
const pathShape = (vertices, inTangents, outTangents, isClosed = true) => ({
  ty: "sh", ks: fixed({ i: inTangents, o: outTangents, v: vertices, c: isClosed }), nm: "Path",
});

const groupTransform = () => ({
  ty: "tr", p: fixed([0, 0]), a: fixed([0, 0]), s: fixed([100, 100]), r: fixed(0), o: fixed(100), sk: fixed(0), sa: fixed(0), nm: "Transform",
});
const group = (name, items) => ({ ty: "gr", nm: name, it: [...items, groupTransform()] });

let layerIndex = 0;
/** A shape layer; transform values may be fixed or `animated(...)`. */
function layer(name, shapes, { position = [SIZE / 2, SIZE / 2], anchor = [0, 0], scale = [100, 100], rotation = 0, opacity = 100 } = {}) {
  layerIndex += 1;
  const asProperty = (value) => (value && value.a === 1 ? value : fixed(value));
  return {
    ddd: 0, ind: layerIndex, ty: 4, nm: name, sr: 1, ao: 0, bm: 0, ip: 0, op: FRAMES, st: 0,
    ks: { o: asProperty(opacity), r: asProperty(rotation), p: asProperty(position), a: asProperty(anchor), s: asProperty(scale) },
    shapes,
  };
}

function animation(name, layers) {
  layerIndex = 0;
  // Lottie draws the first layer on top; the builders list back-to-front, so reverse.
  return { v: "5.7.4", fr: FPS, ip: 0, op: FRAMES, w: SIZE, h: SIZE, nm: name, ddd: 0, assets: [], layers: layers.reverse() };
}

/** Deterministic "random" so regenerating gives the same files. */
function seeded(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const PARTY = ["#F472B6", "#FB923C", "#FBBF24", "#34D399", "#60A5FA", "#A78BFA", "#F87171"];
const GOLD = ["#FBBF24", "#F59E0B", "#FDE68A", "#FCD34D"];

// ---------------------------------------------------------------------------------------------
// Stickers (a factory per sticker: each call resets the layer index)

/** Paper pieces burst from the middle, flip, drift down and fade. */
function confettiBurst() {
  const random = seeded(7);
  const center = [SIZE / 2, SIZE / 2 + 10];
  const pieces = [];
  for (let index = 0; index < 28; index += 1) {
    const angle = (index / 28) * Math.PI * 2 + random() * 0.4;
    const distance = 55 + random() * 35;
    const target = [center[0] + Math.cos(angle) * distance, center[1] + Math.sin(angle) * distance - 18];
    const fallen = [target[0] + (random() - 0.5) * 16, target[1] + 26 + random() * 18];
    const color = PARTY[index % PARTY.length];
    const delay = Math.floor(random() * 6);
    const spin = (random() > 0.5 ? 1 : -1) * (240 + random() * 300);
    const isRound = index % 4 === 0;
    pieces.push(
      layer(`piece ${index}`, [group("piece", [isRound ? ellipse(9, 9) : rect(12, 6, 1.5), fill(color)])], {
        position: animated([[delay, center], [delay + 18, target], [delay + 60, fallen]], "out"),
        rotation: animated([[delay, 0], [delay + 60, spin]]),
        scale: animated([[delay, [0, 0]], [delay + 5, [100, 100]], [delay + 30, [100, 100]], [delay + 60, [100, 30]]]),
        opacity: animated([[0, 100], [delay + 40, 100], [Math.min(delay + 62, FRAMES - 1), 0]]),
      }),
    );
  }
  return animation("confetti-burst", pieces);
}

/** Three balloons bobbing on their strings. */
function balloons() {
  const knot = pathShape([[0, 0], [-5, 7], [5, 7]], [[0, 0], [0, 0], [0, 0]], [[0, 0], [0, 0], [0, 0]]);
  const string = pathShape([[0, 7], [0, 70]], [[0, 0], [8, -22]], [[-8, 20], [0, 0]], false);
  const shine = ellipse(9, 15, [-10, -40]);
  const items = [
    { color: "#F472B6", at: [62, 172], phase: 0, tilt: -10 },
    { color: "#60A5FA", at: [138, 176], phase: 24, tilt: 10 },
    { color: "#FBBF24", at: [100, 160], phase: 12, tilt: 0 },
  ];
  return animation(
    "balloons",
    items.map(({ color, at, phase, tilt }, index) => {
      const bob = (frame) => [frame, [at[0], at[1] + 7 * Math.sin(((frame + phase) / FRAMES) * Math.PI * 2)]];
      const sway = (frame) => [frame, tilt + 5 * Math.sin(((frame + phase) / FRAMES) * Math.PI * 2 + 1)];
      const frames = [0, 18, 36, 54, FRAMES];
      return layer(
        `balloon ${index}`,
        [
          group("shine", [shine, fill("#FFFFFF")]),
          group("string", [string, stroke("#94A3B8", 1.6)]),
          group("knot", [knot, fill(color)]),
          group("balloon", [ellipse(48, 58, [0, -29]), fill(color)]),
        ].map((item, order) => (order === 0 ? { ...item, it: [...item.it.slice(0, -1), { ...groupTransform(), o: fixed(55) }] } : item)),
        {
          // Anchored at the string's end, so the balloon sways from where it is held.
          position: animated(frames.map(bob)),
          anchor: [0, 70],
          rotation: animated(frames.map(sway)),
        },
      );
    }),
  );
}

const HEART = pathShape(
  [[0, 28], [-28, -4], [0, -16], [28, -4]],
  [[10, -10], [0, 12], [0, -18], [0, -22]],
  [[-10, -10], [0, -22], [0, -18], [0, 12]],
);

/** A beating heart with small hearts floating up around it. */
function hearts() {
  const floaters = [
    { x: 46, color: "#F472B6", delay: 0, size: 38 },
    { x: 154, color: "#FB7185", delay: 20, size: 32 },
    { x: 70, color: "#F9A8D4", delay: 40, size: 28 },
    { x: 132, color: "#F472B6", delay: 52, size: 30 },
  ].map(({ x, color, delay, size }, index) =>
    layer(`floater ${index}`, [group("heart", [HEART, fill(color)])], {
      position: animated([[0, [x, 170]], [delay, [x, 170]], [Math.min(delay + 40, FRAMES), [x + (index % 2 ? 10 : -10), 60]]], "out"),
      scale: animated([[0, [0, 0]], [delay, [0, 0]], [delay + 8, [size, size]], [Math.min(delay + 40, FRAMES), [size * 0.8, size * 0.8]]]),
      opacity: animated([[0, 0], [delay, 0], [delay + 6, 100], [Math.min(delay + 30, FRAMES - 2), 100], [Math.min(delay + 40, FRAMES), 0]]),
    }),
  );
  const beat = [[0, 100], [8, 118], [16, 100], [24, 112], [34, 100], [FRAMES, 100]].map(([frame, size]) => [frame, [size * 1.4, size * 1.4]]);
  const main = layer("heart", [group("shine", [ellipse(10, 14, [-14, -10]), fill("#FFE4EC")]), group("heart", [HEART, fill("#EF4444")])], {
    position: [SIZE / 2, SIZE / 2 + 4],
    scale: animated(beat),
  });
  return animation("hearts", [...floaters, main]);
}

/** Golden four-point sparkles twinkling around a big star. */
function sparkles() {
  const spots = [
    { at: [48, 52], size: 60, delay: 0 },
    { at: [156, 60], size: 48, delay: 14 },
    { at: [150, 150], size: 56, delay: 28 },
    { at: [50, 146], size: 44, delay: 42 },
    { at: [100, 30], size: 36, delay: 48 },
  ];
  const twinkles = spots.map(({ at, size, delay }, index) => {
    // Every twinkle ends inside the loop (delay + 24 <= FRAMES), so the loop never jumps.
    const keys = [[0, [0, 0]], [delay, [0, 0]], [delay + 10, [size, size]], [delay + 24, [0, 0]], [FRAMES, [0, 0]]];
    return layer(`sparkle ${index}`, [group("sparkle", [star(4, 40, 9), fill(GOLD[index % GOLD.length])])], {
      position: at,
      scale: animated(keys),
      rotation: animated([[0, 0], [FRAMES, 90]]),
    });
  });
  // The first group is drawn on top.
  const main = layer("star", [group("star", [star(5, 44, 20), fill("#F59E0B")]), group("glow", [star(5, 52, 26), fill("#FDE68A")])], {
    position: [SIZE / 2, SIZE / 2 + 4],
    scale: animated([[0, [100, 100]], [18, [112, 112]], [36, [100, 100]], [54, [108, 108]], [FRAMES, [100, 100]]]),
    rotation: animated([[0, -6], [36, 6], [FRAMES, -6]]),
  });
  return animation("sparkles", [main, ...twinkles]);
}

/** Three firework bursts, one after another. */
function fireworks() {
  const bursts = [
    { at: [70, 70], start: 0, color: "#F472B6", radius: 46 },
    { at: [136, 92], start: 20, color: "#60A5FA", radius: 52 },
    { at: [88, 140], start: 40, color: "#FBBF24", radius: 42 },
  ];
  const dots = [];
  bursts.forEach(({ at, start, color, radius }, burst) => {
    const count = 12;
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2;
      const to = [at[0] + Math.cos(angle) * radius, at[1] + Math.sin(angle) * radius + 6];
      const end = start + 28;
      dots.push(
        layer(`burst ${burst} dot ${index}`, [group("dot", [index % 2 ? ellipse(8, 8) : star(4, 7, 2.5), fill(index % 3 === 0 ? "#FFFFFF" : color)])], {
          position: animated([[0, at], [start, at], [start + 16, to], [end, [to[0], to[1] + 8]]], "out"),
          scale: animated([[0, [0, 0]], [start, [0, 0]], [start + 3, [130, 130]], [end, [40, 40]]]),
          opacity: animated([[0, 0], [start, 0], [start + 2, 100], [start + 18, 100], [end, 0]]),
        }),
      );
    }
    dots.push(
      layer(`burst ${burst} flash`, [group("flash", [ellipse(26, 26), fill(color)])], {
        position: at,
        scale: animated([[0, [0, 0]], [start, [0, 0]], [start + 4, [100, 100]], [start + 12, [0, 0]]]),
        opacity: animated([[0, 0], [start, 0], [start + 2, 80], [start + 12, 0]]),
      }),
    );
  });
  return animation("fireworks", dots);
}

const STICKERS = {
  "confetti-burst": confettiBurst,
  balloons,
  hearts,
  sparkles,
  fireworks,
};

fs.mkdirSync(outDir, { recursive: true });
for (const [key, build] of Object.entries(STICKERS)) {
  const file = path.join(outDir, `${key}.json`);
  fs.writeFileSync(file, JSON.stringify(build()));
  console.log(`${path.relative(process.cwd(), file)}  ${fs.statSync(file).size} bytes`);
}
