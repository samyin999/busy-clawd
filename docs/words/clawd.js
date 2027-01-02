var Clawd = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all2) => {
    for (var name in all2)
      __defProp(target, name, { get: all2[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // page/entry.ts
  var entry_exports = {};
  __export(entry_exports, {
    all: () => all,
    draw: () => draw
  });

  // mod/hooks/pixels.ts
  var PER_COLUMN = 16 / 3;
  var WIDTH = 96;
  var HELPER_WIDTH = 38;
  var INSET = 2;
  var MOST_HELPERS = 5;
  var HEIGHT = 48;
  var CLAY = "#d97757";
  var HAND = "#bf5f3e";
  var INK = "#1f1e1d";
  var PAPER = "#f4f1ea";
  var LINE = "#9aa8a0";
  var GREEN = "#2f8560";
  var MINT = "#8fd0b1";
  var GOLD = "#f2bd4b";
  var RED = "#c8323c";
  var BLUE = "#6aabf1";
  var PALE = "#c9d6ce";
  var GRAY = "#7f958a";
  var LEFT = 12;
  var paint = {
    parts: [],
    origin: LEFT,
    drop: 0,
    isBlinking: false,
    into: 1,
    lean: 0,
    toMinis: -3,
    shrug: 0,
    raised: [0, 0],
    dip: 0,
    turned: 0,
    head: [0, 0],
    moved: [0, 0],
    arms: [[0, 0], [0, 0]],
    isCoarse: false,
    isCoarsest: false,
    wider: 0
  };
  var isBack = () => Math.abs(paint.turned) > 12;
  var clicked = {};
  var half = (n) => Math.round(n * 2) / 2;
  var lay = (x, y, width, h, color) => {
    const left = x + half(paint.origin);
    const from = y + half(paint.drop);
    const top = Math.max(0, from);
    const height = Math.min(HEIGHT, from + h) - top;
    if (width > 0 && height > 0) paint.parts.push([left, top, width, height, color]);
  };
  var fitted = (left, top, right, bottom) => {
    const { fit } = paint;
    if (fit === void 0) return { left, top, right, bottom };
    const [x, y] = fit;
    return { left: x + half(left / 2), top: y + half(top / 2), right: x + half(right / 2), bottom: y + half(bottom / 2) };
  };
  var put = (x, y, w, h, color) => {
    const { window, fit } = paint;
    if (window === void 0 && fit === void 0) return lay(x, y, w, h, color);
    const { left, top, right, bottom } = fitted(x, y, x + w, y + h);
    if (window === void 0) return lay(left, top, right - left, bottom - top, color);
    const from = Math.max(left, window.left);
    const high = Math.max(top, window.top);
    lay(from, high, Math.min(right, window.right) - from, Math.min(bottom, window.bottom) - high, color);
  };
  var within = (x, y, x2, y2, draw2) => {
    const { window: outer } = paint;
    const { left, top, right, bottom } = fitted(x, y, x2, y2);
    paint.window = outer === void 0 ? { left, top, right, bottom } : { left: Math.max(left, outer.left), top: Math.max(top, outer.top), right: Math.min(right, outer.right), bottom: Math.min(bottom, outer.bottom) };
    if (paint.window.left < paint.window.right && paint.window.top < paint.window.bottom) draw2();
    paint.window = outer;
  };
  var r = (x, y, w, h, color) => put(Math.round(x), Math.round(y), Math.round(w), Math.round(h), color);
  var MOST_PARTS = 750;
  var drawnBy = (draw2) => {
    const { parts, origin, drop, window, fit } = paint;
    Object.assign(paint, { parts: [], origin: 0, drop: 0, window: void 0, fit: void 0 });
    draw2();
    const drawn = paint.parts;
    Object.assign(paint, { parts, origin, drop, window, fit });
    return drawn;
  };
  var widened = (q) => q < 8 ? q : q > 16 ? q + paint.wider : q + Math.round(paint.wider / 2);
  var cutFor = (x, draw2) => {
    if (paint.wider === 0) return draw2();
    drawnBy(draw2).forEach(([left, y, w, h, color]) => put(x + widened(left - x), y, widened(left + w - x) - widened(left - x), h, color));
  };
  var thin = () => paint.fit === void 0 ? 0.5 : 1;
  var edge = (x, y, w, h) => {
    if (paint.isCoarse) return;
    const by = thin();
    if (fitted(x, y, x, y).top + half(paint.drop) < HEIGHT) put(x - by, y - by, w + by * 2, h + by * 2, LINE);
  };
  var onMini = (x, y, draw2) => {
    const { fit, turned } = paint;
    Object.assign(paint, { fit: [x, y], turned: 0 });
    draw2();
    Object.assign(paint, { fit, turned });
  };
  var times = (n, fn) => {
    for (let i = 0; i < n; i++) fn(i);
  };
  var ease = (t, from, to) => {
    const p = Math.max(0, Math.min(1, (t - from) / (to - from)));
    return (1 - Math.cos(p * Math.PI)) / 2;
  };
  var pick = (list3, i) => list3[i % list3.length] ?? list3[0];
  var stamp = (x, y, rows, inks) => rows.forEach((row, j) => {
    for (const run of row.matchAll(/([^.])\1*/g)) put(x + run.index / 2, y + j / 2, run[0].length / 2, 0.5, inks[run[1] ?? ""] ?? INK);
  });
  var miniEyes = () => paint.isCoarse ? [3, 9] : [4, 11];
  var dressed = {};
  var OFF_BY = 0.5;
  var STEP = 4;
  var toStep = (n) => STEP * Math.round(n / STEP);
  var wornHigh = () => dressed.cap ?? (paint.isCoarse ? 0 : void 0);
  var settled = (x, y, tall = wornHigh()) => {
    if (tall === void 0) return [Math.round(x), Math.round(y)];
    const drop = half(paint.drop);
    return [toStep(x), Math.max(tall, toStep(y + drop)) - drop];
  };
  var dotted = (x, y, rows, inks) => {
    const drop = half(paint.drop);
    const [left, top] = [2 * Math.round(x / 2), toStep(y + drop) - drop];
    rows.forEach((row, j) => {
      for (const { 0: some, index } of row.matchAll(/([^.])\1*/g)) put(left + index * 2, top + j * STEP, some.length * 2, STEP, inks[some[0] ?? ""] ?? INK);
    });
  };
  var beside = (x) => wornHigh() === void 0 ? x : toStep(x);
  var body = (x, y, h = 16) => {
    const dip = Math.round(paint.dip);
    const [left, top] = settled(x + paint.lean, y + dip);
    const isSmooth = wornHigh() === void 0;
    if (isSmooth) r(x + paint.lean, y + dip, 24, h - dip, CLAY);
    else put(left, top, 24, y + h - top, CLAY);
    paint.head = [left, top];
    paint.moved = isSmooth ? [0, 0] : [left - x - paint.lean, top - y - dip];
    dressed.body?.(left, top, Math.round(isSmooth ? h - dip : y + h - top));
  };
  var stub = (x, y, isRight = false) => {
    const up = paint.shrug + paint.raised[isRight ? 1 : 0];
    const left = isRight ? beside(x + 1 + paint.lean) - 1 : beside(x + paint.lean);
    r(left, y - up, 5, 4, CLAY);
    const at3 = [Math.round(left), Math.round(y - up)];
    paint.arms = isRight ? [paint.arms[0], at3] : [at3, paint.arms[1]];
    if (dressed.arm === void 0) return;
    const { length } = paint.parts;
    dressed.arm(at3[0], at3[1], isRight);
    dressed.sleeve = paint.parts.length - length;
  };
  var legs = (x, y) => [2, 6, 16, 20].forEach((q) => r(beside(x) + q, y - 1, 2, 5, CLAY));
  var hand = (x, y) => r(x, y - paint.shrug, 4, 4, HAND);
  var keys = (x, y, n, gap) => times(n, (i) => r(x + i * gap, y, gap > 3 ? 2 : 1, 1, GRAY));
  var REACH = { open: [0, 2], shut: [1, 3], happy: [2, 4], peek: [1, 3], stir: [1, 3] };
  var inView = (left, y, look, gap) => {
    const { view } = dressed;
    if (view === void 0) return [left, y, gap];
    const [x, top] = paint.head;
    const [before, after2] = REACH[look];
    const [from, to] = [x + widened(view[0]) + before, x + widened(view[1]) - after2];
    const wide = Math.min(gap, to - from);
    return [Math.max(from, Math.min(to - wide, left)), Math.max(top + (view[3] ?? 0), Math.min(y, top + view[2] - 4)), wide];
  };
  var eyes = (toLeft, up, look, apart2 = 12) => {
    const [along3, down] = paint.moved;
    const [ahead, high] = wornHigh() === void 0 ? [toLeft, up] : [toLeft + along3, paint.head[1] + Math.max(STEP, toStep(up + down - paint.head[1]))];
    if (clicked.him?.(ahead, high, apart2) === true) return;
    dressed.face?.(...inView(ahead, high, "open", apart2));
    const [left, y, gap] = inView(ahead, high, look === "open" && paint.isBlinking ? "shut" : look, apart2);
    [left, left + gap].forEach((x, i) => {
      if (look === "open" && !paint.isBlinking || look === "peek" && i === 1) return r(x, y, 2, 4, INK);
      if (look === "stir" && i === 1) return r(x, y + 2, 2, 2, INK);
      if (look !== "happy") return r(x - 1, y + (wornHigh() === void 0 ? 2 : 1), 4, 1, INK);
      r(x - 2, y + 2, 2, 2, INK);
      r(x, y, 2, 2, INK);
      r(x + 2, y + 2, 2, 2, INK);
    });
  };

  // mod/hooks/caps.ts
  var INKS = { r: "#C8323C", w: "#D8DED8", o: "#F2BD4B", v: "#8A5FD0", k: "#5A5D70" };
  var isCap = (color) => color !== void 0 && /[A-F]/.test(color);
  var ACROSS = 2;
  var his = (letter2) => INKS[letter2] ?? "";
  var spelled = (head, rows, inkOf2) => {
    const pieces = rows.flatMap((row, j) => [...row.matchAll(/([^.])\1*/g)].map(({ 0: run, index }) => [head / 2 - row.length + index * ACROSS, (j - rows.length) * STEP, run.length * ACROSS, inkOf2(run.charAt(0))]));
    return (x, y) => pieces.forEach(([left, top, wide, ink2]) => put(x + left, y + top, wide, STEP, ink2));
  };
  var without = ([x, y, w, h, color], [left, top, right, low]) => {
    if (x >= right || x + w <= left || y >= low || y + h <= top) return [[x, y, w, h, color]];
    if (color.length > 7) return [];
    const [from, to] = [Math.max(y, top), Math.min(y + h, low)];
    const all2 = [[x, y, w, from - y, color], [x, to, w, y + h - to, color], [x, from, left - x, to - from, color], [right, from, x + w - right, to - from, color]];
    return all2.filter(([, , wide, high]) => wide > 0 && high > 0);
  };
  var pictured = (draw2) => {
    const { length } = paint.parts;
    draw2();
    paint.parts.forEach((part, i) => {
      if (i >= length && isCap(part[4])) paint.parts[i] = [part[0], part[1], part[2], part[3], part[4].toLowerCase()];
    });
  };
  var [LONGEST, LITTLE] = [24, 144];
  var makingWay = (parts) => {
    const worn2 = parts.filter(([, , , , color]) => isCap(color));
    if (worn2.length === 0) return [...parts];
    const space = worn2.map(([x, y, w, h]) => [x - ACROSS, y, x + w + ACROSS, y + h]);
    const isPassing = ([, , w, h, color]) => Math.max(w, h) <= LONGEST && w * h <= LITTLE && color !== CLAY && (color !== HAND || w !== h);
    return [...parts.filter(([, , , , color]) => !isCap(color)).flatMap((part) => isPassing(part) ? space.reduce((left, one) => left.flatMap((piece) => without(piece, one)), [part]) : [part]), ...worn2];
  };
  var cap = (name, rows, minis, inkOf2 = his) => ({
    name,
    tall: rows.length * STEP,
    his: rows,
    draw: spelled(24, rows, inkOf2),
    ...minis !== void 0 && { minis, onMini: spelled(12, minis, inkOf2) }
  });
  var CAPS = {
    santa: cap(
      "Santa hat",
      [
        ".........rrww.",
        //
        ".......rrrrrr.",
        ".......wwwwwww"
      ],
      [
        "..rrww",
        //
        "wwwwww"
      ]
    ),
    wizard: cap(
      "Wizard’s hat",
      [
        "........vv......",
        //
        "......vvvv......",
        "....oooooooo....",
        "vvvvvvvvvvvvvvvv"
      ],
      [
        "..vv..",
        //
        "..oo..",
        "vvvvvv"
      ]
    ),
    top: cap(
      "Top hat",
      [
        "....kkkkkkkk....",
        //
        "....kkkkkkkk....",
        "....rrrrrrrr....",
        "kkkkkkkkkkkkkkkk"
      ],
      [
        "..kk..",
        //
        "..rr..",
        "kkkkkk"
      ]
    ),
    crown: cap(
      "Crown",
      [
        "..oo.oo.oo..",
        //
        "..oooooooo.."
      ],
      [
        "o.oo.o",
        //
        "oooooo"
      ]
    )
  };

  // mod/hooks/cells.ts
  var ACROSS2 = 4;
  var DOWN = 8;
  var ROWS = HEIGHT / DOWN;
  var columnsFor = (room) => Math.ceil((WIDTH + room * HELPER_WIDTH) / ACROSS2);
  var OLDER = {
    0: 32,
    1: 118440,
    2: 118443,
    3: 129922,
    5: 9624,
    10: 9629,
    15: 9600,
    20: 130022,
    40: 130023,
    63: 129925,
    64: 118435,
    80: 9622,
    85: 9612,
    90: 9630,
    95: 9627,
    128: 118432,
    160: 9623,
    165: 9626,
    170: 9616,
    175: 9628,
    192: 9602,
    240: 9604,
    245: 9625,
    250: 9631,
    252: 9606,
    255: 9608
  };
  var ALL = Array.from({ length: 256 }, (_, mask) => mask);
  var BITS = [0, 1, 2, 3, 4, 5, 6, 7];
  var NEWER = 118016;
  var newer = ALL.filter((mask) => OLDER[mask] === void 0);
  var BLOCKS = ALL.map((mask) => String.fromCodePoint(OLDER[mask] ?? NEWER + newer.indexOf(mask)));
  var SCARCE = { 1: 5, 2: 10, 20: 21, 40: 42, 64: 80, 128: 160 };
  var scarce = new Map(Object.keys(SCARCE).map((mask) => [BLOCKS[Number(mask)] ?? "", Number(mask)]));
  var signed = (color, sign2) => color + sign2;
  var signOf = (color) => color?.[7];
  var behindIn = (color) => color.slice(8) || void 0;
  var [LINE_IN, LINE_LOW, LINE_LEFT, LINE_RIGHT, SMILE] = ["━", "▂", "╸", "╺", "^"];
  var SIGNS = {
    [LINE_IN]: [[0, 3, 4, 2]],
    [LINE_LEFT]: [[0, 3, 2, 2]],
    [LINE_RIGHT]: [[2, 3, 2, 2]],
    [SMILE]: [[1.5, 1, 1, 1], [0.5, 2, 1, 1], [2.5, 2, 1, 1]],
    "─": [[0, 3.5, 4, 1]],
    "│": [[1.5, 0, 1, 8]],
    "╭": [[2.5, 3.5, 1.5, 1], [1.5, 4.5, 1, 3.5]],
    "╮": [[0, 3.5, 1.5, 1], [1.5, 4.5, 1, 3.5]],
    z: [[0.5, 3, 3, 1], [2, 4, 1, 1], [1, 5, 1, 1], [0.5, 6, 3, 1]],
    Z: [[0.5, 1, 3, 1], [2.5, 2, 1, 1], [2, 3, 1, 1], [1, 4, 1, 1], [0.5, 5, 1, 1], [0.5, 6, 3, 1]]
  };
  var known = /* @__PURE__ */ new Map();
  var rgb = (color) => {
    const now = known.get(color) ?? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    known.set(color, now);
    return now;
  };
  var light = (color) => {
    const [red, green, blue] = rgb(color);
    return 0.3 * red + 0.59 * green + 0.11 * blue;
  };
  var apart = (one, other2) => {
    const [a, b] = [rgb(one), rgb(other2)];
    const lighter = light(one) - light(other2);
    return lighter ** 2 + 3 * ((a[0] - b[0] - lighter) ** 2 + (a[2] - b[2] - lighter) ** 2);
  };
  var isDark = (color) => light(color) < 60;
  var nearest = (colors) => {
    const off = (color) => colors.reduce((sum, one) => sum + apart(one, color), 0);
    return [...new Set(colors)].sort((a, b) => off(a) - off(b))[0];
  };
  var nearestTwo = (colors) => {
    const each = [...new Set(colors)];
    let best;
    let least = Number.POSITIVE_INFINITY;
    each.forEach(
      (a2, i) => each.slice(i + 1).forEach((b2) => {
        const off = colors.reduce((sum, one) => sum + Math.min(apart(one, a2), apart(one, b2)), 0);
        if (off < least) [best, least] = [[a2, b2], off];
      })
    );
    if (best === void 0) return void 0;
    const [a, b] = best;
    return colors.filter((one) => apart(one, a) <= apart(one, b)).length * 2 >= colors.length ? [a, b] : [b, a];
  };
  var NIGHT = "#191918";
  var inked = (run) => ({ ...run, ...run.color === INK && { color: NIGHT }, ...run.backgroundColor === INK && { backgroundColor: NIGHT } });
  var maskOf = (dots2, isIn5) => dots2.reduce((sum, dot2, i) => sum + (dot2 !== void 0 && isIn5(dot2) ? 1 << i : 0), 0);
  var CLOSE = 5e3;
  var groupsOf = (mask) => {
    const groups = [];
    for (let left = mask; left !== 0; ) {
      let group = left & -left;
      for (let last = 0; last !== group; ) {
        last = group;
        group |= ((group & 85) << 1 | (group & 170) >> 1 | group << 2 | group >> 2) & mask;
      }
      groups.push(group);
      left &= ~group;
    }
    const size = (group) => BITS.filter((i) => group >> i & 1).length;
    return groups.sort((a, b) => size(a) - size(b));
  };
  var openBlock = (dots2, hasEye) => {
    const shown = hasEye || dots2.includes(CLAY) || dots2.includes(PALE) ? dots2.map((dot2) => dot2 === INK ? void 0 : dot2) : dots2;
    const colorOf = (group) => {
      const its = shown.map((dot2, i) => (group >> i & 1) === 1 ? dot2 : void 0);
      const lit = its.map((dot2) => dot2 === void 0 || isDark(dot2) ? void 0 : dot2);
      const top = lit.findIndex((dot2) => dot2 !== void 0) & ~1;
      const isUnder = lit.includes(CLAY) && !lit.slice(top, top + 2).includes(CLAY);
      const all2 = lit.every((dot2) => dot2 === void 0) ? its : isUnder ? lit.filter((dot2) => dot2 !== CLAY) : lit.includes(CLAY) ? [CLAY] : lit;
      return nearest(all2.filter((dot2) => dot2 !== void 0));
    };
    const groups = groupsOf(maskOf(shown, () => true));
    const color = colorOf(groups.at(-1) ?? 0);
    if (color === void 0) return { text: " " };
    const mask = groups.filter((group) => apart(colorOf(group) ?? color, color) < CLOSE).reduce((sum, group) => sum | group, 0);
    return { text: BLOCKS[mask] ?? " ", color };
  };
  var wornBlock = (dots2) => {
    const [color = "", other2] = [...new Set(dots2.filter(isCap))];
    const mask = maskOf(dots2, (one) => one === color);
    if (other2 !== void 0) return { text: BLOCKS[mask] ?? " ", color, backgroundColor: other2 };
    const behind2 = dots2.includes(void 0) ? void 0 : dots2.find((one) => one === CLAY) ?? nearest(dots2.filter((one) => one !== void 0 && one !== color));
    return { text: BLOCKS[mask] ?? " ", color, ...behind2 !== void 0 && { backgroundColor: behind2 } };
  };
  var needs = (sign2) => sign2 === LINE_LEFT || sign2 === LINE_RIGHT ? 2 : sign2 === LINE_IN || sign2 === LINE_LOW || sign2 === SMILE ? 4 : 8;
  var signBlock = (dots2, marked, sign2) => {
    const others = dots2.filter((dot2) => dot2 !== marked);
    const behind2 = others.filter((dot2) => dot2 !== void 0);
    const back = behindIn(marked) ?? (behind2.includes(CLAY) ? CLAY : nearest(behind2));
    if (dots2.length - others.length < needs(sign2) || behind2.length < others.length) return blockOf(dots2.map((dot2) => dot2 === marked ? back : dot2), false);
    return { text: sign2, color: marked.slice(0, 7), ...back !== void 0 && { backgroundColor: back } };
  };
  var blockOf = (dots2, hasEye) => {
    if (dots2.some(isCap)) return wornBlock(dots2.map((dot2) => signOf(dot2) === void 0 ? dot2 : CLAY));
    const marked = dots2.find((dot2) => signOf(dot2) !== void 0);
    if (marked !== void 0) return signBlock(dots2, marked, signOf(marked) ?? "");
    if (dots2.includes(void 0)) return openBlock(dots2, hasEye);
    const filled = dots2;
    const around2 = hasEye ? nearest(filled.filter((color2) => color2 !== INK)) : void 0;
    const two = around2 === void 0 ? nearestTwo(filled) : [around2, INK];
    if (two === void 0) return { text: " ", backgroundColor: filled[0] ?? "" };
    const [back, color] = two;
    const mask = maskOf(dots2, (one) => apart(one, color) < apart(one, back));
    if (SCARCE[mask] !== void 0) return { text: BLOCKS[255 - mask] ?? " ", color: back, backgroundColor: color };
    return { text: BLOCKS[mask] ?? " ", color, backgroundColor: back };
  };
  var KEPT = 4e3;
  var made = /* @__PURE__ */ new Map();
  var characterOf = (dots2, hasEye) => {
    const key = `${hasEye} ${dots2.join()}`;
    const one = made.get(key) ?? blockOf(dots2, hasEye);
    if (made.size >= KEPT) made.clear();
    made.set(key, one);
    return one;
  };
  var rowOf = ([, y, , h]) => Math.round((y + Math.ceil(h / 2) - 2) / 4);
  var writingIn = (parts) => {
    const thin2 = parts.filter(([, , w, h]) => h === 2 || h === 3 && w === 2);
    const far = ([x, y, w, h], [left, top, wide, high]) => x < left + wide + 8 && left < x + w + 8 ? Math.abs(y + h / 2 - top - high / 2) : 0;
    const hasOther = (one, from, to) => thin2.some((other2) => far(one, other2) > from && far(one, other2) < to);
    return new Map(thin2.filter((one) => hasOther(one, 3, 5) && !hasOther(one, 1, 3)).map((one) => [one, rowOf(one) % 2 === 0]));
  };
  var lidRow = (y) => Math.round((y - 1.5) / 4);
  var facesIn = (parts, margin) => {
    const all2 = /* @__PURE__ */ new Map();
    const isLid = (part) => part?.[4] === INK && part[3] === 1 && part[2] >= 2 && part[2] <= 4;
    const middle = ([x, , w]) => x + w / 2 + margin;
    const columnsOf = (a, b) => {
      if (b === void 0) return [Math.floor(middle(a) / ACROSS2), 0];
      const apart2 = Math.max(1, Math.round((middle(b) - middle(a) - 0.5) / ACROSS2));
      const first = Math.round((middle(a) + middle(b)) / 2 / ACROSS2 - (apart2 + 1) / 2);
      return [first, first + apart2];
    };
    parts.forEach((part, i) => {
      if (all2.has(part)) return;
      if (isLid(part)) {
        const row2 = lidRow(part[1]);
        if (part[2] < 4) {
          const dot2 = Math.floor(middle(part) / 2);
          return void all2.set(part, { sign: dot2 % 2 === 0 ? LINE_LEFT : LINE_RIGHT, column: dot2 >> 1, row: row2, half: dot2 % 2 === 0 ? 0 : 1 });
        }
        const next = parts[i + 1];
        const other2 = isLid(next) && next[1] === part[1] && next[2] === part[2] ? next : void 0;
        const [first2, second2] = columnsOf(part, other2);
        const sign2 = row2 % 2 === 0 ? LINE_IN : LINE_LOW;
        all2.set(part, { sign: sign2, column: first2, row: row2 });
        if (other2 !== void 0) all2.set(other2, { sign: sign2, column: second2, row: row2 });
        return;
      }
      if (!isPeak(parts[i + 1], [part, parts[i + 2]])) return;
      const [left, right] = [parts[i + 1], isPeak(parts[i + 4], [parts[i + 3], parts[i + 5]]) ? parts[i + 4] : void 0];
      const row = Math.round(left[1] / 4);
      const [first, second] = columnsOf(left, right?.[1] === left[1] ? right : void 0);
      all2.set(part, void 0).set(left, { sign: SMILE, column: first, row }).set(parts[i + 2], void 0);
      if (right?.[1] === left[1]) all2.set(parts[i + 3], void 0).set(right, { sign: SMILE, column: second, row }).set(parts[i + 5], void 0);
    });
    return all2;
  };
  var isPeak = (part, [before, after2]) => part !== void 0 && [before, after2].every((one, i) => one?.[4] === INK && part[4] === INK && one[2] === part[2] && one[0] === part[0] + (i * 2 - 1) * part[2] && one[1] === part[1] + part[3]);
  var marginFor = (room, isOnRight = false) => isOnRight ? 0 : columnsFor(room) * ACROSS2 - WIDTH - room * HELPER_WIDTH;
  var plainOf = (dots2) => {
    const sign2 = signOf(dots2[0]);
    if (sign2 !== void 0 && needs(sign2) === 8 && dots2.every((dot2) => dot2 === dots2[0])) return { text: sign2 };
    return { text: BLOCKS[dots2.reduce((sum, dot2, i) => sum + (dot2 !== void 0 && (signOf(dot2) === void 0 ? !isDark(dot2) : signOf(dot2) !== SMILE || i % 2 === 1) ? 1 << i : 0), 0)] ?? " " };
  };
  var cells = (parts, room, style, isPlain = false, isOnRight = false) => {
    const margin = marginFor(room, isOnRight);
    const columns = columnsFor(room);
    const width = columns * 2;
    const deep = style === "quarters" ? 2 : 4;
    const tall = DOWN / deep;
    const height = ROWS * deep;
    const dots2 = Array.from({ length: width * height });
    const writing = style === "quarters" ? writingIn(parts) : void 0;
    const faces = style === "quarters" ? facesIn(parts, margin) : void 0;
    const eyes2 = /* @__PURE__ */ new Set();
    const span = (from, long, per, most) => {
      const start = Math.round(from / per);
      return [Math.max(0, start), Math.min(most, Math.max(Math.round((from + long) / per), long >= 1 ? start + 1 : start))];
    };
    const isOpenEye = (part) => part?.[4] === INK && part[2] === 2 && part[3] === 4;
    const isFace = ([, , w, h, color]) => color === CLAY && w >= 20 && h >= 8;
    const isMiniEye = ([, , w, h, color]) => color === INK && w === 1 && h === 2;
    const isOpen = (x, y) => {
      const [column, row] = [x & ~1, Math.floor(y / deep) * deep];
      return Array.from({ length: deep * 2 }, (_, i) => dots2[(row + (i >> 1)) * width + column + (i & 1)]).includes(void 0);
    };
    const fill = (color, left, top, right, bottom) => {
      for (let j = top; j < bottom; j++) if (left < right) dots2.fill(color, j * width + left, j * width + right);
    };
    const isAround = ([fx, fy, fw, fh], [x, y, w, h]) => w >= 12 && h >= 10 && x > fx && x + w < fx + fw && y > fy && y + h < fy + fh;
    parts.forEach((part, i) => {
      const [x, y, w, h, color] = part;
      if (faces?.has(part) === true) {
        const face = faces.get(part);
        if (face === void 0 || face.column < 0 || face.column >= columns || face.row < 0 || face.row >= height) return;
        const isHis = face.half === void 0 && w >= 2;
        const [edge2, , wide] = isHis ? parts.slice(0, i).findLast(isFace) ?? [x - 40, 0, 80] : [0, 0, 0];
        const [first, last] = [Math.round((edge2 + margin) / ACROSS2) + 1, Math.round((edge2 + wide + margin) / ACROSS2) - 2];
        const column = isHis ? Math.max(first, Math.min(last, face.column)) : face.column;
        const from = column * 2 + (face.half ?? 0);
        return fill(signed(color, face.sign), from, face.row, face.half === void 0 ? from + 2 : from + 1, face.row + 1);
      }
      if (signOf(color) !== void 0) {
        const [column, row] = [Math.floor((x + w / 2 + margin) / ACROSS2), Math.floor((y + h / 2) / DOWN)];
        if (column < 0 || column >= columns || row < 0 || row >= ROWS) return;
        const under = new Set(Array.from({ length: deep * 2 }, (_, k) => dots2[(row * deep + (k >> 1)) * width + column * 2 + (k & 1)]));
        const [behind2 = ""] = under;
        if (under.size === 1 && signOf(behind2) === void 0) fill(color + behind2, column * 2, row * deep, column * 2 + 2, (row + 1) * deep);
        return;
      }
      const isKept = writing?.get(part);
      if (isKept === false) return;
      let [left, right] = span(x + margin, w, ACROSS2 / 2, width);
      let [top, bottom] = isKept === true ? [rowOf(part), rowOf(part) + 1] : span(y, h, tall, height);
      if (isOpenEye(part)) {
        const isSecond = isOpenEye(parts[i - 1]) && parts[i - 1]?.[1] === y;
        if (isSecond) [left, right] = [Math.ceil((x + margin - 1) / 2), Math.ceil((x + margin + 1) / 2)];
        const below = (Math.floor(top / deep) + 1) * deep;
        if (top >= 0 && bottom > below && isOpen(left, top)) [top, bottom] = [below, bottom + below - top];
      }
      if (isPeak(part, [parts[i - 1], parts[i + 1]])) [top, bottom] = [Math.round((y + h) / tall) - 1, Math.round((y + h) / tall)];
      const frame2 = parts[i - 1];
      if (frame2 !== void 0 && isAround(frame2, part)) {
        fill(frame2[4], Math.max(0, left - 1), Math.max(0, top - 1), Math.min(width, right + 1), Math.min(height, bottom + 1));
        [left, top, right, bottom] = [Math.max(1, left), Math.max(1, top), Math.min(width - 1, right), Math.min(height - 1, bottom)];
      }
      fill(color, left, top, right, bottom);
      if (isOpenEye(part) || isMiniEye(part)) for (let j = top; j < bottom; j++) eyes2.add(j * width + left);
    });
    const isDot = (x, y) => x >= 0 && x < width && dots2[y * width + x] !== void 0;
    const insteadOf = (mask, row, column) => {
      const i = Math.log2(mask);
      const [x, y] = [column * 2 + (i & 1), row * 4 + (i >> 1)];
      const [across, down] = [(i & 1) === 0 ? -1 : 1, i < 2 ? -1 : 1];
      const isCorner = Number.isInteger(i) && (isDot(x + across, y) && isDot(x + across * 2, y) || isDot(x, y + down) && isDot(x, y + down * 2));
      return isCorner ? " " : BLOCKS[SCARCE[mask] ?? mask] ?? " ";
    };
    return Array.from({ length: ROWS }, (_, row) => {
      const runs = [];
      for (let column = 0; column < columns; column++) {
        const at3 = BITS.map((i) => (row * deep + Math.floor((i >> 1) * deep / 4)) * width + column * 2 + (i & 1));
        const its = at3.map((i) => dots2[i]);
        const drawn = isPlain ? plainOf(its) : characterOf(its, at3.some((i) => eyes2.has(i) && dots2[i] === INK));
        const mask = scarce.get(drawn.text);
        const one = mask === void 0 ? drawn : { ...drawn, text: insteadOf(mask, row, column) };
        const last = runs.at(-1);
        if (last !== void 0 && last.color === one.color && last.backgroundColor === one.backgroundColor) last.text += one.text;
        else runs.push({ ...one });
      }
      return runs;
    });
  };
  var boxesOf = (rows, room) => {
    const boxes = [];
    rows.forEach((row, j) => {
      let left = -marginFor(room);
      row.map(inked).forEach(
        ({ text, color, backgroundColor }) => [...text].forEach((one) => {
          if (backgroundColor !== void 0) boxes.push([left, j * DOWN, ACROSS2, DOWN, backgroundColor]);
          SIGNS[one]?.forEach(([x, y, w, h]) => boxes.push([left + x, j * DOWN + y, w, h, color ?? PALE]));
          const mask = Math.max(0, BLOCKS.indexOf(one));
          BITS.filter((i) => (mask >> i & 1) === 1).forEach((i) => boxes.push([left + (i & 1) * 2, j * DOWN + (i >> 1) * 2, 2, 2, color ?? PALE]));
          left += ACROSS2;
        })
      );
    });
    return boxes;
  };

  // mod/hooks/costumes.ts
  var INKS2 = {
    r: RED,
    R: "#9c2430",
    a: "#f58a2c",
    A: "#d96a1c",
    o: GOLD,
    O: "#d9982b",
    Y: "#f9d74c",
    h: "#efd291",
    t: "#cfa468",
    T: "#8f5d3b",
    d: "#6b4430",
    g: GREEN,
    G: "#62b96c",
    m: MINT,
    q: "#2f9c9c",
    b: BLUE,
    u: "#3f70b8",
    n: "#3f4c6b",
    N: "#56658a",
    v: "#8763c4",
    V: "#6a48a3",
    c: "#ee8fb4",
    C: "#c9527f",
    k: "#4d5162",
    K: "#6d7286",
    i: INK,
    w: PAPER,
    W: PAPER,
    p: PALE,
    l: LINE,
    y: GRAY,
    L: "#c3dc35",
    e: "#e8505a",
    f: "#45b4e0",
    x: CLAY
  };
  var ink = (letter2) => INKS2[letter2] ?? INK;
  var inkOf = (letter2, colors = {}) => Object.hasOwn(colors, letter2) ? colors[letter2] : Object.hasOwn(INKS2, letter2) ? INKS2[letter2] : void 0;
  var picture = (...rows) => pictureIn(rows, ink);
  var piecesIn = (rows) => {
    const pieces = [];
    rows.forEach((row, y) => {
      for (const run of row.matchAll(/([^.])\1*/g)) {
        const [{ length: w }, letter2 = "i"] = run;
        const above = pieces.find((one) => one.x === run.index && one.w === w && one.letter === letter2 && one.y + one.h === y);
        if (above === void 0) pieces.push({ x: run.index, y, w, h: 1, letter: letter2 });
        else above.h += 1;
      }
    });
    return pieces;
  };
  var pictureIn = (rows, ink2) => {
    const pieces = piecesIn(rows);
    return (left, top) => {
      const x = Math.round(left);
      const y = Math.round(top);
      pieces.forEach((one) => one.letter === "w" && ink2("w") === PAPER && edge(x + one.x, y + one.y, one.w, one.h));
      pieces.forEach((one) => put(x + one.x, y + one.y, one.w, one.h, ink2(one.letter)));
    };
  };
  var small = (rows, color = ink) => {
    const draw2 = pictureIn(rows, color);
    return (x, y) => draw2(x + Math.floor((10 - (rows[0]?.length ?? 0)) / 2), y + Math.floor((7 - rows.length) / 2));
  };
  var isRows = (back) => Array.isArray(back);
  var hat = (name, left, low, rows, icon, { back, ...fit } = {}) => {
    const front = picture(...rows);
    const behind2 = back === void 0 ? front : picture(...isRows(back) ? back : rows.map((row) => [...row].map((letter2) => back[letter2] ?? letter2).join("")));
    return {
      name,
      icon: small(icon),
      ...fit,
      draw: (x, y, away) => within(
        x - 20,
        -100,
        x + 44,
        y + 1 + Math.round((low - 1) * Math.max(0, 1 - away * 3)),
        () => (isBack() ? behind2 : front)(x + left, y + low - rows.length + Math.round(rows.length * away))
      )
    };
  };
  var nightcapOn = (x, y) => {
    if (paint.isCoarse) {
      r(x + 2, y - 10, 12, 2, BLUE);
      r(x, y - 8, 18, 2, BLUE);
      r(x - 2, y - 6, 24, 4, BLUE);
      r(x - 4, y - 6, 4, 8, BLUE);
      r(x - 6, y + 2, 4, 4, PAPER);
      return r(x - 2, y - 2, 28, 6, PAPER);
    }
    r(x, y - 5, 22, 3, BLUE);
    r(x - 1, y - 8, 19, 3, BLUE);
    r(x + 1, y - 10, 12, 2, BLUE);
    r(x - 4, y - 6, 4, 7, BLUE);
    edge(x - 6, Math.round(y) + 1, 5, 5);
    r(x - 6, y + 1, 5, 5, PAPER);
    r(x - 1, y - 2, 26, 3, PAPER);
  };
  var NUMBERS = [
    ".ooo. ..oo. oooo. oooo. oo.oo ooooo .ooo. ooooo .ooo. .ooo.",
    "oo.oo .ooo. ...oo ...oo oo.oo oo... oo... ...oo oo.oo oo.oo",
    "oo.oo ..oo. ...oo ...oo oo.oo oo... oo... ...oo oo.oo oo.oo",
    "OO.OO ..OO. .OOO. .OOO. OOOOO OOOO. OOOO. ..OO. .OOO. .OOOO",
    "OO.OO ..OO. OO... ...OO ...OO ...OO OO.OO ..OO. OO.OO ...OO",
    "OO.OO ..OO. OO... ...OO ...OO ...OO OO.OO .OO.. OO.OO ...OO",
    ".OOO. .OOOO OOOOO OOOO. ...OO OOOO. .OOO. .OO.. .OOO. .OOO."
  ];
  var SMALL_NUMBERS = [
    ".OO. .OO. OOO. OOO. O..O OOOO .OO. OOOO .OO. .OO.",
    "O..O ..O. ...O ...O O..O O... O... ...O O..O O..O",
    "O..O ..O. .OO. .OO. OOOO OOO. OOO. ..O. .OO. .OOO",
    "O..O ..O. O... ...O ...O ...O O..O .O.. O..O ...O",
    ".OO. .OOO OOOO OOO. ...O OOO. .OO. .O.. .OO. .OO."
  ];
  var spell = (numbers2, text) => {
    const wide = (numbers2[0] ?? "").indexOf(" ");
    return numbers2.map((row) => [...text].map((number) => row.slice(Number(number) * (wide + 1)).slice(0, wide)).join("."));
  };
  var yearFor = (now) => now.getFullYear() + (now.getMonth() === 11 ? 1 : 0);
  var yearBand = (year) => [...[...spell(NUMBERS, String(year)), "..k.....k.....k.....k..", "..k.....k.....k.....k.."].map((row) => `${row}.`), "k".repeat(24)];
  var smallYearBand = (year) => [...spell(SMALL_NUMBERS, String(year).slice(-2)).map((row) => `..${row}...`), ".kkkkkkkkkkkk."];
  var YEAR = yearFor(/* @__PURE__ */ new Date());
  var HATS = {
    chef: hat(
      "Chef’s hat",
      4,
      1,
      [
        "....wwwwwwww....",
        "..wwwwwwwwwwww..",
        ".wwwwwwwwwwwwww.",
        ".wwwwwwwwwwwwww.",
        ".wwwwwwwwwwwwww.",
        "..wwwwwwwwwwww..",
        "...wwlwwwwlww...",
        "...wwlwwwwlww...",
        "...pppppppppp...",
        "...pppppppppp..."
      ],
      [".wwwwwwww.", "wwwwwwwwww", "wwwwwwwwww", ".wwwwwwww.", "..wwwwww..", "..yyyyyy.."]
    ),
    hard: hat(
      "Hard hat",
      2,
      1,
      [
        ".......YYYYYY.......",
        "....YYYOYYYYOYYY....",
        "...YYYYOYYYYOYYYY...",
        "..YYYYYOYYYYOYYYYY..",
        "..YYYYYOYYYYOYYYYY..",
        "..YYYYYOYYYYOYYYYY..",
        "OOOOOOOOOOOOOOOOOOOO",
        "OOOOOOOOOOOOOOOOOOOO"
      ],
      ["...YYYY...", ".YYOYYOYY.", ".YYOYYOYY.", "YYYOYYOYYY", "OOOOOOOOOO"]
    ),
    cowboy: hat(
      "Cowboy hat",
      1,
      1,
      [
        "......TTT....TTT......",
        "......TTTTTTTTTT......",
        "......TTTTTTTTTT......",
        "......TTTTTTTTTT......",
        "TT....hhhhhhhhhh....TT",
        "TTT...TTTTTTTTTT...TTT",
        ".TTTTTTTTTTTTTTTTTTTT.",
        "...TTTTTTTTTTTTTTTT..."
      ],
      ["...TTTT...", "...TTTT...", "...hhhh...", "T..TTTT..T", "TTTTTTTTTT", ".TTTTTTTT."]
    ),
    wizard: hat(
      "Wizard’s hat",
      2,
      1,
      [
        "............vvvv....",
        "..........vvvv......",
        ".........vvvvv......",
        "........vvvvvvv.....",
        "........vvvvovv.....",
        ".......vvvvooovv....",
        ".......vvvvvovvv....",
        "......vvvvvvvvvvv...",
        "......ooooooooooo...",
        "vvvvvvvvvvvvvvvvvvvv",
        ".vvvvvvvvvvvvvvvvvv."
      ],
      ["......vv..", "....vvv...", "....vvvv..", "...vvovv..", "...vvvvvv.", "...oooooo.", "vvvvvvvvvv"]
    ),
    space: hat(
      "Space helmet",
      -3,
      10,
      [
        ".......wwwwwwwwwwwwwwww.......",
        ".....wwwwwwwwwwwwwwwwwwww.....",
        "....wwwwwwwwwwwwwwwwwwwwww....",
        "...wwwwwwwwwwwwwwwwwwwwwwww...",
        "..wwwwwwwwwwwwwwwwwwwwwwwwww..",
        "..wwwyyyyyyyyyyyyyyyyyyyywww..",
        "..wwy....................yww..",
        "..wwy....................yww..",
        "rrwwy....................ywwrr",
        "rrwwy....................ywwrr",
        "rrwwy....................ywwrr",
        "rrwwy....................ywwrr",
        "..wwy....................yww..",
        "..wwy....................yww..",
        "..wwwyyyyyyyyyyyyyyyyyyyywww.."
      ],
      [".wwwwwwww.", "wwwwwwwwww", "wwyyyyyyww", "wyxxxxxxyw", "wyxxxxxxyw", "wwyyyyyyww"],
      {
        view: [2, 22, 9, 1],
        isSealed: true,
        back: [
          ".......wwwwwwwwwwwwwwww.......",
          ".....wwwwwwwwwwwwwwwwwwww.....",
          "....wwwwwwwwwwwwwwwwwwwwww....",
          "...wwwwwwwwwwwwwwwwwwwwwwww...",
          ...Array(4).fill("..wwwwwwwwwwwwwwwwwwwwwwwwww.."),
          ...Array(4).fill("rrwwwwwwwwwwwwwwwwwwwwwwwwwwrr"),
          ...Array(3).fill("..wwwwwwwwwwwwwwwwwwwwwwwwww..")
        ]
      }
    ),
    crown: hat(
      "Crown",
      5,
      1,
      ["oo....oo....oo", "oo...oooo...oo", "ooo.oooooo.ooo", "oooooooooooooo", "oorroobboorroo", "oorroobboorroo", "OOOOOOOOOOOOOO"],
      ["o...oo...o", "oo.oooo.oo", "oooooooooo", "orrobborro", "oooooooooo", "OOOOOOOOOO"]
    ),
    graduate: hat(
      "Graduation cap",
      1,
      1,
      [
        ".........KKKK.........",
        ".....KKKKKKKKKKKK.....",
        ".KKKKKKKKKooooooooooK.",
        ".....KKKKKKKKKKKK..o..",
        "......kkkkkkkkkk...o..",
        "......kkkkkkkkkk..ooo.",
        "......kkkkkkkkkk..ooo.",
        "......kkkkkkkkkk..ooo."
      ],
      ["....KK....", ".KKKKKKKK.", "KKKKooooKo", ".KKKKKKKKo", "..kkkkkk.o", "..kkkkkk.o"]
    ),
    headband: hat(
      "Headband",
      0,
      7,
      [
        "..............................",
        "rrrrrrrrrrrrrrrrrrrrrrrr......",
        "rrrrrrrrrrrrrrrrrrrrrrrrRRR...",
        "........................RRRRR.",
        ".........................rrrRR",
        "..........................rrr.",
        "...........................rr."
      ],
      ["rrrrrrr...", "rrrrrrrRR.", ".......RRR", "........rr", ".........r"],
      { view: [0, 24, Infinity, 3] }
    ),
    antennae: hat(
      "Antennae",
      4,
      1,
      [
        "ooo..........ooo",
        "ooo..........ooo",
        "ooo..........ooo",
        "..k..........k..",
        "..kk........kk..",
        "...k........k...",
        "...kk......kk...",
        ".kkkkkkkkkkkkkk."
      ],
      ["oo......oo", "oo......oo", ".k......k.", ".kk....kk.", "..k....k..", "..kkkkkk.."]
    ),
    bow: hat(
      "Big bow",
      4,
      1,
      [
        "rrr..........rrr",
        "rrrrr......rrrrr",
        "rrrrrrRRRRrrrrrr",
        "rRRrrrRRRRrrrRRr",
        "rrrrrrRRRRrrrrrr",
        "rrrrr......rrrrr",
        "rrr..rr..rr..rrr",
        "....rrr..rrr...."
      ],
      ["rr......rr", "rrrr..rrrr", "rrrrRRrrrr", "rrrrRRrrrr", "rrrr..rrrr", "rr.r..r.rr"]
    ),
    top: hat(
      "Top hat",
      4,
      1,
      [
        "...kkkkkkkkkk...",
        "...kkkkkkkkkk...",
        "...kkkkkkkkkk...",
        "...kkkkkkkkkk...",
        "...kkkkkkkkkk...",
        "...rrrrrrrrrr...",
        "...rrrrrrrrrr...",
        "kkkkkkkkkkkkkkkk",
        "kkkkkkkkkkkkkkkk"
      ],
      ["..kkkkkk..", "..kkkkkk..", "..kkkkkk..", "..rrrrrr..", "..kkkkkk..", "kkkkkkkkkk"]
    ),
    bowler: hat(
      "Bowler hat",
      3,
      1,
      [
        "......dddddd......",
        "....dddddddddd....",
        "...dddddddddddd...",
        "...dddddddddddd...",
        "...dddddddddddd...",
        "...TTTTTTTTTTTT...",
        "dd.dddddddddddd.dd",
        ".dddddddddddddddd."
      ],
      ["...dddd...", "..dddddd..", ".dddddddd.", ".TTTTTTTT.", "dddddddddd"]
    ),
    straw: hat(
      "Straw hat",
      -1,
      1,
      [
        "........hhhhhhhhhh........",
        ".......hhhhhhhhhhhh.......",
        ".......hhhhhhhhhhhh.......",
        ".......rrrrrrrrrrrr.......",
        ".......rrrrrrrrrrrr.......",
        "hhhhhhhhhhhhhhhhhhhhhhhhhh",
        ".tttttttttttttttttttttttt."
      ],
      ["...hhhh...", "..hhhhhh..", "..rrrrrr..", "hhhhhhhhhh", ".tttttttt."]
    ),
    frog: hat(
      "Frog hood",
      -1,
      10,
      [
        "..GGGGGG..........GGGGGG..",
        ".GGwwwwGG........GGwwwwGG.",
        ".GGwiiwGG........GGwiiwGG.",
        ".GGwiiwGG........GGwiiwGG.",
        ".GGGGGGGGGGGGGGGGGGGGGGGG.",
        "GGGGGGGGGGGGGGGGGGGGGGGGGG",
        "GGGGGGGGGGGGGGGGGGGGGGGGGG",
        ...Array(9).fill("GG......................GG")
      ],
      ["GGGG..GGGG", "GWWG..GWWG", "GWiG..GiWG", "GGGGGGGGGG", "GGGGGGGGGG", "GG......GG"],
      {
        view: [1, 23, Infinity],
        back: ["..GGGGGG..........GGGGGG..", ...Array(3).fill(".GGGGGGGG........GGGGGGGG."), ".GGGGGGGGGGGGGGGGGGGGGGGG.", ...Array(11).fill("GGGGGGGGGGGGGGGGGGGGGGGGGG")]
      }
    ),
    duck: hat(
      "Rubber duck",
      6,
      1,
      [
        "...YYYY.......",
        "..YYYYYY......",
        "..YiYYYY......",
        "aaYYYYYY......",
        "aaYYYYYY....Y.",
        "...YYYYYYYYYY.",
        "..YYYYYYYYYYY.",
        "..YYYOOOYYYYY.",
        "..YYYYYYYYYY..",
        "...YYYYYYYY..."
      ],
      ["..YYY.....", ".YiYY.....", "aaYYY...Y.", "..YYYYYYY.", ".YYYOOYYY.", ".YYYYYYYY.", "..YYYYYY.."]
    ),
    beret: hat(
      "Beret",
      2,
      1,
      [
        "........RR..........",
        "....rrrrrrrrrr......",
        "..rrrrrrrrrrrrrr....",
        "rrrrrrrrrrrrrrrrrr..",
        "rrrrrrrrrrrrrrrrrrr.",
        ".rrrrrrrrrrrrrrrrrr.",
        "....RRRRRRRRRRRRR..."
      ],
      ["....RR....", "..rrrrrr..", "rrrrrrrrr.", "rrrrrrrrrr", ".rrrrrrrrr", "..RRRRRR.."]
    ),
    pumpkin: hat(
      "Pumpkin",
      3,
      1,
      [
        ".........gg.......",
        "........gg........",
        "....aaaaaaaaaa....",
        "..aaaaaaaaaaaaaa..",
        ".aaakkaaaaaakkaaa.",
        ".aakkkkaaaakkkkaa.",
        ".aaaaaaaaaaaaaaaa.",
        ".aakakkakkakkakaa.",
        "..aakkkkkkkkkkaa..",
        "...aaaaaaaaaaaa..."
      ],
      [".....gg...", "..aaaaaa..", ".akkaakka.", "aaaaaaaaaa", "aakkkkkkaa", ".aaaaaaaa."],
      { back: { k: "a" } }
    ),
    antlers: hat(
      "Reindeer antlers",
      1,
      1,
      [
        ".TT...TT......TT...TT.",
        ".TT...TT......TT...TT.",
        ".TT..TTT......TTT..TT.",
        ".TTTTTT........TTTTTT.",
        "..TTTT..........TTTT..",
        "....TT..........TT....",
        "....TTT........TTT....",
        "...rrrrrrrrrrrrrrrr..."
      ],
      ["T..T..T..T", "TT.T..T.TT", ".TTT..TTT.", "..TT..TT..", "..T....T..", ".rrrrrrrr."]
    ),
    tree: hat(
      "Christmas tree",
      6,
      1,
      [
        ".....oo.....",
        "....oooo....",
        ".....gg.....",
        "....gggg....",
        "...grrggg...",
        "...grrggg...",
        "....gggg....",
        "..gggggoog..",
        "..rrgggoogg.",
        ".grrggggggg.",
        "gggggggggggg"
      ],
      ["....oo....", "....gg....", "...grgg...", "....gg....", "..ggggog..", "...gggg...", ".grgggggg."]
    ),
    beanie: hat(
      "Beanie",
      4,
      1,
      [
        ".......ww.......",
        "......wwww......",
        "......wwww......",
        "...mmmmmmmmmm...",
        "..mmmmmmmmmmmm..",
        ".mmmmmmmmmmmmmm.",
        ".mmmmmmmmmmmmmm.",
        "gggggggggggggggg",
        "gggggggggggggggg"
      ],
      ["....ww....", "....ww....", "..mmmmmm..", ".mmmmmmmm.", ".mmmmmmmm.", ".gggggggg."]
    ),
    cap: hat(
      "Cap",
      2,
      1,
      [
        "........uu..........",
        ".....uuuuuuuu.......",
        "...uuuuuuuuuuuu.....",
        "..uuuuuuuuuWWWWu....",
        "..uuuuuuuuuWWWWu....",
        "..uuuuuuuuuuuuuu....",
        "..uuuuuurrrrrrrrrrr.",
        ".........rrrrrrrrrrr"
      ],
      ["...uuuu...", ".uuuuuu...", "uuuuuuuu..", "uuuuuuuu..", "uuuurrrrrr"],
      { back: { W: "u" } }
    ),
    flower: hat(
      "Flower",
      13,
      1,
      ["..cc.cc..", ".ccccccc.", ".ccooocc.", "..coooc..", ".ccooocc.", ".ccccccc.", "GGcc.ccGG", ".GGG.GGG."],
      ["..cc.cc..", ".ccccccc.", ".ccooocc.", "..coooc..", ".ccooocc.", ".ccccccc.", "GGcc.ccGG"]
    ),
    sprout: hat(
      "Sprout",
      6,
      1,
      [".GGG....GGG.", "GGGGG..GGGGG", ".GGGGggGGGG.", "...GGggGG...", ".....gg.....", ".....gg.....", ".....gg....."],
      [".GG....GG.", "GGGG..GGGG", ".GGGggGGG.", "....gg....", "....gg....", "....gg...."]
    ),
    bulb: hat(
      "Bright idea",
      7,
      1,
      ["...YYYY...", ".YYYYYYYY.", ".YwYYYYYY.", "YYwYYYYYYY", "YYYOYYOYYY", ".YYYOOYYY.", "..YYOOYY..", "...yyyy...", "...llll...", "...yyyy..."],
      ["..YYYY..", ".YWYYYY.", ".YWYYYY.", ".YYOOYY.", "..YYYY..", "...yy...", "...kk..."]
    ),
    mushroom: hat(
      "Mushroom",
      -2,
      1,
      [
        "........rrrrrrrrrrrr........",
        ".....rrrrrwwwwrrrrrrrrr.....",
        "...rrrrrrwwwwwwrrrrwwrrrr...",
        "..rrwwrrrwwwwwwrrrwwwwrrrr..",
        ".rrwwwwrrrwwwwrrrrwwwwrrrrr.",
        ".rrwwwwrrrrrrrrrrrrwwrrwwrr.",
        "rrrrwwrrrrrrrrrrrrrrrrrwwrrr",
        "rrrrrrrrrrrrrrrrrrrrrrrrrrrr",
        ".hhhhhhhhhhhhhhhhhhhhhhhhhh."
      ],
      ["...rrrr...", ".rrWWrrrr.", "rrrWWrrWWr", "rWWrrrrWWr", "rrrrrrrrrr", ".hhhhhhhh."]
    ),
    pirate: hat(
      "Pirate hat",
      1,
      1,
      [
        ".......kkkkkkkk.......",
        "....kkkkkkkkkkkkkk....",
        "...kkkkkwwwwwwkkkkk...",
        "..kkkkkkwkwwkwkkkkkk..",
        ".kkkkkkkwwwwwwkkkkkkk.",
        "kkkkkkkkkwwwwkkkkkkkkk",
        "kkkkkkkkkkkkkkkkkkkkkk",
        "oooooooooooooooooooooo"
      ],
      ["...kkkk...", ".kkWWWWkk.", "kkkWiiWkkk", "kkkkWWkkkk", "kkkkkkkkkk", "oooooooooo"],
      { back: { w: "k" } }
    ),
    viking: hat(
      "Viking helmet",
      -1,
      1,
      [
        "ww......................ww",
        "ww........yyooyy........ww",
        "www.....yyyyooyyyy.....www",
        "wwww...yyyyyooyyyyy...wwww",
        ".wwwwwyyyyyyooyyyyyywwwww.",
        "..wwwwyyyyyyooyyyyyywwww..",
        "......yyyyyyooyyyyyy......",
        ".....oooooooooooooooo.....",
        ".....oooooooooooooooo....."
      ],
      ["w........w", "w..yooy..w", "wwyyooyyww", ".wyyooyyw.", "..yyooyy..", ".oooooooo."]
    ),
    party: hat(
      "Party hat",
      7,
      1,
      ["....bb....", "....bb....", "....cc....", "...cccc...", "...oooo...", "..cccccc..", "..cccccc..", ".oooooooo.", ".cccccccc.", "cccccccccc"],
      ["....bb....", "....cc....", "...cccc...", "...oooo...", "..cccccc..", "..oooooo..", ".cccccccc."]
    ),
    propeller: hat(
      "Propeller cap",
      4,
      1,
      [
        "rrrrrrr..rrrrrrr",
        "rrrrrrrkkrrrrrrr",
        ".......kk.......",
        "....bbooooGG....",
        "...bbbooooGGG...",
        "..bbbbooooGGGG..",
        "..bbbbooooGGGG..",
        ".rrrrrrrrrrrrrr."
      ],
      ["rrrr..rrrr", "....kk....", "...booG...", "..bbooGG..", ".bbbooGGG.", ".rrrrrrrr."]
    ),
    headphones: hat(
      "Headphones",
      -3,
      8,
      [
        "......kkkkkkkkkkkkkkkkkk......",
        "....kkkkkkkkkkkkkkkkkkkkkk....",
        "...kkk..................kkk...",
        "..kk......................kk..",
        "..kk......................kk..",
        "..kk......................kk..",
        "rrrr......................rrrr",
        "rrrr......................rrrr",
        "rrrr......................rrrr",
        "rrrr......................rrrr",
        "rrrr......................rrrr",
        "rrrr......................rrrr"
      ],
      ["..kkkkkk..", ".kk....kk.", ".k......k.", "rr......rr", "rr......rr", "rr......rr"],
      { view: [1, 23, Infinity] }
    ),
    halo: hat(
      "Halo",
      4,
      -2,
      ["...oooooooooo...", ".ooo........ooo.", ".ooo........ooo.", "...oooooooooo..."],
      [".oooooooo.", "oo......oo", "oo......oo", ".oooooooo."]
    ),
    bunny: hat(
      "Bunny ears",
      3,
      1,
      [
        "..www.............",
        ".wwwww............",
        ".wcccw....wwwwww..",
        ".wcccw...wwwwwwww.",
        ".wcccw...wcccwwww.",
        ".wcccw...wcccw.ww.",
        ".wcccw...wcccw....",
        ".wcccw...wcccw....",
        ".wcccw...wcccw....",
        ".wwwww...wwwww...."
      ],
      [".www..www.", ".wcw..wcw.", ".wcw..wcw.", ".wcw..wcw.", ".wcw..wcw.", ".www..www."],
      { back: { c: "w" } }
    ),
    cat: hat(
      "Cat ears",
      1,
      1,
      [
        "...k..............k...",
        "..kkk............kkk..",
        "..kck............kck..",
        ".kkckk..........kkckk.",
        ".kccck..........kccck.",
        "kkccckk........kkccckk",
        "kkkkkkkkkkkkkkkkkkkkkk"
      ],
      [".k......k.", "kkk....kkk", "kck....kck", "kck....kck", "kkkkkkkkkk"],
      { back: { c: "k" } }
    ),
    egg: hat(
      "Fried egg",
      1,
      3,
      [
        ".......oooooo.........",
        "......oowooooo........",
        "....wwoooooooowww.....",
        "..wwwwwwwwwwwwwwwwww..",
        "wwwwwwwwwwwwwwwwwwwwww",
        ".wwwwwwwwwwwwwwwwwwww.",
        ".www..wwww.....www....",
        ".......ww............."
      ],
      ["....oo....", "...oooo...", ".wwoooowww", "wwwwwwwwww", ".wwwwwwww.", "..ww..ww.."],
      { view: [0, 24, Infinity, 3] }
    ),
    books: hat(
      "Stack of books",
      3,
      1,
      [
        "....rrrrrrrrrrrr..",
        "....rwwwwwwwwwww..",
        "....rrrrrrrrrrrr..",
        ".uuuuuuuuuuuuuu...",
        ".wwwwwwwwwwwwwu...",
        ".uuuuuuuuuuuuuu...",
        "gggggggggggggggggg",
        "gwwwwwwwwwwwwwwwww",
        "gggggggggggggggggg"
      ],
      ["..rrrrrrr.", "..rwwwwww.", ".uuuuuuuu.", ".wwwwwwwu.", "gggggggggg", "gwwwwwwwww", "gggggggggg"]
    ),
    cone: hat(
      "Traffic cone",
      4,
      1,
      [
        ".......aa.......",
        "......aaaa......",
        "......aaaa......",
        "......wwww......",
        ".....wwwwww.....",
        ".....aaaaaa.....",
        "....aaaaaaaa....",
        "....wwwwwwww....",
        "...aaaaaaaaaa...",
        "..aaaaaaaaaaaa..",
        "AAAAAAAAAAAAAAAA"
      ],
      ["....aa....", "....ww....", "...wwww...", "...aaaa...", "..wwwwww..", "..aaaaaa..", ".AAAAAAAA."]
    ),
    umbrella: hat(
      "Umbrella hat",
      -2,
      1,
      [
        "..........rwwrrwwr..........",
        ".......rrrwwwrrwwwrrr.......",
        ".....rrrrwwwwrrwwwwrrrr.....",
        "...rrrrrwwwwrrrrwwwwrrrrr...",
        "..rrrrrrwwwwrrrrwwwwrrrrrr..",
        "..rr..rr.ww.rrrr.ww.rr..rr..",
        ".............KK.............",
        ".............KK.............",
        "..........KKKKKKKK.........."
      ],
      ["...rwwr...", ".rrwwwwrr.", "rrwwrrwwrr", "rrwwrrwwrr", "....KK....", "....KK...."]
    ),
    sailor: hat(
      "Sailor’s cap",
      4,
      1,
      [
        ".......rr.......",
        "......rrrr......",
        ".wwwwwwwwwwwwww.",
        "wwwwwwwwwwwwwwww",
        "wwwwwwwwwwwwwwww",
        ".nnnnnnnnnnnnnn.",
        ".nnnnnnnnnnnnnn."
      ],
      ["....rr....", "....rr....", ".wwwwwwww.", "wwwwwwwwww", "wwwwwwwwww", ".nnnnnnnn."]
    ),
    headscarf: hat(
      "Headscarf",
      0,
      2,
      [
        "....rrrrrrrrrrrrrrrr.........",
        "..rrrrrrrrrrrrrrrrrrrr.......",
        ".rrrwwrrrrwwrrrrwwrrrrr..RRR.",
        ".rrrwwrrrrwwrrrrwwrrrrr.RRRR.",
        "rrrrrrrrrrrrrrrrrrrrrrrrRR...",
        "rrrrrrrrrrrrrrrrrrrrrrrrRRRR.",
        ".........................RRRR"
      ],
      ["..rrrrr...", ".rrrrrrr..", "rrWrrWrrRR", "rrrrrrrrR.", "rrrrrrrrRR"]
    ),
    nurse: hat(
      "Nurse’s cap",
      4,
      1,
      [
        "..wwwwwwwwwwww..",
        ".wwwwwwwwwwwwww.",
        ".wwwwrrwwrrwwww.",
        ".wwwwrrrrrrwwww.",
        ".wwwwwrrrrwwwww.",
        ".wwwwwwrrwwwwww.",
        "..wwwwwwwwwwww.."
      ],
      [".wwwwwwww.", "wwwrwwrwww", "wwwrrrrwww", "wwwwrrwwww", ".wwwwwwww."],
      { back: { r: "w" } }
    ),
    mirror: hat(
      "Doctor’s mirror",
      0,
      4,
      [
        "........pppppppp........",
        ".......pppppppppp.......",
        ".......pppyyyyppp.......",
        ".......pppyWWyppp.......",
        "kkkkkkkpppyWWypppkkkkkkk",
        "kkkkkkkpppyyyypppkkkkkkk",
        ".......pppppppppp......."
      ],
      ["...wwww...", "..wwwwww..", "..wwyyww..", "kkwwyywwkk", "..wwwwww..", "...wwww..."],
      { view: [0, 24, Infinity, 4], back: [...Array(4).fill(".".repeat(24)), ...Array(2).fill("k".repeat(24)), ".".repeat(24)] }
    ),
    jester: hat(
      "Jester’s hat",
      -3,
      3,
      [
        "......vvvvvv....LLLLLL......",
        "....vvvvvvvvv..LLLLLLLLL....",
        "..vvvvvvvvvvv..LLLLLLLLLLL..",
        ".vvvv..vvvvvvvLLLLLLL..LLLL.",
        ".vvv...vvvvvvvLLLLLLL...LLL.",
        ".vvv...oooooooooooooo...LLL.",
        "oooo....................oooo",
        "oooo....................oooo"
      ].map((row) => `.${row}.`),
      ["..vvvLLL..", ".vvvvLLLL.", "vv.vvLL.LL", "v..vvLL..L", "o..oooo..o"],
      { view: [2, 22, Infinity] }
    ),
    elf: hat(
      "Elf’s hat",
      4,
      1,
      [
        "...........oo...",
        "........GG.oo...",
        "......GGGGGG....",
        ".....GGGGGGG....",
        "....GGGGGGGG....",
        "...GGGGGGGGGG...",
        "..GGGGGGGGGGGG..",
        ".rrrrrrrrrrrrrr.",
        ".rrrrrrrrrrrrrr."
      ],
      ["......oo", "...GG.oo", "..GGGG..", "..GGGGG.", ".GGGGGG.", "rrrrrrrr"]
    ),
    sheep: hat(
      "Sheep’s wool",
      -3,
      4,
      [
        ".......wwwwww....wwwwww.......",
        ".....wwwwwwwwwwwwwwwwwwww.....",
        "....wwwwwwwwwwwwwwwwwwwwww....",
        "...wwwwwwwwwwwwwwwwwwwwwwww...",
        "...wwwwwwwwwwwwwwwwwwwwwwww...",
        "kkkkwwwwwwwwwwwwwwwwwwwwwwkkkk",
        "kkkk.wwww..wwwwwwww..wwww.kkkk",
        ".kk........................kk."
      ],
      ["..ww..ww..", ".wwwwwwww.", ".wwwwwwww.", "kwwwwwwwwk", "k.xixxix.k", "..xixxix.."],
      { view: [0, 24, Infinity, 4] }
    ),
    cow: hat(
      "Cow’s horns",
      -3,
      5,
      [
        "....hh..................hh....",
        "....hhh................hhh....",
        ".....hhh..............hhh.....",
        "......hhhhkkkkkkkkkkhhhh......",
        ".......kkkkkkkkkkkkkkkk.......",
        "kkkk....kkkkkkkkkkkkkk....kkkk",
        "kkkkk....................kkkkk",
        ".kkk......................kkk."
      ],
      ["h........h", "hh......hh", ".hhkkkkhh.", "k..kkkk..k", "kk.xxxx.kk"],
      { view: [2, 22, Infinity, 3] }
    ),
    pig: hat(
      "Pig’s ears",
      0,
      2,
      [
        ".cccc..............cccc.",
        "cccccc............cccccc",
        "cCCCccc..........cccCCCc",
        "ccCCcccc........ccccCCcc",
        ".cCCccccccccccccccccCCc.",
        ".ccccc............ccccc."
      ],
      ["cc......cc", "ccc....ccc", "cCcccccCcc", ".cxxxxxxc."],
      { back: { C: "c" } }
    ),
    hen: hat(
      "Hen’s comb",
      6,
      1,
      [
        ".....rr.....",
        ".rr.rrrr.rr.",
        "rrrrrrrrrrrr",
        "rrrrrrrrrrrr",
        "rrrrrrrrrrrr",
        ".rrrrrrrrrr."
      ],
      ["...rr...", "r.rrrr.r", "rrrrrrrr", "rrrrrrrr", ".rrrrrr."]
    ),
    shell: hat(
      "Eggshell",
      2,
      3,
      [
        "......wwwwwwww......",
        "....wwwwwwwwwwww....",
        "..wwwwwwwwwwwwwwww..",
        ".wwwwwwwwwwwwwwwwww.",
        "wwwwwwwwwwwwwwwwwwww",
        "wwwwwwwwwwwwwwwwwwww",
        "wwwwwwwwwwwwwwwwwwww",
        "www..wwww..wwww..www",
        ".w....ww....ww....w."
      ],
      ["...wwww...", ".wwwwwwww.", "wwwwwwwwww", "wwwwwwwwww", "w.ww..ww.w"],
      { view: [0, 24, Infinity, 4] }
    ),
    ball: hat(
      "Football",
      6,
      1,
      [
        "...wwwwww...",
        "..wwwkkwww..",
        ".wwwkkkkwww.",
        "wwwwkkkkwwww",
        "wkwwwkkwwwkw",
        "wkkwwwwwwkkw",
        "wkkwwwwwwkkw",
        ".wwwwkkwwww.",
        "..wwkkkkww..",
        "...wkkkkw..."
      ],
      ["..wwww..", ".wwkkww.", "wwwkkwww", "kwwwwwwk", ".wwkkww.", "..wkkw.."]
    ),
    clapper: hat(
      "Clapperboard",
      3,
      1,
      [
        "............WWkkWW",
        ".......kkWWkkWWk..",
        "..kWWkkWWkkWWk....",
        ".kkWWkkWWk........",
        ".WWkkWWkkWWkkWWkk.",
        ".kkkkkkkkkkkkkkkk.",
        ".kkWWWWWWkkWWWWkk.",
        ".kkkkkkkkkkkkkkkk.",
        ".kkWWWWkkkkWWWWkk.",
        ".kkkkkkkkkkkkkkkk."
      ],
      ["......kWWk", "..kWWkkWW.", "kWWkkW....", "kkWWkkWWkk", "kkkkkkkkkk", "kWWWWkWWWk", "kkkkkkkkkk"]
    ),
    year: hat("New Year headband", 0, 1, yearBand(YEAR), smallYearBand(YEAR).map((row) => row.slice(2, 11)), { back: yearBand(YEAR).map((row) => [...row].reverse().join("")) }),
    clock: hat(
      "Alarm clock",
      6,
      1,
      [
        ".rr......rr.",
        "rr.oooooo.rr",
        "..oWWWkWWo..",
        ".oWWkWkWWWo.",
        ".oWWWkkWWWo.",
        ".oWWWWkWWWo.",
        ".oWWWWWWWWo.",
        "..oWWWWWWo..",
        "...oooooo...",
        "..o......o.."
      ],
      ["rr......rr", "r.oooooo.r", ".oWkWkWWo.", ".oWWkkWWo.", ".oWWWWWWo.", "..oooooo..", ".o......o."],
      { back: { W: "o", k: "o" } }
    ),
    nightcap: { name: "Nightcap", icon: small(["..bbbbb...", ".bbbbbbbb.", "bbbbbbbbb.", "bWWWWWWWWW", "WW........", "WW........"]), draw: nightcapOn },
    curlers: hat(
      "Hair curlers",
      1,
      1,
      [
        ".......cccccccc.......",
        ".......CcCcCcCc.......",
        ".......cccccccc.......",
        ".cccccc.cccccc.cccccc.",
        "cCcCcCc.CcCcCc.CcCcCcc",
        "cCcCcCc.CcCcCc.CcCcCcc",
        ".cccccc.cccccc.cccccc."
      ],
      ["..cccccc..", "..CcCcCc..", "..cccccc..", "cccc..cccc", "CcCc..CcCc", "cccc..cccc"]
    ),
    sleepMask: hat(
      "Sleep mask",
      0,
      3,
      [
        "...vvvvvvv....vvvvvvv...",
        "..vvvvvvvvvvvvvvvvvvvv..",
        "VVvvWvvvWvvvvvvWvvvWvvVV",
        "VVvvvWWWvvvvvvvvWWWvvvVV",
        "..vvvvvvvvvvvvvvvvvvvv..",
        "...vvvvvvv....vvvvvvv..."
      ],
      [".vvv..vvv.", "vvvvvvvvvv", "vWvWvvWvWv", "vvWvvvvWvv", ".vvv..vvv."],
      { view: [0, 24, Infinity, 4] }
    ),
    helmet: hat(
      "Builder’s helmet",
      -1,
      1,
      [
        "...........YYYY...........",
        ".......YYYOYYYYOYYY.......",
        ".....YYYYYOYYYYOYYYYY.....",
        "....YYYYYYOYYYYOYYYYYY....",
        "....YYYYYYOYYYYOYYYYYY....",
        "....YYYYYYOYYYYOYYYYYY....",
        "....YYYYYYYYYYYYYYYYYY....",
        "..YYYYYYYYYYYYYYYYYYYYYY..",
        "..OOOOOOOOOOOOOOOOOOOOOO.."
      ],
      ["....YY....", "..YOYYOY..", ".YYOYYOYY.", ".YYOYYOYY.", "YYYYYYYYYY", "OOOOOOOOOO"]
    ),
    foreman: hat(
      "Foreman’s helmet",
      -1,
      1,
      [
        "...........wwww...........",
        ".......wwwlwwwwlwww.......",
        ".....wwwwwlwwwwlwwwww.....",
        "....wwwwwwlwwwwlwwwwww....",
        "....wwwwwwlwwwwlwwwwww....",
        "....wwwwwwlwwwwlwwwwww....",
        "....wwwwwwwwwwwwwwwwww....",
        "..wwwwwwwwwwwwwwwwwwwwww..",
        "..yyyyyyyyyyyyyyyyyyyyyy.."
      ],
      ["....ww....", "..wlwwlw..", ".wwlwwlww.", ".wwlwwlww.", "wwwwwwwwww", "yyyyyyyyyy"]
    ),
    welder: hat(
      "Welding mask",
      0,
      12,
      [
        ".........YYYYYY.........",
        ".....YYYYYYYYYYYYYY.....",
        "...YYYYYYYYYYYYYYYYYY...",
        "...YYYYYYYYYYYYYYYYYY...",
        "..YYYYYYYYYYYYYYYYYYYY..",
        ".OOOOOOOOOOOOOOOOOOOOOO.",
        ...Array(2).fill("kkkkkkkkkkkkkkkkkkkkkkkk"),
        ...Array(7).fill("kkGGGGGGGGGGGGGGGGGGGGkk"),
        "kkkkkkkkkkkkkkkkkkkkkkkk",
        ".kkkkkkkkkkkkkkkkkkkkkk.",
        "...kkkkkkkkkkkkkkkkkk..."
      ],
      ["..YYYYYY..", ".YYYYYYYY.", "OOOOOOOOOO", "kkkkkkkkkk", "kGGGGGGGGk", "kGGGGGGGGk", ".kkkkkkkk."],
      {
        view: [2, 22, 9, 2],
        isSealed: true,
        // Only the strap goes round the back of his head.
        back: [
          ".........YYYYYY.........",
          ".....YYYYYYYYYYYYYY.....",
          "...YYYYYYYYYYYYYYYYYY...",
          "...YYYYYYYYYYYYYYYYYY...",
          "..YYYYYYYYYYYYYYYYYYYY..",
          ".OOOOOOOOOOOOOOOOOOOOOO.",
          ...Array(4).fill(".".repeat(24)),
          ...Array(2).fill("k".repeat(24)),
          ...Array(6).fill(".".repeat(24))
        ]
      }
    )
  };
  var COLLAR = 10;
  var clothes = (name, icon, letter2, front, arm) => ({
    name,
    icon: small(icon),
    ...arm && { arm },
    body: (x, y, h) => within(x, y + COLLAR, x + 24, y + h, () => {
      if (letter2 === "w") r(x, y + COLLAR, 24, 20, LINE);
      if (letter2 === "w") put(x + thin(), y + COLLAR, 24 - 2 * thin(), h - COLLAR - thin(), PAPER);
      else if (letter2 !== "") r(x, y + COLLAR, 24, 20, ink(letter2));
      front(x + paint.turned, y + COLLAR, y + h);
    })
  });
  var allRound = (at3, spots, draw2) => [-24, 0, 24].forEach((by) => spots.forEach(([x, down], i) => draw2(at3 + by + x, down, i)));
  var sleeve = (letter2, cuff = letter2, color = ink(letter2)) => (x, y, isRight) => {
    const from = isRight ? x : x + 2;
    if (letter2 === "w") r(from, y, 3, 4, LINE);
    put(from, letter2 === "w" ? y + thin() : y, 3, letter2 === "w" ? 4 - 2 * thin() : 4, color);
    if (cuff !== letter2) r(x + 2, y, 1, 4, ink(cuff));
  };
  var vee = (at3, top, wide, rows, letter2, lapel = "") => times(rows, (i) => {
    const [x, w] = [at3 + 12 - wide / 2 + i, wide - i * 2];
    if (lapel !== "") r(x - 2, top + i, w + 4, 1, ink(lapel));
    if (w > 0) r(x, top + i, w, 1, ink(letter2));
  });
  var flare = (x, y, h, color, trim = color) => within(
    x - 3,
    y + COLLAR + 2,
    x + 27,
    y + h + 2,
    () => times(3, (i) => {
      ;
      [x - 1 - i, x + 22 + i].forEach((left) => {
        r(left, y + 12 + i * 2, 3, 20, color);
        r(left, y + h + 1, 3, 1, trim);
      });
    })
  );
  var BOW = picture("rrr..rrr", "rrrRRrrr", "rrr..rrr");
  var STRINGS = picture("WW.WW", ".WWW.", "WW.WW");
  var TEN = picture("W.WWW", "W.W.W", "W.W.W", "W.WWW");
  var STAR = picture("..o..", "ooooo", ".ooo.", ".o.o.");
  var MOON = picture(".YY", "YY.", "YY.", ".YY");
  var EARS = picture(".TTTT..............TTTT.", "TThhTT............TThhTT", "TThhTT............TThhTT", "TTTTTT............TTTTTT");
  var SPIKES = picture("..o......oo......o..", ".ooo....oooo....ooo.", "ooooo..oooooo..ooooo");
  var checked = (...rows) => picture(...rows, ...Array(12).fill("u".repeat(24)));
  var CHECKED = checked("aarruuu..........uuurraa", "aarruuurra....arruuurraa", "rraauouuuuuuuuuuuuouaarr", "rraauuuubbbbbbbbuuuuaarr", "uuuuuuuubbbbbbbbuuuuuuuu");
  var CHECKED_BACK = checked("aarruuurraarraarruuurraa", "aarruuurraarraarruuurraa", "rraauuuuuuuuuuuuuuuuaarr", "rraauuuuuuuuuuuuuuuuaarr");
  var APRON_STRINGS = picture("........dd....dd........", "dddddddddddddddddddddddd", "........ddd..ddd........");
  var around = (x, y, h, out, draw2) => within(x - out, y + COLLAR, x + 24 + out, y + h + 1, () => draw2(y + h));
  var GHOST = picture(".......wwwwwwwwwwwwww.......", "....wwwwwwwwwwwwwwwwwwww....", "..wwwwwwwwwwwwwwwwwwwwwwww..", ".wwwwwwwwwwwwwwwwwwwwwwwwww.", ...Array(6).fill(".wwwwwwwwwwwwwwwwwwwwwwwwww."));
  var HOOD = [3, 21, 9, 3];
  var hooded = (x, y, h, letter2, belly) => {
    r(x + 3, y - 1, 18, 1, ink(letter2));
    r(x, y, 24, isBack() ? h : 3, ink(letter2));
    const aside = paint.fit === void 0 ? 0 : 1;
    r(x, y + 3, 3 + aside, h - 3, ink(letter2));
    r(x + 21 + aside, y + 3, 3 - aside, h - 3, ink(letter2));
    r(x, y + COLLAR - 1, 24, h - COLLAR + 1, ink(letter2));
    within(x, y, x + 24, y + h, () => {
      r(x + 6 + paint.turned, y + COLLAR + 1, 12, 20, ink(belly));
      r(x + 4 + paint.turned, y + COLLAR + 2, 16, 20, ink(belly));
    });
  };
  var SUITS = {
    business: { name: "Business suit", jacket: "#434755", lapel: "#646a7c", tie: RED },
    navySuit: { name: "Navy suit", jacket: "#36476f", lapel: "#546894", tie: "#d9a943" },
    greySuit: { name: "Grey suit", jacket: "#6c717d", lapel: "#9196a1", tie: "#2f5597" },
    brownSuit: { name: "Brown suit", jacket: "#6a4b38", lapel: "#8d6950", tie: "#2f8560" },
    greenSuit: { name: "Green suit", jacket: "#33594a", lapel: "#537d6b", tie: "#9c2430" },
    burgundySuit: { name: "Burgundy suit", jacket: "#653442", lapel: "#87515f", tie: "#8fa3c4" }
  };
  var inksOf = ({ jacket, lapel, tie }, isTied = false) => {
    const inks = { j: jacket, l: lapel, t: isTied ? PAPER : tie, W: PAPER };
    return (letter2) => inks[letter2] ?? jacket;
  };
  var SUIT = [
    "jjjjjllWWWttttWWWlljjjjj",
    "jjjjlllWWWWttWWWWllljjjj",
    "jjjjllllWWWttWWWlllljjjj",
    "jjjjjjlllWttttWllljjjjjj",
    "jjjjjjjllWttttWlljjjjjjj",
    "jjjjjjjjllttttlljjjjjjjj",
    "jjjjjjjjjllttlljjjjjjjjj",
    "jjjjjjjjjjlllljjjjjjjjjj",
    "jjjjjjjjjjjlljjjjjjjjjjj"
  ];
  var suitOf = (suit2) => {
    const [tied, open] = [pictureIn(SUIT, inksOf(suit2)), pictureIn(SUIT, inksOf(suit2, true))];
    return {
      name: suit2.name,
      icon: small(["jlWWttWWlj", "jllWttWllj", "jjlWttWljj", "jjllttlljj", "jjjlttljjj", "jjjjlljjjj", "jjjjjjjjjj"], inksOf(suit2)),
      arm: sleeve("j", "p", suit2.jacket),
      body: (x, y, h) => within(x, y + COLLAR, x + 24, y + h, () => {
        r(x, y + COLLAR, 24, 20, suit2.jacket);
        const at3 = x + paint.turned;
        if (paint.turned !== 0)
          [at3 - 24, at3 + 24].forEach((behind2) => {
            r(behind2 + 7, y + COLLAR, 10, 1, suit2.lapel);
            put(behind2 + 11.5, y + COLLAR + 3, 1, 20, suit2.lapel);
          });
        (dressed.isTied === true ? open : tied)(at3, y + COLLAR);
      })
    };
  };
  var CLOTHES = {
    ...Object.fromEntries(Object.entries(SUITS).map(([id, suit2]) => [id, suitOf(suit2)])),
    chef: clothes(
      "Chef’s jacket",
      ["wwwppppwww", "wwwwwwwwww", "wwwkwwkwww", "wwwwwwwwww", "wwwkwwkwww", "wwwwwwwwww"],
      "w",
      (at3, top) => {
        r(at3 + 6, top, 12, 1, PALE);
        times(4, (i) => {
          r(at3 + 8, top + 2 + i * 2, 1, 1, ink("k"));
          r(at3 + 15, top + 2 + i * 2, 1, 1, ink("k"));
        });
        put(at3 + 17.5, top + 1, 0.5, 16, LINE);
      },
      sleeve("w")
    ),
    hivis: clothes("Hi-vis vest", ["LyLxxxxLyL", "LyLLkkLLyL", "yyyyyyyyyy", "yyyyyyyyyy", "LyLLkkLLyL", "LyLLkkLLyL"], "", (at3, top) => {
      r(at3 - 24, top, 72, 20, ink("L"));
      [4, 18].forEach((x) => r(at3 + x, top, 2, 20, GRAY));
      r(at3 - 24, top + 3, 72, 2, GRAY);
      r(at3 + 8, top, 8, 1, CLAY);
      r(at3 + 11.5, top + 1, 1, 20, ink("k"));
    }),
    sheriff: clothes(
      "Sheriff",
      ["TTTxxxxTTT", "TTThhhhToT", "TTThhhhooo", "TTThhhhToT", "TTThhhhTTT", "TTThhhhTTT"],
      "T",
      (at3, top) => {
        r(at3 + 8, top, 8, 20, ink("h"));
        r(at3 + 10, top, 4, 1, CLAY);
        r(at3 + 7, top, 1, 20, ink("d"));
        r(at3 + 16, top, 1, 20, ink("d"));
        STAR(at3 + 18, top + 1);
      },
      sleeve("h")
    ),
    wizard: clothes(
      "Wizard’s robe",
      ["vvoxxxxovv", "vvvoxxovvv", "vYvvoovvvv", "vvvvoovvYv", "vvYvoovvvv", "vvvvoovvvv"],
      "v",
      (at3, top) => {
        vee(at3, top, 8, 3, "x", "o");
        r(at3 + 11, top + 4, 2, 14, GOLD);
        allRound(at3, [[3, 2], [19, 3], [6, 5]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
      },
      sleeve("v", "o")
    ),
    space: clothes(
      "Space suit",
      ["yyyyyyyyyy", "wwwwwwwwww", "wyyyyyyyyw", "wyryoybbyw", "wyyyyyyyyw", "wwwwwwwwww"],
      "w",
      (at3, top) => {
        r(at3 - 24, top, 72, 1, GRAY);
        r(at3 + 6, top + 2, 12, 4, GRAY);
        r(at3 + 7, top + 3, 2, 2, RED);
        r(at3 + 10, top + 3, 2, 2, GOLD);
        r(at3 + 13, top + 3, 4, 2, BLUE);
      },
      sleeve("w", "b")
    ),
    robe: {
      name: "Royal robe",
      icon: small([".wkwwwwkw.", ".wwkwwkww.", ".rrroorrr.", "rrrroorrrr", "rrrroorrrr", "wwwwwwwwww"]),
      arm: sleeve("r", "w"),
      body: (x, y, h) => {
        const at3 = x + paint.turned;
        flare(x, y, h, RED, PAPER);
        within(x, y + COLLAR, x + 24, y + h, () => {
          r(x, y + 10, 24, 20, RED);
          r(at3 + 11, y + 12, 2, 20, GOLD);
        });
        r(x, y + 10, 24, 2, PAPER);
        [2, 7, 16, 21].forEach((spot, i) => within(x, y, x + 24, y + 30, () => r(at3 + spot, y + 10 + i % 2, 1, 1, ink("k"))));
      }
    },
    gown: clothes(
      "Graduation gown",
      ["kkokxxkokk", "kkookkookk", "kkookkookk", "kkookkookk", "kkookkookk", "kkkkkkkkkk"],
      "k",
      (at3, top) => {
        vee(at3, top, 6, 3, "x");
        times(6, (i) => {
          r(at3 + 5 + Math.min(i, 3), top + i, 3, 1, GOLD);
          r(at3 + 16 - Math.min(i, 3), top + i, 3, 1, GOLD);
        });
        r(at3 + 8, top + 6, 3, 10, GOLD);
        r(at3 + 13, top + 6, 3, 10, GOLD);
      },
      sleeve("k")
    ),
    karate: clothes(
      "Karate suit",
      ["wwlxxxxlww", "wwwlxxlwww", "wwwwllwwww", "kkkkkkkkkk", "wwwkwwkwww", "wwwkwwkwww"],
      "w",
      (at3, top) => {
        vee(at3, top, 6, 3, "x", "l");
        r(at3 - 24, top + 3, 72, 2, ink("k"));
        r(at3 + 9, top + 5, 2, 3, ink("k"));
        r(at3 + 13, top + 5, 2, 3, ink("k"));
      },
      sleeve("w")
    ),
    bee: clothes(
      "Bee",
      ["oooooooooo", "oooooooooo", "dddddddddd", "dddddddddd", "oooooooooo", "oooooooooo", "dddddddddd"],
      "o",
      (at3, top) => times(4, (i) => r(at3 - 24, top + 1 + i * 4, 72, 2, ink("d")))
    ),
    gift: {
      name: "Present",
      icon: small(["mmmmrrmmmm", "mmmmrrmmmm", "rrrrrrrrrr", "rrrrrrrrrr", "mmmmrrmmmm", "mmmmrrmmmm"]),
      body: (x, y, h) => around(x, y, h, 1, (hem) => {
        r(x - 1, y + 10, 26, hem - y - 9, MINT);
        r(x + 10, y + 10, 4, 20, RED);
        r(x - 1, y + 13, 26, 2, RED);
      })
    },
    tuxedo: clothes(
      "Tuxedo",
      ["kkrrWWrrkk", "kkrrRRrrkk", "kkrrWWrrkk", "kkKWWWWKkk", "kkKWiiWKkk", "kkKWWWWKkk"],
      "k",
      (at3, top) => {
        r(at3 + 7, top, 10, 20, ink("K"));
        r(at3 + 8, top, 8, 20, PAPER);
        if (dressed.isTied !== true) BOW(at3 + 8, top);
        [4, 6, 8].forEach((down) => r(at3 + 11.5, top + down, 1, 1, INK));
      },
      sleeve("k", "w")
    ),
    waistcoat: clothes(
      "Waistcoat and tie",
      ["TdWWggWWdT", "TTdWggWdTT", "TTTdggdTTT", "TTTTggTTTT", "TTTTooTTTT", "TTTTTTTTTT"],
      "T",
      (at3, top) => {
        vee(at3, top, 8, 4, "W", "d");
        if (dressed.isTied !== true) {
          r(at3 + 11, top, 2, 5, GREEN);
          r(at3 + 10, top + 5, 4, 1, GREEN);
        }
        ;
        [7, 9].forEach((down) => r(at3 + 11, top + down, 2, 1, GOLD));
        [3, 17].forEach((x) => r(at3 + x, top + 4, 4, 1, ink("d")));
      },
      sleeve("w")
    ),
    hawaii: clothes(
      "Holiday shirt",
      ["qWqxxxxqqq", "WWWqxxqqoq", "qWqqqqqooo", "qqqoqqqqoq", "qqoooqqWqq", "qqqoqqWWWq", "qqqqqqqWqq"],
      "q",
      (at3, top) => {
        vee(at3, top, 8, 3, "x");
        allRound(at3, [[2, 1], [19, 0], [15, 3], [6, 4], [21, 5], [12, 7]], (x, down, i) => {
          const color = i % 2 === 0 ? PAPER : GOLD;
          r(x, top + down, 3, 1, color);
          r(x + 1, top + down - 1, 1, 3, color);
        });
      },
      sleeve("q")
    ),
    raincoat: clothes(
      "Raincoat",
      ["YOOxxxxOOY", "YYOOOOOOYY", "YYYYOOYYYY", "YYYYOOYYYY", "YOOYOOYOOY", "YYYYOOYYYY"],
      "Y",
      (at3, top) => {
        r(at3 + 4, top, 16, 2, ink("O"));
        r(at3 + 9, top, 6, 1, CLAY);
        r(at3 + 11, top + 2, 2, 14, ink("O"));
        r(at3 + 2, top + 5, 6, 1, ink("O"));
        r(at3 + 16, top + 5, 6, 1, ink("O"));
      },
      sleeve("Y", "O")
    ),
    bathrobe: clothes(
      "Bathrobe",
      ["bbWxxxxWbb", "bbbWxxWbbb", "bbbbWWbbbb", "WWWWWWWWWW", "bbbbWWbbbb", "bbbbbWbbbb"],
      "b",
      (at3, top) => {
        vee(at3, top, 6, 4, "x", "w");
        r(at3 - 24, top + 4, 72, 1, PAPER);
        r(at3 + 10, top + 4, 4, 2, PAPER);
        r(at3 + 13, top + 5, 1, 3, PAPER);
      },
      sleeve("b", "w")
    ),
    breton: clothes(
      "Striped jumper",
      ["wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww", "nnnnnnnnnn", "wwwwwwwwww"],
      "w",
      (at3, top) => times(5, (i) => r(at3 - 24, top + 1 + i * 2, 72, 1, ink("n"))),
      (x, y, isRight) => {
        sleeve("w")?.(x, y, isRight);
        r(isRight ? x : x + 2, y + 1, 3, 1, ink("n"));
        r(isRight ? x : x + 2, y + 3, 3, 1, ink("n"));
      }
    ),
    skeleton: clothes(
      "Skeleton",
      ["kkkkWWkkkk", "kWWWWWWWWk", "kkkkWWkkkk", "kWWWWWWWWk", "kkkkWWkkkk", "kkWWWWWWkk"],
      "k",
      (at3, top) => {
        r(at3 + 11, top, 2, 20, PAPER);
        [16, 14, 10].forEach((w, i) => r(at3 + 12 - w / 2, top + 1 + i * 2, w, 1, PAPER));
        r(at3 + 7, top + 8, 10, 2, PAPER);
      },
      (x, y, isRight) => {
        sleeve("k")?.(x, y, isRight);
        r(isRight ? x : x + 2, y + 1.5, 3, 1, PAPER);
      }
    ),
    christmas: clothes(
      "Christmas jumper",
      ["rrrrrrrrrr", "WWrrrWWrrr", "rrWWWrrWWW", "rrrrrrrrrr", "gggggggggg", "rWWrrrWWrr"],
      "r",
      (at3, top) => {
        times(12, (i) => r(at3 - 24 + i * 6, top + 2, 3, 1, PAPER));
        times(12, (i) => r(at3 - 21 + i * 6, top + 3, 3, 1, PAPER));
        r(at3 - 24, top + 5, 72, 2, GREEN);
        times(12, (i) => r(at3 - 23 + i * 6, top + 8, 2, 1, PAPER));
      },
      sleeve("r", "g")
    ),
    santa: clothes(
      "Santa suit",
      ["rrWWWWWWrr", "rrrrWWrrrr", "kkkooookkk", "kkkooookkk", "rrrrWWrrrr", "rrrrWWrrrr"],
      "r",
      (at3, top) => {
        r(at3 + 10, top, 4, 20, PAPER);
        r(at3 + 6, top, 12, 1, PAPER);
        r(at3 - 24, top + 3, 72, 2, ink("k"));
        r(at3 + 9, top + 3, 6, 2, GOLD);
      },
      sleeve("r", "w")
    ),
    glitter: clothes(
      "Glitter jacket",
      ["OYkWWWWkOO", "OOkrRRrkYO", "OOkWWWWkOO", "YOkWkkWkOY", "OOkWWWWkOO", "OYkWkkWkYO"],
      "O",
      (at3, top) => {
        allRound(at3, [[2, 1], [5, 3], [1, 5], [4, 7], [19, 0], [22, 2], [18, 4], [21, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
        r(at3 + 7, top, 10, 20, ink("k"));
        r(at3 + 8, top, 8, 20, PAPER);
        if (dressed.isTied !== true) BOW(at3 + 8, top);
        [4, 6, 8].forEach((down) => r(at3 + 11.5, top + down, 1, 1, INK));
      },
      sleeve("O", "k")
    ),
    hoodie: clothes(
      "Hoodie",
      ["vVVxxxxVVv", "vvVWVVWVvv", "vvvWvvWvvv", "vvvvvvvvvv", "vvVVVVVVvv", "vVVVVVVVVv"],
      "v",
      (at3, top) => {
        r(at3 + 4, top, 16, 2, ink("V"));
        r(at3 + 8, top, 8, 1, CLAY);
        r(at3 + 9, top + 1, 1, 3, PAPER);
        r(at3 + 14, top + 1, 1, 3, PAPER);
        r(at3 + 6, top + 5, 12, 9, ink("V"));
      },
      sleeve("v")
    ),
    varsity: clothes(
      "Varsity jacket",
      ["rrrWWWWrrr", "rrrrWWrooo", "rrrrWWrorr", "rrrrWWrorr", "rrrrWWrooo", "rrrrWWrrrr"],
      "r",
      (at3, top) => {
        r(at3 + 6, top, 12, 1, PAPER);
        r(at3 + 11, top + 1, 2, 20, PAPER);
        picture("oooo", "oo..", "oo..", "oooo")(at3 + 16, top + 2);
      },
      sleeve("w", "r")
    ),
    heart: clothes(
      "Heart T-shirt",
      ["wwwxxxxwww", "wwrrwwrrww", "wwrrrrrrww", "wwrrrrrrww", "wwwrrrrwww", "wwwwrrwwww", "wwwwwwwwww"],
      "w",
      (at3, top) => {
        r(at3 + 8, top, 8, 1, CLAY);
        picture(".rr.rr.", "rrrrrrr", ".rrrrr.", "..rrr..", "...r...")(at3 + 8.5, top + 1);
      },
      sleeve("w")
    ),
    strawberry: clothes("Strawberry", ["GGGGGGGGGG", "rGGrGGrGGr", "rrrrrrrrrr", "rYrrrYrrYr", "rrrYrrrYrr", "rrrrrrrrrr", "rrYrrrYrrr"], "r", (at3, top) => {
      r(at3 - 24, top, 72, 1, ink("G"));
      times(12, (i) => r(at3 - 24 + i * 6, top + 1, 4, 1, ink("G")));
      times(12, (i) => r(at3 - 23 + i * 6, top + 2, 2, 1, ink("G")));
      allRound(at3, [[4, 4], [10, 3], [16, 4], [21, 3], [7, 6], [13, 6], [19, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
    }),
    lab: clothes(
      "Lab coat",
      ["wwqqqqqqww", "wwwqqqqwww", "wwwwqqwwww", "wwwwlwwrww", "wwwwlwpppw", "wwwwlwwwww"],
      "w",
      (at3, top, hem) => {
        vee(at3, top, 8, 4, "q", "l");
        vee(at3, top, 8, 4, "q");
        times(4, (i) => r(at3 + 6 + i, top + i, 1, 1, PALE));
        put(at3 + 11.5, top + 4, 1, hem - top - 4, LINE);
        r(at3 + 17, top + 3, 4, 2, PALE);
        r(at3 + 18, top + 2, 1, 2, RED);
      },
      sleeve("w")
    ),
    scrubs: clothes(
      "Scrubs",
      ["mmgxxxxgmm", "mmmgxxgmmm", "mmmmggmmmm", "mmmmmmmmmm", "mmmmmmgggm", "mmmmmmmmmm"],
      "m",
      (at3, top) => {
        vee(at3, top, 8, 4, "x", "g");
        r(at3 + 17, top + 3, 4, 4, GREEN);
        r(at3 + 17, top + 4, 4, 3, MINT);
      },
      sleeve("m")
    ),
    dungarees: clothes("Dungarees", [".uu....uu.", ".uo....ou.", ".uuuuuuuu.", ".uubbbbuu.", "uuubbbbuuu", "uuuuuuuuuu", "uuuuuuuuuu"], "", (at3, top, hem) => {
      const x = at3 - paint.turned;
      r(x + 4, top, 3, 4, ink("u"));
      r(x + 17, top, 3, 4, ink("u"));
      r(at3 + 4, top + 2, 16, 14, ink("u"));
      r(x, Math.min(top + 4, hem - 1), 24, 14, ink("u"));
      r(at3 + 5, top + 2, 1, 1, GOLD);
      r(at3 + 18, top + 2, 1, 1, GOLD);
      r(at3 + 9, top + 3, 6, 3, ink("b"));
    }),
    apron: clothes("Striped apron", [".u......u.", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu", "uuwwuuwwuu"], "", (at3, top, hem) => {
      r(at3 + 6, top, 1, 3, PAPER);
      r(at3 + 17, top, 1, 3, PAPER);
      const x = at3 - paint.turned;
      r(x, Math.min(top + 4, hem - 1), 24, 1, PAPER);
      if (isBack()) STRINGS(x + 9.5, top + 3);
      times(7, (i) => r(at3 + 5 + i * 2, top + 1, 2, 20, i % 2 === 0 ? ink("u") : PAPER));
    }),
    football: clothes(
      "Football shirt",
      ["uuWxxxxWuu", "uuuuuuuuuu", "uuWuWWWuuu", "uuWuWuWuuu", "uuWuWuWuuu", "uuWuWWWuuu", "uuuuuuuuuu"],
      "u",
      (at3, top) => {
        r(at3 + 7, top, 10, 1, PAPER);
        r(at3 + 9, top, 6, 1, CLAY);
        TEN(at3 + 9, top + 2);
      },
      sleeve("u", "w")
    ),
    hero: {
      name: "Superhero",
      icon: small([".rrrrrrrr.", "rrbbbbbbrr", "rrbboobbrr", "rrboooobrr", "rrboooobrr", "rrbobbobrr", "rrbbbbbbrr"]),
      arm: sleeve("b"),
      body: (x, y, h) => {
        flare(x, y, h, RED);
        within(x, y + COLLAR, x + 24, y + h, () => {
          r(x, y + 10, 24, 20, RED);
          if (isBack()) return;
          r(x + 2, y + 11, 20, 20, BLUE);
          STAR(x + paint.turned + 9.5, y + 12);
        });
      }
    },
    pyjamas: clothes(
      "Pyjamas",
      ["bWbWxxWbWb", "bWbbuubbWb", "bWbbbbbbWb", "bWbbuubbWb", "bWbbbbbbWb", "bWbbuubbWb"],
      "b",
      (at3, top) => {
        times(24, (i) => put(at3 - 24 + i * 3, top, 1, 20, ink("p")));
        vee(at3, top, 6, 2, "x", "w");
        r(at3 + 11, top + 3, 2, 1, PAPER);
        r(at3 + 11, top + 5, 2, 1, PAPER);
      },
      sleeve("b", "w")
    ),
    night: clothes(
      "Moon and stars pyjamas",
      ["nnxxxxxxnn", "nYYnnnnnYn", "nYnnwwnnnn", "nYYnnnnYYn", "nnnnwwnnYn", "nYnnnnnYYn"],
      "n",
      (at3, top) => {
        vee(at3, top, 8, 2, "x", "N");
        [3, 5].forEach((down) => r(at3 + 11, top + down, 2, 1, PAPER));
        MOON(at3 + 4, top + 2);
        allRound(at3, [[1, 0], [2, 7], [16, 1], [21, 2], [17, 5], [20, 7], [9, 6]], (x, down) => r(x, top + down, 1, 1, ink("Y")));
      },
      sleeve("n", "N")
    ),
    bear: {
      name: "Bear onesie",
      icon: small(["TT......TT", "TTTTTTTTTT", "TTxxxxxxTT", "TTxixxixTT", "TTxxxxxxTT", "TTThhhhTTT", "TThhhhhhTT"]),
      arm: sleeve("T"),
      view: HOOD,
      body: (x, y, h) => {
        EARS(x, y - 4);
        hooded(x, y, h, "T", "h");
      }
    },
    dino: {
      name: "Dinosaur onesie",
      icon: small(["..o.oo.o..", "GGGGGGGGGG", "GGxxxxxxGG", "GGxixxixGG", "GGxxxxxxGG", "GGGLLLLGGG", "GGLLLLLLGG"]),
      arm: sleeve("G"),
      view: HOOD,
      body: (x, y, h) => {
        SPIKES(x + 2, y - 4);
        hooded(x, y, h, "G", "L");
      }
    },
    melon: clothes("Watermelon", ["rrrrrrrrrr", "rirrrirrir", "rrrrrrrrrr", "rrrirrrirr", "rrrrrrrrrr", "WWWWWWWWWW", "gggggggggg"], "r", (at3, top, hem) => {
      allRound(at3, [[3, 1], [9, 2], [15, 1], [20, 2], [6, 4], [12, 5], [18, 4]], (x, down) => r(x, top + down, 1, 1, INK));
      r(at3 - 24, hem - 2, 72, 1, PAPER);
      r(at3 - 24, hem - 1, 72, 1, GREEN);
    }),
    box: {
      name: "Cardboard box",
      icon: small(["hhhhhhhhhh", "tttthhtttt", "tttthhtttt", "tttthhtttt", "tttthhtttt", "tttthhtttt"]),
      body: (x, y, h) => around(x, y, h, 2, (hem) => {
        r(x - 2, y + 10, 28, hem - y - 9, ink("t"));
        r(x - 2, y + 10, 28, 1, ink("h"));
        r(x + 10, y + 10, 4, 20, ink("h"));
      })
    },
    ring: {
      name: "Rubber ring",
      icon: small(["..rrwwrr..", ".rrrwwrrr.", "rr......rr", "ww......ww", "rr......rr", ".rrrwwrrr.", "..rrwwrr.."]),
      view: [0, 24, 11],
      body: (x, y) => {
        const top = Math.min(y + 12, (paint.lid ?? Infinity) - 2);
        times(5, (i) => {
          const left = x - 3 + i * 6;
          if (i % 2 === 1) edge(left, top, 6, 5);
          r(left, top, 6, 5, i % 2 === 0 ? RED : PAPER);
        });
      }
    },
    snowman: {
      name: "Snowman",
      icon: small([".wwwwwwww.", "wwwwkkwwww", "wwwwwwwwww", "wwwwkkwwww", "wwwwwwwwww", "wwwwkkwwww", ".wwwwwwww."]),
      arm: sleeve("w"),
      body: (x, y, h) => {
        const at3 = x + paint.turned;
        r(x - 1, y + 11, 26, h - 11, LINE);
        r(x, y + 10, 24, h - 10, LINE);
        put(x + thin(), y + 10, 24 - 2 * thin(), h - 10 - thin(), PAPER);
        put(x - 1 + thin(), y + 11 + thin(), 26 - 2 * thin(), h - 12 - thin() * 2, PAPER);
        within(x, y + 10, x + 24, y + h, () => [1, 4, 7].forEach((down) => r(at3 + 11, y + 10 + down, 2, 2, ink("k"))));
      }
    },
    ghost: {
      name: "Ghost",
      icon: small(["..wwwwww..", ".wwwwwwww.", ".wwiwwiww.", ".wwiwwiww.", ".wwwwwwww.", ".wwwwwwww.", ".w.ww.ww.."]),
      view: [0, 24, Infinity],
      body: (x, y, h) => {
        GHOST(x - 2, y - 3);
        const hem = y + h;
        edge(x - 1, y + 10, 26, h - 9);
        r(x - 1, y + 5, 26, h - 4, PAPER);
        [0, 9, 18].forEach((from) => {
          edge(x - 1 + from, hem, 7, 3);
          r(x - 1 + from, hem - 1, 7, 4, PAPER);
        });
      }
    },
    penguin: {
      name: "Penguin",
      icon: small([".kkkkkkkk.", "kkxxkkxxkk", "kkxixxixkk", "kkkxxxxkkk", "kkwwwwwwkk", "kwwwwwwwwk", "kwwwwwwwwk"]),
      arm: sleeve("k"),
      view: HOOD,
      body: (x, y, h) => hooded(x, y, h, "k", "w")
    },
    duckling: {
      name: "Duck suit",
      icon: small(["....YY....", ".YYYYYYYY.", "YYxxxxxxYY", "YYxixxixYY", "YYxxaaxxYY", "YYYYYYYYYY", "OYYYYYYYYO"]),
      arm: sleeve("Y", "O"),
      view: HOOD,
      body: (x, y, h) => hooded(x, y, h, "Y", "h")
    },
    cow: clothes("Cow", ["wwwwwwwwkk", "wkkwwwwwkk", "kkkkwwwwww", "wkkwwwkkww", "wwwwwkkkkw", "wwwwwwkkww"], "w", (at3, top) => {
      allRound(at3, [[0, 0]], (x) => {
        r(x + 1, top + 1, 6, 4, ink("k"));
        r(x + 2, top, 4, 6, ink("k"));
        r(x + 13, top + 3, 7, 3, ink("k"));
        r(x + 14, top + 2, 4, 5, ink("k"));
        r(x + 20, top, 4, 2, ink("k"));
      });
    }, sleeve("w")),
    fleece: {
      name: "Fleece",
      icon: small([".www..www.", "wwwwwwwwww", "wwlwwwwlww", "wwwwlwwwww", "wwwwwwwlww", "wwwwwwwwww", ".www..www."]),
      body: (x, y, h) => around(x, y, h, 3, (hem) => {
        const tall = hem - y - 10;
        const puffs = [
          [-2, 0, 28, tall - 2],
          [-3, 2, 30, tall - 5],
          [0, 2, 6, tall - 2],
          [9, 2, 6, tall - 2],
          [18, 2, 6, tall - 2]
        ];
        puffs.forEach(([left, top, w, high]) => edge(x + left, y + 10 + top, w, high));
        puffs.forEach(([left, top, w, high]) => put(x + left, y + 10 + top, w, high, PAPER));
        [[3, 2], [15, 1], [9, 4], [20, 4]].forEach(([left = 0, top = 0]) => r(x + left + paint.turned, y + 10 + top, 3, 1, LINE));
      })
    },
    builder: {
      name: "Builder’s dungarees",
      icon: small(["ruuxxxxuur", "auuxxxxuua", "ruuuuuuuur", "auobbbboua", "uuubbbbuuu", "uuuuuuuuuu", "uuuuuuuuuu"]),
      view: [0, 24, COLLAR - 1],
      arm: (x, y, isRight) => {
        const from = isRight ? x : x + 2;
        r(from, y, 3, 4, RED);
        r(isRight ? from : from + 1, y, 2, 2, ink("a"));
        r(isRight ? from + 2 : from, y + 2, 1, 2, ink("a"));
      },
      body: (x, y, h) => within(x, y + COLLAR - 1, x + 24, y + h, () => {
        if (paint.turned !== 0) CHECKED_BACK(x, y + COLLAR - 1);
        if (!isBack()) CHECKED(x + paint.turned, y + COLLAR - 1);
      })
    },
    toolBelt: clothes(
      "Check shirt and tool belt",
      ["rrRrrrrRrr", "RRRRRRRRRR", "rrRrrrrRrr", "ddddoodddd", "dttdoodttd", "rttrrrrttr"],
      "r",
      (at3, top) => {
        times(12, (i) => r(at3 - 24 + i * 6, top, 2, 3, ink("R")));
        r(at3 - 24, top + 1, 72, 1, ink("R"));
        r(at3 - 24, top + 3, 72, 2, ink("d"));
        r(at3 + 10, top + 3, 4, 2, GOLD);
        [2, 17].forEach((x) => r(at3 + x, top + 3, 5, 5, ink("t")));
      },
      sleeve("r")
    ),
    foreman: clothes(
      "Foreman’s vest and tie",
      ["LLWWuuWWLL", "LLWWuuWWLL", "ppWWuuWWpp", "ppWWuuWWpp", "LLWuuuuWLL", "LLWuuuuWLL"],
      "",
      (at3, top) => {
        r(at3 - 24, top, 72, 20, ink("L"));
        r(at3 - 24, top + 3, 72, 2, PALE);
        r(at3 + 7, top, 10, 20, PAPER);
        if (dressed.isTied === true) return;
        r(at3 + 11, top, 2, 5, ink("u"));
        r(at3 + 10, top + 4, 4, 2, ink("u"));
      },
      sleeve("w")
    ),
    painter: clothes(
      "Painter’s overalls",
      ["wwwxxxxwww", "wbbwwwwooo", "bbbbwwwwow", "wwwwwccwww", "wwwwwccwww", "wwwwwwwwww"],
      "w",
      (at3, top) => {
        r(at3 + 8, top, 8, 1, CLAY);
        r(at3 + 3, top + 2, 4, 2, BLUE);
        r(at3 + 4, top + 1, 2, 1, BLUE);
        r(at3 + 12, top + 3, 3, 2, ink("c"));
        r(at3 + 18, top + 1, 4, 2, GOLD);
        r(at3 + 19, top + 3, 2, 1, GOLD);
      },
      sleeve("w")
    ),
    welder: clothes(
      "Leather apron",
      ["wdwxxxxwdw", "wdwwwwwwdw", "wTTTTTTTTw", "wTTddddTTw", "wTTddddTTw", "wTTTTTTTTw"],
      "w",
      (at3, top) => {
        ;
        [5, 17].forEach((x) => r(at3 + x, top, 2, 3, ink("d")));
        r(at3 + 9, top, 6, 1, CLAY);
        r(at3 + 4, top + 2, 16, 20, ink("T"));
        r(at3 + 9, top + 3, 6, 2, ink("d"));
        if (isBack()) APRON_STRINGS(at3 - paint.turned, top + 2);
      },
      sleeve("w")
    )
  };
  var NECK = { view: [0, 24, 9], isTied: true };
  var onFront = (x, draw2) => {
    if (isBack()) return;
    if (paint.turned === 0) draw2(x);
    else within(x, -100, x + 24, 100, () => draw2(x + paint.turned));
  };
  var RING = ["..####..", ".#....#.", "#......#", "#......#", "#......#", "#......#", ".#....#.", "..####.."];
  var ringOf = (letter2, glass = ".") => picture(
    ...RING.map((row, j) => row.replace(/(?<=#)\.+(?=#)/g, (inside) => j === 0 || j === 7 ? inside : glass.repeat(inside.length)).replaceAll("#", letter2))
  );
  var GOLD_RING = ringOf("o");
  var PLAIN_RING = ringOf("k");
  var GLASS_RING = ringOf("o", "p");
  var SPECS = ringOf("k", "w");
  var nose = (left, gap) => Math.round(left) + gap / 2 + 1;
  var MOUSTACHE = picture("..ddd..ddd..", ".dddddddddd.", "dddddddddddd", "ddd..dd..ddd");
  var NOSE = picture(".rr.", "rrrr", "rrrr", ".rr.");
  var HEART = picture(".ccc..ccc.", "cccccccccc", "cccccccccc", "cccccccccc", ".cccccccc.", "..cccccc..", "...cccc...", "....cc....");
  var BOW_TIE = picture("uuu......uuu", "uuuuunnuuuuu", "uuuuunnuuuuu", "uuuuunnuuuuu", "uuu......uuu");
  var MEDAL = picture("uuu....uuu", ".uuu..uuu.", "..uuuuuu..", "..oooooo..", ".ooOOOOoo.", ".oOoooOoo.", ".ooOOOOoo.", "..oooooo..");
  var BADGE = picture("gg......gg", ".gg....gg.", "..gggggg..", "wwwwwwwwww", "wuuwllllww", "wuuwwwwwww", "wuuwlllwww", "wwwwwwwwww");
  var KNOT = picture("....rrrr....", "...rrRRrr...", "..rrrRRrrr..", ".rrrr..rrrr.", ".rrr....rrr.", "..r......r..");
  var TIE = picture(".uuuu.", ".uuuu.", "..uu..", ".uuuu.", ".bbbb.", "uuuuuu", "bbbbbb", "uuuuuu", ".uuuu.", "..uu..");
  var BELL = picture(".oo.", "oooo", "oiio", ".oo.");
  var BEARD = picture(
    "ww....................ww",
    "ww......wwwwwwww......ww",
    "wwwwwwwwwwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwwwwwwwwwww",
    "wwwwwwwwwwwwwwwwwwwwwwww",
    ".wwwwwwwwwwwwwwwwwwwwww.",
    "..wwwwwwwwwwwwwwwwwwww..",
    "....wwwwwwwwwwwwwwww....",
    "......wwwwwwwwwwww......",
    ".........wwwwww........."
  );
  var PENCIL = picture("ccpYYYYYYYhk", "ccpYYYYYYYhk");
  var PATCH = picture("iiiiiiii", "iiiiiiii", "iiiiiiii", "iiiiiiii", ".iiiiii.", "..iiii..");
  var BIRD = picture(".bbb...", "bibbb..", "aabbbb.", ".bwbbbb", ".wwbbbb", "..wbb.b");
  var STETHOSCOPE = picture("kk..........kk", "kk..........kk", ".kk........kk.", "..kk......kk..", "...kkkkkkkk...", "......kk......", "......kk......", ".....pppp.....", ".....pppp.....");
  var SNOUT = picture("..cccccc..", ".cccccccc.", "ccCCccCCcc", "ccCCccCCcc", ".cccccccc.", "..cccccc..");
  var BEAK = picture("...aaaa...", ".aaaaaaaa.", "aaaaaaaaaa", "AAAAAAAAAA", ".AAAAAAAA.");
  var HORN = picture("..........uu.", ".........u..u", "ooWWuuWWuu..u", "ooWWuuWWuu.u.");
  var TEDDY = picture(".TT..TT.", ".TTTTTT.", ".TiTTiT.", ".ThiihT.", "..TTTT..", ".TThhTT.", "TTThhTTT", ".TTTTTT.", ".TT..TT.");
  var SPARKLER = picture("...a...", ".a.o.a.", "..oYo..", "aoYWYoa", "..oYo..", ".a.o.a.", "...a...", "...y...", "...y...", "...y...");
  var pair = (across, up, ...rows) => {
    const [left, right] = [picture(...rows), picture(...rows.map((row) => [...row].reverse().join("")))];
    return (x, y) => {
      left(x - across, y + up);
      right(x + 24, y + up);
    };
  };
  var WINGS = pair(9, 1, ".www.....", "wwwww....", "wwwwwww..", ".wwwwwwww", ".wwwwwwww", "...wwwwww", "....wwwww");
  var BAT_WINGS = pair(9, 1, "v........", "vv.....vv", "vvvv.vvvv", "vvvvvvvvv", ".vvvvvvvv", ".vv.vv.vv", ".v...v..v");
  var tool = (name, icon, ...rows) => {
    const draw2 = picture(...rows);
    return { name, icon: small(icon), view: [2, 24, Infinity], isHeld: true, over: (x, _, floor) => draw2(x - 6, floor - rows.length) };
  };
  var ACCESSORIES = {
    monocleChain: {
      name: "Monocle on a chain",
      icon: small(["..oooo....", ".o....o...", ".o....o...", ".o....o...", "..ooooo...", "......o...", ".......o.."]),
      face: (left, y, gap) => {
        const x = left + gap;
        times(4, (i) => r(x + 4, y + 6 + i * 1.5, 1, 1, GOLD));
        GOLD_RING(x - 3, y - 2);
      }
    },
    monoclePlain: {
      name: "Plain monocle",
      icon: small(["..kkkk..", ".k....k.", "k......k", "k......k", "k......k", ".k....k.", "..kkkk.."]),
      face: (left, y, gap) => PLAIN_RING(left + gap - 3, y - 2)
    },
    monocleGlass: {
      name: "Monocle with glass",
      icon: small(["..oooo..", ".obbWbo.", "obbbWbbo", "obbbbbbo", "obbbbbbo", ".obbbbo.", "..oooo.."]),
      face: (left, y, gap) => {
        GLASS_RING(left + gap - 3, y - 2);
        r(left + gap + 2, y - 1, 1, 2, PAPER);
      }
    },
    glasses: {
      name: "Round glasses",
      icon: small([".kk....kk.", "kWWk..kWWk", "kWWkkkkWWk", "kWWk..kWWk", ".kk....kk."]),
      face: (left, y, gap) => {
        r(left + 4, y + 1, gap - 6, 1, ink("k"));
        SPECS(left - 3, y - 2);
        SPECS(left + gap - 3, y - 2);
      }
    },
    shades: {
      name: "Sunglasses",
      icon: small(["kkkkkkkkkk", "kKkk..kKkk", "kkkk..kkkk", ".kk....kk."]),
      face: (left, y, gap) => {
        r(left - 4, y - 1, gap + 10, 1, ink("k"));
        [left, left + gap].forEach((x) => {
          r(x - 3, y - 1, 8, 5, ink("k"));
          r(x - 2, y + 4, 6, 1, ink("k"));
          r(x - 2, y, 1, 2, ink("K"));
        });
      }
    },
    cinema: {
      name: "3D glasses",
      icon: small(["wwwwwwwwww", "weewwwwffw", "weew..wffw", "weew..wffw", "wwww..wwww"]),
      face: (left, y, gap) => {
        r(left - 4, y - 2, gap + 10, 3, PAPER);
        [left, left + gap].forEach((x, i) => {
          r(x - 4, y - 2, 10, 8, PAPER);
          r(x - 3, y - 1, 8, 6, i === 0 ? ink("e") : ink("f"));
        });
      }
    },
    hearts: {
      name: "Heart glasses",
      icon: small(["cc.cccc.cc", "cccccccccc", "cccccccccc", ".ccc..ccc.", "..c....c.."]),
      face: (left, y, gap) => {
        r(left + 4, y, gap - 6, 1, ink("c"));
        HEART(left - 4, y - 2);
        HEART(left + gap - 4, y - 2);
      }
    },
    patch: {
      name: "Eyepatch",
      icon: small(["........ii", "......ii..", "iiiiii....", "iiiiii....", "iiiiii....", ".iiii....."]),
      body: (x, y) => times(6, (i) => r(x + i * 4, y + 6 - i, 4, 1, INK)),
      face: (left, y) => PATCH(left - 3, y - 1)
    },
    mask: {
      name: "Hero mask",
      icon: small(["rr......rr", "rrrrrrrrrr", "rrirrrrirr", "rrirrrrirr", ".rrr..rrr."]),
      face: (left, y, gap) => {
        r(left - 3, y - 1, gap + 8, 4, RED);
        [left, left + gap].forEach((x) => r(x - 3, y - 1, 8, 6, RED));
        r(left - 4, y - 2, 4, 3, RED);
        r(left + gap + 2, y - 2, 4, 3, RED);
      }
    },
    snorkel: {
      name: "Snorkel",
      icon: small([".........a", "kkkkkkk..a", "kbbbbbk..a", "kbbbbbk..a", "kbbbbbk..a", "kkkkkkk..a", "......aaaa"]),
      face: (left, y, gap) => {
        r(left + gap + 7, y - 9, 2, 16, ink("a"));
        r(left + gap + 3, y + 6, 6, 2, ink("a"));
        r(left - 4, y - 2, gap + 10, 8, ink("k"));
        r(left - 3, y - 1, gap + 8, 6, ink("b"));
      }
    },
    moustache: {
      name: "Moustache",
      icon: small([".ddd..ddd.", "dddddddddd", "dddddddddd", "dd..dd..dd"]),
      isOnMouth: true,
      face: (left, y, gap) => MOUSTACHE(nose(left, gap) - 6, y + 4)
    },
    beard: {
      name: "White beard",
      icon: small(["w........w", "w..wwww..w", "wwwwwwwwww", "wwwwwwwwww", ".wwwwwwww.", "..wwwwww..", "....ww...."]),
      view: [2, 22, 8],
      mouth: 14,
      body: (x, y) => onFront(x, (at3) => BEARD(at3, y + 6))
    },
    redNose: {
      name: "Red nose",
      icon: small([".rrrr.", "rccrrr", "rcrrrr", "rrrrrr", "rrrrrr", ".rrrr."]),
      isOnMouth: true,
      face: (left, y, gap) => {
        NOSE(nose(left, gap) - 2, y + 3);
        put(nose(left, gap) - 1, y + 4, 1, 1, ink("c"));
      }
    },
    cheeks: {
      name: "Rosy cheeks",
      icon: small(["xxxxxxxxxx", "xxixxxxixx", "xxixxxxixx", "cccxxxxccc", "cccxxxxccc", "xxxxxxxxxx"]),
      face: (left, y, gap) => [left - 3, left + gap + 1].forEach((x) => r(x, y + 5, 4, 2, ink("c")))
    },
    whiskers: {
      name: "Whiskers",
      icon: small(["xxxxxxxxxx", "xxixxxxixx", "xxixxxxixx", "iiixccxiii", "xxxxxxxxxx", "iiixxxxiii", "xxxxxxxxxx"]),
      isOnMouth: true,
      face: (left, y, gap) => {
        const at3 = nose(left, gap);
        r(at3 - 1.5, y + 4, 3, 2, ink("c"));
        [5, 7].forEach((down, i) => {
          r(left - 3 - i, y + down, 5, 1, INK);
          r(left + gap + i, y + down, 5, 1, INK);
        });
      }
    },
    surgical: {
      name: "Face mask",
      icon: small(["W.bbbbbb.W", ".WbbbbbbW.", "..bWWWWb..", "..bbbbbb..", "..bWWWWb..", ".WbbbbbbW.", "W.bbbbbb.W"]),
      view: [0, 24, 8],
      isSealed: true,
      body: (x, y) => {
        r(x, y + 8, 24, 1, PAPER);
        r(x, y + 12, 24, 1, PAPER);
      },
      face: (left, y, gap) => {
        const at3 = nose(left, gap);
        r(at3 - 7, y + 4.5, 14, 6, ink("b"));
        put(at3 - 5, y + 6.5, 10, 0.5, PAPER);
        put(at3 - 5, y + 8.5, 10, 0.5, PAPER);
      }
    },
    pencil: {
      name: "Pencil behind his ear",
      icon: small(["cclYYYYYhk", "cclYYYYYhk", "cclYYYYYhk"]),
      view: [0, 24, Infinity, 3],
      over: (x, y) => PENCIL(x + 16, y + 1)
    },
    scarf: {
      name: "Scarf",
      icon: small(["rrhhrrhhrr", "rrhhrrhhrr", "rrhhrrhhrr", ".....rrr..", ".....hhh..", ".....rrr..", ".....hhh.."]),
      ...NECK,
      body: (x, y) => {
        onFront(x, (at3) => times(3, (i) => r(at3 + 15, y + 12 + i * 2, 5, 2, i % 2 === 0 ? RED : ink("h"))));
        times(5, (i) => r(x - 1 + i * 6, y + 9, i === 4 ? 2 : 6, 3, i % 2 === 0 ? RED : ink("h")));
      }
    },
    bowTie: {
      name: "Bow tie",
      icon: small(["uu......uu", "uuuunnuuuu", "uuuunnuuuu", "uuuunnuuuu", "uu......uu"]),
      ...NECK,
      body: (x, y) => onFront(x, (at3) => BOW_TIE(at3 + 6, y + 9))
    },
    tie: { name: "Tie", icon: small([".uuuu.", "..uu..", ".bbbb.", ".uuuu.", ".bbbb.", ".uuuu.", "..uu.."]), ...NECK, body: (x, y) => onFront(x, (at3) => TIE(at3 + 9, y + 9)) },
    bandana: {
      name: "Neckerchief",
      icon: small(["rrrrrrrrrr", "rrrrrrrrrr", "...rRRr...", "..rrRRrr..", ".rrr..rrr.", ".rr....rr."]),
      ...NECK,
      body: (x, y) => {
        r(x, y + 9, 24, 2, RED);
        onFront(x, (at3) => KNOT(at3 + 6, y + 10));
      }
    },
    medal: {
      name: "Gold medal",
      icon: small([".uu....uu.", "..uu..uu..", "...uoou...", "..oOOOOo..", "..oOooOo..", "..oOOOOo..", "...oooo..."]),
      ...NECK,
      body: (x, y) => onFront(x, (at3) => MEDAL(at3 + 7, y + 9))
    },
    badge: {
      name: "Work badge",
      icon: small([".gg....gg.", "..gg..gg..", ".wwwwwwww.", ".wuuwllww.", ".wuuwwwww.", ".wuuwllww.", ".wwwwwwww."]),
      ...NECK,
      body: (x, y) => onFront(x, (at3) => BADGE(at3 + 7, y + 9))
    },
    bell: {
      name: "Collar with a bell",
      icon: small(["rrrrrrrrrr", "rrrrrrrrrr", "...oooo...", "..oooooo..", "..ooiioo..", "...oooo..."]),
      ...NECK,
      body: (x, y) => {
        r(x, y + 9, 24, 2, RED);
        onFront(x, (at3) => BELL(at3 + 10, y + 10));
      }
    },
    bird: {
      name: "Little bird",
      icon: small(["..bbb...", ".bibbb..", "aabbbbb.", ".bWbbbbb", ".WWbbbbb", "..WWbb.b", "...a.a.."]),
      view: [2, 24, Infinity],
      over: (x, _, floor) => BIRD(x - 5, floor - 6)
    },
    wings: { name: "Angel wings", icon: small(["w........w", "www....www", "wwww..wwww", ".www..www.", "..ww..ww.."]), body: WINGS },
    bat: { name: "Bat wings", icon: small(["v........v", "vvv.vv.vvv", "vvvvvvvvvv", ".vvvvvvvv.", ".v.vvvv.v.", "....vv...."]), body: BAT_WINGS },
    stethoscope: {
      name: "Stethoscope",
      icon: small(["k........k", "kk......kk", ".kk....kk.", "..kkkkkk..", "....kk....", "....pppp..", "....pppp.."]),
      view: [0, 24, 9],
      body: (x, y) => onFront(x, (at3) => STETHOSCOPE(at3 + 5, y + 9))
    },
    snout: {
      name: "Pig’s snout",
      icon: small([".cccccccc.", "cccccccccc", "ccCCccCCcc", "ccCCccCCcc", "cccccccccc", ".cccccccc."]),
      isOnMouth: true,
      face: (left, y, gap) => SNOUT(nose(left, gap) - 5, y + 3)
    },
    beak: {
      name: "Beak",
      icon: small(["...aaaa...", ".aaaaaaaa.", "aaaaaaaaaa", "AAAAAAAAAA", ".AAAAAAAA.", "...AAAA..."]),
      isOnMouth: true,
      face: (left, y, gap) => BEAK(nose(left, gap) - 5, y + 3)
    },
    horn: {
      name: "Party horn",
      icon: small([".......uu.", "......u..u", "ooWWuuW..u", "ooWWuuW.u."]),
      isOnMouth: true,
      // By his right eye, so that it never goes further past his side.
      face: (left, y, gap) => HORN(left + gap - 7, y + 3)
    },
    teddy: {
      name: "Teddy",
      icon: small(["TT....TT", "TTTTTTTT", "TTiTTiTT", "TThiihTT", ".TTTTTT.", "TTThhTTT", "TTThhTTT"]),
      view: [2, 24, Infinity],
      isHeld: true,
      over: (x, _, floor) => TEDDY(x - 6, floor - 9)
    },
    sparkler: {
      name: "Sparkler",
      icon: small(["...a...", ".a.Y.a.", "..YWY..", "aYWWWYa", "..YWY..", ".a.y.a.", "...y..."]),
      view: [2, 24, Infinity],
      isHeld: true,
      over: (x, _, floor) => SPARKLER(x - 6, floor - 10)
    },
    hammer: tool("Builder’s hammer", [".yyyyyyy", "yyyyyyyy", "y..tt...", "...tt...", "...tt...", "...tt..."], ".yyyyyyy", "yyyyyyyy", "yyyyyyyy", "y..tt...", ...Array(6).fill("...tt...")),
    wrench: tool("Wrench", ["ll..ll", "ll..ll", "llllll", "..rr..", "..rr..", "..rr..", "..rr.."], ".ll..ll.", "ll....ll", "ll....ll", "llllllll", ".llllll.", ...Array(7).fill("...rr...")),
    roller: tool("Paint roller", ["cccccccc", "CCCCCCCC", ".......k", "...kkkkk", "...kk...", "..rrrr..", "..rrrr.."], ...Array(3).fill("cccccccc"), "CCCCCCCC", ".......k", "...kkkkk", "...kk...", "...kk...", ...Array(3).fill("..rrrr..")),
    clipboard: tool("Clipboard", ["..yyyy..", "TTyyyyTT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TGGWlllT", "TTTTTTTT"], "..yyyy..", "TTyyyyTT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TGGWlllT", "TWWWWWWT", "TTTTTTTT"),
    torch: tool("Welding torch", ["...a...", ".a.o.a.", "..oYo..", "aoYWYoa", "..oYo..", "...l...", "..KKK.."], "...a....", ".a.o.a..", "..oYo...", "aoYWYoa.", "..oYo...", ".a.o.a..", "...a....", "...ll...", "...ll...", "..KKKK..", "..KKKK..")
  };
  var REDS = ["robe", "gift", "christmas", "santa", "varsity", "strawberry", "melon", "hero", "toolBelt"];
  var YELLOWS = ["bee", "raincoat", "duckling"];
  var BLUES = ["dungarees", "apron", "football", "builder"];
  var DARKS = ["suit", "gown", "tuxedo", "skeleton", "penguin", "night", ...Object.keys(SUITS)];
  var [DARK_RED, DARK_BLUE, DARK_GOLD] = ["#7a1a26", "#26344f", "#8f5d3b"];
  var LINED = {
    bandana: [[DARK_RED, REDS]],
    bell: [[DARK_RED, REDS]],
    scarf: [[DARK_RED, REDS]],
    mask: [[DARK_RED, [], ["headband", "headscarf"]]],
    medal: [[DARK_GOLD, YELLOWS], [DARK_BLUE, BLUES]],
    bowTie: [[DARK_BLUE, BLUES]],
    tie: [[DARK_BLUE, BLUES]],
    shades: [[INK, ["penguin"]]],
    cinema: [[LINE, ["ghost"], ["space", "egg", "shell", "sheep"]]],
    stethoscope: [[PALE, DARKS]],
    monocleChain: [[DARK_GOLD, ["duckling"]]],
    monocleGlass: [[DARK_GOLD, ["duckling"]]]
  };
  var lineAround = (accessory = "", clothes3 = "", hat3 = "") => (Object.hasOwn(LINED, accessory) ? LINED[accessory] : void 0)?.find(([, on, under = []]) => on.includes(clothes3) || under.includes(hat3))?.[0];
  var lined = (draw2, color) => {
    if (color === void 0) return draw2();
    const pieces = drawnBy(draw2);
    const by = thin();
    pieces.forEach(([x, y, w, h]) => put(x - by, y - by, w + by * 2, h + by * 2, color));
    pieces.forEach(([x, y, w, h, its]) => put(x, y, w, h, its));
  };

  // mod/hooks/characters.ts
  var CHARACTERS = {};
  var find = ({ character } = {}) => character !== void 0 && Object.hasOwn(CHARACTERS, character) ? CHARACTERS[character] : void 0;
  var characterOf2 = (look) => find(look)?.mini;
  var hisCharacterOf = (look) => find(look)?.his;
  var layersOf = (rows) => {
    const [wide, high] = [rows[0]?.length ?? 0, rows.length];
    const many = /* @__PURE__ */ new Map();
    for (const letter2 of rows.join("").replaceAll(".", "")) many.set(letter2, (many.get(letter2) ?? 0) + 1);
    const letters2 = [...many].sort(([a, one], [b, other2]) => other2 - one || (a < b ? -1 : 1)).map(([letter2]) => letter2);
    const pieces = [];
    letters2.forEach((letter2, i) => {
      const rest = new Set(letters2.slice(i));
      const isFree2 = rows.map((row) => [...row].map((one) => rest.has(one)));
      const isLeft = rows.map((row) => [...row].map((one) => one === letter2));
      for (let left = many.get(letter2) ?? 0; left > 0; ) {
        let [most, best] = [0, { x: 0, y: 0, w: 0, h: 0, letter: letter2 }];
        for (let top = 0; top < high; top++) {
          const [open, count] = [Array(wide).fill(true), Array(wide).fill(0)];
          for (let y = top; y < high; y++) {
            let [sum, from] = [0, 0];
            for (let x = 0; x <= wide; x++) {
              if (x < wide) {
                open[x] = open[x] === true && isFree2[y]?.[x] === true;
                count[x] = (count[x] ?? 0) + (isLeft[y]?.[x] === true ? 1 : 0);
                if (open[x] === true) {
                  sum += count[x] ?? 0;
                  continue;
                }
              }
              if (sum > most) [most, best] = [sum, { x: from, y: top, w: x - from, h: y + 1 - top, letter: letter2 }];
              [sum, from] = [0, x + 1];
            }
          }
        }
        pieces.push(best);
        left -= most;
        for (let y = best.y; y < best.y + best.h; y++) isLeft[y]?.fill(false, best.x, best.x + best.w);
      }
    });
    return pieces;
  };

  // mod/hooks/json.ts
  var Wrong = class extends Error {
  };
  var DEEPEST = 12;
  var ESCAPED = { '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "	" };
  var RESERVED = ["__proto__", "constructor", "prototype"];
  var readJson = (text) => {
    let at3 = text.startsWith("\uFEFF") ? 1 : 0;
    const wrong = (says2, where = at3) => {
      throw new Wrong(`line ${text.slice(0, where).split("\n").length}: ${says2}`);
    };
    const skip = () => {
      for (; ; ) {
        while (/\s/.test(text[at3] ?? "x")) at3 += 1;
        if (!text.startsWith("//", at3)) return text[at3];
        while (at3 < text.length && text[at3] !== "\n") at3 += 1;
      }
    };
    const string = () => {
      const from = at3;
      let all3 = "";
      for (at3 += 1; text[at3] !== '"'; at3 += 1) {
        const one = text[at3];
        if (one === void 0 || one === "\n") return wrong('the " at the end of a text is missing', from);
        if (one !== "\\") all3 += one;
        else if (text[at3 + 1] === "u" && /^[\da-f]{4}$/i.test(text.slice(at3 + 2, at3 + 6))) {
          all3 += String.fromCharCode(parseInt(text.slice(at3 + 2, at3 + 6), 16));
          at3 += 5;
        } else {
          at3 += 1;
          all3 += ESCAPED[text[at3] ?? ""] ?? wrong("a \\ in a text has to be written \\\\");
        }
      }
      at3 += 1;
      return all3;
    };
    const list3 = (end, one) => {
      const from = at3;
      at3 += 1;
      for (let next = skip(); next !== end; next = skip()) {
        if (next === void 0) return wrong(`the ${end} that belongs to this is missing`, from);
        one();
        const after2 = skip();
        if (after2 === ",") at3 += 1;
        else if (after2 !== end) wrong(after2 === void 0 ? `the ${end} at the end is missing` : "there is a comma missing before this");
      }
      at3 += 1;
    };
    const value = (deep) => {
      const next = skip();
      if (deep > DEEPEST) return wrong("this goes too deep");
      if (next === '"') return string();
      if (next === "[") {
        const all3 = [];
        list3("]", () => all3.push(value(deep + 1)));
        return all3;
      }
      if (next === "{") {
        const all3 = /* @__PURE__ */ new Map();
        list3("}", () => {
          const from = at3;
          if (text[at3] !== '"') wrong('a name in " " is expected here');
          const key = string();
          if (RESERVED.includes(key) || all3.has(key)) wrong(all3.has(key) ? `“${plain(key)}” is there twice` : "nothing can have this name", from);
          if (skip() !== ":") wrong(`there is a : missing after “${plain(key)}”`);
          at3 += 1;
          all3.set(key, value(deep + 1));
        });
        return Object.fromEntries(all3);
      }
      const [word = ""] = /^[\w+.-]+/.exec(text.slice(at3, at3 + 40)) ?? [];
      if (word === "true" || word === "false" || word === "null") {
        at3 += word.length;
        return word === "null" ? null : word === "true";
      }
      if (!/^-?\d+(\.\d+)?$/.test(word)) return wrong(next === void 0 ? "something is missing at the end" : 'this is neither a text in " ", a number, nor a list');
      at3 += word.length;
      return Number(word);
    };
    const all2 = value(0);
    if (skip() !== void 0) wrong("there is something after the end");
    return all2;
  };
  var plain = (text, most = 30) => {
    const line = [...text.replace(/[\p{C}\p{Z}\s]+/gu, " ").trim()];
    return line.length > most ? `${line.slice(0, most - 1).join("")}…` : line.join("");
  };

  // mod/hooks/format.ts
  var isOwn = (id) => /^own:(?:[\p{L}\p{N} _-]{1,60}\/)?[\p{L}\p{N} _-]{1,60}$/u.test(id);
  var DOT = { desktop: [1, 1], cli: [2, 4] };
  var PLACES = ["eyes", "nose", "neck", "hand", "back"];
  var MOMENTS = ["arrives", "working", "message", "clicked", "done", "failed", "walks", "leaves"];
  var HIS_MOMENTS = ["idle", "working", "finish", "arrives", "thinking", "compacting", "stuck", "message", "clicked", "sleeps"];
  var NEEDED = ["idle", "working", "finish"];
  var WHENS = ["waiting", "finished"];
  var COMES = ["below", "above", "grows"];
  var PACES = ["smooth", "even", "faster", "slower"];
  var LOOKS = ["open", "shut", "happy"];
  var POSE = { lean: [-3, 3], dip: [-3, 4], walk: [-12, 12], mouth: [0, 5] };
  var MOST_TEXT = 2e4;
  var [MOST_PIECES, MOST_IN_THINGS] = [90, 150];
  var [MOST_THINGS, MOST_STEPS] = [8, 200];
  var MOST_SAID = 4;
  var [HAT_LEFT, HAT_RIGHT, HAT_HIGH] = [6, 30, 10];
  var [WIDE, WIDEST, COLLAR2] = [24, 30, 10];
  var LASTS = { waiting: 110, finished: 30 };
  var HOME = { waiting: 6, finished: 4 };
  var [FROM_LEFT, TO_RIGHT] = [-24, 50];
  var no = (where, says2) => {
    throw new Wrong(where === "" ? says2 : `${where} ${says2}`);
  };
  var list = (all2) => all2.join(", ");
  var fieldsOf = (where, value, known3) => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return no(where, "has to be something in { }");
    const other2 = Object.keys(value).find((key) => !known3.includes(key));
    if (other2 !== void 0) no(where === "" ? "" : `${where}:`, `there is no “${plain(other2)}”${known3.length === 0 ? "" : `, only ${list(known3)}`}`);
    return value;
  };
  var numberIn = (where, value, [from, to]) => typeof value === "number" && value >= from && value <= to ? value : no(where, `has to be a number from ${from} to ${to}`);
  var numbers = (where, value, limits, words2) => Array.isArray(value) && value.length === limits.length ? limits.map((limit, i) => numberIn(where, value[i], limit)) : no(where, `has to be ${words2}`);
  var whole = (where, value, limits) => Math.round(numberIn(where, value, limits));
  var oneOf = (where, value, all2) => all2.find((one) => one === value) ?? no(where, `has to be one of ${list(all2)}`);
  var isYes = (where, value) => typeof value === "boolean" ? value : no(where, "has to be true or false");
  var together = (tasks) => {
    const wrong = [];
    const made2 = tasks.flatMap((task) => {
      try {
        return [task()];
      } catch (error) {
        if (!(error instanceof Wrong)) throw error;
        wrong.push(error.message);
        return [];
      }
    });
    if (wrong.length > 0) no("", [...wrong.slice(0, MOST_SAID), ...wrong.length > MOST_SAID ? [`and ${wrong.length - MOST_SAID} more like that`] : []].join(". "));
    return made2;
  };
  var given = (fields, key, make) => fields[key] === void 0 ? {} : { [key]: make(fields[key]) };
  var nameOf = (value) => {
    const name = typeof value === "string" ? plain(value) : "";
    return name === "" ? no("", 'it needs a name, such as "name": "Beekeeper"') : name;
  };
  var colorsOf = (value = {}) => Object.fromEntries(
    Object.entries(fieldsOf("colors", value, Object.keys(Object(value)))).map(([letter2, color]) => {
      if (!/^[a-z\d]$/i.test(letter2)) no("colors:", `“${plain(letter2)}” has to be one letter or digit`);
      if (typeof color !== "string" || !/^#[\da-f]{6}$/i.test(color)) no(`colors: ${letter2}`, 'has to be a color such as "#f2bd4b"');
      return [letter2, String(color).toLowerCase()];
    })
  );
  var rowsOf = (where, value, colors, [least, most], highest, finest = MOST_PIECES, piecesOf3 = piecesIn) => {
    if (!Array.isArray(value) || value.length === 0) return no(where, 'has to be a list of rows, such as ["..rr..", ".rrrr."]');
    const rows = value.map((row, i) => typeof row === "string" ? row : no(`${where}, row ${i + 1}`, 'has to be a text in " "'));
    const [{ length: wide } = ""] = rows;
    if (rows.length > highest) no(where, `has ${rows.length} rows, and ${highest} is the most there is room for`);
    const lengths = rows.map(({ length }) => length);
    const usual = [...lengths].sort((one, other2) => lengths.filter((n) => n === other2).length - lengths.filter((n) => n === one).length)[0];
    const odd = lengths.flatMap((length, i) => length === usual ? [] : [`row ${i + 1} has ${length} letters`]);
    if (odd.length > 0) no(`${where}:`, `${list(odd)}, and ${rows.length === 2 ? "the other" : "the others have"} ${usual}`);
    rows.forEach((row, i) => {
      const other2 = [...row].find((letter2) => letter2 !== "." && inkOf(letter2, colors) === void 0);
      if (other2 !== void 0) no(`${where}, row ${i + 1}`, `has a “${plain(other2)}” in it, and there is no color for that`);
    });
    if (wide < least || wide > most) no(where, `is ${wide} wide, and it has to be ${least === most ? least : `${least} to ${most}`}`);
    if (rows.every((row) => /^\.*$/.test(row))) no(where, "has nothing in it");
    const { length: pieces } = piecesOf3(rows);
    if (pieces > finest) no(where, `is too fine: it comes to ${pieces} pieces, and ${finest} is the most. Use fewer colors and larger areas`);
    return rows;
  };
  var SLOTS = ["hat", "clothes", "accessory"];
  var backOf = (where, value, colors, front) => {
    const [{ length: wide } = ""] = front;
    const back = rowsOf(where, value, colors, [wide, wide], front.length);
    return back.length === front.length ? back : no(where, `has ${back.length} rows and the front has ${front.length}`);
  };
  var inPixels = (rows, surface) => {
    const [across, down] = DOT[surface];
    return across === 1 && down === 1 ? rows : rows.flatMap((row) => Array(down).fill([...row].map((letter2) => letter2.repeat(across)).join("")));
  };
  var eyesOf = (where, value) => {
    const [from = 0, to = 0, top = 0, low = 0] = numbers(where, value, [[0, WIDE - 1], [0, WIDE - 1], [0, 15], [0, 15]], "four numbers: the first and the last column his eyes may be in, and the first and the last row, such as [2, 21, 3, 8]").map(Math.round);
    if (to - from < 13 || low - top < 3) no(where, "leaves them no room: they need 14 columns and 4 rows");
    return [from, to, top, low];
  };
  var hatOf = (value, colors) => {
    const fields = fieldsOf("hat", value, ["picture", "back", "down", "eyes"]);
    const down = whole("hat: down", fields.down ?? 1, [-3, 16]);
    const picture4 = rowsOf("hat", fields.picture ?? null, colors, [2, HAT_LEFT + HAT_RIGHT], HAT_HIGH + 16);
    if (picture4.length - down > HAT_HIGH) no("hat", `stands ${picture4.length - down} rows above his head, and ${HAT_HIGH} is the most there is room for. Take rows out, or have more of them come down over his head with "down"`);
    return { picture: picture4, down, ...given(fields, "back", (back) => backOf("hat: back", back, colors, picture4)), ...given(fields, "eyes", (eyes2) => eyesOf("hat: eyes", eyes2)) };
  };
  var CAP = { hat: [16, 4], mini: [6, 3] };
  var capOf = (where, value, colors) => {
    const [wide, high] = CAP[where];
    const picture4 = rowsOf(where, fieldsOf(where, value, ["picture"]).picture ?? null, colors, [2, wide], high);
    if ((picture4[0]?.length ?? 0) % 2 === 1) no(where, `is ${picture4[0]?.length} wide. That has to be an even number, or it isn’t in the middle of the head`);
    return picture4;
  };
  var clothesOf = (value, colors) => {
    const fields = fieldsOf("clothes", value, ["picture", "back", "up", "sleeves", "eyes"]);
    const up = whole("clothes: up", fields.up ?? 0, [0, COLLAR2 + 6]);
    const picture4 = rowsOf("clothes", fields.picture ?? null, colors, [WIDE, WIDEST], up + COLLAR2);
    if ((picture4[0]?.length ?? 0) % 2 === 1) no("clothes", `are ${picture4[0]?.length} wide. That has to be an even number, or they aren’t in the middle of him`);
    return {
      picture: picture4,
      up,
      ...given(fields, "back", (back) => backOf("clothes: back", back, colors, picture4)),
      ...given(fields, "eyes", (eyes2) => eyesOf("clothes: eyes", eyes2)),
      ...given(fields, "sleeves", (letter2) => typeof letter2 === "string" && (letter2 === "" || inkOf(letter2, colors) !== void 0) ? letter2 : no("clothes: sleeves", 'has to be one letter with a color, or "" for none'))
    };
  };
  var ROOM = { eyes: [30, 16], nose: [20, 12], neck: [30, 14], hand: [10, 16], back: [9, 14] };
  var accessoryOf = (value, colors) => {
    const fields = fieldsOf("accessory", value, ["on", "picture", "down"]);
    const on = oneOf("accessory: on", fields.on ?? null, PLACES);
    const [wide, high] = ROOM[on];
    return { on, picture: rowsOf("accessory", fields.picture ?? null, colors, [1, wide], high), down: whole("accessory: down", fields.down ?? 0, [-8, 8]) };
  };
  var cliCostumeOf = (all2) => {
    const { clothes: clothes3, accessory } = Object(all2);
    if (clothes3 !== void 0 || accessory !== void 0) no("", `in a terminal there are only hats, and no ${clothes3 === void 0 ? "accessories" : "clothes"}. For the app and VS Code this file goes into costumes-desktop`);
    const fields = fieldsOf("", all2, ["name", "colors", "hat", "mini"]);
    const [name, colors] = [nameOf(fields.name), colorsOf(fields.colors)];
    if (fields.hat === void 0) return no("", "there is nothing to wear in it: it needs a hat");
    return { name, colors, cap: { his: capOf("hat", fields.hat, colors), ...given(fields, "mini", (mini) => capOf("mini", mini, colors)) } };
  };
  var FIGURE = { pictures: 24, wide: 36, high: 44, pieces: 110, steps: 80 };
  var TAKES = { arrives: 20, working: 300, message: 14, clicked: 30, done: 30, failed: 21, walks: 20, leaves: 15 };
  var HE_TAKES = { idle: 300, working: 300, finish: 30, arrives: 40, thinking: 300, compacting: 300, stuck: 300, message: 30, clicked: 30, sleeps: 300 };
  var figureStepOf = (where, value, names) => {
    const fields = fieldsOf(where, value, ["show", "takes", "at", "jump"]);
    return {
      show: names.find((name) => name === fields.show) ?? no(`${where}: show`, `has to be one of its pictures: ${list(names)}`),
      takes: numberIn(`${where}: takes`, fields.takes ?? null, [1, 100]),
      jump: numberIn(`${where}: jump`, fields.jump ?? 0, [0, 24]),
      ...given(fields, "at", (at3) => numbers(`${where}: at`, at3, [[-24, 24], [-FIGURE.high, 24]], "two numbers: how far to the right, and how far up"))
    };
  };
  var figureStepsOf = (where, value, names, isInside = false) => {
    if (!Array.isArray(value) || value.length === 0) return no(where, 'has to be a list of steps, such as [{ "show": "stand", "takes": 5 }]');
    return together(value.map((one, i) => () => {
      const here = `${where}, step ${i + 1}`;
      if (Object(one).repeat === void 0) return [figureStepOf(here, one, names)];
      if (isInside) no(here, "is a repeat in a repeat");
      const fields = fieldsOf(here, one, ["repeat", "steps"]);
      const again = figureStepsOf(here, fields.steps ?? null, names, true);
      return Array.from({ length: whole(`${here}: repeat`, fields.repeat ?? null, [1, 50]) }, () => again).flat();
    })).flat();
  };
  var animationsOf = (where, value, names, all2, takes) => {
    const moments = fieldsOf(where, value, all2);
    return Object.fromEntries(
      together(
        all2.flatMap((is) => {
          const its = moments[is];
          return its === void 0 ? [] : [() => {
            const steps2 = figureStepsOf(`${where}: ${is}`, its, names);
            const took = steps2.reduce((sum, one) => sum + one.takes, 0);
            if (steps2.length > FIGURE.steps) no(`${where}: ${is}`, `has ${steps2.length} steps with all that is repeated, and ${FIGURE.steps} is the most`);
            if (took > takes[is]) no(`${where}: ${is}`, `takes ${took} tenths of a second, and ${takes[is]} is the most`);
            return [is, steps2];
          }];
        })
      )
    );
  };
  var characterOf3 = (value, colors) => {
    const fields = fieldsOf("character", value, ["pictures", "animations", "clawd"]);
    const named = Object.entries(fieldsOf("character: pictures", fields.pictures, Object.keys(Object(fields.pictures))));
    if (named.length === 0 || named.length > FIGURE.pictures) no("character: pictures", `are ${named.length}, and it needs 1 to ${FIGURE.pictures}`);
    const pictures = Object.fromEntries(together(named.map(([name, picture4]) => () => [name, rowsOf(`character: ${plain(name)}`, picture4, colors, [2, FIGURE.wide], FIGURE.high, FIGURE.pieces, layersOf)])));
    const names = Object.keys(pictures);
    if (fields.animations === void 0 && fields.clawd === void 0) no("character", "needs “animations” to take the place of a mini, or “clawd” to take his");
    const animations = fields.animations === void 0 ? void 0 : animationsOf("character", fields.animations, names, MOMENTS, TAKES);
    if (animations !== void 0 && animations.working === void 0) no("character: animations", "need “working”, which is what it does at its laptop");
    const clawd = fields.clawd === void 0 ? void 0 : animationsOf("character: clawd", fields.clawd, names, HIS_MOMENTS, HE_TAKES);
    const missing = clawd === void 0 ? [] : NEEDED.filter((is) => clawd[is] === void 0);
    if (missing.length > 0) no("character: clawd", `needs ${missing.map((is) => `“${is}”`).join(" and ")}: in his place it has to have “idle”, “working” and “finish”`);
    return { pictures, ...animations && { animations: { working: [], ...animations } }, ...clawd && { clawd: { idle: [], working: [], finish: [], ...clawd } } };
  };
  var costumeOf = (all2) => {
    const fields = fieldsOf("", all2, ["name", "colors", "hat", "clothes", "accessory", "character"]);
    const name = nameOf(fields.name);
    const colors = colorsOf(fields.colors);
    if (fields.character !== void 0) {
      if (SLOTS.some((slot) => fields[slot] !== void 0)) no("", "a character wears nothing: draw that in its pictures, or make a costume of it in a file of its own");
      return { name, colors, character: characterOf3(fields.character, colors) };
    }
    const parts = Object.assign({}, ...together([() => given(fields, "hat", (hat3) => hatOf(hat3, colors)), () => given(fields, "clothes", (clothes3) => clothesOf(clothes3, colors)), () => given(fields, "accessory", (one) => accessoryOf(one, colors))]));
    return Object.keys(parts).length === 0 ? no("", "there is nothing to wear in it: it needs a hat, clothes, an accessory or a character") : { name, colors, ...parts };
  };
  var MINIS = 5;
  var memberOf = (where, value) => {
    if (typeof value === "string") return plain(value, 60);
    if (typeof value !== "object" || value === null) return no(where, 'has to be the name of a costume file, such as "beekeeper", or something such as { "hat": "Top hat", "clothes": "Suit" }');
    const fields = fieldsOf(where, value, SLOTS);
    return Object.assign({}, ...SLOTS.map((slot) => given(fields, slot, (name) => typeof name === "string" ? plain(name, 60) : no(`${where}: ${slot}`, 'has to be a name in " "'))));
  };
  var teamOf = (all2) => {
    const fields = fieldsOf("", all2, ["name", "team"]);
    const { him: him3, minis } = fieldsOf("team", fields.team, ["him", "minis"]);
    if (!Array.isArray(minis) || minis.length === 0 || minis.length > MINIS) return no("team: minis", `has to be a list of one to ${MINIS}`);
    return { name: nameOf(fields.name), him: memberOf("team: him", him3), minis: together(minis.map((mini, i) => () => memberOf(`team: mini ${i + 1}`, mini))) };
  };
  var thingOf = (name, value, colors, surface) => {
    const where = `things: ${name}`;
    const fields = fieldsOf(where, value, ["picture", "comes", "behind", "onHead"]);
    return {
      picture: inPixels(rowsOf(where, fields.picture ?? null, colors, [1, 40 / DOT[surface][0]], 36 / DOT[surface][1]), surface),
      comes: oneOf(`${where}: comes`, fields.comes ?? "below", COMES),
      isBehind: isYes(`${where}: behind`, fields.behind ?? false),
      isOnHead: isYes(`${where}: onHead`, fields.onHead ?? false)
    };
  };
  var spotOf = (where, value, { picture: picture4 }) => {
    if (value === "away") return value;
    if (!Array.isArray(value) || value.length < 2 || value.length > 3) return no(where, 'has to be "away", or where it goes, such as [30, 0]');
    const [x = null, y = null, flies = 0] = value;
    return [numberIn(`${where}: the first number`, x, [FROM_LEFT, TO_RIGHT - (picture4[0]?.length ?? 0)]), numberIn(`${where}: the second number`, y, [0, HEIGHT]), numberIn(`${where}: the third number`, flies, [0, 40])];
  };
  var PAIR = [-2, 9];
  var stepOf = (where, value, things) => {
    const fields = fieldsOf(where, value, ["takes", "pace", "look", "eyes", "arms", "feet", "jump", ...Object.keys(POSE), "move"]);
    const moves = Object.entries(fieldsOf(`${where}: move`, fields.move ?? {}, Object.keys(things)));
    const pose = Object.keys(POSE).map((key) => given(fields, key, (one) => numberIn(`${where}: ${key}`, one, POSE[key])));
    return Object.assign(
      {
        takes: numberIn(`${where}: takes`, fields.takes ?? null, [1, LASTS.waiting]),
        pace: oneOf(`${where}: pace`, fields.pace ?? "smooth", PACES),
        jump: numberIn(`${where}: jump`, fields.jump ?? 0, [0, 12]),
        move: Object.fromEntries(moves.map(([name, spot]) => [name, spotOf(`${where}: ${name}`, spot, things[name])])),
        ...given(fields, "look", (look) => oneOf(`${where}: look`, look, LOOKS)),
        ...given(fields, "eyes", (eyes2) => numbers(`${where}: eyes`, eyes2, [[-3, 3], [-3, 3]], "two numbers, such as [3, 0] to look to the right")),
        ...given(fields, "arms", (arms) => numbers(`${where}: arms`, arms, [PAIR, PAIR], "two numbers, such as [0, 9] for his right arm up")),
        ...given(fields, "feet", (feet) => numbers(`${where}: feet`, feet, Array(4).fill([0, 3]), "four numbers, one for each foot"))
      },
      ...pose
    );
  };
  var stepsOf = (where, value, things, isInside = false) => {
    if (!Array.isArray(value) || value.length === 0) return no(`${where}s`, 'has to be a list of steps, such as [{ "takes": 5, "arms": [0, 9] }]');
    return together(value.map((one, i) => () => {
      const here = `${where} ${i + 1}`;
      if (Object(one).repeat === void 0) return [stepOf(here, one, things)];
      if (isInside) no(here, "is a repeat in a repeat");
      const fields = fieldsOf(here, one, ["repeat", "steps"]);
      const again = stepsOf(`${here}, step`, fields.steps, things, true);
      return Array.from({ length: whole(`${here}: repeat`, fields.repeat ?? null, [1, 50]) }, () => again).flat();
    })).flat();
  };
  var actOf = (surface) => (all2) => {
    const fields = fieldsOf("", all2, ["name", "when", "colors", "things", "steps"]);
    const name = nameOf(fields.name);
    const when = oneOf("when", fields.when ?? null, WHENS);
    const colors = colorsOf(fields.colors);
    const named = Object.entries(fieldsOf("things", fields.things ?? {}, Object.keys(Object(fields.things))));
    if (named.length > MOST_THINGS) no("things", `are ${named.length}, and ${MOST_THINGS} is the most`);
    const things = Object.fromEntries(together(named.map(([key, thing2]) => () => [plain(key), thingOf(plain(key), thing2, colors, surface)])));
    const pieces = Object.values(things).reduce((sum, { picture: picture4 }) => sum + piecesIn(picture4).length, 0);
    if (pieces > MOST_IN_THINGS) no("things", `are too fine together: they come to ${pieces} pieces, and ${MOST_IN_THINGS} is the most`);
    const steps2 = stepsOf("step", fields.steps, things);
    if (steps2.length > MOST_STEPS) no("steps", `are ${steps2.length} with all that is repeated, and ${MOST_STEPS} is the most`);
    const took = steps2.reduce((sum, { takes }) => sum + takes, 0) + HOME[when];
    if (took > LASTS[when]) no("steps", `take ${took} tenths of a second with his way back, and ${LASTS[when]} is the most for "${when}"`);
    return { name, when, colors, things, steps: steps2 };
  };
  var found = (make) => (text) => {
    try {
      if (text.length > MOST_TEXT) no("", `it is too long: ${text.length} characters, and ${MOST_TEXT} is the most`);
      return { is: make(readJson(text)) };
    } catch (error) {
      return { wrong: error instanceof Wrong ? error.message : "nobody can make sense of it" };
    }
  };
  var costumeFrom = found(costumeOf);
  var wearableOf = (make) => found((all2) => Object.hasOwn(Object(all2), "team") ? teamOf(all2) : make(all2));
  var [wearables, acts] = [{ desktop: wearableOf(costumeOf), cli: wearableOf(cliCostumeOf) }, { desktop: found(actOf("desktop")), cli: found(actOf("cli")) }];
  var actFrom = (text, surface = "desktop") => acts[surface](text);

  // mod/hooks/held.ts
  var FALLS = 4.5;
  var LANDS = 0.62;
  var [TIPS, HOPS] = [1.25, 2];
  var FLOOR = 48;
  var BESIDE_HIM = 6;
  var tipping = (pieces, u, [x, y], at3) => {
    const tall = Math.max(0, ...pieces.map(([, top]) => -top));
    const under = Math.min(0, ...pieces.map(([left]) => left));
    const end = Math.max(at3, tall - LEFT);
    if (u >= LANDS) {
      const hop2 = HOPS * Math.sin((u - LANDS) / (1 - LANDS) * Math.PI);
      return pieces.forEach(([left, top, w, h, color]) => put(end + top, FLOOR - Math.round(hop2) + under - left - w, h, w, color));
    }
    const p = u / LANDS;
    const [across, down] = [x + (end - x) * p, y + (FLOOR - y) * p ** 2];
    const [sin, cos] = paint.isCoarse ? [0, 1] : [Math.sin(TIPS * p), Math.cos(TIPS * p)];
    const rows = pieces.flatMap(
      ([left, top, w, h, color]) => Array.from({ length: h }, (_, i) => [Math.round(across + left + (top + i) * sin), Math.round(down + (top + i + 1) * cos) - 1, w, 1, color])
    );
    const hidden2 = Math.max(0, -LEFT - Math.min(...rows.map(([left]) => left)));
    rows.forEach(([left, top, w, h, color]) => put(left + hidden2, top, w, h, color));
  };
  var lettingGo = (u, at3, draw2, from, isBehind = false) => {
    const falls = dressed.falls;
    if (u <= 0 || falls === void 0) return draw2();
    const fall = () => falls(Math.min(1, u), at3, from);
    if (isBehind) fall();
    paint.isLetGo = true;
    draw2();
    if (!isBehind) fall();
  };
  var hasNote = () => paint.isCoarse && dressed.hold !== void 0 && paint.isLetGo !== true;
  var HIS_HAND = [10, 36];

  // mod/hooks/idles.ts
  var OWN = 20;
  var PINK = "#ee8fb4";
  var during = (t, from, to, soft2 = 4) => ease(t, from, from + soft2) - ease(t, to - soft2, to);
  var wave = (t, period) => Math.sin(t / period * Math.PI * 2);
  var isIn = (t, from, to) => t >= from && t < to;
  var him = ({ look = "open", ex = 0, ey = 0, left = 0, right = 0, squash: squash2 = 0, lean = 0, dx = 0, feet = [0, 0, 0, 0], slid = [0, 0, 0, 0], shoe, flat = 0, mouth } = {}) => {
    const { into: into2 } = paint;
    const at3 = (dx + lean) * into2;
    const give = Math.round(squash2 * into2);
    [2, 6, 16, 20].forEach((q, i) => {
      const x = 12 + dx * into2 + q + Math.round((slid[i] ?? 0) * into2);
      const up = Math.round((feet[i] ?? 0) * into2);
      if (paint.isCoarse) return up < 2 ? r(12 + at3 + q, 43, 2, 5, CLAY) : void 0;
      r(x, 43, 2, 5 - up, CLAY);
      shoe?.(x, up);
    });
    const lies2 = flat * into2;
    const to = (stands, down) => stands + (down - stands) * lies2;
    const top = Math.round(to(28 + give, 40));
    if (lies2 > 0.5) [41, 45].forEach((y) => r(36 + at3, y, (lies2 - 0.5) * 12, 2, CLAY));
    stub(8 + at3, to(36 - left * into2 + give, 44));
    stub(to(35, 29) + at3, to(36 - right * into2 + give, 44), true);
    body(12 + at3, top, Math.round(to(44, 48)) - top);
    if (mouth !== void 0 && dressed.isCovered !== true) {
      const [size, y] = mouth;
      r(24 - size / 2, dressed.mouth === void 0 ? y : 28 + give + dressed.mouth - size, size, size, INK);
    }
    if (look !== "none" && !(paint.isCoarse && lies2 > 0.5 && look === "shut")) eyes(16 + at3 + (paint.isCoarse ? Math.max(-2, Math.min(2, ex)) : ex) * into2, top + 4 - Math.round(2 * lies2) + ey * into2, into2 < 0.5 ? "open" : look, 14);
  };
  var thing = (draw2, away = 24) => {
    const { drop } = paint;
    paint.drop += away * (1 - paint.into);
    draw2();
    paint.drop = drop;
  };
  var [HELD, SIPS_BY] = [38, 14];
  var COCOA = "#6b4431";
  var [SPINE, STICK] = ["#3f7fc4", "#a8703f"];
  var GROWS = [[".g."], [".g.", ".g."], [".g.", "ggg"], [".y.", ".g.", "ggg"], [".y.", "yyy", ".g.", "ggg"], ["y.y", "yyy", ".g.", "ggg"]];
  var bigMug = (x, y) => {
    const sip = (HELD - x) / SIPS_BY;
    const inks = { c: COCOA, p: PALE, n: GRAY };
    if (sip < 0.15) return dotted(40, y - 3, ["cccc.", "ppppn", "pppp."], inks);
    if (sip < 0.6) return dotted(STEP * Math.round((38 - 20 * sip) / STEP), 40, ["cccc", "pppp"], inks);
    dotted(20, 36, [sip < 0.85 ? "cccc" : "pppp", "pppp"], inks);
  };
  var landsOn = (from, to) => {
    const tall = dressed.hat?.over(from, to) ?? 0;
    return dressed.cap === void 0 || tall === 0 ? tall : tall + STEP;
  };
  var mug = (x, y, t) => {
    if (paint.isCoarse) return bigMug(x, y);
    times(2, (i) => {
      const u = (t + i * 8) % 16;
      if (u < 13 && y < 44) r(x + 1 + i * 2, y - 2 - u / 4, 1, 1, LINE);
    });
    const [left, top] = [Math.round(x), Math.round(y)];
    edge(left, top, 5, 5);
    edge(left + 5, top + 1, 1, 3);
    r(x, y, 5, 5, PAPER);
    r(x, y + 2, 5, 1, RED);
    r(x + 5, y + 1, 1, 3, PAPER);
    hand(x + 5, y + 1);
  };
  var note = (x, y, isWhole) => {
    r(x, y + 4, 3, 2, LINE);
    if (!isWhole) return;
    r(x + 2, y, 1, 5, LINE);
    r(x + 3, y, 2, 1, LINE);
  };
  var [SHELL, CUSHION] = ["#3d8bfd", "#1f4e9e"];
  var TUNE = [".####", ".#..#", "##.##"];
  var DRIFTS = 24;
  var drifts = (u) => {
    if (u <= 0 || u >= DRIFTS || paint.into < 1) return;
    const [left, top] = [48 + 2 * Math.round(u / 5 + wave(u, 12)), 24 - STEP * Math.round(6 * u / DRIFTS)];
    const rows = Math.min(u, DRIFTS - u) < 1.5 ? 2 : TUNE.length;
    TUNE.forEach((row, j) => {
      if (j >= TUNE.length - rows) for (const run of row.matchAll(/#+/g)) r(left + run.index * 2, top + j * STEP, run[0].length * 2, STEP, SHELL);
    });
  };
  var headphones = (x, y, up, closes) => {
    const top = y + STEP + STEP * Math.round((HEIGHT - y - STEP) * (1 - up) / STEP);
    [[x - 4, x - 8], [x + 24, x + 28]].forEach(([inner, outer]) => {
      r(inner, top, 4, 3 * STEP, CUSHION);
      r(outer, top, 4, 3 * STEP, SHELL);
    });
    if (closes <= 0) return;
    if (dressed.hat !== void 0) return [x, x + 20].forEach((q) => r(q, y, 4, STEP, SHELL));
    const long = 2 + 4 * Math.round(3 * Math.min(1, closes));
    [x - 4, x + 24].forEach((q) => r(q, y, 4, STEP, SHELL));
    r(x - 2, y - STEP, long, STEP, SHELL);
    r(x + 26 - long, y - STEP, long, STEP, SHELL);
  };
  var listens = (t) => {
    const on = during(t, 2.5, 80.5, 6) * paint.into;
    const nods = isIn(t, 9, 73) && paint.into === 1 && wave(t - 9, 7) > 0.2;
    const down = nods ? STEP : 0;
    lettingGo(during(t, 0, 84, 4) * paint.into, BESIDE_HIM, () => {
      him({ look: "none", squash: down });
      if (isIn(t, 8, 75)) eyes(17, 32 + down, "shut", 12);
      else eyes(16, 32 + down, "open", 14);
    });
    const [x, y] = paint.head;
    headphones(x, y, Math.min(1, on / 0.8), (on - 0.8) / 0.2);
    [10, 29, 48].forEach((from) => drifts(t - from));
  };
  var turnedFace = (x, left, y, gap) => {
    const { turned } = paint;
    within(x, 0, x + 24, 48, () => dressed.face?.(left + turned, y, gap));
    const [from, to] = dressed.view ?? [0, 24];
    [left, left + gap].forEach((eye) => {
      const at3 = eye + turned;
      if (at3 >= x + Math.max(1, from) && at3 <= x - 2 + Math.min(23, to)) r(at3, y, 2, 4, INK);
    });
  };
  var turning = (slide, pose = {}) => {
    const dx = Math.round((pose.dx ?? 0) * paint.into);
    const high = 32 + Math.round((pose.squash ?? 0) * paint.into);
    paint.turned = Math.round(slide);
    him({ ...pose, look: "none" });
    turnedFace(12 + dx, 16 + dx, high, 14);
    paint.turned = 0;
  };
  var roomFor = (free) => free > 0 && hasNote() ? Math.max(1, free - OWN) : free;
  var walking = (t, isWalking) => {
    const up = (side) => isWalking && Math.floor(t / 2) % 2 === side ? 2 : 0;
    return [up(0), up(1), up(0), up(1)];
  };
  var [SETS_OFF, IS_BACK] = [12, 85];
  var GLIDES = 0.78;
  var crossings = (free) => free > 0 ? 2 : 6;
  var crossing = (t, free) => {
    const all2 = Math.max(0, Math.min(IS_BACK - SETS_OFF, t - SETS_OFF)) / (IS_BACK - SETS_OFF) * crossings(free);
    const n = Math.min(crossings(free) - 1, Math.floor(all2));
    return [n, all2 - n];
  };
  var moonwalkAt = (t, free) => {
    const [n, p] = crossing(t, free);
    const gone = ease(p, 0, GLIDES);
    return -(free > 0 ? Math.min(140, 12 + free) : 7) * (n % 2 === 0 ? gone : 1 - gone);
  };
  var twinkle = (x, y, isBig) => {
    r(x, y, 1, 1, PAPER);
    if (!isBig) return;
    r(x - 2, y, 2, 1, GOLD);
    r(x + 1, y, 2, 1, GOLD);
    r(x, y - 2, 1, 2, GOLD);
    r(x, y + 1, 1, 2, GOLD);
  };
  var [FELT, BAND] = ["#4a4a52", "#34343c"];
  var COARSE_FEDORA = ["...ffffffff...", "...wwwwwwww...", "ffffffffffffff"];
  var fedora = (x, y) => {
    if (paint.isCoarse) return dotted(STEP * Math.round(x / STEP) - 2, y - STEP * COARSE_FEDORA.length, COARSE_FEDORA, { f: "#6d6d78", w: PAPER });
    r(x + 5, y - 7, 6, 1, FELT);
    r(x + 13, y - 7, 6, 1, FELT);
    r(x + 4, y - 6, 16, 5, FELT);
    r(x + 11, y - 6, 2, 1, BAND);
    r(x + 4, y - 3, 16, 2, BAND);
    r(x - 2, y - 1, 28, 2, FELT);
    put(x - 2, y - 1, 6, 0.5, GRAY);
    put(x + 20, y - 1, 6, 0.5, GRAY);
  };
  var moonwalk = (t, there) => {
    const free = roomFor(there);
    const dx = moonwalkAt(t, free);
    const [n, p] = crossing(t, free);
    const isOff = isIn(t, SETS_OFF, IS_BACK);
    const isGliding = isOff && p < GLIDES;
    const faces = n % 2 === 0 ? 1 : -1;
    const has = during(t, 2, 108, 5) * paint.into;
    const steps2 = Math.abs(dx) / (free > 0 ? 9 : 3);
    const slides = Math.floor(steps2) % 2;
    const by = steps2 % 1 < 0.5 ? 1 : -1;
    const foot = (side) => isGliding ? faces * (side === slides ? by : -by) : 0;
    const onToe = (side) => isGliding && side !== slides ? 1 : 0;
    const pose = during(t, IS_BACK, 110, 6);
    const right = 9 * pose;
    const squash2 = -2 * pose;
    const lean = isGliding ? faces * during(p, 0, GLIDES, 0.12) : 0;
    const it = {
      dx,
      lean,
      right,
      squash: squash2,
      ex: isGliding ? 3 * faces : 0,
      ey: isIn(t, 3, 11) ? 3 : 0,
      look: pose > 0.35 ? "happy" : "open",
      feet: pose > 0.6 ? [1, 1, 1, 1] : [0, 1, 0, 1].map((side) => onToe(side) * (paint.isCoarse ? 2 : 1)),
      slid: [foot(0), foot(1), foot(0), foot(1)],
      shoe: (x2, up) => {
        const high2 = Math.round(3 * has);
        if (high2 === 0) return;
        const toe = faces > 0 ? x2 : x2 - 1;
        if (high2 === 3) r(x2, 45 - up, 2, 1, PAPER);
        r(x2, 48 - Math.min(2, high2) - up, 2, 2, GRAY);
        r(toe, 47, 3, 1, INK);
        if (high2 === 3) r(faces > 0 ? x2 + 2 : x2 - 1, 46, 1, 1, PALE);
      }
    };
    const high = 30 * Math.max(0, 1 - (t - 1) / 10, (t - 96) / 10);
    const gone = Math.acos(2 * paint.into - 1) / Math.PI;
    const isBehind = gone > 0 && high <= 10;
    const wear = () => {
      if (dressed.hat !== void 0 || high >= 30) return;
      const over = (dx + lean) * paint.into;
      fedora(12 + (paint.isCoarse ? over : Math.round(over)), 28 + Math.round(squash2 * paint.into - high + (isBehind ? high + 9 : high - 30) * gone));
    };
    if (isBehind) wear();
    const spin = isOff && free > 0 && p >= GLIDES ? (p - GLIDES) / (1 - GLIDES) : 0;
    if (spin > 0) turning((spin < 0.5 ? spin * 48 : (spin - 1) * 48) * faces * paint.into, it);
    else him(it);
    if (!isBehind) wear();
    const wide = Math.round(4 * has);
    if (wide === 0) return;
    if (paint.isCoarse) return dotted(paint.arms[1][0] + 1, paint.arms[1][1], ["ww"], { w: PAPER });
    const { into: into2 } = paint;
    const x = 41 - wide + Math.round((dx + lean) * into2);
    const y = 36 - Math.round(right * into2) + Math.round(squash2 * into2);
    edge(x, y - 1, wide, 5);
    r(x, y - 1, wide, 5, PAPER);
    if (wide < 4) return;
    const glint = Math.floor(t / 2);
    r(x + pick([0, 2, 1, 3], glint), y + pick([0, 2, 3, 1], glint), 1, 1, BLUE);
    r(x + pick([3, 1, 2, 0], glint), y + pick([2, 0, 1, 3], glint), 1, 1, GOLD);
    if (into2 === 1 && (isIn(t, 8, 11) || isIn(t, 92, 96))) twinkle(x + 3, y - 3, isIn(t, 9, 10) || isIn(t, 93, 95));
  };
  var [TRIPS, LANDS2, GETS_UP, GOES_HOME] = [23, 32, 43, 80];
  var tripsFrom = (free) => free > 0 ? 2 : 15;
  var tripAt = (t, free) => {
    const from = tripsFrom(free);
    const far = free > 0 ? Math.min(70, 1 + free) : 4;
    const lurch = (free > 0 ? 8 : 5) * (1 - (1 - Math.max(0, Math.min(1, (t - TRIPS) / 7))) ** 2);
    const walked = 1 - (1 - Math.min(1, Math.max(0, t - from) / (TRIPS - from))) ** 1.2;
    return -(far * walked + lurch) * (1 - ease(t, GOES_HOME, 107));
  };
  var flatAt = (t) => {
    const fall = Math.max(0, Math.min(1, (t - LANDS2 + 4) / 4)) ** 2;
    const bounce = isIn(t, LANDS2, LANDS2 + 3) ? 0.2 * Math.sin((t - LANDS2) / 3 * Math.PI) : 0;
    return (fall - bounce) * (1 - ease(t, GETS_UP, GETS_UP + 7));
  };
  var trip = (t, there) => {
    const free = roomFor(there);
    const dx = tripAt(t, free);
    const isStumbling = isIn(t, TRIPS, LANDS2 - 2);
    const over = ease(t, TRIPS - 1, TRIPS + 3) - ease(t, LANDS2 - 3, LANDS2);
    const flail = isStumbling ? 3 * wave(t, 2.5) * over : 0;
    const ex = isIn(t, 1, TRIPS) ? -3 : isIn(t, 54, 60) ? -3 : isIn(t, 61, 67) ? 3 : isIn(t, 69, 75) ? 3 : isIn(t, GOES_HOME - 1, 107) ? 3 : 0;
    if (t >= GOES_HOME) {
      ;
      [80, 91].forEach((from, i) => {
        const u = t - from;
        if (u > 0 && u < 14 && paint.into > 0.5) note(41 + dx * paint.into + i * 2 + wave(u, 9), 29 - u * 0.7, u > 1.5 && u < 12.5 && paint.into === 1);
      });
    }
    const gone = Math.min((t - (hasNote() ? TRIPS : LANDS2 - 2)) / FALLS, 1 - ease(t, GETS_UP + 2, GETS_UP + 7));
    lettingGo(gone * paint.into, 10 + dx * paint.into, () => him({
      dx,
      ex,
      ey: isStumbling ? paint.isCoarse ? 0 : 2 : isIn(t, 69, 75) ? 3 : isIn(t, 81, 105) ? -1 : 0,
      // He lies there for a moment before he opens his eyes.
      look: isIn(t, LANDS2 - 1, GETS_UP - 4) || isIn(t, 60, 61) || isIn(t, 67, 69) ? "shut" : isIn(t, 75, 79) ? "happy" : "open",
      lean: -3 * over,
      squash: 4 * over - 2 * during(t, 49, 55, 2),
      left: 9 * over + flail,
      right: 9 * over - flail,
      slid: [0, 0, 0, isStumbling ? -1 : 0],
      feet: isStumbling ? [0, 0, 3 - Math.floor(t) % 2 * 2, 3] : walking(t, isIn(t, tripsFrom(free), TRIPS) || isIn(t, 81, 106)),
      flat: flatAt(t)
    }));
    if (isIn(t, LANDS2, LANDS2 + 6) && paint.into === 1) {
      const u = (t - LANDS2) / 6;
      const size = u > 0.6 ? 1 : 2;
      [[-1, 5, 3], [-1, 9, 7], [1, 5, 4], [1, 9, 8]].forEach(([side, out, up]) => r(24 + dx + side * (19 + out * u * 0.4) - (side < 0 ? size : 0), 45 - up * Math.sin(u * 2.4), size, size, LINE));
    }
  };
  var IDLES = [
    { id: "around", name: "Looks around", lasts: 36, still: 8, draw: (t) => him({ ex: isIn(t, 3, 13) ? -3 : isIn(t, 17, 30) ? 3 : 0, look: isIn(t, 14, 16) ? "shut" : "open" }) },
    { id: "box", name: "Looks at the message box", lasts: 30, draw: (t) => him({ ey: 3 * during(t, 2, 26), look: isIn(t, 13, 15) ? "shut" : "open" }) },
    {
      id: "yawn",
      name: "Yawns",
      isInApp: true,
      lasts: 34,
      draw: (t) => {
        const open = during(t, 4, 26, 7);
        him({ look: open > 0.25 ? "shut" : "open", squash: -1.6 * open, left: 2 * open, right: 2 * open, mouth: [Math.round(open * paint.into * 5), 37 - open * 1.5] });
      }
    },
    {
      id: "stretch",
      name: "Stretches",
      isInApp: true,
      lasts: 36,
      draw: (t) => {
        const up = during(t, 3, 30, 8);
        him({ look: up > 0.4 ? "shut" : "open", squash: -2.6 * up, left: 9 * up, right: 9 * up, lean: isIn(t, 13, 21) ? wave(t - 13, 8) : 0 });
      }
    },
    { id: "tap", name: "Taps his foot", lasts: 40, still: 18, draw: (t) => him({ feet: [0, 0, 0, isIn(t, 4, 36) && Math.floor(t / 2) % 2 === 1 ? 2 : 0], ex: isIn(t, 12, 28) ? 2 : 0 }) },
    { id: "sway", name: "Sways", isInApp: true, lasts: 48, still: 18, draw: (t) => him({ lean: 2 * wave(t, 24), look: isIn(t, 6, 42) ? "shut" : "open" }) },
    {
      id: "hum",
      name: "Hums a tune",
      isInApp: true,
      lasts: 56,
      still: 24,
      draw: (t) => {
        him({ look: isIn(t, 5, 50) ? "shut" : "open", squash: isIn(t, 4, 50) ? Math.max(0, wave(t, 6)) : 0 });
        [6, 20, 34].forEach((from, i) => {
          const u = t - from;
          if (u > 0 && u < 20 && paint.into > 0.5) note(41 + i * 3 + wave(u, 12), 30 - u * 0.65, u > 1.5 && u < 18.5 && paint.into === 1);
        });
      }
    },
    { id: "wave", name: "Waves", lasts: 30, still: 16, draw: (t) => him({ look: isIn(t, 4, 26) ? "happy" : "open", right: 7 * during(t, 2, 27) + (isIn(t, 6, 23) ? 2 * wave(t, 5) : 0) }) },
    {
      id: "coffee",
      name: "Has a coffee",
      lasts: 80,
      draw: (t) => {
        const has = during(t, 0, 78, 5);
        const sip = during(t, 18, 34, 6) + during(t, 50, 64, 6);
        him({ look: sip > 0.7 ? "shut" : "open", right: sip - has });
        const x = HELD - sip * SIPS_BY;
        const y = 48 - has * 13 - sip;
        thing(() => {
          mug(x, y, t);
        });
      }
    },
    {
      id: "book",
      name: "Reads a little book",
      lasts: 100,
      draw: (t) => {
        const y = 49 - 9 * during(t, 0, 98, 6);
        lettingGo(during(t, 0, 98, 6) * paint.into, BESIDE_HIM, () => him({ ey: isIn(t, 2, 96) && !paint.isCoarse ? 1 : 0, ex: isIn(t, 2, 96) ? Math.round(wave(t, 26) * 2) : 0 }));
        if (paint.isCoarse) {
          return thing(() => {
            dotted(12, y, ["hhbbbssbbbhh", "..bbbssbbb.."], { b: BLUE, s: SPINE, h: HAND });
            [34, 68].forEach((from) => {
              const u = (t - from) / 6;
              if (u > 0 && u < 1) dotted(24 - 4 * Math.min(1, 1.4 * u), y - STEP, ["pp"], { p: PALE });
            });
          });
        }
        thing(() => {
          r(15, y - 1, 18, 9, RED);
          r(16, y - 1, 7.6, 8, PAPER);
          r(25, y - 1, 8, 8, PAPER);
          times(3, (i) => {
            r(17, y + 1 + i * 2, 5, 1, LINE);
            r(26, y + 1 + i * 2, pick([5, 4, 5], i), 1, LINE);
          });
          [34, 68].forEach((from) => {
            const u = ease(t, from, from + 7);
            if (u > 0 && u < 1) r(24 + Math.min(0, 8 - u * 16), y - 2, Math.abs(8 - u * 16), 9, PALE);
          });
          hand(12, y + 2);
          hand(32, y + 2);
        });
      }
    },
    {
      id: "butterfly",
      name: "Meets a butterfly",
      lasts: 100,
      draw: (t) => {
        const come = ease(t, 0, 34);
        const go = ease(t, 66, 98);
        const flutter = 2 * (1 - during(t, 30, 70));
        const tall = landsOn(9, 14);
        const x = 66 - come * 43 - go * 26 + wave(t, 13) * flutter;
        const y = -7 + come * (31 - tall) - go * (33 - tall) + wave(t, 9) * flutter;
        const isResting = come >= 1 && go <= 0 && paint.into === 1;
        him({ ex: isIn(t, 1, 97) && x > 34 ? 3 : 0, ey: isIn(t, 1, 97) ? -2 : 0, look: isIn(t, 46, 60) ? "happy" : "open" });
        const wing = Math.floor((t + 9 * (1 - paint.into)) / (isResting ? 6 : 1.5)) % 2 === 0 ? 2 : 1;
        if (paint.isCoarse) {
          const isThere = come > 0.97 && go < 0.03;
          return thing(() => isThere ? dotted(20, 20 - tall, [wing === 2 ? "b..b" : ".bb.", "bbbb"], { b: BLUE }) : dotted(x - 4, y, wing === 2 ? ["bb.bb", ".b.b."] : [".b.b.", "bb.bb"], { b: BLUE }), -30);
        }
        thing(() => {
          r(x - wing, y, wing, 3, BLUE);
          r(x + 1, y, wing, 3, BLUE);
          r(x, y, 1, 4, PALE);
        }, -30);
      }
    },
    {
      id: "sit",
      name: "Sits down for a bit",
      lasts: 96,
      draw: (t) => {
        const down = Math.round(4 * during(t, 2, 92, 7) * paint.into);
        if (down === 0) return him();
        legs(12, 44);
        stub(8, 35 + down);
        stub(35, 35 + down, true);
        body(12, Math.min(31, 28 + down), down === 4 ? 17 : 16);
        if (down === 4) {
          r(14, 46, 5, 2, HAND);
          r(29, 46, 5, 2, HAND);
        }
        eyes(16 + (isIn(t, 30, 50) ? -2 : isIn(t, 58, 74) ? 2 : 0) * paint.into, Math.min(35, 32 + down), "open", 14);
      }
    },
    {
      id: "stroll",
      name: "Goes for a little stroll",
      lasts: 84,
      still: 16,
      draw: (t) => {
        const way = hasNote() ? -1 : 1;
        const dx = way * (-12 * ease(t, 2, 28) + 12 * ease(t, 48, 74));
        const isWalking = isIn(t, 3, 27) || isIn(t, 49, 73);
        const step = paint.into < 1 && dx !== 0 ? Math.floor(paint.into * 8) % 2 : isWalking ? Math.floor(t / 2) % 2 : -1;
        const up = (side) => step === side ? 2 : 0;
        him({ dx, ex: way * (isIn(t, 1, 30) ? -3 : isIn(t, 46, 75) ? 3 : 0), feet: [up(0), up(1), up(0), up(1)] });
      }
    },
    {
      id: "sneeze",
      name: "Sneezes",
      isInApp: true,
      lasts: 40,
      still: 21,
      draw: (t) => {
        const breath = ease(t, 3, 17) - ease(t, 17.5, 18.5);
        const burst = ease(t, 17.5, 18.5) - ease(t, 19, 23);
        him({ look: isIn(t, 7, 23) || isIn(t, 28, 30) ? "shut" : "open", squash: -1.6 * breath + 3 * burst, lean: -2 * breath + 2 * burst });
        if (isIn(t, 18, 27) && paint.into > 0.5 && dressed.isSealed !== true) times(4, (i) => r(40 + (t - 18) * (1 + i * 0.35), 36 + (i - 1.5) * (t - 17) * 0.4, 1, 1, PALE));
      }
    },
    {
      id: "balance",
      name: "Balances on one side",
      isInApp: true,
      lasts: 56,
      draw: (t) => {
        const up = during(t, 3, 52, 6);
        him({ feet: [3 * up, 3 * up, 0, 0], lean: 2 * up + during(t, 9, 46) * wave(t - 11, 11), left: 3 * up + up * wave(t, 11), right: 3 * up - up * wave(t, 11), ey: up > 0.5 ? 1 : 0 });
      }
    },
    {
      id: "ball",
      name: "Bounces a ball",
      lasts: 72,
      still: 39,
      draw: (t) => {
        const p = t % 9 / 9;
        const has = during(t, 0, 72, 4);
        const y = 45 - 13 * 4 * p * (1 - p) * has;
        const isAt = isIn(t, 1, 71);
        him({ ex: isAt ? 3 : 0, ey: isAt && y > 38 ? 2 : 0, right: (isIn(p, 0.3, 0.7) ? 1 : -2) * has });
        if (paint.isCoarse) return thing(() => dotted(44 + 14 * (1 - has), 36 - (45 - y) * 1.25 + 14 * (1 - during(t, 0, 72, 2)), [".rrrr.", "rrkrrr", ".rrrr."], { r: RED, k: PINK }));
        thing(() => {
          const at3 = 3.5 * (1 - during(t, 0, 72, 2));
          r(42 + 14 * (1 - has), y + at3, 3, 3, RED);
          r(42 + 14 * (1 - has), y + at3, 1, 1, PINK);
        });
      }
    },
    {
      id: "sprout",
      name: "Watches a sprout grow",
      lasts: 110,
      still: 75,
      draw: (t) => {
        const tall = Math.round(9 * ease(t, 6, 60) * (1 - ease(t, 98, 109)) * paint.into);
        const isAt = isIn(t, 2, 108);
        const isGlad = isIn(t, 66, 90);
        him({ ex: isGlad ? 2 : isAt ? 3 : 0, ey: isIn(t, 10, 60) ? 2 : isAt ? 1 : 0, look: isGlad ? "happy" : "open" });
        if (paint.isCoarse) {
          const grown = GROWS[Math.min(GROWS.length, Math.ceil(tall * GROWS.length / 9)) - 1];
          return grown && dotted(48, 48 - STEP * grown.length, grown, { g: GREEN, y: GOLD });
        }
        r(46, 48 - tall, 1, tall, GREEN);
        if (tall > 3) r(47, 48 - tall + 2, 2, 1, GREEN);
        if (tall > 5) r(44, 48 - tall + 4, 2, 1, GREEN);
        if (tall > 7) {
          r(45, 47 - tall, 3, 3, GOLD);
          r(46, 48 - tall, 1, 1, HAND);
        }
      }
    },
    {
      id: "music",
      name: "Listens to music",
      lasts: 84,
      draw: (t) => {
        if (paint.isCoarse) return listens(t);
        const on = during(t, 0, 83, 8) * paint.into;
        const nod = isIn(t, 9, 74) ? Math.max(0, wave(t - 9, 7)) * 1.4 : 0;
        const y = 27 + Math.round(nod * paint.into) + 23 * (1 - on);
        const headphones2 = () => {
          r(12, y - 1, 24, 2, GRAY);
          r(10, y, 2, 4, GRAY);
          r(36, y, 2, 4, GRAY);
          r(9, y + 3, 4, 6, PALE);
          r(35, y + 3, 4, 6, PALE);
        };
        const { hat: hat3 } = dressed;
        const has = hat3?.isOnEars !== true;
        if (has && on < 1) headphones2();
        him({ look: isIn(t, 7, 77) ? "shut" : "open", squash: nod, feet: [0, 0, 0, nod > 0.7 ? 1 : 0] });
        if (!has || on < 1) return;
        headphones2();
        hat3?.draw(hat3.x, hat3.y);
        dressed.over?.();
      }
    },
    {
      id: "leaf",
      name: "Catches a leaf on his head",
      lasts: 84,
      draw: (t) => {
        const fall = Math.min(1, t / 36);
        const slip2 = Math.max(ease(t, 58, 72), 1 - paint.into);
        const isDown = fall >= 1;
        const tall = landsOn(11, 15);
        const side = dressed.hat === void 0 ? 1 : -1;
        him({ ey: isIn(t, 1, 34) ? -2 : 0, ex: t < 34 ? Math.round(wave(t, 18) * 2) : isIn(t, 58, 80) ? 3 * side : 0, lean: isIn(t, 52, 60) ? wave(t, 4) : 0, look: isIn(t, 37, 40) ? "shut" : "open" });
        const x = 23 + slip2 * (side > 0 ? 18 : -20) + (isDown ? 0 : wave(t, 18) * 6 * (1 - slip2));
        if (paint.isCoarse) {
          const [along3, down] = [Math.min(1, slip2 / 0.4), Math.max(0, (slip2 - 0.4) / 0.6)];
          const leaf = isDown && along3 < 1 ? ["..gg", "gggg"] : wave(t, 18) > 0 || slip2 > 0.7 ? [".gg", "gg."] : ["gg.", ".gg"];
          const lies2 = 20 - tall;
          return dotted(isDown ? STEP * Math.round(5 + 6 * along3) : x - 3, isDown ? lies2 + (40 - lies2) * down ** 2 + 12 * ease(t, 76, 83) : -8 + fall * (lies2 + 8), leaf, { g: GREEN });
        }
        const high = -3 + fall * (29 - tall);
        const y = high + slip2 * slip2 * (46 - high) + 4 * Math.max(ease(t, 74, 82), ease(slip2, 0.9, 1) * (paint.into < 1 ? 1 : 0));
        r(x, y, 4, 2, GOLD);
        r(x + 1, y - 1, 2, 1, GOLD);
      }
    },
    {
      id: "peek",
      name: "Hides, then peeks",
      lasts: 60,
      still: 36,
      draw: (t) => {
        const tall = dressed.hat?.tall ?? 0;
        const seen = paint.isCoarse ? 13 : 9;
        const under = ((19 + tall) * during(t, 2, 56, 6) - (seen + tall) * during(t, 14, 46, 6)) * paint.into;
        paint.drop += under;
        him({ ex: isIn(t, 18, 28) ? -3 : isIn(t, 31, 42) ? 3 : 0, look: isIn(t, 28, 31) ? "shut" : "open" });
        paint.drop -= under;
      }
    },
    {
      id: "scratch",
      name: "Scratches his head",
      lasts: 36,
      draw: (t) => him({ right: 9 * during(t, 2, 32) + (isIn(t, 7, 27) ? paint.isCoarse ? 2 * Math.sign(wave(t, 6)) - 2 : 1.5 * wave(t, 3) : 0), ex: isIn(t, 5, 28) ? 2 : 0, ey: isIn(t, 5, 28) ? -2 : 0 })
    },
    {
      id: "turn",
      name: "Turns round",
      lasts: 60,
      draw: (t) => {
        const back = paint.isCoarse ? 22 : 46;
        const slide = (t < 8 ? ease(t, 2, 8) * 7 : t > back ? -7 * (1 - ease(t, back, back + 7)) : 24) * paint.into;
        turning(slide, { lean: isIn(t, 14, 40) ? wave(t, 13) : 0 });
      }
    },
    {
      id: "bubble",
      name: "Blows a bubble",
      isInApp: true,
      lasts: 60,
      still: 40,
      draw: (t) => {
        const size = Math.round((1 + 8 * ease(t, 8, 40)) * paint.into);
        const isPopped = t >= 42;
        const mouth = dressed.mouth === void 0 ? 40 : 26 + dressed.mouth;
        him({ ey: isIn(t, 14, 42) ? 1 : 0, look: isIn(t, 42, 46) || isIn(t, 50, 52) ? "shut" : "open" });
        if (dressed.isSealed === true) return;
        if (isIn(t, 7, 42)) {
          r(24 - size / 2, mouth - size / 2, size, size, PINK);
          if (size > 4) r(24 - size / 2 + 1, mouth - size / 2 + 1, 1, 1, PAPER);
        } else if (isPopped && t < 47) times(4, (i) => r(23 + pick([-1, 1, -1, 1], i) * (t - 38), mouth - 1 + pick([-1, -1, 1, 1], i) * (t - 39) * 0.7, 1, 1, PINK));
      }
    },
    {
      id: "sweep",
      name: "Sweeps up",
      lasts: 80,
      draw: (t) => {
        const has = during(t, 0, 78, 6);
        const sweep2 = isIn(t, 10, 70) ? wave(t, 10) * 3 : 0;
        const y = 48 - 21 * has;
        const isAt = isIn(t, 2, 76);
        him({ ex: isAt ? 3 : 0, ey: isAt ? 2 : 0, right: has });
        if (paint.isCoarse) thing(() => {
          const stick2 = 2 * Math.round(23 + sweep2 / 2);
          dotted(stick2 - 2, y - 3, [".s.", ".s.", ".s.", ".s.", "yyy", "yyy"], { s: STICK, y: GOLD });
          r(40, y + 9, stick2 - 40, 4, HAND);
        });
        else thing(() => {
          r(42 + sweep2 * 0.4, y, 1, 16, HAND);
          r(40 + sweep2, y + 16, 6, 2, GRAY);
          r(39 + sweep2, y + 18, 8, 3, GOLD);
          hand(39 + sweep2 * 0.3, y + 8);
        });
        if (isIn(t, 10, 66) && paint.into > 0.5) times(3, (i) => r(50 + i * 3 + (t + i * 5) % 10 * 0.6, 46 - (t + i * 3) % 10 * 0.3, 1, 1, LINE));
      }
    },
    { id: "moonwalk", name: "Moonwalks", lasts: 110, still: 94, draw: moonwalk, at: moonwalkAt },
    { id: "trip", name: "Trips over nothing", lasts: 110, still: 34, draw: trip, at: tripAt },
    {
      id: "shiver",
      name: "Shivers",
      isInApp: true,
      lasts: 44,
      still: 16,
      draw: (t) => {
        const cold = during(t, 3, 40, 5);
        him({ lean: 1.5 * wave(t, 2.5) * cold, squash: 1.6 * cold, left: 3 * cold, right: 3 * cold, look: isIn(t, 6, 36) ? "shut" : "open" });
      }
    }
  ];
  var IDLE = { id: "idle", title: "Waiting for you", when: "Now and then, while there is nothing to do", mayBeNone: true, without: "He just stands there.", turns: IDLES };

  // mod/hooks/repertoire.ts
  var addOwn = (kind, own, isMade, isKept = false) => {
    const turns = kind.turns;
    const from = turns.findIndex(({ id }) => isMade(id));
    const before = from === -1 ? [] : turns.splice(from);
    const kept = isKept ? before.map((one) => own.find(({ id }) => id === one.id) ?? { ...one, isGone: true }) : [];
    turns.push(...kept, ...own.filter(({ id }) => !kept.some((one) => one.id === id)));
  };

  // mod/hooks/wardrobe.ts
  var JACKET = "#3f4c6b";
  var LAPEL = "#56658a";
  var KNOT2 = "#9c2430";
  var COLLAR3 = 10;
  var suit = (x, y, h) => within(x, y + COLLAR3, x + 24, y + h, () => {
    const top = y + COLLAR3;
    r(x, top, 24, 20, JACKET);
    const at3 = x + paint.turned;
    times(3, (i) => {
      r(at3 + 8 + i, top + i * 2, 8 - i * 2, 2, PAPER);
      r(at3 + 7 + i, top + i * 2, 1, 2, LAPEL);
      r(at3 + 16 - i, top + i * 2, 1, 2, LAPEL);
    });
    if (dressed.isTied === true) return;
    r(at3 + 11, top, 2, 5, RED);
    r(at3 + 11, top + 2, 2, 1, KNOT2);
    r(at3 + 10, top + 5, 4, 2, RED);
  });
  var sleeve2 = (x, y, isRight) => r(isRight ? x + 1 : x + 2, y, 2, 4, JACKET);
  var santa = (x, y) => {
    edge(x + 11, y - 1, 13, 2);
    r(x + 13, y - 4, 9, 3, RED);
    r(x + 15, y - 6, 7, 2, RED);
    r(x + 18, y - 8, 5, 2, RED);
    edge(x + 22, y - 8, 3, 3);
    r(x + 22, y - 8, 3, 3, PAPER);
    r(x + 11, y - 1, 13, 2, PAPER);
  };
  var piecesOf = (hat3) => drawnBy(() => hat3(0, HEIGHT / 2)).map(([x, y, w, h, color]) => [x, y - HEIGHT / 2, w, h, color]);
  var reach = (pieces, from = Number.NEGATIVE_INFINITY, to = Number.POSITIVE_INFINITY) => Math.max(0, ...pieces.filter(([x, , w]) => x < to && x + w > from).map(([, y]) => Math.floor(-y)));
  var LEAST = 4;
  var FOREHEAD = 2;
  var squash = (x, y, pieces, room) => {
    const top = Math.max(...pieces.map(([, at3]) => -at3));
    const hangs = Math.max(0, ...pieces.filter(([left, , w]) => left < 21 && left + w > 3).map(([, at3, , h]) => Math.floor(at3 + h)));
    const low = 1 + Math.max(0, Math.min(FOREHEAD, FOREHEAD + 1 - hangs, LEAST - 1 - room));
    const to = (at3) => half(at3 >= 1 ? at3 + low - 1 : low - (1 - at3) * (room + low) / (top + 1));
    pieces.forEach(([left, at3, w, h, color]) => put(x + left, y + to(at3), w, Math.max(0.5, to(at3 + h) - to(at3)), color));
  };
  var WARDROBE = {
    hat: { santa: { name: "Santa hat", draw: santa }, ...Object.fromEntries(Object.entries(HATS).map(([key, { draw: draw2, ...rest }]) => [key, { ...rest, draw: (x, y) => draw2(x, y, 0) }])) },
    clothes: { suit: { name: "Suit", body: suit, arm: sleeve2 }, ...CLOTHES },
    accessory: ACCESSORIES,
    character: CHARACTERS
  };
  var SLOTS2 = ["hat", "clothes", "accessory", "character"];
  var THERE_IS = { hat: Object.keys(WARDROBE.hat), clothes: Object.keys(WARDROBE.clothes), accessory: Object.keys(WARDROBE.accessory) };
  var NOTHING = {};
  var isSameLook = (one, other2) => one === other2 || SLOTS2.every((slot) => one[slot] === other2[slot]);
  var find2 = (shelf, name) => name !== void 0 && Object.hasOwn(shelf, name) ? shelf[name] : void 0;
  var fitted2 = 0;
  var once = (work) => {
    let [fine, coarse] = [/* @__PURE__ */ new WeakMap(), /* @__PURE__ */ new WeakMap()];
    let made2 = 0;
    return (of) => {
      if (made2 !== fitted2) [fine, coarse, made2] = [/* @__PURE__ */ new WeakMap(), /* @__PURE__ */ new WeakMap(), fitted2];
      const known3 = paint.isCoarse ? coarse : fine;
      const was = known3.get(of) ?? work(of);
      known3.set(of, was);
      return was;
    };
  };
  var COLLARED = [0, 24, COLLAR3];
  var isAtCollar = (view = COLLARED) => view[2] >= COLLAR3 - 2 && view[2] <= COLLAR3;
  var between = (views) => views.reduce((one, other2) => one === void 0 || other2 === void 0 ? one ?? other2 : [Math.max(one[0], other2[0]), Math.min(one[1], other2[1]), Math.min(one[2], other2[2]), Math.max(one[3] ?? 0, other2[3] ?? 0)], void 0);
  var APART = 14;
  var spanOf = once((face) => {
    const pieces = piecesOf((x, y) => face(x, y, APART));
    return [Math.min(...pieces.map(([x]) => x)), Math.min(6, Math.max(...pieces.map(([x, , w]) => x + w)) - APART)];
  });
  var beardOf = once((face) => Math.max(...piecesOf((x, y) => face(x, y, APART)).map(([, y, , h]) => y + h)));
  var staysOn = (face, left, gap) => {
    if (paint.turned !== 0) return left;
    const [before, after2] = spanOf(face);
    const side = paint.head[0];
    return Math.max(side - before, Math.min(side + 24 + paint.wider - gap - after2, left));
  };
  var piecesHeld = once((extra) => piecesOf((x, y) => extra.over?.(x + 2, y, y)));
  var hatOf2 = once(({ draw: draw2 }) => piecesOf(draw2));
  var hoodOf = once((garment) => piecesOf((x, y) => garment.body(x, y, 16)).filter(([, y]) => y < 0));
  var fitOf = (hasHat) => once((look) => {
    const { clothes: clothes3 = "", accessory = "", hat: under = "" } = look;
    const garment = paint.isCoarse ? void 0 : find2(WARDROBE.clothes, look.clothes);
    const extra = paint.isCoarse ? void 0 : find2(WARDROBE.accessory, look.accessory);
    const hat3 = !hasHat ? void 0 : find2(paint.isCoarse ? CAPS : WARDROBE.hat, look.hat);
    const line = lineAround(accessory, clothes3, hat3 && under);
    const view = between([garment && (garment.view ?? COLLARED), extra?.view, hat3?.view]);
    const reaches3 = extra?.mouth ?? view?.[2];
    const mouth = reaches3 === Infinity ? void 0 : reaches3;
    const its = hat3 === void 0 ? [] : hatOf2(hat3);
    const all2 = [...its, ...garment === void 0 ? [] : hoodOf(garment)];
    const holds2 = extra?.over === void 0 ? [] : piecesOf((x, y) => extra.over?.(x, y, y + 8));
    return {
      garment,
      extra,
      hat: hat3,
      line,
      view,
      mouth,
      // Up above a collar there is no room for his mouth under what is on his face, nor in his beard under the rim of a helmet, so that stays shut.
      isCovered: extra?.isSealed === true || mouth !== void 0 && (extra?.isOnMouth === true || mouth > (hat3?.view?.[2] ?? Infinity)),
      isSealed: extra?.isSealed === true || hat3?.isSealed === true,
      its,
      held: reach(holds2) > 0 ? (from, to) => reach(holds2, from, to) : void 0,
      tall: reach(its),
      low: Math.max(0, ...its.map(([, y, , h]) => y + h)),
      top: all2.length === 0 ? void 0 : { tall: reach(all2), over: (from, to) => reach(all2, from, to), isOnEars: hat3?.isSealed === true || its.some(([x, y, , h]) => x < 0 && y + h > 3) }
    };
  });
  var [hatted, hatless] = [fitOf(true), fitOf(false)];
  var sleeves = [];
  var shoulders;
  var dress = (look = NOTHING, cap2 = 0) => {
    for (const key in dressed) delete dressed[key];
    paint.isLetGo = false;
    sleeves = [];
    shoulders = void 0;
    if (isSameLook(look, NOTHING)) return;
    const hasNightcap = look.hat === "nightcap";
    const gone = hasNightcap ? 0 : Math.min(1, cap2 / 0.8);
    const { garment, extra, hat: hat3, line, view, mouth, isCovered, isSealed, its, held, tall, low, top } = (gone < 1 ? hatted : hatless)(look);
    Object.assign(dressed, { isCovered, isSealed, isTied: extra?.isTied === true, hasNightcap, ...view && { view }, ...mouth !== void 0 && { mouth }, ...held && { held }, ...paint.isCoarse && look.hat !== void 0 && Object.hasOwn(CAPS, look.hat) && { isTakenOff: true, ...cap2 < OFF_BY && { cap: CAPS[look.hat]?.tall } } });
    let floor;
    dressed.arm = (x, y, isRight) => {
      const { length } = paint.parts;
      if (!isRight) floor = y;
      garment?.arm?.(x, y, isRight);
      if (paint.parts.length > length) sleeves.push([length, paint.parts.length - length]);
    };
    dressed.hang = (x, y, isRight) => drawnBy(() => garment?.arm?.(20, 20, isRight)).forEach(([left, top2, w, h, color]) => put(x + half((top2 - 20) * 1.25), y + (isRight ? left - 21 : 24 - left - w), half(h * 1.25), w, color));
    const { face, over } = extra ?? {};
    if (face !== void 0) {
      dressed.beard = beardOf(face);
      dressed.face = (left, y, gap) => {
        const apart2 = Number.isInteger(gap) ? gap : Math.round(left + gap) - Math.round(left);
        lined(() => face(staysOn(face, Math.round(left), apart2), Math.round(y), apart2), line);
      };
    }
    if (over !== void 0 && extra?.isHeld !== true) dressed.over = () => over(paint.head[0], paint.head[1], floor ?? paint.head[1] + 8);
    if (over !== void 0 && extra?.isHeld === true) {
      const arm = () => [paint.head[0] - 2, floor ?? paint.head[1] + 8];
      dressed.over = () => {
        if (paint.isAside !== true && paint.isLetGo !== true) over(arm()[0] + 2, paint.head[1], arm()[1]);
      };
      dressed.hold = (x, y) => {
        if (paint.isLetGo !== true) over(x + 4, paint.head[1], y - paint.shrug);
      };
      dressed.falls = (u, at3, from = arm()) => tipping(piecesHeld(extra), u, from, at3);
    }
    const draw2 = (x, y) => {
      if (hat3 === void 0 || hat3.tall !== void 0 && dressed.cap === void 0) return;
      if (dressed.cap !== void 0) {
        const [left, high] = settled(x, y);
        if (high < y) put(left, high, 24, y - high, CLAY);
        return hat3.draw(left, high - STEP * Math.round(ease(cap2, 0, OFF_BY) * (high + half(paint.drop)) / STEP));
      }
      const room = y + half(paint.drop);
      if (gone > 0) {
        within(x - 12, y - HEIGHT, x + 36, y, () => hat3.draw(x, y + Math.round(tall * gone)));
        within(x - 12, y, x + 36, y + Math.round(low * (1 - gone)), () => hat3.draw(x, y));
      } else if (room < tall) squash(x, y, its, room);
      else hat3.draw(x, y);
    };
    if (top !== void 0) dressed.hat = { x: 0, y: 0, draw: draw2, ...top };
    dressed.body = (x, y, h) => {
      const left = x + half(paint.origin);
      shoulders = [y + COLLAR3 + half(paint.drop), left, left + 24 + paint.wider];
      if (paint.lid !== void 0) floor = paint.lid;
      const under = (begins, draw3) => {
        if (paint.sunk === void 0 || begins === void 0 || !isAtCollar(begins)) return draw3(y, h);
        const [collar, down] = paint.sunk;
        const slips = collar - y - COLLAR3;
        within(-WIDTH, collar - Math.round((COLLAR3 - begins[2]) * (1 - down)), 2 * WIDTH, HEIGHT, () => draw3(y + slips + Math.round((COLLAR3 - begins[2]) * down), h - slips));
      };
      if (garment !== void 0) cutFor(x, () => under(garment.view ?? COLLARED, (at3, high) => garment.body(x, at3, high)));
      if (extra?.body !== void 0) cutFor(x, () => under(extra.view, (at3, high) => lined(() => extra.body?.(x, at3, high), line)));
      const on = x + Math.round(paint.wider / 2);
      if (dressed.hat !== void 0) Object.assign(dressed.hat, { x: on, y });
      draw2(on, y);
      dressed.over?.();
    };
  };
  var sew = () => {
    if (shoulders === void 0) return;
    const [high, left, right] = shoulders;
    for (const [at3, count] of sleeves.reverse()) {
      const [x, y, w, h, color] = paint.parts[at3] ?? [0, HEIGHT, 0, 0, CLAY];
      const from = Math.max(x < left ? x : right, 0);
      const wide = (x < left ? left : x + w) - from;
      const long = Math.min(HEIGHT, high) - (y + h);
      if (long <= 0 || wide <= 0) continue;
      const more = [[from, y + h, wide, long, color]];
      const white = paint.parts.slice(at3, at3 + count).find((part) => part[4] === PAPER);
      if (color === LINE && white !== void 0) more.push([from + (x < left ? 0.5 : 0), y + h - 0.5, wide - 0.5, long + 0.5, PAPER]);
      const [stripe, next] = paint.parts.slice(at3, at3 + count).filter((part) => part[2] === w && part[3] === 1);
      if (stripe !== void 0 && next !== void 0 && next[1] > stripe[1]) {
        const apart2 = next[1] - stripe[1];
        for (let row = next[1] + apart2; row < y + h + long; row += apart2) if (row >= y + h) more.push([from, row, wide, 1, stripe[4]]);
      }
      paint.parts.splice(at3 + count, 0, ...more);
    }
    sleeves = [];
  };

  // mod/hooks/arrivals.ts
  var arc = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
  var along = (t, from, to) => Math.min(1, Math.max(0, (t - from) / (to - from)));
  var tallest = () => dressed.hat?.tall ?? 0;
  var hidden = () => 20 + tallest();
  var him2 = ({ down = 0, squash: squash2 = 0, arms = 0, wave: wave3 = 0, look = "open", ex = 0, ey = 0 } = {}) => {
    paint.drop += down;
    legs(12, 44);
    stub(8, 36 - arms + squash2);
    stub(35, 36 - arms - wave3 + squash2, true);
    body(12, 28 + squash2, 16 - squash2);
    eyes(16 + ex, 32 + squash2 + ey, look, 14);
    paint.drop -= down;
  };
  var popsUp = (t) => ({ down: hidden() * (1 - ease(t, 0, 7)) - 4 * arc(t, 5, 13), squash: 3 * arc(t, 12, 18) });
  var PEEKING = 11;
  var climbsUp = (t) => {
    const grip = 3 * ease(t, 0, 4) * (1 - along(t, 33, 36));
    if (t >= 9) {
      const hop2 = 3 * arc(t, 34, 43);
      const down = t < 32 ? hidden() - (hidden() - PEEKING) * ease(t, 9, 14) : PEEKING * (1 - ease(t, 32, 39)) - hop2;
      const squash2 = 3 * arc(t, 42, 49) + 1.5 * arc(t, 28, 33);
      const [ex, look] = [t >= 16 && t < 22 ? -3 : t >= 24 && t < 30 ? 3 : 0, t >= 22 && t < 24 ? "shut" : "open"];
      if (t > 33) him2({ down, squash: squash2, arms: hop2, ex, look });
      else {
        paint.drop += down;
        body(12, 28 + squash2, 16 - squash2);
        eyes(16 + ex, 32 + squash2, look, 14);
        paint.drop -= down;
      }
    }
    if (grip > 0) [6, 37].forEach((x) => r(x, 48 - grip, 5, 3, HAND));
  };
  var dropsIn = (t) => {
    him2({ down: t < 9 ? -50 * (1 - along(t, 0, 9) ** 2) : -5 * arc(t, 14, 22), squash: 6 * arc(t, 8, 15) + 2.5 * arc(t, 21, 27), arms: t < 9 ? 5 : 0, look: t >= 9 && t < 15 ? "shut" : "open" });
    const late2 = t - 9;
    if (late2 < 0 || late2 > 7) return;
    for (const side of [-1, 1]) {
      r(24 + side * (17 + late2 * 1.3) - 1, 46 - late2 * 0.35, late2 < 3 ? 2 : 1, late2 < 3 ? 2 : 1, LINE);
      r(24 + side * (14 + late2 * 0.7) - 1, 44 - late2 * 0.7, 1, 1, LINE);
    }
  };
  var switchesOn = (t) => {
    if (t < 8) {
      const wide = 2 + 30 * ease(t, 2, 7);
      return r(24 - wide / 2, 36, wide, 1, PAPER);
    }
    const open = ease(t, 8, 14);
    const [top, low] = [36 - (8 + tallest()) * open, 37 + 11 * open];
    within(-12, top, 84, low, () => him2({ look: t < 21 || t >= 25 && t < 27 ? "shut" : "open" }));
    if (open < 1) [top, low - 1].forEach((y) => r(8, y, 32, 1, PAPER));
  };
  var comesInALift = (t) => {
    const up = ease(t, 0, 12) * (1 - ease(t, 44, 56));
    const [low, open] = [44 * (1 - up), ease(t, 18, 27)];
    const lift = (draw2) => {
      paint.drop += low;
      draw2();
      paint.drop -= low;
    };
    lift(() => {
      r(2, 4, 44, 44, GRAY);
      r(5, 9, 38, 39, INK);
      r(20, paint.isCoarse ? 4 : 5, 8, paint.isCoarse ? 5 : 2, t < 13 ? RED : GREEN);
    });
    const door = Math.round(19 * (1 - open));
    if (door === 0) him2({ look: t >= 29 && t < 31 ? "shut" : "open", arms: 4 * arc(t, 32, 42) });
    else within(5 + door, -20, 43 - door, 60, () => him2());
    if (door > 0) {
      lift(() => {
        r(5, 9, door, 39, PALE);
        r(43 - door, 9, door, 39, PALE);
        if (door > 2) [4 + door, 43 - door].forEach((x) => r(x, 9, 1, 39, LINE));
      });
    }
  };
  var popsUpAndWaves = (t) => {
    const up = ease(t, 13, 17) * (1 - ease(t, 34, 38));
    him2({ ...popsUp(t), wave: up * (9 + 1.5 * Math.sin((t - 15) * 0.9)), look: up > 0.5 ? "happy" : "open" });
  };
  var springsUp = (t) => {
    const x = paint.isCoarse && t >= 33.75 ? 0 : (hidden() + 1) * Math.exp(-t / 12) * Math.cos(Math.PI * t / 7.5);
    const up = x < 0 ? Math.min(11, -x) : 0;
    if (up > 1) for (let y = 0; y < up + 1; y += 2) r(19 + y / 2 % 2 * 2, 47 - y, 8, 1, y % 4 === 0 ? GRAY : LINE);
    him2({ down: t <= 7 && x > 0 ? x : -up, squash: t > 7 && x > 0 ? Math.min(6, x) : 0, arms: Math.min(6, up * 0.8), look: up > 5 ? "happy" : "open" });
  };
  var sprouts = (t) => {
    const down = hidden() * (1 - ease(t, 22, 31)) - 3 * arc(t, 28, 38);
    const squash2 = 2.5 * arc(t, 37, 43);
    const small2 = 1 - ease(t, 47, 53);
    if (t > 21) him2({ down, squash: squash2, ey: t > 38 && t < 47 ? -2 : 0, look: t > 45 && t < 48 ? "shut" : "open" });
    const foot = t > 21 ? Math.min(48, 28 + squash2 - tallest() + down) : 48;
    const tall = 7 * ease(t, 0, 7) * small2;
    if (tall < 1) return;
    const sway = t > 12 && t < 23 ? Math.round(Math.sin(t * 0.9) * 1.2) : 0;
    r(23, foot - tall, 2, tall, GREEN);
    const wide = Math.round(5 * ease(t, 6, 12) * small2);
    if (wide < 1) return;
    r(23 - wide + sway, foot - tall - 1, wide, 2, MINT);
    r(25 + sway, foot - tall - 2, wide, 2, GREEN);
    if (wide > 3 && !paint.isCoarse) {
      r(22 - wide + sway, foot - tall - 2, 2, 2, MINT);
      r(24 + wide + sway, foot - tall - 3, 2, 2, GREEN);
    }
  };
  var SLABS = [[44, 48], [40, 44], [36, 40], [32, 36], [-20, 32]];
  var buildsUp = (t) => {
    if (t >= 27) return him2({ squash: paint.isCoarse ? 0 : 2 * arc(t, 31, 37), look: t < 31 ? "shut" : "open" });
    SLABS.forEach(([top, low], i) => {
      const near = along(t, i * 5, i * 5 + 4);
      if (near === 0) return;
      const off = Math.round(-8 * (1 - near * near));
      paint.drop += off;
      within(-12, top, 84, low, () => him2({ look: "shut" }));
      paint.drop -= off;
    });
  };
  var BOX = { side: "#c49a66", lid: "#a5784a", print: "#8f6a41" };
  var isDelivered = (t) => {
    const up = 18 * ease(t, 0, 7) * (1 - ease(t, 42, 51));
    const rim = 48 - up;
    if (t >= 22) {
      const down = Math.round(hidden() * (1 - ease(t, 22, 29)) - 9 * ease(t, 26, 30) * (1 - ease(t, 42, 50)));
      const how = { down, squash: 2 * arc(t, 29, 35) + 2 * arc(t, 49, 55), look: t < 40 ? "happy" : "open" };
      if (up === 0) him2(how);
      else {
        within(-12, -40, 84, Math.round(rim) - down, () => him2(how));
        dress();
      }
    }
    if (up === 0) return;
    const shake = t > 9 && t < 20 ? Math.round(Math.sin(t * 1.7) * 1.4) : 0;
    if (t >= 21) [3, 38].forEach((x) => r(x, rim - 1, 7, 2, BOX.lid));
    else r(9 + shake, rim - 1, 30, 1, BOX.lid);
    r(10 + shake, rim, 28, up, BOX.side);
    r(10 + shake, rim, 28, 2, BOX.lid);
    r(22 + shake, rim, 4, 7, PAPER);
    r(14 + shake, rim + 11, 5, 1, BOX.print);
    r(14 + shake, rim + 13, 3, 1, BOX.print);
  };
  var LONG = 0.4;
  var ARRIVE = {
    id: "arrive",
    title: "Turning up",
    when: "When a session starts, or is switched on again",
    mayBeNone: true,
    without: "He is simply there.",
    turns: [
      { id: "climb", name: "Climbs up", lasts: 51, draw: climbsUp },
      { id: "drop", name: "Drops in", lasts: 29, still: 11, draw: dropsIn },
      { id: "switch", name: "Switches on", lasts: 30, still: 11, draw: switchesOn },
      { id: "lift", name: "Comes up in a lift", lasts: 58, still: 24, share: LONG, draw: comesInALift },
      { id: "wave", name: "Pops up and waves", lasts: 40, still: 23, draw: popsUpAndWaves },
      { id: "spring", name: "Springs up", lasts: 44, still: 8, draw: springsUp },
      { id: "sprout", name: "Sprouts", lasts: 55, still: 34, share: LONG, draw: sprouts },
      { id: "build", name: "Builds up", lasts: 39, still: 17, draw: buildsUp },
      { id: "parcel", name: "Is delivered", lasts: 57, still: 32, share: LONG, draw: isDelivered }
    ]
  };
  var ARRIVALS = ARRIVE.turns;
  var arrive = (which, t) => ARRIVALS[which]?.draw(t);

  // mod/hooks/minis.ts
  var COLLAR4 = 5;
  var none = () => void 0;
  var hat2 = (low, ...rows) => {
    const draw2 = picture(...rows);
    return (x, top) => draw2(x - 1, top + low - rows.length);
  };
  var clothes2 = (...rows) => {
    const draw2 = picture(...rows);
    return (x, top) => draw2(x, top + COLLAR4);
  };
  var SMALL_HATS = {
    santa: hat2(1, ".......rrr....", ".....rrrrrr...", "....rrrrr.ww..", "....rrrrr.ww..", "..wwwwwwwwww.."),
    year: hat2(1, ...smallYearBand(YEAR)),
    // The bobble has to stay closer to it than his.
    nightcap: hat2(2, "...bbbbbb.....", "..bbbbbbbbb...", ".bbbbbbbbbbb..", "bbbbbbbbbbbb..", "bbWWWWWWWWWWWW", "ww............", "ww............"),
    clock: hat2(1, "...rr....rr...", "....oooooo....", "...oWWkkWWo...", "...oWWWkWWo...", "....oooooo....")
  };
  var SUIT2 = clothes2("nnnWWWWWWnnn", "nnnnWrrWnnnn", "nnnnnrrnnnnn", "nnnnnrrnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn");
  var OPEN_SUIT = clothes2("nnnWWWWWWnnn", "nnnnWWWWnnnn", "nnnnnWWnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn", "nnnnnnnnnnnn");
  var SMALL_SLEEVES = { suit: sleeve("n") };
  var officeSuit = (suit2) => {
    const rows = ["jjlWWttWWljj", "jjllWttWlljj", "jjjlWttWljjj", "jjjjlttljjjj", "jjjjjlljjjjj", "jjjjjjjjjjjj"];
    const [tied, open] = [pictureIn(rows, inksOf(suit2)), pictureIn(rows, inksOf(suit2, true))];
    return (x, top) => (dressed.isTied === true ? open : tied)(x, top + COLLAR4);
  };
  var SMALL_CLOTHES = {
    suit: (x, top) => (dressed.isTied === true ? OPEN_SUIT : SUIT2)(x, top),
    ...Object.fromEntries(Object.entries(SUITS).map(([id, suit2]) => [id, officeSuit(suit2)])),
    hivis: clothes2("LLyLxxxxLyLL", "LLyLLLLLLyLL", "yyyyyyyyyyyy", "LLyLLLLLLyLL", "LLyLLLLLLyLL", "LLyLLLLLLyLL"),
    sheriff: clothes2("TTThhhhTToTT", "TTThhhhToooT", "TTThhhhToToT", "TTThhhhTTTTT", "TTThhhhTTTTT", "TTThhhhTTTTT"),
    hawaii: clothes2("qqqqxxxxqqqq", "qWqqqqqqqoqq", "qqqqoqqqqqqq", "qqqqqqqWqqqq", "qqqqqqqqqqqq", "qqWqqqqqqoqq"),
    breton: clothes2("WWWWWWWWWWWW", "nnnnnnnnnnnn", "WWWWWWWWWWWW", "nnnnnnnnnnnn", "WWWWWWWWWWWW", "nnnnnnnnnnnn"),
    christmas: clothes2("rrrrrrrrrrrr", "WrWrWrWrWrWr", "rrrrrrrrrrrr", "gggggggggggg", "rrrrrrrrrrrr", "rrrrrrrrrrrr"),
    football: clothes2("uuuuxxxxuuuu", "uuuWuWWWuuuu", "uuuWuWuWuuuu", "uuuWuWWWuuuu", "uuuuuuuuuuuu", "uuuuuuuuuuuu"),
    pyjamas: clothes2(...Array(6).fill("bpbpbppbpbpb"))
  };
  var wings = (...rows) => {
    const [left, right] = [picture(...rows), picture(...rows.map((row) => [...row].reverse().join("")))];
    return (x, top) => onMini(x, top, () => {
      left(-(rows[0]?.length ?? 0), 0);
      right(24, 0);
    });
  };
  var nose2 = (...rows) => {
    const draw2 = picture(...rows);
    return (eye, y) => draw2(eye + 4 - (rows[0]?.length ?? 0) / 2, y + 1);
  };
  var SMALL_ACCESSORIES = {
    wings: { body: wings("ww...", "wwww.", "wwwww", ".wwww", ".wwww", "..www") },
    bat: { body: wings("v.....", "vv..vv", "vvvvvv", "vvvvvv", "vvvvvv", "v.vv.v", "..v..v") },
    redNose: { face: nose2("rr", "rr") }
  };
  var find3 = (list3, key) => key !== void 0 && Object.hasOwn(list3, key) ? list3[key] : void 0;
  var coarselyWorn = ({ hat: hat3 }) => {
    const { minis = [], onMini: onMini2 } = find3(CAPS, hat3) ?? {};
    return onMini2 && {
      arm: () => void 0,
      side: () => void 0,
      body: (x, top) => {
        const [, high] = settled(x, top, minis.length * STEP);
        r(x, high, 12, Math.max(0, top - high), CLAY);
        onMini2(x, high);
      },
      face: () => void 0
    };
  };
  var worn = (look = {}) => {
    if (paint.isCoarse) return coarselyWorn(look);
    const character = characterOf2(look);
    if (character !== void 0) return { arm: none, side: none, body: none, face: none, character: character.draw };
    const [hatOf4, smallHat] = [find3(HATS, look.hat), find3(SMALL_HATS, look.hat)];
    const [clothesOf2, smallClothes] = [find3(CLOTHES, look.clothes), find3(SMALL_CLOTHES, look.clothes)];
    const [thing2, smallThing] = [find3(ACCESSORIES, look.accessory), find3(SMALL_ACCESSORIES, look.accessory)];
    if ([hatOf4, smallHat, clothesOf2, smallClothes, thing2, smallThing].every((one) => one === void 0)) return void 0;
    const arm = clothesOf2?.arm ?? find3(SMALL_SLEEVES, look.clothes);
    const line = lineAround(look.accessory, look.clothes, look.hat);
    return {
      arm: (x, y, isRight) => onMini(isRight ? x - 0.5 : x - 1, y, () => arm?.(0, 0, isRight)),
      side: (x, from, shoulder, isRight) => {
        if (arm === void 0 || from >= shoulder) return;
        const [, , , , color = LINE] = drawnBy(() => arm(0, 0, isRight)).findLast(([, , w, h]) => w === 3 && h >= 3) ?? [];
        const long = shoulder - from;
        put(x, from, 1, long, color === PAPER ? LINE : color);
        if (color === PAPER) put(isRight ? x : x + 0.5, from - 0.5, 0.5, long + 0.5, PAPER);
      },
      body: (x, top, hem) => {
        const tall = (hem - top) * 2;
        const { isTied = false } = dressed;
        dressed.isTied = thing2?.isTied === true;
        if (smallClothes !== void 0) within(x, top, x + 12, hem, () => smallClothes(x, top));
        else onMini(x, top, () => clothesOf2?.body(0, 0, tall));
        dressed.isTied = isTied;
        if (smallThing !== void 0) smallThing.body?.(x, top);
        else onMini(x, top, () => lined(() => thing2?.body?.(0, 0, tall), line));
        if (smallHat !== void 0) smallHat(x, top);
        else onMini(x, top, () => hatOf4?.draw(0, 0, 0));
        onMini(x, top, () => thing2?.over?.(0, 0, 8));
      },
      face: (eye, y) => {
        if (smallThing !== void 0) smallThing.face?.(eye, y);
        else onMini(eye, y, () => lined(() => thing2?.face?.(0, 0, 14), line));
      }
    };
  };
  var miniLegs = (x, stride = 0) => {
    if (paint.isCoarse) [1, 9].forEach((q, i) => stride === i + 1 ? void 0 : r(x + q, 44, 4, 4, CLAY));
    else [2, 4, 9, 11].forEach((q, i) => r(x + q, 45, 1, 3 - (stride > 0 && i % 2 === stride - 1 ? 1 : 0), CLAY));
  };
  var ownHat = (x, top, color) => {
    if (paint.isCoarse) {
      const [, high] = settled(x, top, 0);
      put(x + 4, high - 2 * STEP, 4, STEP, color.toUpperCase());
      r(x, high, 12, top - high, CLAY);
      return put(x, high - STEP, 12, STEP, color.toUpperCase());
    }
    r(x + 4, top - 4, 4, 2, color);
    r(x + 2, top - 2, 8, 2, color);
  };
  var MINI_TOP = 32;
  var [SCREEN, SCREEN_WIDE, OPEN] = [17, 16, 4];
  var KEYS = 44;
  var coarseLaptop = (frame2, back, on, open = OPEN) => {
    r(SCREEN - 4, KEYS, SCREEN_WIDE + 4, STEP, PALE);
    r(SCREEN, KEYS - open * STEP, SCREEN_WIDE, open * STEP, frame2);
    if (open < 3) return;
    const [x, y, w, h] = [SCREEN + 2, KEYS - (open - 1) * STEP, SCREEN_WIDE - 4, (open - 2) * STEP];
    r(x, y, w, h, back);
    on?.(x, y, w, h);
  };
  var coarseMini = (top, color, on, areUp = false, stride = 0) => {
    miniLegs(0, stride);
    r(1, top, 12, KEYS - top, CLAY);
    if (areUp) [-1, 13].forEach((x) => r(x, top, 2, STEP, CLAY));
    if (on === void 0) ownHat(1, top, color);
    else on.body(1, top, KEYS);
  };
  var coarseHand = (up) => r(13, KEYS - STEP * (1 + up), 4, STEP, HAND);
  var coarseEyes = (top, look, up = 0) => {
    const y = top + STEP * (1 - up);
    if (look === "shut") return [3, 9].forEach((q) => r(q - 1, y + 2, 2, 1, INK));
    if (look === "open" || !paint.isCoarsest) return [3, 9].forEach((q) => r(q, y, 2, 4, INK));
    [3, 11].forEach((q) => {
      r(q - 1, y + 1, 1, 1, INK);
      r(q, y, 1, 1, INK);
      r(q + 1, y + 1, 1, 1, INK);
    });
  };

  // mod/hooks/spent.ts
  var GLYPHS = {
    0: [".##.", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
    1: [".##.", "###.", ".##.", ".##.", ".##.", ".##.", "####"],
    2: [".##.", "#..#", "...#", "..#.", ".#..", "#...", "####"],
    3: ["###.", "...#", "...#", ".##.", "...#", "...#", "###."],
    4: ["#..#", "#..#", "#..#", "####", "...#", "...#", "...#"],
    5: ["####", "#...", "###.", "...#", "...#", "#..#", ".##."],
    6: [".##.", "#...", "#...", "###.", "#..#", "#..#", ".##."],
    7: ["####", "...#", "...#", "..#.", "..#.", ".#..", ".#.."],
    8: [".##.", "#..#", "#..#", ".##.", "#..#", "#..#", ".##."],
    9: [".##.", "#..#", "#..#", ".###", "...#", "...#", ".##."],
    ":": [".", ".", ".", "#", ".", "#", "."],
    A: [".##.", "#..#", "#..#", "####", "#..#", "#..#", "#..#"],
    D: ["###.", "#..#", "#..#", "#..#", "#..#", "#..#", "###."],
    E: ["####", "#...", "#...", "###.", "#...", "#...", "####"],
    F: ["####", "#...", "#...", "###.", "#...", "#...", "#..."],
    H: ["#..#", "#..#", "#..#", "####", "#..#", "#..#", "#..#"],
    I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"],
    M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
    N: ["#..#", "##.#", "##.#", "#.##", "#.##", "#..#", "#..#"],
    O: [".##.", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
    R: ["###.", "#..#", "#..#", "###.", "#.#.", "#..#", "#..#"],
    S: [".###", "#...", "#...", ".##.", "...#", "...#", "###."],
    T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    U: ["#..#", "#..#", "#..#", "#..#", "#..#", "#..#", ".##."],
    W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"]
  };
  var piecesOf2 = (rows) => {
    const [wide, high] = [rows[0]?.length ?? 0, rows.length];
    const all2 = [];
    times(high, (y) => times(wide, (x) => times(high - y, (h) => times(wide - x, (w) => {
      if (rows.slice(y, y + h + 1).every((row) => !row.slice(x, x + w + 1).includes("."))) all2.push([x, y, w + 1, h + 1]);
    }))));
    const left = new Set(rows.flatMap((row, y) => [...row.matchAll(/#/g)].map(({ index }) => y * wide + index)));
    const its = ([x, y, w, h]) => [...left].filter((dot2) => dot2 % wide >= x && dot2 % wide < x + w && dot2 >= y * wide && dot2 < (y + h) * wide);
    const pieces = [];
    while (left.size > 0) {
      const best = all2.reduce((one, other2) => its(other2).length > its(one).length ? other2 : one);
      its(best).forEach((dot2) => left.delete(dot2));
      pieces.push(best);
    }
    return pieces;
  };
  var known2 = /* @__PURE__ */ new Map();
  var glyphOf = (letter2) => {
    const rows = GLYPHS[letter2] ?? [];
    const one = known2.get(letter2) ?? { wide: rows[0]?.length ?? 0, pieces: piecesOf2(rows) };
    known2.set(letter2, one);
    return one;
  };
  var TIME_WIDE = 21;
  var timeAt = (x, y, text, color) => {
    const glyphs = [...text].map(glyphOf);
    let left = x + Math.floor((TIME_WIDE - glyphs.reduce((sum, { wide }) => sum + wide + 1, -1)) / 2);
    glyphs.forEach(({ wide, pieces }) => {
      pieces.forEach(([a, b, w, h]) => put(left + a, y + b, w, h, color));
      left += wide + 1;
    });
  };
  var CLOCK = { wide: 25, tall: 12 };
  var RINGS = 8;
  var RINGS_EVERY = 13;
  var QUIET = RINGS_EVERY + RINGS;
  var isRinging = (rung) => rung !== void 0 && rung < QUIET && rung % RINGS_EVERY < RINGS;
  var DIM = "#3a4742";
  var HOURGLASS = [
    ["kkkkkk", "gggggg", ".gggg.", "..gg..", ".pppp.", "pppppp", "kkkkkk"],
    ["kkkkkk", "gggggg", ".gggg.", "..gg..", ".pppp.", "ppggpp", "kkkkkk"],
    ["kkkkkk", "pppppp", ".pggp.", "..gg..", ".pppp.", "gggggg", "kkkkkk"],
    ["kkkkkk", "pppppp", ".pggp.", "..gg..", ".gggg.", "gggggg", "kkkkkk"],
    ["kkkkkk", "pppppp", ".pppp.", "..pp..", ".gggg.", "gggggg", "kkkkkk"]
  ];
  var GLASS = { k: GRAY, p: PALE, g: GOLD };
  var hourglass = (gone, up, x) => {
    const rows = HOURGLASS[Math.floor(gone * (HOURGLASS.length - 1))] ?? HOURGLASS[0];
    const top = 48 - rows.length * 4 + 8 * Math.round(4 * (1 - up));
    rows.forEach((row, j) => {
      for (const run of row.matchAll(/([^.])\1*/g)) put(x + run.index * 2, top + j * 4, run[0].length * 2, 4, GLASS[run[1] ?? ""] ?? PALE);
    });
  };
  var clock = ({ text, gone, up, rung }, x = paint.isCoarse ? -12 : 58) => {
    if (paint.isCoarse) return hourglass(gone, up, x);
    const { wide, tall } = CLOCK;
    const high = Math.round(tall * up);
    if (high <= 0) return;
    const rings = isRinging(rung);
    const beat = Math.floor((rung ?? 0) * 1.5) % 2;
    const [left, top] = [x + (rings ? beat / 2 : 0), 48 - high];
    const long = Math.round(TIME_WIDE * gone);
    [4, wide - 8].forEach((q, i) => put(left + q, top - 1 - (rings && beat === i ? 0.5 : 0), 4, 1.5, GRAY));
    put(left, top, wide, tall, GRAY);
    put(left + 1, top + 1, wide - 2, tall - 2, INK);
    timeAt(left + 2, top + 2, text, PALE);
    put(left + 2, top + 10, TIME_WIDE, 1, DIM);
    if (long > 0) put(left + 2, top + 10, long, 1, GOLD);
    if (!rings) return;
    const u = (rung ?? 0) % RINGS_EVERY / RINGS;
    [2, 5, wide - 6, wide - 3].forEach((q, i) => put(x + q + half(i % 2 === 0 ? -u : u), top - 4 - half(2 * u), 1, 2, LINE));
  };

  // mod/hooks/bar.ts
  var WOOD = "#8f5d3b";
  var LIGHT_WOOD = "#cfa468";
  var BAR = 40;
  var BAR_WIDE = 71;
  var UNDER_BAR = 30;
  var lowered = (down, draw2) => {
    const { drop } = paint;
    paint.drop += down;
    draw2();
    paint.drop = drop;
  };
  var popUp = (p) => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
  var ALL_THERE = 24;
  var LEAVES_BAR = 34;
  var upBy = ({ t, rung = 0, leaving = 0 }, from, goes = LEAVES_BAR) => t < from ? 0 : popUp(Math.min(1, (t - from) / 5)) * (1 - ease(rung, goes, goes + 6)) * (1 - ease(leaving, 0, 0.7));
  var cocktail = (drink, wide) => (x, y) => {
    const deep = (wide - 1) / 2;
    times(deep, (j) => {
      r(x - deep + j, y - deep - 3 + j, wide - j * 2, 1, PALE);
      r(x - deep + j + 1, y - deep - 3 + j, wide - j * 2 - 2, 1, drink);
    });
    r(x, y - 3, 1, 2, PALE);
    r(x - 1, y - 1, 3, 1, PALE);
  };
  var umbrella = (x, y, color) => {
    put(x + 2, y - 9, 0.5, 3, WOOD);
    r(x, y - 9, 5, 1, color);
    r(x + 1, y - 10, 3, 1, color);
  };
  var beer = (x, y) => {
    edge(x - 2, y - 6, 4, 2);
    r(x + 2, y - 4, 1, 3, LINE);
    r(x - 2, y - 4, 4, 4, GOLD);
    r(x - 2, y - 6, 4, 2, PAPER);
  };
  var guest = ({ x, look, hat: hat3, ex, isShut: isShut2, isHappy, lift }) => {
    const on = worn(look);
    const top = 33;
    const hem = top + 9;
    if (on?.character !== void 0) return on.character(x, hem + 2);
    [2, 4, 9, 11].forEach((q) => r(x + q, hem - 1, 1, 3, CLAY));
    [[0, 0, 0], [12, 13, lift]].forEach(([dx, sleeve3, up]) => {
      r(x + dx, top + 4 - up, 2, 2, CLAY);
      on?.arm(x + sleeve3, top + 4 - Math.round(up), dx > 0);
      on?.side(x + sleeve3, top + 6 - Math.round(up), top + 5, dx > 0);
    });
    r(x + 1, top, 12, hem - top, CLAY);
    if (on === void 0) ownHat(x + 1, top, hat3);
    else on.body(x + 1, top, hem);
    on?.face(x + 3 + ex, top + 2);
    [3, 10].forEach((q) => {
      const eye = x + q + ex;
      if (isHappy) [-1, 0, 1].forEach((dx) => r(eye + dx, top + 2 + Math.abs(dx), 1, 1, INK));
      else if (isShut2) r(eye - (ex > 0 ? 1 : 0), top + 3, 2, 1, INK);
      else r(eye, top + 2, 1, 2, INK);
    });
  };
  var ROUND = 240;
  var SIPS = [[8, 22], [32, 44], [54, 66]];
  var SIPS_END = 72;
  var inRound = (t) => t < ALL_THERE ? -1 : (t - ALL_THERE) % ROUND;
  var STILL_BAR = ALL_THERE + SIPS_END + 20;
  var atTheBar = (moment, [first, second], shown) => {
    const { t, rung = 0, leaving = 0 } = moment;
    const p = inRound(t);
    const w = 1 - ease(leaving, 0, 1);
    const sip = (i) => during(p, SIPS[i]?.[0] ?? 0, SIPS[i]?.[1] ?? 1) * w * (1 - ease(rung, 0, 5));
    const cheers = during(rung, 6, 24, 4) * w;
    const [his2, its, other2] = [sip(0), sip(1), sip(2)];
    const isHappy = cheers > 0.3;
    paint.into = w;
    lettingGo(w * Math.min(1, t / FALLS), UNDER_BAR, () => him({ look: his2 > 0.6 ? "shut" : isHappy ? "happy" : "open", ex: isIn(p, 34, 46) ? -2 : isIn(p, 56, 68) ? 2 : 0, right: Math.max(his2, 4 * cheers) }), HIS_HAND, true);
    paint.into = 1;
    [[-9, first, GOLD, its, 10], [43, second, GREEN, other2, 14]].forEach(([x, look, hat3, sips, from], i) => {
      const up2 = upBy(moment, from, LEAVES_BAR + 2 + i * 2);
      if (up2 <= 0) return;
      lowered(26 * (1 - up2), () => {
        r(x + 1, 44, 12, 4, LIGHT_WOOD);
        r(x + 1, 45, 12, 1, WOOD);
        guest({ x, look, hat: hat3, lift: Math.max(sips, 3 * cheers), isShut: sips > 0.6 || isIn(p, 20 + i * 27, 22 + i * 27), isHappy, ex: isIn(p, 10, 30) ? i === 0 ? 1 : -1 : 0 });
      });
    });
    const up = upBy(moment, 2);
    if (up <= 0) return;
    lowered(26 * (1 - up), () => {
      r(-12, BAR, BAR_WIDE, 1, LIGHT_WOOD);
      r(-12, BAR + 1, BAR_WIDE, 2, WOOD);
      [-10, 55].forEach((x) => r(x, BAR + 3, 2, 5, WOOD));
      const glass = (draw2, rests, mouth, sips, high) => draw2(Math.round(rests + (mouth - rests) * sips), Math.round(BAR - high * sips - 4 * cheers));
      glass((x, y) => {
        cocktail("#ee8fb4", 9)(x, y);
        umbrella(x, y, MINT);
        hand(x - 2, y - 3);
      }, 39, 25, his2, 1);
      glass((x, y) => {
        beer(x, y);
        r(x + 1, y - 3, 2, 2, HAND);
      }, 5, -1, its, 0);
      glass((x, y) => {
        cocktail(BLUE, 5)(x, y);
        r(x + 1, y - 2, 2, 2, HAND);
      }, 56, 50, other2, 0);
    });
    if (shown !== void 0) board(shown, rung);
  };
  var board = ({ text, gone, up }, rung) => {
    const high = Math.min(up, 1 - ease(rung, LEAVES_BAR, LEAVES_BAR + 6));
    if (high <= 0) return;
    lowered(20 * (1 - high), () => {
      ;
      [61, 80].forEach((x) => r(x, 45, 2, 3, WOOD));
      r(59, 33, 25, 13, WOOD);
      r(60, 34, 23, 11, INK);
      timeAt(61, 35, text, PAPER);
      r(61, 43, TIME_WIDE, 1, DIM);
      if (gone > 0) r(61, 43, TIME_WIDE * gone, 1, GOLD);
    });
  };

  // mod/hooks/cases.ts
  var BLACK = "#0c0c0c";
  var TERM_GREEN = "#5fd38a";
  var TERM_GRAY = "#8b9691";
  var DIM2 = "#3a4742";
  var sign = (x, y, rows, color) => rows.forEach((row, j) => {
    for (const run of row.matchAll(/#+/g)) put(x + run.index, y + j, run[0].length, 1, color);
  });
  var CROSS = ["##..##", ".####.", "..##..", ".####.", "##..##"];
  var TICK = [".......##", "......##.", "##...##..", ".##.##...", "..###....", "...#....."];
  var FAN = [[0, 2.4], [5, 7.4], [9.6, 12], [14.2, 16.6]].map(([near, far]) => {
    const runs = [];
    for (let y = -17; y <= 2; y++) {
      let from;
      for (let x = -14; x <= 14; x++) {
        const [a, b] = [x + 0.5, y + 0.5];
        const d = Math.hypot(a, b);
        const isOn = d >= near && d < far && (near === 0 || Math.abs(a) <= -b + 0.5);
        if (isOn) from ??= x;
        else if (from !== void 0) {
          runs.push([from, y, x - from]);
          from = void 0;
        }
      }
    }
    return runs;
  });
  var TRY = 35;
  var GOES_OUT = 18;
  var THROUGH = 1e6;
  var FULL = 12;
  var levelAt = (t) => {
    if (t >= THROUGH) return Math.min(4, 2 + Math.floor((t - THROUGH) / 3));
    const p = t % TRY;
    return p < 3 ? 1 : p < 9 ? 2 : p < GOES_OUT ? 3 : 1;
  };
  var ARCS = ["╭───╮", "╭─╮"];
  var BIG_CROSS = ["##..##", ".####.", "..##..", ".####.", "##..##"];
  var OUT = "#5d6f66";
  var lineLevelAt = (t) => {
    const level = levelAt(t);
    return t >= THROUGH ? Math.min(3, level) : t % TRY >= GOES_OUT ? 0 : level;
  };
  var lineSignal = (x, y, w, h, t) => {
    const [left, top] = [Math.ceil(x / ACROSS2) * ACROSS2, Math.ceil(y / DOWN) * DOWN];
    const ink2 = (part) => part < lineLevelAt(t) ? BLUE : OUT;
    const under = Math.ceil((y + h) / DOWN) * DOWN - y - h;
    r(x, y, w, h + (under <= 2 ? under : 0), INK);
    ARCS.forEach((arc5, i) => [...arc5].forEach((one, j) => put(left + (i + j) * ACROSS2, top + i * DOWN, ACROSS2, DOWN, signed(ink2(2 - i), one))));
    r(left + 8, top + 2 * DOWN, 4, 4, ink2(0));
    if (t >= THROUGH) return;
    BIG_CROSS.forEach((row, j) => {
      for (const run of row.matchAll(/#+/g)) r(left + 20 + run.index * 2, top + 4 + j * 4, run[0].length * 2, 4, RED);
    });
  };
  var signal = (x, y, w, h, t) => {
    if (paint.isCoarse) return lineSignal(x, y, w, h, t);
    r(x, y, w, h, INK);
    const [cx, cy] = [x + w / 2, y + Math.round(h / 2) + 7];
    FAN.forEach((runs, i) => runs.forEach(([a, b, c]) => r(cx + a, cy + b, c, 1, i < levelAt(t) ? BLUE : DIM2)));
    if (t < THROUGH) [[0, 0], [4, 0], [2, 2], [0, 4], [4, 4]].forEach(([a = 0, b = 0]) => r(cx + 7 + a, cy - 3 + b, 2, 2, RED));
  };
  var signalRest = (t) => t >= THROUGH ? THROUGH + FULL : Math.max(t, t - t % TRY + GOES_OUT);
  var LEANS = [18, 30];
  var SHRUGS = [53, 62];
  var isAsking = (t) => isIn(t % (4 * TRY), ...SHRUGS);
  var trying = (t, screen, leaving) => ({
    // In a terminal he would lean by a whole character, and leave his hands or his feet behind.
    lean: paint.isCoarse ? 0 : 2 * during(t % (4 * TRY), ...LEANS, 3) * (1 - leaving),
    shrug: 4 * during(t % (4 * TRY), ...SHRUGS, 2) * (1 - leaving),
    ex: isAsking(t) ? -1 : screen >= THROUGH ? 0 : 2,
    look: screen >= THROUGH + 8 ? "happy" : "open"
  });
  var [THUD, GIVES] = [2.2, 2.4];
  var [GLINTS, AGAIN, GLINT] = [30, 600, 7];
  var glintAt = (t) => (t - GLINTS) % AGAIN;
  var SHIELD_IS_UP = 10;
  var [STEEL, SHINE] = ["#5b7487", "#7b93a5"];
  var widthAt = (down) => down < 0.42 ? 1 : 1 - ((down - 0.42) / 0.58) ** 2.3;
  var plate = (cx, top, wide, high, color, cut) => {
    let last;
    const lay2 = (y) => last && put(last[0], last[2], last[1] - last[0], y - last[2], color);
    for (let y = 0; y <= high; y += 0.5) {
      const side = y < high ? half(wide / 2 * widthAt((y + 0.25) / high)) : 0;
      const [from, to] = cut === void 0 ? [cx - side, cx + side] : [Math.max(cx - side, cut(y)[0]), Math.min(cx + side, cut(y)[1])];
      if (last !== void 0 && last[0] === from && last[1] === to) continue;
      lay2(top + y);
      last = from < to ? [from, to, top + y] : void 0;
    }
  };
  var [ROWS2, COARSEST_ROWS] = [[0, 0, 0, 0, 0, 0, 2, 2, 4, 6, 8, 10], [0, 0, 0, 2, 6, 10]];
  var SHADED = "#3c536a";
  var coarseEmblem = (cx, y, h) => {
    const [left, top] = [Math.round((cx - 12 + paint.origin) / 4) * 4 - paint.origin, Math.ceil(y / DOWN) * DOWN];
    const [rows, tall] = paint.isCoarsest ? [COARSEST_ROWS, 4] : [ROWS2, 2];
    const fit = rows.slice(Math.max(0, rows.length - Math.round((y + h - top) / tall)));
    fit.forEach((by, i) => {
      r(left + by, top + i * tall, 12 - by, tall, STEEL);
      r(left + 12, top + i * tall, 12 - by, tall, SHADED);
    });
  };
  var emblem = (cx, top, high, glint) => {
    const wide = 2 * Math.round(high * 0.55);
    plate(cx, top, wide, high, PALE);
    plate(cx, top + 2, wide - 4, high - 4.5, STEEL);
    if (glint === void 0) return;
    const at3 = cx - wide + 2 * wide * (glint / GLINT);
    plate(cx, top + 2, wide - 4, high - 4.5, SHINE, (y) => [half(at3 - y / 2), half(at3 - y / 2) + 3.5]);
  };
  var shield = (x, y, w, h, t, leaving, behind2) => {
    const there = Math.min(1, t / THUD) ** 2 * (1 - leaving ** 2);
    if (there < 1) behind2();
    const step = paint.isCoarse ? DOWN : 1;
    const up = Math.round(h * (1 - there) / step) * step;
    const low = up === 0 ? y + h : Math.round((y + h - up) / step) * step;
    const gives = t > THUD && t < THUD + GIVES ? Math.sin((t - THUD) / GIVES * Math.PI) : 0;
    within(x, y, x + w, low, () => {
      r(x, y, w, h, INK);
      if (paint.isCoarse) coarseEmblem(x + w / 2, y - up, h);
      else emblem(x + w / 2, y + 1 - up - half(gives), h - 2, t >= GLINTS && glintAt(t) <= GLINT ? glintAt(t) : void 0);
    });
  };
  var facing = (t, leaving) => {
    const start = ease(t, THUD - 0.4, THUD + 0.8) - ease(t, THUD + 2, THUD + 4.8);
    const isLooking = t >= THUD + 1.6 && leaving < 0.5;
    return { lean: -1.4 * start, shrug: 3 * start, ex: isLooking ? 2 : 0, ey: isLooking ? -1 : 0, look: isIn(t, THUD, THUD + 1.4) ? "shut" : "open" };
  };
  var goesOff = (x, y, w, h, u) => {
    if (u >= 1) return r(x, y, w, h, INK);
    const shut = Math.round((h / 2 - 1) * Math.min(1, u * 1.4));
    r(x, y, w, shut, INK);
    r(x, y + h - shut, w, shut, INK);
    if (u <= 0.7) return;
    r(x, y + h / 2 - 1, w, 2, INK);
    r(x + w / 2 - 24 * (1 - u), y + h / 2 - 1, 48 * (1 - u), 1, PALE);
  };
  var nightcap = (y, on) => {
    const from = dressed.isTakenOff === true ? OFF_BY : 0;
    if (on <= from || dressed.hasNightcap === true) return;
    nightcapOn(12, y - Math.round(34 * (1 - ease(on, from, 1))));
    dressed.over?.();
  };
  var NIGHT2 = 240;
  var SIPS2 = [40, 54];
  var NODS = [120, 136, 141, 143];
  var WIDE_AWAKE = 150;
  var goodnight = (t, comes, cocoa, leaving, isWoken = false) => {
    const cap2 = dressed.hasNightcap === true ? 1 : comes;
    const p = t % NIGHT2;
    const has = ease(cocoa, 0, 1);
    const sip = during(p, ...SIPS2, 5) * (1 - leaving);
    const nod = (ease(p, NODS[0], NODS[1]) - ease(p, NODS[2], NODS[3])) * (1 - leaving);
    const isSettling = leaving === 0 && cocoa > 0 && cocoa < 0.5;
    const squash2 = (isSettling ? 1 : 0) + 2.4 * nod;
    const isAwake = isWoken || cap2 < 1 || cocoa < 0.5 || leaving > 0 || isIn(p, NODS[3] - 1, WIDE_AWAKE);
    const isShut2 = sip > 0.7 || nod > 0.6;
    lettingGo(has, BESIDE_HIM, () => him({ squash: squash2, right: sip - has, look: isShut2 ? "shut" : isAwake ? "open" : "none", ey: cap2 < 1 ? -2 * (1 - ease(cap2, 0, 1)) : 0 }));
    const y = 28 + Math.round(squash2);
    if (!isShut2 && !isAwake && clicked.him?.(16, y + 4, 14) !== true) {
      dressed.face?.(16, y + 4, 14);
      [16, 30].forEach((x) => paint.isBlinking ? r(x - 1, y + 6, 4, 1, INK) : r(x, y + 6, 2, 2, INK));
    }
    nightcap(y, cap2);
    if (has <= 0) return;
    const [a, b] = [HELD - sip * SIPS_BY, 48 - has * 13 - sip + nod];
    mug(a, b, t);
  };
  var NOTICED = [5, 20];
  var gaveOut = (u, hasFailed, hat3, isBlinking, worn2) => {
    const nudge = worn2?.character === void 0 && (isIn(u, 5.5, 7) || isIn(u, 8.5, 10)) ? 1 : 0;
    const shrug = during(u, 11.5, 18, 2);
    const isReaching = isIn(u, 4, 11);
    const top = 37 + Math.round(u < 1.5 ? -1 : -shrug);
    const lid = Math.round(13 - 12 * ease(u, 17.5, 21));
    r(17 + nudge, 45 - lid, 16, lid, GRAY);
    if (lid > 2) r(18 + nudge, 46 - lid, 14, lid - 2, BLACK);
    if (lid === 13 && hasFailed) sign(22 + nudge, 36, CROSS, RED);
    r(14 + nudge, 45, 20, 2, PALE);
    r(14 + nudge, 47, 20, 1, GRAY);
    if (hasFailed) [1, 4].forEach((from, i) => {
      const v = (u - from) / 9;
      const size = v > 0.6 ? 1 : 2;
      if (v > 0 && v < 1) r(27 + i * 2 + Math.sin(v * 5) * 1.5, 30 - v * 9, size, size, LINE);
    });
    if (worn2?.character !== void 0) return;
    miniLegs(nudge);
    [
      [0, top + 4 - 3 * shrug],
      [12, top + 4 - (isReaching ? 3 : 3 * shrug)]
    ].forEach(([x = 0, y = 0]) => {
      r(x + nudge, y, 2, 2, CLAY);
      worn2?.arm((x > 0 ? 13 : 0) + nudge, Math.round(y), x > 0);
      worn2?.side((x > 0 ? 13 : 0) + nudge, Math.round(y) + 2, top + 5, x > 0);
    });
    r(1 + nudge, top, 12, 46 - top, CLAY);
    if (worn2 === void 0) ownHat(1 + nudge, top, hat3);
    worn2?.body(1 + nudge, top, 46);
    if (u < 11) {
      const [x, y] = isReaching ? [14, 38] : [13, 41];
      r(x + nudge, y, 2, 2, HAND);
      worn2?.arm(x + nudge, y, true);
    }
    const ex = u < 11 ? 1 : 0;
    worn2?.face(3 + ex + nudge, top + 2);
    miniEyes().map((q) => q - 1).forEach((q) => shrug > 0.5 || isBlinking ? r(q + ex - (ex > 0 ? 1 : 0) + nudge, top + 3, 2, 1, INK) : r(q + ex + nudge, top + 2, 1, 2, INK));
  };
  var coarselyGaveOut = (u, hasFailed, hat3, frame2, isBlinking, worn2) => {
    const isShrugging = isIn(u, 12, 17);
    coarseLaptop(frame2, hasFailed ? RED : BLACK, void 0, 1 + Math.round(3 * (1 - ease(u, 17.5, 21))));
    coarseMini(MINI_TOP, hat3, worn2, isShrugging);
    if (!isShrugging) coarseHand(isIn(u, 5.5, 7) || isIn(u, 8.5, 10) || u >= 17 ? 0 : 1);
    coarseEyes(MINI_TOP, isShrugging || isBlinking ? "shut" : "open");
  };
  var callDrops = (x, y, w, h, hasFailed) => {
    r(x, y, w, h, BLACK);
    if (hasFailed) sign(x + Math.floor(w / 2) - 3, y + Math.floor(h / 2) - 3, CROSS, RED);
  };
  var leftOn = (one) => {
    const { drop: his2 } = paint;
    paint.drop = paint.isCoarse ? Math.round(one.drop / DOWN) * DOWN : one.drop;
    if (one.what === "watch") (paint.isCoarse ? coarseMonitor : monitor)(one);
    else littleTerminal(one);
    paint.drop = his2;
  };
  var COARSE_TICK = ["....gg", "g..gg.", ".ggg.."];
  var COARSE_CROSS = ["rr..rr", "..rr..", "rr..rr"];
  var outcome = (x, y, over, how) => {
    if (paint.isCoarse) return how === "stopped" ? void 0 : dotted(68, 24, how === "completed" ? COARSE_TICK.map((row) => row.slice(0, 2 * Math.ceil(over * 3))) : COARSE_CROSS, { g: TERM_GREEN, r: RED });
    if (how === "completed") sign(x, y, TICK.map((row) => row.slice(0, Math.ceil(over * 4))), TERM_GREEN);
    else if (how === "failed") sign(x + 1, y, CROSS, RED);
  };
  var littleTerminal = ({ t, over, how }) => {
    const { isCoarse } = paint;
    if (isCoarse) {
      r(62, 20, 22, 24, GRAY);
      r(64, 24, 18, 16, BLACK);
      r(64, 44, 16, 4, PALE);
    } else {
      r(63, 23, 21, 17, GRAY);
      r(64, 24, 19, 15, BLACK);
      r(71, 40, 5, 5, GRAY);
      r(67, 45, 13, 3, PALE);
    }
    if (over === void 0 && isCoarse) {
      r(66, 26, 2, 2, TERM_GREEN);
      r(70, 26, 8, 2, PAPER);
      const last = Math.floor(t / 13);
      times(2, (j) => {
        const long = pick([12, 7, 10, 14, 6, 11, 8], last + j);
        r(66, 30 + j * 6, j === 1 ? Math.min(long, t % 13 * 1.6) : long, 2, (last + j) % 4 === 0 ? GOLD : TERM_GRAY);
      });
    } else if (over === void 0) {
      r(66, 26, 1, 1, TERM_GREEN);
      r(67, 27, 1, 1, TERM_GREEN);
      r(66, 28, 1, 1, TERM_GREEN);
      r(69, 27, 4, 1, PAPER);
      r(74, 27, 6, 1, PAPER);
      const last = Math.floor(t / 13);
      times(3, (j) => {
        const long = pick([12, 7, 10, 14, 6, 11, 8], last + j);
        const typed = j === 2 ? Math.min(long, t % 13 * 1.6) : long;
        r(66, 30 + j * 3, typed, 1, (last + j) % 4 === 0 ? GOLD : TERM_GRAY);
        if (j === 2) r(67 + typed, 29 + j * 3, 1, 2, TERM_GREEN);
      });
    } else outcome(69, 29, over, how);
  };
  var DOT2 = 1.5;
  var [SCREEN_BLUE, LAPTOP_BLUE] = ["#1d2a33", "#22333a"];
  var dots = (x, up, w, h, color) => put(55.5 + x * DOT2, 38.5 - up * DOT2, w * DOT2, h * DOT2, color);
  var TYPES = [8, 32];
  var [NEXT, NEXT_LATER] = [240, 900];
  var lineAt = (t) => t < 10 * NEXT ? { line: Math.floor(t / NEXT), p: t % NEXT } : { line: 10 + Math.floor((t - 10 * NEXT) / NEXT_LATER), p: (t - 10 * NEXT) % NEXT_LATER };
  var isShutAt = (p) => isIn(p, TYPES[1] + 3, TYPES[1] + 5) || isIn(p, 130, 132);
  var hopAt = (u) => isIn(u, 0.6, 1.4) || isIn(u, 3.2, 4.2) ? 1 : isIn(u, 1.4, 3.2) ? 2 : 0;
  var monitor = ({ t, over, how, news }) => {
    put(54, 20, 30, 21, GRAY);
    put(55, 21, 28, 19, SCREEN_BLUE);
    put(66, 41, 6, 4, GRAY);
    put(64, 45, 10, 3, PALE);
    if (over !== void 0 && how === "stopped") return;
    put(81, 40, 1, 1, RED);
    const { line, p } = lineAt(t);
    const isTyping = over === void 0 && news === void 0 && isIn(p, ...TYPES);
    const isGlad = news !== void 0 || over !== void 0 && how === "completed";
    const isSad = over !== void 0 && !isGlad;
    const up = isSad ? -1 : hopAt(news ?? (isGlad ? (over ?? 0) - 1 : 0));
    [1, 3, 6, 8].forEach((x) => dots(x, Math.max(1, 2 + up), 1, isSad ? 1 : 2, CLAY));
    dots(1, 7 + up, 8, 5, CLAY);
    dots(0, (isGlad ? 6 : 5) + up, 1, 1, CLAY);
    dots(9, isGlad ? 6 + up : isTyping && Math.floor(p / 2) % 2 === 0 ? 5 : 4 + up, 1, 1, isGlad ? CLAY : HAND);
    const isShut2 = isSad || !isGlad && isShutAt(p);
    (isGlad ? [2, 6] : [3, 7]).forEach((x) => dots(x, (isShut2 ? 5 : 6) + up, 1, isShut2 ? 1 : 2, INK));
    if (over !== void 0) return outcome(72, 28, over, how);
    dots(11, 1, 7, 1, PALE);
    dots(12, 6, 6, 5, GRAY);
    dots(13, 5, 4, 3, LAPTOP_BLUE);
    times(2, (j) => {
      const long = pick([3, 2, 4, 2, 3, 4, 1], line + j);
      dots(13, 5 - j * 2, j === 0 ? long : Math.max(0, Math.min(long, Math.floor((p - TYPES[0]) / 5))), 1, (line + j) % 3 === 0 ? GOLD : TERM_GREEN);
    });
  };
  var [SMALL_TICK, SMALL_CROSS] = [["..#", "#.#", ".#."], ["#.#", ".#.", "#.#"]];
  var coarseMonitor = ({ t, over, how, news }) => {
    r(52, 16, 32, 28, GRAY);
    r(54, 20, 28, 20, BLACK);
    r(62, 44, 12, 4, PALE);
    if (over !== void 0 && how === "stopped") return;
    const { p } = lineAt(t);
    const isGlad = news !== void 0 || over !== void 0 && how === "completed";
    const isTyping = over === void 0 && isIn(p, ...TYPES) && Math.floor(p / 3) % 2 === 0;
    r(58, 24, 12, 12, CLAY);
    [60, 66].forEach((x) => r(x, 28, 2, 4, BLACK));
    [58, 62, 64, 68].forEach((x) => r(x, 36, 2, 4, CLAY));
    r(56, isGlad ? 28 : 32, 2, 4, CLAY);
    r(70, isGlad || isTyping ? 28 : 32, 2, 4, CLAY);
    if (over === void 0) {
      r(76, 28, 4, 8, GRAY);
      return r(74, 36, 6, 4, PALE);
    }
    ;
    (isGlad ? SMALL_TICK : SMALL_CROSS).forEach((row, j) => [...row].forEach((dot2, i) => dot2 === "#" && r(74 + i * 2, 24 + j * 4, 2, 4, isGlad ? TERM_GREEN : RED)));
  };
  var mix = (a, b, p) => a + (b - a) * p;
  var bump = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
  var soft = (x, y, w, h, color) => put(half(x), half(y), half(x + w) - half(x), half(y + h) - half(y), color);
  var through = (v, from, to) => {
    const i = Math.max(1, from.findIndex((at3, j) => j === from.length - 1 || j > 0 && v <= at3));
    const [a = 0, b = 1, c = 0, d = 1] = [from[i - 1], from[i], to[i - 1], to[i]];
    return mix(c, d, (v - a) / (b - a));
  };
  var bend = (draw2, cuts, toX, toY) => drawnBy(draw2).forEach(([x, y, w, h, color]) => {
    const edges = [x, ...w > 7 ? cuts.filter((at3) => at3 > x + 0.01 && at3 < x + w - 0.01) : [], x + w];
    let last;
    const lay2 = () => {
      if (last !== void 0) put(last[0], last[1], last[2] - last[0], last[3] - last[1], color);
    };
    edges.slice(1).forEach((to, i) => {
      const from = edges[i] ?? to;
      const middle = (from + to) / 2;
      const left = half(toX(from));
      const right = Math.max(left + 0.5, half(toX(to)));
      const top = half(toY(y, middle));
      const bottom = Math.max(top + 0.5, half(toY(y + h, middle)));
      if (last !== void 0 && last[1] === top && last[3] === bottom) last[2] = right;
      else {
        lay2();
        last = [left, top, right, bottom];
      }
    });
    lay2();
  });
  var LID = { left: 4, top: 0, wide: 40, tall: 19 };
  var SCREEN2 = { left: 6, top: 2, wide: 36, tall: 15 };
  var LAPTOP_HEIGHT = 26;
  var HOLLOW = 1.5;
  var seatOn = (flat) => mix(24, 37, flat);
  var softLaptop = (flat, dent, drop, page3) => {
    const most = Math.max(0, Math.min(1, flat));
    const seat = seatOn(flat) + drop;
    const wide = mix(20, 26, flat);
    const base = mix(23, 28, flat);
    const low = 48 - mix(5, 4, most) + drop;
    soft(24 - base, low, base * 2, 3, PALE);
    soft(24 - base, 48 + drop - mix(2, 1.5, most), base * 2, 4, GRAY);
    times(11, (i) => soft(24 + (i - 5) * (base - 3) / 5 - 1, low + 1, 2, 1, GRAY));
    const was = [4, 6, 42, 44];
    const is = [24 - wide, 26 - wide, 22 + wide, 24 + wide];
    const toX = (x) => through(x, was, is);
    const cuts = [wide - 1, 17, 15, 13, -13, -15, -17, 1 - wide].map((a) => through(24 - a, is, was));
    const riseAt = (x) => {
      const a = Math.abs(toX(x) - 24);
      return a < 13 ? 0 : a < 15 ? 0.3 : a < 17 ? 0.7 : 1;
    };
    const edge2 = mix(2, 1.5, most);
    const toY = (y, top) => through(y, [0, 2, 17, 19], [top, top + edge2, low - edge2, low]);
    bend(() => {
      r(LID.left, LID.top, LID.wide, LID.tall, GRAY);
      r(SCREEN2.left, SCREEN2.top, SCREEN2.wide, SCREEN2.tall, BLACK);
    }, cuts, toX, (y, x) => toY(y, seat - dent * riseAt(x) + (Math.abs(toX(x) - 24) > wide - 1 ? 1 : 0)));
    const give = dent * ease(flat, 0.05, 0.6);
    bend(page3, cuts, toX, (y, x) => toY(y, Math.max(seat, seatOn(0) + drop) - give * riseAt(x)));
  };
  var perched = (top, sit, air, look, ex, ey, arms, give) => {
    const { drop } = paint;
    paint.drop = drop + top - 48 - air;
    if (sit < 1) him({ look, ex, ey, left: arms, right: arms, squash: give });
    else {
      const down = Math.round(sit) + give;
      stub(8, 36 + down - arms);
      stub(35, 36 + down - arms, true);
      body(12, 28 + down, 20 - down);
      r(14, 47, 5, 2, HAND);
      r(29, 47, 5, 2, HAND);
      eyes(16 + ex, 32 + down + ey, look, 14);
    }
    paint.drop = drop;
  };
  var ROUND2 = 45;
  var LANDS3 = 10;
  var SPRINGS = [15, 21];
  var SLIDES = [23, 35];
  var RESTS = 36;
  var LAST_PRESS = SLIDES[0];
  var belt = (draw2, dx) => drawnBy(draw2).forEach(([x, y, w, h, color]) => {
    const left = Math.max(SCREEN2.left, x + half(dx));
    const right = Math.min(SCREEN2.left + SCREEN2.wide, x + half(dx) + w);
    if (right > left) put(left, y, right - left, h, color);
  });
  var batches = ({ n, p, isLast }, line) => {
    const [from, room] = [SCREEN2.left + 2, SCREEN2.wide - 4];
    const middle = SCREEN2.top + SCREEN2.tall / 2;
    const across = SCREEN2.wide + 4;
    const batch = (which, pressed) => () => times(4, (j) => drawnBy(() => line(which, j, from, room)).forEach(([x, y, w, h, color]) => put(x, mix(SCREEN2.top + 1 + j * 3.5 + y, middle, 0.92 * pressed), w, h, color)));
    if (p < LANDS3) return belt(batch(n, ease(p, 8.5, 10.5)), 0);
    const gone = isLast === true ? 0 : ease(p, ...SLIDES);
    const settled2 = ease(p, ...SPRINGS);
    const [long, thick] = [mix(room, 14, settled2), mix(6, 2, settled2)];
    belt(() => put(half(from + (room - long) / 2), middle - thick / 2, half(long), thick, CLAY), -across * gone);
    if (gone > 0) belt(batch(n + 1, 0), across * (1 - gone));
  };
  var compacting = (press, line, isCalled) => {
    if (paint.isCoarse) return shoving(press, isCalled);
    const { p, up, sat, isLast = false, isGlad = false, isLeaving = false } = press;
    const isOn = up >= 1 && !isLeaving;
    const u = (p - 1.5) / 7;
    const arc5 = isOn && u > 0 && u < 1 ? 22 * u * (1 - u) : 0;
    const air = Math.max(0, arc5 - 3);
    const free = Math.min(1, air / 2);
    const settling = isLeaving ? 0 : 0.12 * bump(up, 0.6, 1) + 0.1 * bump(sat, 0, 1);
    const [upFrom, upTo] = SPRINGS;
    const flat = settling + (ease(p, 7.5, 10.5) + 0.06 * bump(p, 10, 13)) * (1 - ease(p, upFrom, upTo)) - 0.06 * bump(p, upTo - 1.5, upTo + 4) - 0.04 * free;
    const drop = LAPTOP_HEIGHT * (1 - ease(up, 0, 1));
    if (up > 0) softLaptop(flat, mix(HOLLOW, 4, Math.max(0, Math.min(1, flat))) * (1 - free), drop, () => batches(press, line));
    const isBreath = isOn && !isLast && (isIn(p, 24, 27.5) || isIn(p, 31, 34.5));
    const isSmiling = isGlad && isLast && p > upFrom + 1;
    const [ex, ey] = isCalled ? [paint.toMinis, 0] : !isLeaving && !isOn ? [0, 3] : isLeaving || isLast ? [0, 0] : [isIn(p, 25, 30.5) ? -3 : 0, isIn(p, 18, RESTS) ? 2 : 0];
    const arms = arc5 > 2 || !isLeaving && isIn(up, 0.3, 1) ? 2 : 0;
    const give = isBreath || isOn && sat >= 1 && p < 1.5 && p > 0 ? 1 : 0;
    perched(Math.min(48, seatOn(flat) + drop), 3 * ease(sat, 0, 1) - Math.min(3, arc5), air, isSmiling ? "happy" : isOn && isIn(p, 7.5, upFrom + 1) ? "shut" : "open", ex, ey, arms, give);
  };
  var WOOD2 = "#8a5a3c";
  var [BOARD, HOME2] = [80, 12];
  var [WHOLE, KEYS2, STRIP, GAP] = [32, 4, 8, 2];
  var REACH2 = 32;
  var [ONCE, TWICE] = [[2, 3.5, 5, 8], [13, 15.1, 16.6, 21]];
  var [FIRST, BOUNCE, SECOND, ROW] = [16, 4, 8, 24];
  var ROW_GIVES = [18.6, 20.6];
  var [WALKS, COMES2] = [[23.5, 31], [30, 35.7]];
  var INKS3 = [[TERM_GREEN, GOLD], [BLUE, TERM_GREEN], [GOLD, BLUE]];
  var inksOf2 = (n) => INKS3[(n + INKS3.length) % INKS3.length] ?? INKS3[0];
  var stripsBefore = (n) => 1 + n % INKS3.length;
  var sideOf = (n) => BOARD - STRIP * stripsBefore(n);
  var standsAt = (n) => sideOf(n) - WHOLE + KEYS2 - REACH2;
  var toStep2 = (v) => STEP * Math.round(v / STEP);
  var late = () => Math.round(half(paint.drop) / STEP) % 2 === 0 ? 0 : STEP;
  var laptop = (right, wide, n) => {
    const [left, room, by] = [right - wide + KEYS2, wide - KEYS2 - 2 * STEP, late()];
    const [first, last] = inksOf2(n);
    r(left, 12, wide - KEYS2, 28 + by, GRAY);
    r(left + 2, 16, wide - KEYS2 - 4, 24 + by, BLACK);
    [[first, PAPER, 0.8], [TERM_GRAY, TERM_GRAY, 0.6], [last, TERM_GRAY, 1]].forEach(([word, rest, long], j) => {
      r(left + STEP, 16 + j * 8, Math.max(STEP, toStep2(long * room)), 4, rest);
      r(left + STEP, 16 + j * 8, STEP, 4, word);
    });
    r(left - KEYS2, 40 + by, wide, 4, PALE);
    r(left - KEYS2, 44 + by, wide, 4, GRAY);
  };
  var strip = (left, n, gap = GAP) => {
    const [x, wide, by] = [left + gap, STRIP - gap, late()];
    const [first, last] = inksOf2(n);
    r(x, 12, wide, 28 + by, GRAY);
    r(x, 16 + by, wide, 8, first);
    r(x, 32 + by, wide, 8, last);
    r(x, 40 + by, wide, 8, PALE);
  };
  var shoving = ({ n, p, up, sat, isLast = false, isGlad = false, isLeaving = false }, isCalled) => {
    const isLeaning = isIn(p, ONCE[1], ONCE[3]) || isIn(p, TWICE[1], TWICE[3]);
    const drawsBack = isIn(p, ONCE[0], ONCE[1]) || isIn(p, TWICE[0], TWICE[1]);
    const isNext = p >= WALKS[0];
    const now = isNext ? n + 1 : n;
    const shoved = toStep2(FIRST * ease(p, ONCE[1], ONCE[2]) - BOUNCE * ease(p, ONCE[3] - 0.3, ONCE[3] + 0.3) + SECOND * ease(p, TWICE[1], TWICE[2]));
    const further = stripsBefore(n) === INKS3.length ? toStep2(ROW * ease(p, ...ROW_GIVES)) : 0;
    const walked = Math.max(0, Math.min(1, (p - WALKS[0]) / (WALKS[1] - WALKS[0])));
    const at3 = mix(standsAt(n) + shoved + further - (drawsBack ? STEP : 0), standsAt(n + 1), walked);
    const x = toStep2(mix(at3, HOME2, at3 > HOME2 ? ease(1 - up, 0, 0.9) : ease(1 - up, 0.6, 1)));
    const { drop } = paint;
    if (up > 0) {
      paint.drop = drop + toStep2(36 * (1 - ease(up, standsAt(now) < HOME2 ? 0.4 : 0, 1)));
      r(BOARD, 12, 4, 36, WOOD2);
      const last = isNext ? 0 : sideOf(n) - STRIP + further;
      times(stripsBefore(now), (i) => BOARD - STRIP * (i + 1) > last && strip(BOARD - STRIP * (i + 1), now - stripsBefore(now) + i));
      if (isNext) {
        paint.drop += toStep2(36 * (1 - ease(p, ...COMES2)));
        laptop(sideOf(now), WHOLE, now);
      } else if (shoved < WHOLE - KEYS2 - STRIP) laptop(sideOf(n), WHOLE - shoved, n);
      else strip(last, n, isLeaning ? 0 : GAP);
      paint.drop = drop;
    }
    const isWaiting = !isLeaving && (up < 1 || isIn(p, ...COMES2));
    const isWalking = up < 1 ? x !== HOME2 : isIn(p, ...WALKS);
    const look = isGlad && isLast && p >= TWICE[3] ? "happy" : isLeaning && up === 1 ? "shut" : "open";
    const ex = look !== "open" || paint.isBlinking ? 0 : isCalled ? paint.toMinis : isWaiting ? 2 : isWalking ? isLeaving && x < HOME2 ? 3 : -3 : isLeaving ? 0 : 2;
    const isStriding = isWalking && x / STEP % 2 !== 0;
    him({
      dx: x - HOME2,
      look,
      ex,
      ey: isWaiting && !isCalled ? 2 : 0,
      slid: isStriding ? [-2, 2, -2, 2] : look === "shut" ? [-2, -2, -2, -2] : [0, 0, 0, 0]
    });
    if (up === 1 && sat > 0.5 && !isIn(p, WALKS[0], COMES2[1])) hand(x + REACH2 - STEP, 36);
  };

  // mod/hooks/mail.ts
  var isIn2 = (t, from, to) => t >= from && t < to;
  var mix2 = (from, to, p) => from + (to - from) * p;
  var during2 = (t, from, to, soft2) => ease(t, from, from + soft2) - ease(t, to - soft2, to);
  var isNodding = (t, from) => isIn2(t, from, from + 1.3) || isIn2(t, from + 2.6, from + 3.9);
  var WALL = "#33443c";
  var half2 = (n) => Math.round(n * 2) / 2;
  var picture2 = (x, y, rows, inks) => rows.forEach((row, j) => {
    for (const run of row.matchAll(/([^.])\1*/g)) put(half2(x) + run.index, half2(y) + j, run[0].length, 1, inks[run[1] ?? ""] ?? INK);
  });
  var LEVEL = ["........##", ".....####.", "..#######.", "########..", "..lllllll.", ".....llll.", "........ll"];
  var CLIMB = ["##........", ".####.....", ".l######..", "..l#######", "..ll####..", "..llll....", "...ll.....", "...ll.....", "....l....."];
  var DIVE = ["....#.....", "...##.....", "...##.....", "..####....", "..####ll..", "..##llllll", ".###llll..", ".####.....", "##........"];
  var plane = (x, y, shape, isMirrored = false) => {
    const rows = isMirrored ? shape.map((row) => [...row].reverse().join("")) : shape;
    rows.forEach((row, j) => {
      for (const run of row.matchAll(/[^.]+/g)) edge(half2(x) + run.index, half2(y) + j, run[0].length, 1);
    });
    picture2(x, y, rows, { "#": PAPER, l: LINE });
  };
  var SHEET = "#e6eae4";
  var COARSE_PLANE = ["......##", "########", "..llllll", "......ll"];
  var coarsePlane = (x, y, isMirrored) => COARSE_PLANE.forEach((row, j) => {
    for (const run of (isMirrored ? [...row].reverse().join("") : row).matchAll(/([^.])\1*/g)) put(x + run.index * 2, y + j * STEP, run[0].length * 2, STEP, run[1] === "l" ? LINE : SHEET);
  });
  var [WIDER, HIGHER] = [6, 9];
  var LETS_GO = 4;
  var landsAt = ({ flies }) => LETS_GO + flies;
  var BESIDE_IT = WIDTH - 13;
  var flying = (one, place, room, isOnRight = false) => {
    const { t, from, isDiving, fallen: fallen2 = 0 } = one;
    const { isCoarse } = paint;
    const his2 = room * HELPER_WIDTH + LEFT;
    const start = [isOnRight ? BESIDE_IT : his2 + from[0], isCoarse && isOnRight ? HIGHER + STEP : from[1]];
    const its = isOnRight ? WIDTH + place * HELPER_WIDTH : (room - 1 - place) * HELPER_WIDTH;
    const way = isOnRight ? 1 : -1;
    const end = isDiving ? [its + INSET + 12, 50] : isCoarse ? [its + INSET + 16 + (isOnRight ? 0 : WIDER), 12 + HIGHER] : [its + INSET + 19, 25];
    const down = HEIGHT * fallen2 ** 2;
    const grid = isOnRight ? 0 : room * HELPER_WIDTH;
    const fly = (x2, y2, shape) => isCoarse ? coarsePlane(grid + 4 * Math.round((x2 - (isOnRight ? 0 : WIDER) - grid) / 4), STEP * Math.round((y2 - HIGHER) / STEP), isOnRight) : plane(x2, y2, shape, isOnRight);
    if (t < LETS_GO) return fly(start[0] - way * ease(t, 2.6, 3.4), mix2(HEIGHT + (isCoarse ? HIGHER : 0), start[1], ease(t, 0, 2.6)) + down, LEVEL);
    if (t >= landsAt(one)) return isDiving ? void 0 : fly(end[0], end[1] + down, LEVEL);
    const far = way * (end[0] - start[0]);
    const bend2 = Math.min(far / 2, 26);
    const drop = isDiving ? 24 : bend2;
    const past = isCoarse && isOnRight && !isDiving ? 0.85 : 1;
    const spot = (p) => {
      const gone = Math.min(1, p / past) * far;
      const lift = (isCoarse ? 24 : 15) * ease(gone, 0, bend2) * (past < 1 ? 1 - ease(p, past, 1) : ease(far - gone, 0, drop));
      return [start[0] + way * (gone - (1 - ease(p, 0, 0.1))), start[1] + (end[1] - start[1]) * (far > 60 ? ease(gone, far - drop, far) : p) - lift];
    };
    const s = (t - LETS_GO) / one.flies;
    const [x, y] = spot(s);
    const slope = (spot(Math.min(1, s + 0.06))[1] - y) / (0.06 * far);
    fly(x, Math.max(isCoarse ? HIGHER : 0.5, y) + down, fallen2 > 0 || slope > 0.7 ? DIVE : slope < -0.7 ? CLIMB : LEVEL);
  };
  var READS = { page: 13, face: 14, nod: 6 };
  var PUTS_AWAY = 9.5;
  var isHolding = ({ how, t }) => how === "page" && isIn2(t, 0, 12);
  var attends = ({ how, t }) => ({
    ey: how !== "page" ? 0 : t < 1 ? -1 : isIn2(t, 2, 7) ? 1 : 0,
    isNodding: how === "page" ? isIn2(t, 7, 8.2) || isIn2(t, 9.4, 10.6) : isNodding(t, how === "face" ? 6 : 1)
  });
  var holdsAt = ({ t }) => 41 - 3 * ease(t, 0, 1) * (1 - ease(t, PUTS_AWAY, 12));
  var heldPage = ({ t }) => {
    const open = ease(t, 0, 2);
    const high = Math.round(4 + 7 * open);
    const x = half2(19 - 5 * open);
    const y = half2(27 + 2 * open + 18 * ease(t, PUTS_AWAY, 12));
    edge(x, y, 10, high);
    put(x, y, 10, high, PAPER);
    if (open > 0.6) times(3, (i) => put(x + 2, y + 2 + i * 2.5, i === 2 ? 4 : 6, 1, LINE));
  };
  var coarsePage = ({ t }) => {
    const [x, wide] = [17, 12];
    const [top, high] = t < 0.7 || paint.drop > 0 ? [16, 3] : t < 1.4 ? [16, 4] : [20, 5];
    const away = t < PUTS_AWAY ? 0 : STEP * (1 + 2 * Math.floor((t - PUTS_AWAY) / 0.7));
    within(x, 0, x + wide, HEIGHT - STEP, () => {
      r(x, top + away, wide, high * STEP, SHEET);
      [1, 3].filter((i) => i < high - 1).forEach((i) => r(x + 2, top + away + i * STEP, i === 1 ? 8 : 6, paint.isCoarsest ? STEP : 2, LINE));
    });
  };
  var coarseFace = (x, y, w, h, { t }) => {
    const reaches3 = (from, to) => y + STEP * Math.round(h / STEP * ease(t, from, to));
    within(x, reaches3(12, READS.face), x + w, reaches3(0, 1.5), () => {
      r(x, y, w, h, CLAY);
      [2, 8].forEach((q) => r(x + q, y + STEP, 2, 4, INK));
    });
  };
  var hisFace = (x, y, { t }) => {
    const top = y + Math.round(11 * ease(t, 12, READS.face));
    within(x, top, x + 14, y + Math.round(11 * ease(t, 0, 1.5)), () => {
      r(x, y, 14, 11, WALL);
      const slide = Math.round(12 * (1 - ease(t, 0.5, 2.5)));
      r(x + 2 + slide, y + 4, 10, 7, CLAY);
      r(x + 4 + slide, y + 6, 1, 2, INK);
      r(x + 9 + slide, y + 6, 1, 2, INK);
    });
  };
  var ARRIVES = 11.5;
  var TYPED = 9;
  var PUSHED = 10.5;
  var POPS = 17;
  var TAKEN = 15;
  var SENT = 16.5;
  var GOT = 21.5;
  var messageOf = ({ way }) => MESSAGE.turns.find(({ id }) => id === way);
  var opens = ({ isGetting }) => isGetting ? GOT : SENT;
  var GOES = 5;
  var GONE = 7.7;
  var TUCKS = 3.4;
  var TUCKED = 7;
  var THINKS = 55;
  var THOUGHT = 2;
  var placeAt = (place, isRight) => isRight ? { ...place, middle: place.middle + 8, side: [37, place.side[1]] } : place;
  var OUT_OF_SIGHT = HEIGHT;
  var REAL = { "#": PAPER, "-": LINE, l: CLAY };
  var SEEN = { "#": "#a3b8ad", "-": "#5d766a", l: HAND };
  var LETTERS = [
    ["#########", "#-#####-#", "##-lll-##", "###lll###", "#########", "---------"],
    ["###########", "#-#######-#", "##-#####-##", "###-lll-###", "####lll####", "###########", "-----------"],
    ["#############", "#-#########-#", "##-#######-##", "###-#####-###", "####-lll-####", "#####lll#####", "#############", "-------------"],
    ["###############", "#-###########-#", "##-#########-##", "###--#####--###", "#####-lll-#####", "######lll######", "######lll######", "###############", "---------------"]
  ];
  var NOTE = ["##########", "#------###", "##########", "#----##ll#", "#######ll#", "----------"];
  var letter = (x, y) => {
    edge(half2(x), half2(y), 15, 9);
    picture2(x, y, LETTERS[3], REAL);
  };
  var behind = ([x, y, w, h], draw2) => within(x, y, x + w, y + h, draw2);
  var letterAt = (cx, cy, near, [x, y, w, h]) => {
    const rows = LETTERS[near < 0.2 ? 0 : near < 0.5 ? 1 : near < 0.8 ? 2 : 3] ?? LETTERS[3];
    const [wide, high] = [rows[0]?.length ?? 0, rows.length];
    const [left, top] = [half2(cx - wide / 2), half2(cy - high / 2)];
    if (near >= 0.8) return letter(left, top);
    within(-LEFT, 0, x - 2, HEIGHT, () => {
      edge(left, top, wide, high);
      picture2(left, top, rows, REAL);
    });
    within(x - 2, 0, x + w, y + h, () => picture2(left, top, rows, SEEN));
  };
  var page = (x, y, wide, high) => {
    const [left, top, across, tall] = [half2(x), half2(y), Math.round(wide), Math.round(high)];
    edge(left, top, across, tall);
    put(left, top, across, tall, PAPER);
    put(left, top + tall - 1, across, 1, LINE);
    times(Math.floor((tall - 4) / 3), (i) => put(left + 2, top + 2 + i * 3, across - (i % 2 === 0 ? 6 : 8), 1, LINE));
    if (tall > 9) put(left + across - 6, top + tall - 5, 3, 3, CLAY);
  };
  var SMALL = { wide: 16, body: 11, high: 14 };
  var other = ([gx, gy, , gh], { x, down = 0, ex = 0, ey = 0, look = "open", step = -1, wave: wave3 = 0, busy = 0 }) => {
    const left = Math.round(gx + x);
    const top = Math.round(gy + gh - SMALL.high + down);
    [1, 4, 10, 13].forEach((q, i) => r(left + q, top + SMALL.body, 2, 3 - (step === i % 2 ? 1 : 0), CLAY));
    if (busy < 1) r(left - 3, top + 5, 3, 3, CLAY);
    if (busy < 2) r(left + SMALL.wide, top + 5 - wave3, 3, 3, CLAY);
    r(left, top, SMALL.wide, SMALL.body, CLAY);
    [3, 12].forEach((q) => {
      const at3 = left + q + ex;
      if (look === "open") return r(at3, top + 3 + ey, 1, 3, INK);
      if (look === "shut") return r(at3 - 1, top + 4, 3, 1, INK);
      r(at3 - 1, top + 4, 1, 1, INK);
      r(at3, top + 3, 1, 1, INK);
      r(at3 + 1, top + 4, 1, 1, INK);
    });
  };
  var stepping = (u, ...walks) => walks.some(([from, to]) => isIn2(u, from, to)) ? Math.floor(u / 1.2) % 2 : -1;
  var reads = ([gx, gy, , gh], x, down, open) => {
    const top = gy + gh - 7 + down;
    const left = Math.round(gx + x) + 3;
    const fold = Math.round(top + NOTE.length * (1 - open));
    within(gx, 0, WIDTH, fold, () => picture2(left, top, LETTERS[0], SEEN));
    within(gx, fold, WIDTH, HEIGHT, () => picture2(left, top, NOTE, SEEN));
    [1, 13].forEach((q) => r(gx + x + q, top + 1, 2, 2, HAND));
  };
  var middleOf = ([, , w]) => Math.round((w - SMALL.wide) / 2) + 1;
  var asideOf = ([, , w]) => w - SMALL.wide - 5;
  var heldBy = ([gx, gy, , gh], x, down) => [gx + x - 4, gy + gh - 7 + down];
  var ALONG = 12;
  var BACK = 1.2;
  var LOOKS_UP = 11;
  var following = (read, wide, lines) => {
    const page3 = ALONG * lines;
    const p = read % (5 * page3 + 2 * LOOKS_UP);
    const looks = (from) => during2(p, from, from + LOOKS_UP, BACK);
    const up = looks(2 * page3) + looks(5 * page3 + LOOKS_UP);
    const q = p < 2 * page3 ? p : Math.min(5 * page3, Math.max(2 * page3, p - LOOKS_UP));
    const line = Math.floor(q / ALONG) % lines;
    const back = ease(q % ALONG, ALONG - BACK, ALONG);
    return { along: Math.min(wide, Math.floor(q % ALONG / (ALONG - BACK) * (wide + 1))) * (1 - back), down: mix2(line, (line + 1) % lines, back), up };
  };
  var BLINKS = [16, 40, 43, 96, 122, 166];
  var isShut = (read) => BLINKS.some((at3) => isIn2(read % 187, at3, at3 + 2));
  var waiting = (read) => {
    const p = read % 187;
    return { ex: -1, ey: isIn2(p, 64, 78) || isIn2(p, 140, 150) ? 1 : 0, look: isShut(read) ? "shut" : "open", step: stepping(p, [108, 112.8]) };
  };
  var studying = (read, g) => {
    const { along: along3, down, up } = following(read, 2, 2);
    const stays = 1 - ease(g, 0, 1);
    return { ex: mix2(along3 - 1, -2, up) * stays, ey: down * (1 - up) * stays, look: g > 0 ? "happy" : isShut(read) ? "shut" : "open", busy: 2 };
  };
  var watching = (u, from, g) => ({
    // A smile is wider than an open eye, and there is just room for it this far to the side.
    ex: 2 * ease(u, from, from + 1) - ease(g, 0, 0.6) - ease(g, GOES, GONE),
    ey: 0,
    isAside: false,
    look: isIn2(g, 0.6, GONE) ? "happy" : void 0,
    lift: 0
  });
  var says = (g) => ({ ex: -1, look: "happy", wave: (3 + Math.sin(g * 1.8)) * during2(g, 0, GOES + 1, 1) });
  var hops = (g) => 2 * Math.sin(Math.min(1, g / 3) * Math.PI);
  var thoughtOf = (read, g, away) => ({
    t: Math.max(0, read - THINKS),
    size: Math.max(0, Math.min(1, (read - THINKS) / THOUGHT, 1 - g / THOUGHT, 1 - away / 0.4))
  });
  var towards = (rest, [x, y], p) => {
    const from = rest ?? [x, OUT_OF_SIGHT];
    return p <= 0 ? rest === void 0 ? OUT_OF_SIGHT : 0 : [mix2(from[0], x, p), mix2(from[1], y, p)];
  };
  var lowOf = (one) => typeof one === "number" ? one : OUT_OF_SIGHT;
  var goesAway = (away) => ({
    drops: OUT_OF_SIGHT * Math.min(1, away / 0.55) ** 2,
    leaves: ease(away, 0, 0.6),
    slackens: 1 - ease(away, 0, 0.45),
    returns: ease(away, 0.5, 1)
  });
  var letsGo = (one, away) => {
    const { drops, returns } = goesAway(away);
    if (away === 0) return one;
    if (typeof one === "number") return one * (1 - returns);
    return drops < OUT_OF_SIGHT ? [one[0], one[1] + drops] : OUT_OF_SIGHT * (1 - returns);
  };
  var rounded = (i, tall) => Math.sqrt(Math.max(0, 1 - ((i + 0.5) / (tall / 2) - 1) ** 2));
  var TALL = 17;
  var bulge = ([x], y, far) => times(TALL, (i) => {
    const e = Math.round(far * rounded(i, TALL));
    if (e < 1) return;
    r(x - 2 - e, y - TALL / 2 + i, 2, 1, GRAY);
    r(x - e, y - TALL / 2 + i, e, 1, WALL);
  });
  var GIVES2 = "#50685c";
  var SHINES = "#a9beb3";
  var pocket = ([x], y, far) => times(TALL, (i) => {
    const e = Math.round(far * rounded(i, TALL));
    if (e < 1) return;
    const top = y - TALL / 2 + i;
    r(x - 2, top, e + 1, 1, GIVES2);
    r(x - 1 + e, top, 2, 1, GRAY);
    if (i < TALL / 2 && e > 2) r(x - 2 + e, top, 1, 1, SHINES);
  });
  var wobble = (since) => since < 0 || since > 4.5 ? 0 : 4 * Math.abs(Math.cos(since * 1.5)) * (1 - since / 4.5);
  var popping = (u, from, g) => {
    const p = Math.max(0, Math.min(1, (u - from) / 3)) - 1;
    return 16 * (ease(g, GOES, GONE) - (2.4 * p ** 3 + 1.4 * p ** 2));
  };
  var pushesIn = ({ u, g, read, away }, { glass, side, hands }) => {
    const [gx, gy, gw, gh] = glass;
    const { drops, leaves, slackens } = goesAway(away);
    const push = ease(u, 6, PUSHED);
    const down = popping(u, 0.2, g) + 16 * leaves - hops(g);
    const x = asideOf(glass);
    const cy = side[1] + 4.5;
    const rises = (HEIGHT - side[1]) * (1 - ease(u, 3.2, 5.6));
    const cx = mix2(side[0], gx - 6, push) + 7.5;
    const holding = [Math.min(side[0] - 1, cx - 9.5), side[1] + 3 + rises];
    const right = u < 3.2 ? OUT_OF_SIGHT * ease(u, 1.4, 3.2) : u < PUSHED - 1 ? holding : towards(hands[1], holding, 1 - ease(u, PUSHED - 1, PUSHED + 1.5));
    return {
      ...watching(u, 5, g),
      thought: thoughtOf(read, g, away),
      low: [0, lowOf(letsGo(right, away))],
      screen: () => {
        r(gx, gy, gw, gh, WALL);
        other(glass, { x, down, ...u < TAKEN ? { ex: -1, look: isIn2(u, 2.6, 5.6) ? "happy" : "open", busy: u > PUSHED + 2 ? 1 : 0 } : studying(read, g) });
        if (u >= TAKEN) reads(glass, x, down, ease(u, TAKEN, SENT));
      },
      front: () => {
        if (isIn2(u, 3.2, PUSHED)) {
          pocket(glass, cy, Math.max(0, cx + 9.5 - gx) * ease(u, 5.5, 8) * slackens);
          letterAt(cx, cy + rises + drops, 1, glass);
        } else if (u >= PUSHED) {
          bulge(glass, cy, wobble(u - PUSHED) * slackens);
          const takes = ease(u, PUSHED + 0.5, PUSHED + 3);
          const brings = ease(u, PUSHED + 3, TAKEN);
          const [hx, hy] = heldBy(glass, x, down);
          if (u < TAKEN) behind(glass, () => letterAt(mix2(mix2(gx + 5, hx, takes), gx + x + 7.5, brings), mix2(cy, hy, takes) + 3 * brings + 30 * leaves, 0.75 * (1 - takes), glass));
        }
        holds(letsGo(right, away));
      }
    };
  };
  var holds = (one) => {
    if (typeof one !== "number") hand(one[0], one[1]);
  };
  var tucked = (g) => (HEIGHT + 4) * ease(g, TUCKS, TUCKED);
  var comesUp = (g) => OUT_OF_SIGHT * (1 - ease(g, TUCKED, TUCKED + 2));
  var comesThrough = ({ u, read, g, away }, { glass, side, hands }) => {
    const [gx, gy, gw, gh] = glass;
    const { drops, leaves, slackens } = goesAway(away);
    const down = popping(u, 6, g) + 16 * leaves - hops(g);
    const tries = 4 * during2(u, 11.6, 13, 0.7);
    const push = ease(u, 13, POPS);
    const x = mix2(asideOf(glass), 11, ease(u, 10.6, 11.8)) - 5 * push + (middleOf(glass) - 4) * ease(u, POPS + 0.5, POPS + 3);
    const cy = side[1] + 4.5;
    const [hx, hy] = heldBy(glass, x, down);
    const hop2 = ease(u, POPS, POPS + 1.8);
    const at3 = mix2(gx - 9, side[0], hop2);
    const { along: along3, down: line, up } = following(read, 2, 3);
    const y = side[1] - 3 * Math.sin(hop2 * Math.PI) + 2 * up + tucked(g);
    const right = g < TUCKED ? towards(hands[1], [at3 - 2, y + 3], ease(u, POPS - 2.5, POPS)) : comesUp(g);
    const starts = ease(u, POPS + 3, GOT) * (1 - ease(g, 0, 1));
    return {
      ex: (ease(u, 8.6, 9.4) + ease(u, 11.2, 12)) * (1 - ease(g, GOES, GONE)) - (2 - along3) * (1 - up) * starts,
      ey: line * (1 - up) * starts,
      isAside: false,
      look: isIn2(u, 9.4, 11.2) ? "happy" : void 0,
      lift: 0,
      thought: thoughtOf(read, g, away),
      low: [0, lowOf(letsGo(right, away))],
      screen: () => {
        r(gx, gy, gw, gh, WALL);
        other(glass, {
          x,
          down,
          ...u < GOT ? { ex: -1, look: isIn2(u, 8.8, 10.8) ? "happy" : "open", step: stepping(u, [10.6, 11.8], [13.5, 16.5], [POPS + 0.5, POPS + 3]) } : g === 0 ? waiting(read) : says(g)
        });
      },
      front: () => {
        if (u < POPS) {
          const cx = hx - tries * 0.5 - 7 * push;
          const mid = mix2(hy, cy, ease(u, 10.8, 12));
          const near = 0.75 * push;
          const from = cx - (near < 0.2 ? 4.5 : near < 0.5 ? 5.5 : 6.5);
          bulge(glass, cy, Math.max(tries * 0.7, push > 0 ? gx - from + 2 : 0) * slackens);
          within(gx - 40, gy, gx + gw, gy + gh, () => letterAt(cx + (push > 0 ? 24 * leaves : 0), mid + 24 * leaves, near, [gx - 40, gy, gw + 40, gh]));
          behind(glass, () => r(cx + 3 * near + 3, mid + 24 * leaves, 3, 2, HAND));
        } else {
          bulge(glass, cy, wobble(u - POPS) * 1.5 * slackens);
          const open = ease(u, POPS + 2, POPS + 4);
          if (open === 0) letter(at3, y + drops);
          else if (g < TUCKED) page(at3, y - 3 * open + drops, 15, 9 + 6 * open);
        }
        holds(letsGo(right, away));
      }
    };
  };
  var lapOf = ({ middle, eyes: high }) => [middle - 8, high + 5];
  var reach2 = ([gx, , gw], x, at3, y) => within(-LEFT, 0, gx + gw, HEIGHT, () => {
    r(at3, y, Math.max(0, gx + x - at3), 3, CLAY);
    r(at3, y, 3, 3, HAND);
  });
  var frontOf = ({ glass, pass }) => Math.max(2, pass[0] + 17 - glass[0]);
  var walking2 = (glass, u, from, g) => mix2(glass[2] + (g === 0 ? 10 : 4), middleOf(glass), ease(u, from, from + 3.4) - ease(g, GOES, GONE + 0.5));
  var isTaken = ({ u, read, g, away }, place) => {
    const { glass, pass, hands } = place;
    const [gx, gy, gw, gh] = glass;
    const { drops, leaves } = goesAway(away);
    const near = ease(u, 5.6, 8) - ease(u, PUSHED + 0.5, PUSHED + 4);
    const x = walking2(glass, u, 0, g) + (frontOf(place) - middleOf(glass)) * near + (gw + 12) * leaves;
    const isReaching = isIn2(u, 7.4, PUSHED + 2.6);
    const [lx, ly] = lapOf(place);
    const offer = ease(u, 5.5, 8);
    const at3 = mix2(lx, pass[0], offer);
    const y = mix2(ly, pass[1], offer) + (HEIGHT - ly) * (1 - ease(u, 3.4, 5.4));
    const stub2 = Math.min(gy + gh - 6, pass[1] + 1);
    const fetches = OUT_OF_SIGHT * ease(u, 1.6, 3.4);
    const left = u < 3.4 ? fetches : towards(hands[0], [at3 - 2, y + 3], 1 - ease(u, PUSHED, PUSHED + 2.5));
    const right = u < 3.4 ? fetches : towards(hands[1], [Math.min(at3, lx + 2) + 13, y + 3], 1 - ease(u, 6, 8.4));
    const both = (ease(u, 0, 3.4) - ease(u, PUSHED + 1, PUSHED + 4)) * (1 - goesAway(away).returns);
    return {
      ...watching(u, 5.4, g),
      ey: isIn2(u, 3.6, 5.4) ? 1 : 0,
      thought: thoughtOf(read, g, away),
      low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
      both,
      screen: () => {
        r(gx, gy, gw, gh, WALL);
        other(glass, {
          x,
          down: -hops(g),
          ...u < TAKEN ? { ex: away === 0 ? -1 : 0, look: isIn2(u, 3.4, 5.6) ? "happy" : "open", busy: isReaching || u > PUSHED + 2 ? 1 : 0 } : studying(read, g),
          step: away > 0 ? Math.floor(away * 6) % 2 : g > 0 ? stepping(g, [GOES, GONE]) : stepping(u, [0, 3.2], [5.6, 8], [PUSHED + 0.5, PUSHED + 4])
        });
        if (u >= TAKEN) reads(glass, x, -hops(g), ease(u, TAKEN, SENT));
      },
      front: () => {
        if (isIn2(u, 3.4, PUSHED)) letter(at3, y + drops);
        if (isIn2(u, 7.4, PUSHED)) reach2(glass, x, mix2(gx + x - 3, pass[0] + 13, ease(u, 7.4, 9) * (1 - leaves)), stub2);
        if (isIn2(u, PUSHED, TAKEN)) {
          const back = ease(u, PUSHED, PUSHED + 3);
          const [hx, hy] = heldBy(glass, x, 0);
          const brings = ease(u, PUSHED + 3, TAKEN);
          const cx = mix2(mix2(pass[0] + 7.5, hx, Math.max(back, leaves)), gx + x + 7.5, brings);
          letterAt(cx, mix2(pass[1] + 4.5, hy, back) + 3 * brings, 1 - Math.max(back, leaves), glass);
          if (isReaching) reach2(glass, x, Math.min(cx + mix2(5.5, 2.5, back), gx + x - 3), mix2(stub2, gy + gh - 9, back));
        }
        holds(letsGo(left, away));
        holds(letsGo(right, away));
      }
    };
  };
  var leansOut = ({ u, read, g, away }, place) => {
    const { glass, pass, hands } = place;
    const [gx, gy, gw, gh] = glass;
    const { drops, leaves } = goesAway(away);
    const near = ease(u, 11, 13.6) - ease(u, POPS + 1.5, POPS + 4);
    const x = walking2(glass, u, 5.4, g) + (frontOf(place) - middleOf(glass)) * near + (gw + 12) * leaves;
    const out = ease(u, 12.6, 15.8);
    const isReaching = isIn2(u, 12.6, POPS + 2);
    const [lx, ly] = lapOf(place);
    const open = ease(u, POPS + 2.5, POPS + 4.5);
    const at3 = mix2(pass[0], lx, ease(u, POPS + 0.4, POPS + 2)) - open;
    const { along: along3, down: line, up } = following(read, 3, 2);
    const y = mix2(pass[1], ly, ease(u, POPS, POPS + 1)) + up + tucked(g);
    const wide = 15 + 2 * open;
    const takes = ease(u, POPS - 2.5, POPS);
    const [left, right] = g >= TUCKED ? [comesUp(g), comesUp(g)] : [towards(hands[0], [at3 - 2, y + 2], takes), towards(hands[1], [at3 + wide - 2, y + 2], takes)];
    const both = (ease(u, POPS - 4, POPS - 0.6) - ease(g, TUCKED, TUCKED + 3)) * (1 - goesAway(away).returns);
    const stub2 = Math.min(gy + gh - 6, pass[1] + 1);
    const starts = ease(u, POPS + 0.5, POPS + 1.5) * (1 - up) * (1 - ease(g, 0, 1));
    return {
      ex: mix2((ease(u, 8, 9) + ease(u, 11.2, 12)) * (1 - ease(g, GOES, GONE)), along3 - 2, starts),
      ey: line * starts,
      isAside: false,
      look: isIn2(u, 9.4, 11.2) ? "happy" : void 0,
      lift: 0,
      thought: thoughtOf(read, g, away),
      low: [lowOf(letsGo(left, away)), lowOf(letsGo(right, away))],
      both,
      screen: () => {
        r(gx, gy, gw, gh, WALL);
        other(glass, {
          x,
          down: -hops(g),
          ...u < GOT ? { ex: away > 0 ? 0 : -1, look: isIn2(u, 8.8, 11) ? "happy" : "open", busy: isReaching ? 1 : 0, step: stepping(u, [5.4, 8.6], [11, 13.6], [POPS + 1.5, POPS + 4]) } : g === 0 ? waiting(read) : { ...says(g), step: stepping(g, [GOES, GONE]) },
          ...away > 0 && { step: Math.floor(away * 6) % 2 }
        });
      },
      front: () => {
        const [hx, hy] = heldBy(glass, x, 0);
        if (u < POPS) {
          const cx = mix2(hx, pass[0] + 7.5, out * (1 - leaves));
          letterAt(cx, mix2(hy, pass[1] + 4.5, out), out * (1 - leaves), glass);
          if (isReaching) reach2(glass, x, Math.min(gx + x - 3, cx + mix2(3.5, 5.5, out)), mix2(gy + gh - 9, stub2, out));
          else behind(glass, () => r(cx + 3, hy, 3, 2, HAND));
        } else {
          const back = Math.max(ease(u, POPS, POPS + 2), leaves);
          if (isReaching) reach2(glass, x, mix2(pass[0] + 13, gx + x - 3, back), mix2(stub2, gy + gh - 9, back));
          if (open === 0) letter(at3, y + drops);
          else if (g < TUCKED) page(at3, y + drops, wide, 9 + 2 * open);
        }
        holds(letsGo(left, away));
        holds(letsGo(right, away));
      }
    };
  };
  var portrait = (x, floor, { color, worn: worn2 }, isShut2) => {
    if (worn2?.character !== void 0) return pictured(() => worn2.character?.(x - 7, floor));
    r(x - 6, floor - 8, 12, 8, CLAY);
    pictured(() => worn2 === void 0 ? ownHat(x - 6, floor - 8, color) : worn2.body(x - 6, floor - 8, floor));
    worn2?.face(x - 4, floor - 6);
    [x - 4, x + 3].forEach((q) => r(q, floor - (isShut2 ? 5 : 6), 1, isShut2 ? 1 : 2, INK));
  };
  var calls = ({ to = 0, was, isSeen }, u, away, { glass }, known3) => {
    const { leaves } = goesAway(away);
    return {
      ex: 0,
      ey: 0,
      isAside: isSeen === true && u > TYPED + 1 && away === 0,
      lift: 0,
      low: [0, 0],
      screen: () => {
        const [x, y, w, h] = glass;
        r(x, y, w, h, WALL);
        const comes = was === void 0 ? ease(u, 0, 2) : ease(u, 1, 2.5);
        if (was !== void 0 && comes === 0) portrait(x + 9, y + h - 1 + 14 * ease(u, 0, 1), known3(was), false);
        else portrait(x + 9, y + h - 1 + 14 * Math.max(1 - comes, leaves), known3(to), isSeen !== true && isNodding(u, ARRIVES - 0.5));
        const go = Math.max(ease(u, TYPED, ARRIVES), leaves);
        const left = x + 13 - go * 13;
        const wide = Math.round((w - 15) * (1 - go) * comes);
        if (wide < 2) return;
        r(left + 1, y + 2, wide, 8, PAPER);
        r(left + 1, y + 10, 2, 2, PAPER);
        r(left + 3, y + 4, Math.min(wide - 4, u * 2), 2, CLAY);
        r(left + 3, y + 7, Math.min(wide - 7, Math.max(0, u - 5) * 2.4), 1, LINE);
      }
    };
  };
  var throws = (_, t, away) => ({ ex: 0, ey: 0, isAside: isIn2(t, 1, 9) && away === 0, lift: 5 * during2(t, 0.5, 7, 2.5) * (1 - ease(away, 0, 1)), low: [0, 0] });
  var MESSAGE = {
    id: "message",
    title: "Messaging a subagent",
    when: "When Claude writes to one of its own agents",
    turns: [
      { id: "plane", name: "A paper plane", flies: true, still: 7, lasts: 9, next: 7, holds: 0, pose: throws },
      { id: "call", name: "A call", still: 12, lasts: 15, next: 12.5, holds: 8, pose: calls }
    ]
  };
  var LETTER = {
    id: "letter",
    title: "Letters between sessions",
    when: "When Claude writes to another session, or hears from one",
    turns: [
      { id: "jelly", name: "Pushed through the screen", still: 9, holds: 5.6, gives: pushesIn, gets: comesThrough },
      { id: "walk", name: "Handed over", still: 9.5, holds: 5.4, gives: isTaken, gets: leansOut }
    ]
  };
  var VISITOR = [".cccccc.", ".ckcckc.", "cccccccc"];
  var WAVING = [".cccccc.", ".ckcckcc", "ccccccc."];
  var HAS_PAGE = "ccwwwwcc";
  var [LEGS, GOES_ON, PAGE_ENDS] = ["..c..c..", ".cccccc.", "..wllw.."];
  var ENVELOPE = ["wllllw", "wwrrww"];
  var OPENED = ["wwwwww", "wllllw", "wwwwww", "wlllww"];
  var INKS4 = { c: CLAY, k: INK, w: PAPER, l: LINE, r: RED };
  var steps = (n) => STEP * Math.round(n / STEP);
  var whole2 = (n) => 2 * STEP * Math.round(n / (2 * STEP));
  var handsOver = ({ u, read, g, away }, { glass, side, eyes: face }, isGetting) => {
    const [gx, gy, gw, gh] = glass;
    const { drops, leaves } = goesAway(away);
    const down = steps(popping(u, isGetting ? 6 : 0.2, g) + 16 * leaves);
    const x = STEP * Math.floor((gx + gw - 16) / STEP);
    const top = whole2(gy + gh - 14) + down;
    const [near, high] = [STEP * Math.floor((gx - 14) / STEP), whole2(Math.max(side[1], face - 1))];
    const [far, low] = [x - 12, top + 2 * STEP];
    const p = isGetting ? 1 - ease(u, 12, POPS) : ease(u, 6.5, PUSHED);
    const rises = isGetting ? 0 : (HEIGHT - high) * (1 - ease(u, 2.5, 5));
    const isOpen = isGetting && u >= POPS + 2;
    const fetches = isGetting ? g < TUCKED ? OUT_OF_SIGHT * ease(u, POPS - 2.5, POPS) : comesUp(g) : OUT_OF_SIGHT * (ease(u, 1.4, 3.2) - ease(u, PUSHED, PUSHED + 1.5));
    return {
      ...watching(u, 5, g),
      // What he was given is right beside his face, so he looks straight ahead over it, and smiles once it is gone.
      ...isGetting && { ex: 2 * during2(u, 8.6, 13.5, 1), look: isIn2(g, TUCKS + 2, GONE) ? "happy" : void 0 },
      thought: thoughtOf(read, g, away),
      low: [0, lowOf(letsGo(fetches, away))],
      screen: () => {
        r(gx, gy, gw, gh, WALL);
        const hasPage = !isGetting && u >= TAKEN && g === 0;
        const upper = g > 0 && g < GOES + 1 && Math.floor(g * 0.8) % 2 === 0 ? WAVING : VISITOR;
        const hasLegs = (gy + gh) % (2 * STEP) === 0;
        const seen = [upper[0], upper[1], hasPage ? HAS_PAGE : upper[2], !hasLegs ? GOES_ON : hasPage ? PAGE_ENDS : LEGS];
        dotted(x, top, g === 0 && read > 0 && isShut(read) ? seen.map((row) => row.replaceAll("k", "c")) : seen, INKS4);
      },
      front: () => {
        if (!isGetting && (u < 2.5 || u >= TAKEN)) return;
        const [at3, y] = [mix2(near, far, p), whole2(mix2(high, low, p) + rises + drops + tucked(g) * (isGetting ? 1 : 0))];
        const draw2 = () => dotted(STEP * Math.round(at3 / STEP), y, isOpen ? OPENED : ENVELOPE, INKS4);
        if (p === 1) return behind(glass, draw2);
        draw2();
        if (p < 0.3) r(near - STEP, y + STEP, STEP, STEP, HAND);
      }
    };
  };
  var stage = (show, at3, isRight, known3) => {
    const { way, isGetting, t, away = 0 } = show;
    const place = placeAt(at3, isRight);
    const message = messageOf(show);
    if (message !== void 0) return message.pose(show, t, away, place, known3);
    if (paint.isCoarse) return handsOver({ u: Math.min(t, opens(show)), read: show.line ?? 0, g: Math.max(0, t - opens(show)), away }, place, isGetting);
    const { gives, gets } = LETTER.turns.find(({ id }) => id === way) ?? { gives: pushesIn, gets: comesThrough };
    return (isGetting ? gets : gives)({ u: Math.min(t, opens(show)), read: show.line ?? 0, g: Math.max(0, t - opens(show)), away }, place);
  };

  // mod/hooks/nap.ts
  var mix3 = (from, to, p) => from + (to - from) * p;
  var at = (from, to, p) => Math.round(mix3(from, to, p));
  var bump2 = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
  var REPEATS = 3;
  var WAITS = 5;
  var TURNS = 3.5;
  var [REPEATS_THERE, TURNS_THERE] = [1, 5];
  var typedAt = (t, most, isInTerminal) => {
    if (t < WAITS) return { letters: t < 0 ? 0 : 1, turned: 1 };
    const [repeats, turns] = isInTerminal ? [REPEATS_THERE, TURNS_THERE] : [REPEATS, TURNS];
    const fills = most / repeats;
    const p = (t - WAITS) % (fills + turns);
    return p < fills ? { letters: Math.min(most, 1 + Math.floor(p * repeats + 1e-3)), turned: 1 } : { letters: 0, turned: (p - fills) / turns };
  };
  var BEFORE_KEY = -25;
  var STILL_PAGE = 8;
  var PITCH = 5;
  var roomOn = (w, h, isInTerminal) => isInTerminal ? [Math.floor(w / ACROSS2) - 2, Math.floor(h / DOWN)] : [Math.floor((w - 2) / PITCH), Math.floor((h - 2) / PITCH)];
  var letters = (x, y, across, many) => {
    const lines = Math.ceil(many / across);
    const inLine = (j) => Math.min(across, many - j * across);
    const deep = (i) => Math.ceil((many - i) / across) * PITCH - 1;
    times(Math.min(across, many), (i) => put(x + i * PITCH + 1, y, 1, deep(i), INK));
    times(lines, (j) => {
      const top = y + j * PITCH;
      put(x, top - (j === 0 ? -1 : 2), across * PITCH - 1, j === 0 ? 1 : 4, PAPER);
      if (j > 0) put(x, top - 2, inLine(j - 1) * PITCH - 1, 1, INK);
      put(x, top, inLine(j) * PITCH - 1, 1, INK);
      if (j === lines - 1) put(x, top + 3, inLine(j) * PITCH - 1, 1, INK);
    });
    times(Math.min(across, many) - 1, (i) => put(x + i * PITCH + 4, y, 1, deep(i + 1), PAPER));
    times(many, (i) => put(x + i % across * PITCH + 2, y + Math.floor(i / across) * PITCH + 1, 1, 1, INK));
  };
  var realLetters = (x, y, across, down, { letters: typed, turned }, isWaiting) => {
    const [left, top] = [(Math.ceil(x / ACROSS2) + 1) * ACROSS2, Math.ceil(y / DOWN) * DOWN];
    const type = (i, row, sign2) => put(left + i % across * ACROSS2, top + row * DOWN, ACROSS2, DOWN, signed(INK, sign2));
    const gone = turned < 1 ? Math.floor(turned * (down + 1)) : 0;
    times(turned < 1 ? across * down : typed, (i) => {
      const row = Math.floor(i / across) - gone;
      if (row >= 0) type(i, row, "z");
    });
    if (turned === 1 && typed < across * down && !isWaiting) type(typed, Math.floor(typed / across), "│");
  };
  var zeds = (x, y, w, h, t) => {
    const [across, down] = roomOn(w, h, paint.isCoarse);
    const most = across * down;
    const page3 = typedAt(t, most, paint.isCoarse);
    const { letters: typed, turned } = page3;
    const isWaiting = t < 0 && Math.floor((t - BEFORE_KEY) / 5) % 2 === 1;
    r(x, y, w, h, PAPER);
    if (paint.isCoarse) return realLetters(x, y, across, down, page3, isWaiting);
    const gone = Math.round((h + 2) * ease(turned, 0, 1));
    within(x, y, x + w, y + h, () => {
      if (turned < 1) {
        within(x, 0, x + w, y + h - gone, () => letters(x + 2, y + 2 - gone, across, most));
        r(x, y + h - gone, w, 2, PALE);
      }
      const top = turned < 1 ? y + h + 2 - gone : y;
      if (typed > 0) letters(x + 2, top + 2, across, typed);
      if (typed < most && !isWaiting) r(x + 2 + typed % across * PITCH, top + 2 + Math.floor(typed / across) * PITCH, 1, 4, INK);
    });
  };
  var [NODS2, JERKS, IS_AWAKE, BREATHES, DROPS, HITS, SETTLES] = [6, 12, 13.6, 20, 21.4, 24.2, 26.3];
  var LIES = 28;
  var BREATH = 34;
  var STILL_ASLEEP = LIES + BREATH;
  var [LIFTS, IS_UP, DROPS_KEY, LOOKS2, LOOKED] = [QUIET + 1, QUIET + 9, QUIET + 14, QUIET + 18, QUIET + 32];
  var CLEARS = QUIET + 26;
  var WAKES = QUIET + 34;
  var WAKES_ON_BOX = QUIET + 20;
  var LOOKS_AGAIN = QUIET + 18;
  var downAt = (t) => {
    const nod = paint.isCoarse ? 0.5 : 0.22;
    if (t < NODS2) return 0;
    if (t < JERKS) return nod * ease(t, NODS2, JERKS);
    if (t < IS_AWAKE) return nod * (1 - ease(t, JERKS, IS_AWAKE));
    if (t < DROPS) return -0.06 * bump2(t, BREATHES, DROPS);
    if (t < HITS) return ((t - DROPS) / (HITS - DROPS)) ** 2;
    return 1 + 0.12 * bump2(t, HITS, SETTLES);
  };
  var isShutAt2 = (t) => isIn(t, 9, JERKS) || t >= DROPS;
  var stillDown = ({ rung = 0, leaving = 0 }) => (1 - ease(rung, LIFTS, IS_UP)) * (1 - ease(leaving, 0, 1));
  var HEAD = 11;
  var COLLAR5 = 10;
  var lies = (x, ground, w) => [x, ground - HEAD, w, HEAD];
  var FLOPS = 0.7;
  var leftArm = (p, [x], up, down) => stub(x - at(4, 5, p), at(up, down, Math.max(0, p)));
  var rightArm = (p, [x, , w], up, down) => stub(x + w - at(1, 0, p), at(up, down, Math.max(0, p)), true);
  var reaches = (p, [x, , w], up, down, far, high) => {
    const y = at(up, down, p);
    stub(x + w - 1, y, true);
    if (Math.round(2 * p) > 0) stub(x + w - 1 + Math.round(2 * p), y, true);
    if (p < FLOPS) hand(x + w + at(far, 5, p), at(high, down, p));
    else r(x + w + at(far, 5, p), y, 4, 3, HAND);
  };
  var legsTo = ([x, y, , h], ground) => {
    const long = ground - y - h + 1;
    if (long > 1) [2, 6, 16, 20].forEach((q) => r(x + q, y + h - 1, 2, long, CLAY));
  };
  var ON_LAPTOP = {
    up: [12, 27, 24, 17],
    down: lies(17, 44, 27),
    face: [7, 12],
    line: 41,
    clock: -12,
    drops: 30,
    floor: 48,
    side: 3,
    lean: 2,
    behind: (p, box) => {
      legsTo(box, 48);
      leftArm(p, box, 35, 41);
      reaches(p, box, 35, 38, 3, 35);
    }
  };
  var onGiant = (isRight) => ({
    up: [isRight ? 14 : 6, 20, 24, 16],
    down: lies(isRight ? 11 : 5, 40, 27),
    face: [7, 12],
    line: 40,
    clock: 58,
    drops: 2,
    behind: (p, box) => {
      legsTo(box, 40);
      leftArm(p, box, 28, 36);
      rightArm(p, box, 28, 36);
    }
  });
  var ON_BIG = {
    up: [12, 23, 24, 20],
    down: lies(14, 42, 28),
    face: [7, 12],
    line: 42,
    clock: 58,
    drops: 3,
    perch: 40,
    behind: (p, box) => {
      if (p >= FLOPS) return;
      leftArm(p, box, 32, 39);
      rightArm(p, box, 32, 39);
    },
    over: (p, [x, , w]) => {
      if (p < FLOPS) return [x - 4, x + w].forEach((q) => hand(q, at(36, 39, p)));
      within(0, 0, 60, 43, () => [0, 2].forEach((q) => {
        stub(x - 5 + q, 40);
        stub(x + w - 2 + q, 40, true);
      }));
    }
  };
  var BIG_IN_TERMINAL = {
    up: [12, 23, 24, 20],
    down: [12, 32, 24, 12],
    face: [7, 12, 5],
    line: 42,
    clock: 58,
    drops: 3,
    behind: (p) => {
      if (p >= FLOPS) return;
      stub(8, 32);
      stub(35, 32, true);
    },
    over: (p) => [8, 36].forEach((x) => hand(x, p < FLOPS ? 36 : 40))
  };
  var onBig = () => paint.isCoarse ? BIG_IN_TERMINAL : ON_BIG;
  var ON_SMALL = {
    up: [10, 28, 24, 18],
    down: lies(17, 47, 27),
    face: [7, 12],
    line: 44,
    clock: 58,
    drops: 11,
    floor: 48,
    side: 3,
    lean: 2,
    behind: (p, box) => {
      ;
      [2, 17].forEach((q) => r(box[0] + q - 4 * Math.max(0, p), 46, 5, 2, HAND));
      leftArm(p, box, 36, 44);
      reaches(p, box, 36, 41, 2, 37);
    }
  };
  var LID2 = 32;
  var BESIDE = [2, 41];
  var OVER_LID = {
    up: [10, 20, 24, 14],
    down: lies(11, 35, 27),
    face: [5, 12],
    line: 30,
    clock: 54,
    drops: 1,
    floor: LID2,
    lid: LID2,
    behind: (p) => {
      const gone = 6 * Math.max(0, Math.min(1, (p - 0.25) / (FLOPS - 0.25)));
      hand(2 + gone, 41);
      hand(38 - gone, 41);
    },
    over: (p, [x, , w]) => {
      if (p <= 0.25) {
        dressed.hold?.(...BESIDE);
        hand(...BESIDE);
      }
      if (p < FLOPS) return;
      const long = Math.round(6 * Math.min(1, p));
      [x + 1, x + w - 6].forEach((q, i) => {
        r(q, LID2, 5, long, CLAY);
        within(q, LID2, q + 5, LID2 + long, () => dressed.hang?.(q, LID2, i === 1));
      });
    }
  };
  var BOX2 = {
    up: [12, 28, 24, 16],
    down: lies(11, 48, 27),
    face: [4, 14],
    line: 48,
    clock: 58,
    drops: 5,
    behind: (p, box) => {
      legsTo(box, 48);
      leftArm(p, box, 36, 44);
      rightArm(p, box, 36, 44);
    }
  };
  var lying = ([x, y, w, h], lean, p) => {
    const [all2, down] = [h - COLLAR5, Math.max(0, Math.min(1, p))];
    Object.assign(paint, { wider: w - 24, sunk: [y + h - Math.max(1, Math.round(all2 + (1 - all2) * down)), down] });
    if (lean > 0) {
      r(x + lean, y, w - lean, 2, CLAY);
      r(x + lean / 2, y + 2, w - lean / 2, 3, CLAY);
      r(x, y + 5, w, h - 5, CLAY);
    } else r(x, y, w, h, CLAY);
    paint.head = [x, y];
    dressed.body?.(x, y, h);
    paint.sunk = void 0;
  };
  var stuckKey = (x, y, rung, floor) => {
    const u = Math.max(0, rung - DROPS_KEY);
    if (rung < LIFTS + 2 || paint.isCoarse) return;
    within(0, 0, 60, floor, () => {
      r(x, y + 1.6 * u * u, 4, 3, PALE);
      r(x + 1, y + 1 + 1.6 * u * u, 2, 1, GRAY);
    });
  };
  var sleeps = ({ up, down, face: [across, gap, asleep = gap === 12 ? 7 : across + 1], line, floor = line, side = 0, lean = 0, lid, perch, drops, behind: behind2, over }, around2, moment, hasKey) => {
    const { t, rung, leaving = 0 } = moment;
    const isWaking = rung !== void 0;
    const p = downAt(t) * stillDown(moment);
    const letGo = Math.min((t - DROPS) / FALLS, (p - 0.15) / 0.5);
    paint.isLetGo = letGo > 0;
    const q = Math.max(0, downAt(t - 0.7) * stillDown({ ...moment, rung: Math.max(0, (rung ?? 0) - 0.7) }));
    const breath = t > LIES && !isWaking && leaving === 0 ? Math.round((1 - Math.cos((t - LIES) / BREATH * Math.PI * 2)) / 2) : 0;
    const [x, y, w, h] = [0, 1, 2, 3].map((i) => at(up[i] ?? 0, down[i] ?? 0, p));
    const top = paint.isCoarse ? settled(x, y)[1] : y - breath;
    const him3 = (from2, to2) => within(from2, -HEIGHT, to2, lid ?? HEIGHT, () => lying([x, top, w, h + y - top], p > FLOPS ? lean : 0, p));
    him3(Math.max(x + w, around2.edge), 2 * WIDTH);
    around2.behind();
    behind2(p, [x, y, w, h]);
    Object.assign(paint, { lid: p >= FLOPS ? perch ?? lid : lid, isAside: lid !== void 0 });
    him3(-WIDTH, around2.edge);
    Object.assign(paint, { lid: void 0, isAside: false });
    Object.assign(paint, { head: [x, paint.isCoarse ? top : y], moved: [0, 0] });
    const isAwake = (rung ?? 0) >= IS_UP - 2;
    const look = leaving > 0.6 ? "open" : isAwake ? isIn(rung ?? 0, LOOKS2 + 5, LOOKS2 + 7) ? "shut" : "open" : isShutAt2(t) ? "shut" : "open";
    const rests = Math.max(down[1] + 1, line - Math.max(5, dressed.beard ?? 0));
    const [from, to] = [up[1] + 4, hasKey && paint.isCoarse ? Math.min(36, rests) : rests];
    const high = Math.max(paint.isCoarse ? top + STEP : 0, at(from, to, q));
    const slips = paint.isCoarse && look === "shut" && !isAwake ? 1 : q;
    const eye = x + Math.floor((w - 24) / 2) + at(across, asleep, slips) + Math.round(side * q) + (hasKey && isIn(rung ?? 0, LOOKS2, LOOKED) ? 2 : 0);
    eyes(eye, high, look, gap);
    if (hasKey && isWaking && leaving === 0) stuckKey(eye + gap - 3, high + 5, rung, floor);
    paint.wider = 0;
    around2.front();
    over?.(p, [x, y, w, h]);
    if (letGo > 0) dressed.falls?.(Math.min(1, letGo), drops, lid === void 0 ? void 0 : [BESIDE[0] + 2, BESIDE[1]]);
  };
  var napping = (bed, desk, glass, screen, moment, shown) => {
    const behind2 = () => {
      desk.behind(screen);
      if (shown !== void 0) clock(shown, paint.isCoarse ? void 0 : bed.clock);
    };
    sleeps(bed, { behind: behind2, front: desk.keys, edge: glass - 2 }, moment, true);
  };
  var flopped = (moment) => sleeps(BOX2, { behind: () => void 0, front: () => void 0, edge: WIDTH }, moment, false);

  // mod/hooks/thoughts.ts
  var mix4 = (from, to, p) => from + (to - from) * p;
  var wave2 = (t, period) => Math.sin(t / period * Math.PI * 2);
  var arc2 = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
  var risesFrom = (x) => {
    const { hat: hat3, held } = dressed;
    const [left] = paint.head;
    const over = (from, to) => Math.max(hat3?.over(from - hat3.x, to - hat3.x) ?? 0, held?.(from - left, to - left) ?? 0);
    let at3 = x + 22;
    while (over(at3 - 1, at3 + 3) > 2 || over(at3 + 1, at3 + 6) > 5) at3 -= 1;
    return at3;
  };
  var trail = (x, y, size, color, gone = 0) => {
    const from = risesFrom(x);
    const at3 = (left, top, big) => r(mix4(left, x + 17, gone), mix4(top, y - 16, gone), big, big, color);
    if (size > 0.3) at3(from + 2, y - 8, 3);
    if (size > 0 && !paint.isCoarse) at3(from, y - 4, 2);
  };
  var DOTS = [1, 2, 3, 2];
  var dotsAt = (t) => pick(DOTS, Math.floor(t / 8));
  var dot = (x, y, i) => r(x + 11 + i * 5, y - 16, 3, 3, INK);
  var loop = (x, y, t) => times(dotsAt(t), (i) => dot(x, y, i));
  var gathered = (t, plain2) => Math.min(3, dotsAt(plain2 - Math.floor(t)) + Math.floor(t / 3));
  var FLATTER = 2;
  var bubble = (x, y, size, dots2, color = PALE, gone = 0, flat = 0) => {
    const top = y - 20;
    if (size > 0.45) {
      const across = Math.round(12 * ease(size, 0, 1)) * 2;
      const tall = Math.round(10 * ease(size, 0, 1));
      const less = Math.round(FLATTER * flat);
      const left = x + 6 + Math.round((24 - across) * 0.6);
      r(left, top + 11 - tall, across, tall - 2 - less, color);
      r(left + 2, top + 10 - tall, across - 4, tall - less, color);
    }
    trail(x, y, size, color, gone);
    if (size >= 1) dots2();
  };
  var [WHOLE2, SMALL2, PUFF] = [["pppppppppp", "pppppppppp", "pppppppppp", ".....pp..."], ["", "..pppppp..", "..pppppp..", ".....pp..."], ["", "", "", ".....pp..."]];
  var DOT3 = 2;
  var [COLUMN, ROW2] = [STEP, 2 * STEP];
  var [WIDE2, BODY, TALL2] = [10 * DOT3, 3 * STEP, 4 * STEP];
  var dotAt = (i) => DOT3 + i * 3 * DOT3;
  var toStep3 = (n) => STEP * Math.round(n / STEP);
  var onScreen = (draw2) => {
    const { drop } = paint;
    paint.drop = ROW2 * Math.round(drop / ROW2);
    draw2();
    paint.drop = drop;
  };
  var spelled2 = (left, top, size, many) => onScreen(() => {
    if (size <= 0) return;
    (size > 0.6 ? WHOLE2 : size > 0.3 ? SMALL2 : PUFF).forEach((row, j) => {
      const from = row.indexOf("p");
      if (from >= 0) put(left + from * DOT3, top + j * STEP, (row.lastIndexOf("p") + 1 - from) * DOT3, STEP, PALE);
    });
    if (size >= 1) times(many, (i) => put(left + dotAt(i), top + STEP, 2 * DOT3, STEP, INK));
  });
  var isFree = (left, top, head) => {
    const { hat: hat3 } = dressed;
    return hat3 === void 0 || hat3.over(left - DOT3 - hat3.x, left + WIDE2 + DOT3 - hat3.x) < head - top - BODY;
  };
  var rowsFor = (head) => {
    const low = ROW2 * Math.max(0, Math.floor((head - TALL2 - STEP) / ROW2));
    return [low, Math.max(0, low - ROW2)];
  };
  var FROM_APP = 8;
  var besideHat = (x, side, y) => {
    if (!paint.isCoarse) return 0;
    const [left, head] = [toStep3(side) - WIDE2, toStep3(y)];
    const isBeside = rowsFor(head).some((top) => isFree(left, top, head));
    return x + FROM_APP - Math.max(-LEFT, isBeside ? left : left - COLUMN);
  };
  var hangsAt = (x, y) => {
    const [left, head] = [x + FROM_APP, toStep3(y)];
    const [low, high] = rowsFor(head);
    return [left, isFree(left, low, head) ? low : high];
  };
  var thought = (x, y, t, size) => paint.isCoarse ? spelled2(...hangsAt(x, y), size, dotsAt(t)) : bubble(x, y, size, () => loop(x, y, t));
  var staysFor = (i, plain2, into2) => i < dotsAt(plain2) ? 1 : Math.min(1, 2 * into2);
  var BONKS = [8, 21, 34];
  var bonks = {
    id: "bonk",
    name: "Bonks his forehead on the desk",
    isInApp: true,
    lasts: 48,
    still: 35,
    isAtDesk: true,
    words: /^(Smooshing|Kneading|Crunching|Hashing|Befuddling|Puzzling|Flummoxing|Honking)$/i,
    pose: (t) => {
      const down = BONKS.reduce((sum, at3) => sum + ease(t, at3 - 5, at3) - ease(t, at3 + 3, at3 + 8) - 0.18 * arc2(t, at3, at3 + 2.5), 0);
      return { dip: 7 * down, ey: 1.5 * down, look: down > 0.5 ? "shut" : "open" };
    },
    // Every bonk knocks another dot into place.
    draw: (t, { x, y, size, into: into2, plain: plain2 }) => {
      if (into2 < 0.5) return thought(x, y, plain2, size);
      const many = BONKS.filter((at3) => t >= at3).length;
      const hop2 = BONKS.reduce((sum, at3) => sum + arc2(t, at3, at3 + 4), 0);
      bubble(x, y, size, () => times(Math.max(1, many), (i) => r(x + 11 + i * 5, y - 16 - (i === many - 1 ? hop2 * 2 : 0), 3, 3, INK)));
    }
  };
  var TURNS2 = [[4, 30], [34, 60]];
  var turnedBy = (t) => TURNS2.reduce((sum, [from, to]) => sum + ease(t, from, to), 0);
  var spins = {
    id: "spin",
    name: "Spins slowly round",
    isInApp: true,
    lasts: 64,
    still: 14,
    words: /^(Flibbertigibbeting|Spinning|Swirling|Whirring|Whirlpooling|Orbiting|Twisting|Whisking|Topsy-turvying|Churning)$/i,
    pose: (t) => {
      const p = turnedBy(t) % 1;
      const step = p > 0.03 && p < 0.97 ? Math.floor(t / 3) % 2 : -1;
      return { turned: p < 0.5 ? p * 48 : (p - 1) * 48, ex: 0, ey: 0, feet: [step === 0 ? 1 : 0, step === 1 ? 1 : 0], offKeys: during(t, 0, 64) };
    },
    // His dots go round with him.
    draw: (t, { x, y, size, into: into2, plain: plain2 }) => {
      if (into2 < 0.5) return thought(x, y, plain2, size);
      const gone = turnedBy(t) * 18;
      bubble(x, y, size, () => within(x + 8, y - 20, x + 28, y - 10, () => times(4, (i) => r(x + 5 + (i * 6 + gone + 6) % 24, y - 16, 3, 3, INK))));
    }
  };
  var BEAT = 4;
  var [FIRST2, THROWS, SLIPS] = [16, 12, 6];
  var throwAt = (nth) => FIRST2 + nth * BEAT;
  var ALL_BACK = throwAt(THROWS + 2) + SLIPS;
  var handOf = (nth) => nth % 2 === 0 ? 0 : 1;
  var whereIs = (i, t) => {
    const nth = pick([0, 2, 1], i);
    const [caught, last] = [throwAt(nth) - BEAT, throwAt(THROWS + nth)];
    if (t < caught - SLIPS || t >= last + SLIPS) return { from: "bubble", to: "bubble", p: 0 };
    if (t < caught) return { from: "bubble", to: handOf(nth), p: 1 - (caught - t) / SLIPS };
    if (t >= last) return { from: handOf(THROWS + nth), to: "bubble", p: (t - last) / SLIPS };
    const now = nth + 3 * Math.floor((t - caught) / (3 * BEAT));
    const [from, since] = [handOf(now), t - throwAt(now)];
    return since < 0 ? { from, to: from, p: 0 } : { from, to: from === 0 ? 1 : 0, p: since / (2 * BEAT) };
  };
  var [LETS_GO2, WAITS2, GIVES3] = [4.8, 2.4, 0.4];
  var swings = (hand2, t) => {
    const [first, last] = [throwAt(hand2), throwAt(THROWS + 2 - hand2)];
    if (t < first - BEAT) return WAITS2 * ease(t, 2, 8);
    if (t >= last) return LETS_GO2 * (1 - ease(t, last + 1, last + 8));
    const p = (t - first + 2 * BEAT) % (2 * BEAT);
    if (p < BEAT) return mix4(LETS_GO2, WAITS2, ease(p, 0, BEAT - 1));
    return p < BEAT + 1.5 ? mix4(WAITS2, GIVES3, ease(p, BEAT, BEAT + 1.5)) : mix4(GIVES3, LETS_GO2, ease(p, BEAT + 1.5, 2 * BEAT));
  };
  var ARCH = { first: 16, beat: 5, rounds: 3, flies: 12.5, lands: 0.6, passes: 0.6, slips: 3 };
  var ROUND3 = 3 * ARCH.beat;
  var throwOf = (nth) => ARCH.first + nth * ARCH.beat;
  var leavesAt = (nth) => throwOf(nth) - ARCH.slips - 1;
  var backAt = (nth) => throwOf(nth) + ARCH.rounds * ROUND3;
  var ALL_THERE2 = backAt(2) + ARCH.slips;
  var FAR = 4;
  var wayOf = (nth, t) => {
    if (t < leavesAt(nth) || t >= backAt(nth) + ARCH.slips) return 0;
    if (t < throwOf(nth)) return Math.min(1, (t - leavesAt(nth)) / ARCH.slips);
    if (t >= backAt(nth)) return 1 - (t - backAt(nth)) / ARCH.slips;
    const u = (t - throwOf(nth)) % ROUND3;
    if (u < ARCH.flies + ARCH.lands) return 1 + (FAR - 1) * Math.min(1, u / ARCH.flies);
    return u < ARCH.flies + ARCH.lands + ARCH.passes ? void 0 : 1;
  };
  var lifts = (hand2, t) => {
    const [since, many, before, after2] = hand2 === 0 ? [t - ARCH.first, 3 * ARCH.rounds + 2, 0.6, 1.2] : [t - ARCH.first - ARCH.flies, 3 * ARCH.rounds - 1, 1.2, 0.7];
    const u = since - ARCH.beat * Math.max(0, Math.min(many, Math.round(since / ARCH.beat)));
    return u > -before && u < after2 ? STEP : 0;
  };
  var looksAlong = (t) => {
    const way = wayOf(0, t) ?? 1;
    return way < 1 ? -2 * way : mix4(-2, 2, (way - 1) / (FAR - 1));
  };
  var juggled = (t, { x, y, size, front, into: into2, plain: plain2, until = Infinity }) => {
    const [side] = paint.head;
    const head = toStep3(y);
    if (front < 16) {
      const hang = head + 2 * STEP + toStep3(2 * STEP * (1 - during(t, 0, ALL_THERE2 + 6, 5) * into2));
      within(side - LEFT, 0, side, head + front, () => stub(side - 4, hang - lifts(0, t) * into2));
      within(side + 24, 0, side + 24 + LEFT, head + front, () => stub(side + 23, hang - lifts(1, t) * into2, true));
    }
    const { arms, drop } = paint;
    const stays = Math.min(into2, size);
    const [near, low] = hangsAt(x, y);
    const aside = (ease(t, leavesAt(0) - 3, leavesAt(0) - 1) - ease(t, ALL_THERE2 + 1, ALL_THERE2 + 3)) * ease(stays, 0, 0.2);
    const [left, top] = [near + DOT3 * Math.round(aside * (Math.max(-LEFT, near - COLUMN) - near) / DOT3), low - STEP * Math.round(aside * low / STEP)];
    const from = COLUMN * Math.floor(arms[0][0] / COLUMN) - COLUMN;
    const beyond = COLUMN * Math.ceil((arms[1][0] + 5) / COLUMN);
    const isNarrow = beyond + COLUMN > until;
    const [to, starts, ends] = [isNarrow ? beyond - COLUMN : beyond, head + STEP, isNarrow ? head : head + STEP];
    const peak = Math.max(0, Math.min(head - 20, head - (dressed.hat?.tall ?? 0) - 2 * STEP));
    const topOver = (one, other2) => head - (dressed.hat?.over(one - dressed.hat.x, other2 - dressed.hat.x) ?? 0);
    const isBehind = (column, row) => row < head && row + STEP > topOver(column - DOT3, column + 3 * DOT3);
    const ball = (atX, atY) => {
      const [column, row] = [DOT3 * Math.round(atX / DOT3), STEP * Math.round(atY / STEP)];
      const isUnder = row === head && head % ROW2 > 0 && topOver(column, column + DOT3) < head !== topOver(column + DOT3, column + 2 * DOT3) < head;
      if (isBehind(column, row) || isUnder) return;
      const hat3 = topOver(COLUMN * Math.floor(column / COLUMN), COLUMN * Math.ceil((column + 2 * DOT3) / COLUMN));
      const above = ROW2 * Math.floor(hat3 / ROW2);
      const isIn5 = hat3 < head && row < head && row + STEP > above;
      if (isIn5 && above === 0) put(COLUMN * Math.round(column / COLUMN), -half(drop), 2 * DOT3, STEP, BLUE);
      else put(column, (isIn5 ? above - STEP : row) - half(drop), 2 * DOT3, STEP, BLUE);
    };
    const over = (p) => {
      if (isNarrow && p >= 1) return;
      const isUp = p < 0.5;
      const base = isUp ? starts : ends;
      let row = STEP * Math.round((base - (1 - Math.abs(2 * p - 1) ** 3) * (base - peak)) / STEP);
      let column = DOT3 * Math.round(((from + to) / 2 - (to - from) / 2 * Math.cos(p * Math.PI)) / DOT3);
      const first = row < TALL2 ? left + WIDE2 + DOT3 : from - DOT3;
      const last = Math.min(to + DOT3, COLUMN * Math.floor(until / COLUMN) - COLUMN);
      column = Math.max(first, column);
      while (isBehind(column, row) && (isUp ? column > first : column < last)) column += isUp ? -DOT3 : DOT3;
      if (row >= TALL2 && row < TALL2 + STEP && column < left + 8 * DOT3) row = TALL2 + STEP;
      ball(column, row);
    };
    let home = 0;
    times(3, (nth) => {
      const now = wayOf(nth, t);
      if (now === void 0) return;
      const way = now - (1 - stays) * (FAR + 1);
      if (way <= (now > 1 && stays < 1 ? 1.6 : 0)) return void (home += 1);
      if (way > 1) return over((way - 1) / (FAR - 1));
      ball(mix4(Math.min(from, left + dotAt(t < backAt(nth) ? 2 - nth : nth)), from, way), mix4(top + TALL2 + STEP, arms[0][1], way ** 1.6));
    });
    const many = t < leavesAt(0) ? gathered(t, plain2) : t >= ALL_THERE2 ? Math.max(dotsAt(plain2), 3 - Math.floor((t - ALL_THERE2) / 3)) : home;
    spelled2(left, top, size, stays < 0.1 ? dotsAt(plain2) : many);
  };
  var juggles = {
    id: "juggle",
    name: "Juggles his three dots",
    lasts: ALL_BACK + 8,
    still: 36,
    takesBoth: (t) => during(t, 0, ALL_BACK + 6, 5),
    words: /^(Juggling|Prestidigitating|Razzle-dazzling|Razzmatazzing|Orchestrating|Choreographing|Tomfoolering|Shenaniganing)$/i,
    pose: (t) => {
      if (paint.isCoarse) return { arms: [lifts(0, t), lifts(1, t)], ex: looksAlong(t), ey: 0, offKeys: during(t, 0, ALL_BACK + 8, 5) };
      const { from, to, p } = whereIs(0, t);
      const at3 = (place) => place === "bubble" ? 0 : place === 0 ? -2.4 : 2.4;
      return { arms: [swings(0, t), swings(1, t)], ex: mix4(at3(from), at3(to), ease(p, 0, 1)), ey: from === to && from !== "bubble" ? 0 : -1, offKeys: during(t, 0, ALL_BACK + 8, 5) };
    },
    draw: (t, spot) => {
      if (paint.isCoarse) return juggled(t, spot);
      const { x, y, size, front, into: into2, plain: plain2 } = spot;
      const [side, top] = paint.head;
      const busy = during(t, 0, ALL_BACK + 6, 5) * into2;
      if (front < 16) {
        const hang = top + 8 + 5 * (1 - busy);
        within(side - LEFT, 0, side, top + front, () => stub(side - 4, hang - swings(0, t) * into2));
        within(side + 24, 0, side + 24 + LEFT, top + front, () => stub(side + 23, hang - swings(1, t) * into2, true));
      }
      const { arms } = paint;
      const flat = (ease(t, FIRST2 - 1, FIRST2 + 3) - ease(t, throwAt(THROWS) - 3, throwAt(THROWS) + 1)) * into2;
      bubble(x, y, size, () => void 0, PALE, busy, flat);
      const there = ease(size, 0, 1);
      const home = (i) => [x + 18 + 2.4 * (1 - there) + (i - 1) * 5 * there - 2, y - 11 - 5 * there];
      const tall = 3;
      const over = (hand2, up) => Math.round(arms[hand2][1] + swings(hand2, t) * into2) - up - tall;
      const beside3 = (hand2) => arms[hand2][0] + 2 * hand2;
      const place = (i) => {
        const { from, to, p } = whereIs(i, t);
        const [homeX, homeY] = home(i);
        if (from === "bubble") {
          if (to === "bubble") return [homeX, homeY];
          const [begins, ends2, falls] = to === 1 ? [0.1, 0.85, 1.6] : [0.5, 0.95, 1.2];
          return [mix4(homeX, beside3(to), ease(p, begins, ends2)), mix4(homeY, over(to, WAITS2), p ** falls)];
        }
        if (to === "bubble") return [mix4(beside3(from), homeX, ease(p, 0.1, 0.7)), mix4(over(from, LETS_GO2), homeY, 1 - (1 - p) ** 2)];
        if (from === to) return [beside3(from), arms[from][1] - tall];
        const [highest, steep] = from === 0 ? [top - 10, 4] : [top - 4.5, 2];
        const [starts, ends] = [over(from, LETS_GO2), over(to, WAITS2)];
        return [mix4(beside3(from), beside3(to), ease(p, 0, 1)), mix4(starts, ends, p) - (mix4(starts, ends, 0.5) - highest) * (1 - Math.abs(2 * p - 1) ** steep)];
      };
      const many = t < ALL_BACK ? gathered(t, plain2) : Math.max(dotsAt(plain2), 3 - Math.floor((t - ALL_BACK) / 3));
      times(many, (i) => {
        const [a, b] = place(i);
        const [homeX, homeY] = home(i);
        const big = half(3 * there * staysFor(i, plain2, into2));
        const [left, high] = [mix4(homeX, a, into2 * there), mix4(homeY, b, into2 * there)];
        const low = y - 10 - Math.round(FLATTER * flat);
        put(half(left), half(high), big, big, LINE);
        within(x + 6, 0, x + 30, low, () => put(half(left), half(high), big, big, INK));
      });
    }
  };
  var THREAD = [
    [16, -11, 5, true],
    [16, -6, 8],
    [24, -6, 5, true],
    [18, -1, 7],
    [11, 0, 7],
    [4, 1, 7],
    [-2, 2, 6],
    [-3, 2, 6, true],
    [-3, 8, 8],
    [5, 9, 7],
    [12, 10, 7],
    [19, 11, 8],
    [26, 9, 2, true],
    [19, 9, 7],
    [12, 10, 7],
    [5, 11, 7],
    [-3, 12, 8],
    [-3, 13, 2, true],
    [-2, 14, 8],
    [6, 13, 7]
  ];
  var isLeftward = (i) => i >= 3 && i <= 6 || i >= 13 && i <= 16;
  var THICK_THREAD = [[16, -12, 6, true], [16, -6, 8], [24, -6, 8, true], [0, 0, 26], [-2, 0, 12, true], [-2, 10, 28]];
  var THREAD_BESIDE = [[-8, -12, 12, true], [-8, 0, 34], [24, 0, 12, true], [-2, 10, 28]];
  var longOf = (thread) => thread.reduce((sum, [, , long]) => sum + long, 0);
  var tangles = {
    id: "tangle",
    name: "Gets tangled in his thought",
    isInApp: true,
    lasts: 74,
    words: /^(Noodling|Bamboozling|Canoodling|Discombobulating|Unravell?ing|Reticulating|Wrangling|Finagling|Fiddle-faddling|Slithering)$/i,
    pose: (t) => ({ lean: 1.4 * during(t, 26, 50, 3) * wave2(t - 26, 8), ex: isIn(t, 4, 12) ? 3 : isIn(t, 12, 20) ? -3 : 2 * during(t, 24, 52, 3) * wave2(t - 26, 8), ey: isIn(t, 4, 24) ? 1 : 0, look: isIn(t, 30, 33) || isIn(t, 46, 50) ? "shut" : "open" }),
    draw: (t, { x, y, size, front, into: into2, plain: plain2 }) => {
      const out = (ease(t, 3, 26) - ease(t, 52, 70)) * into2;
      thought(x, y, plain2, size);
      if (out === 0) return;
      const [side, top] = paint.head;
      const [thread, thick] = !paint.isCoarse ? [THREAD, 1] : [dressed.cap === void 0 ? THICK_THREAD : THREAD_BESIDE, 2];
      let left = longOf(thread) * out * size;
      within(-20, 0, 100, top + front, () => thread.forEach(([a, b, long, isDown], i) => {
        const some = Math.min(long, left);
        left -= long;
        if (some <= 0) return;
        if (isDown === true) r(side + a, top + b, thick, some, PALE);
        else r(side + a + ((paint.isCoarse ? i === 3 : isLeftward(i)) ? long - some : 0), top + b, some, thick, PALE);
      }));
    }
  };
  var PUFFS = [[8, 16], [19, 27], [30, 38]];
  var POPS2 = 46;
  var fullAt = (t) => PUFFS.reduce((sum, [from, to]) => sum + ease(t, from, to), 0) / 3;
  var CRAM = [
    [-1, 0, 0],
    [0, 0, 0],
    [1, 0, 0],
    [-2, 0, 0.05],
    [2, 0, 0.09],
    [0, -1, 0.19],
    [0, 1, 0.205],
    [-1, -1, 0.22],
    [1, 1, 0.235],
    [1, -1, 0.25],
    [-1, 1, 0.265],
    [-2, 1, 0.38],
    [2, -1, 0.41],
    [-2, -1, 0.45],
    [2, 1, 0.49],
    [3, 0, 0.54],
    [-3, 0, 0.58],
    [3, 1, 0.69],
    [-3, -1, 0.71],
    [3, -1, 0.73],
    [-3, 1, 0.75],
    [-4, 0, 0.83],
    [4, 0, 0.85],
    [4, -1, 0.87],
    [-4, 1, 0.89],
    [4, 1, 0.91],
    [-4, -1, 0.93]
  ];
  var CRAM_BESIDE = CRAM.filter(([column]) => Math.abs(column) < 3).map(([column, row], i, { length }) => [column, row, i < 3 ? 0 : 0.05 + 0.88 * (i - 3) / (length - 4)]);
  var crams = () => dressed.cap === void 0 ? CRAM : CRAM_BESIDE;
  var inCharacter = (x, y) => [4 * Math.round(x / 4), 4 * Math.round(y / 4)];
  var grownAt = (i, full) => i < 3 ? 1 : Math.max(0, Math.min(1, (full - (crams()[i]?.[2] ?? 1)) / 0.06));
  var reaches2 = (y, full, there, quivers = 0) => {
    const more = Math.min(1, 1.8 * full);
    const top = Math.max(0, y - 10 - Math.round(10 * there + 4 * more));
    return [top, Math.min(y - (dressed.cap === void 0 ? 3 : 2 * STEP), Math.max(y - 10, top + Math.round(10 * there + 8 * more))) - quivers];
  };
  var blows = {
    id: "blow",
    name: "Blows it up until it pops",
    isInApp: true,
    lasts: POPS2 + 24,
    still: 28,
    words: /^(Percolating|Fermenting|Leavening|Proofing|Billowing|Bloviating|Pontificating|Incubating|Hullaballooing)$/i,
    pose: (t) => ({ dip: PUFFS.reduce((sum, [from, to]) => sum - 1.4 * arc2(t, from - 3, from + 1) + 1.6 * arc2(t, from, to), 0) + 2 * arc2(t, POPS2, POPS2 + 6), ex: 1, ey: isIn(t, 2, POPS2) ? -1 : 0, look: isIn(t, POPS2, POPS2 + 4) ? "shut" : "open" }),
    draw: (t, { x, y, size, into: into2, plain: plain2 }) => {
      const late2 = t - POPS2;
      const full = fullAt(t) * (late2 < 0 ? into2 * size : 1);
      const there = ease(size, 0, 1);
      const quivers = late2 < 0 && t > PUFFS[2][1] ? 0.6 * Math.max(0, wave2(t, 3)) * into2 : 0;
      const wider = dressed.cap === void 0 ? 9 * full + quivers : 0;
      const across = 2 * Math.round(12 * there + wider);
      const [top, low] = reaches2(y, full, there, Math.round(quivers));
      const left = x + 6 + Math.round(14.4 * (1 - there) - wider);
      const blown = fullAt(t);
      const some = Math.min(1, blown * 6) * into2;
      const [highest, lowest] = reaches2(y, blown, 1);
      const [middle, center] = [x + 16 + some / 2, mix4(y - 16, (highest + lowest - 3) / 2, some)];
      const at3 = (column, row) => [middle + column * mix4(5, 4.5, Math.min(1, blown * 1.5) * into2), center + row * 4.5];
      if (late2 >= 0) {
        const [side, head] = paint.head;
        const big = half(3 * (1 - ease(late2, 5, 12)) * into2 * size);
        crams().forEach(([column, row], i) => {
          const [a, b] = at3(column, row);
          const [over, down] = [half(a + column * 1.1 * ease(late2, -2, 8)), half(Math.max(0, b + row * 0.6 * late2 - (0.9 + i * 5 % 7 * 0.12) * late2 + 0.3 * late2 ** 2))];
          const isOnHim = over > side - 3 && over < side + 24;
          const ground = isOnHim ? head - (dressed.hat?.over(over - side, over - side + 3) ?? 0) : y + 28;
          if (!paint.isCoarse) return within(-LEFT, 0, x + 42, ground, () => put(over, down, big, big, LINE));
          const [left2, line] = inCharacter(over, down);
          if (big > 1 && left2 < x + 36 && line + 8 <= ground) put(left2, line, 2, paint.isCoarsest ? 4 : 2, LINE);
        });
        return thought(x, y, plain2, size * mix4(1, ease(late2, 10, 20), into2));
      }
      trail(x, y, size, PALE, ease(full, 0.4, 0.7));
      if (across < 7) return;
      r(left, top + 1 + Math.round(2 * some), across, low - top - 2 - 2 * Math.round(2 * some), PALE);
      r(left + 1, top + 1, across - 2, low - top - 2, PALE);
      r(left + 2 + Math.round(some), top, across - 4 - 2 * Math.round(some), low - top, PALE);
      within(left, top, left + across, low, () => crams().forEach(([column, row], i) => {
        const [a, b] = at3(column, row);
        if (paint.isCoarse && full >= CRAM[3][2]) {
          const [first, line] = inCharacter(x + 16, center);
          if (i < 3 || grownAt(i, full) > 0.5) put(first + column * 4 + (paint.isCoarsest && row !== 0 ? 2 : 0), line + row * 4, 2, paint.isCoarsest ? 4 : 2, INK);
          return;
        }
        const grown = i < 3 ? i < gathered(t, plain2) ? staysFor(i, plain2, into2) : 0 : grownAt(i, full);
        const big = half(3 * grown);
        put(half(a + (3 - big) / 2), half(b + (3 - big) / 2), big, big, INK);
      }));
    }
  };
  var DROPS2 = [[9, 0], [25, 3], [15, 5], [5, 7], [21, 9], [29, 2], [11, 6]];
  var FALLS2 = 11;
  var SOAKS = [14, 58];
  var rains = {
    id: "rain",
    name: "Gets rained on",
    isInApp: true,
    lasts: 80,
    still: 45,
    words: /^(Marinating|Drizzling|Precipitating|Misting|Infusing|Stewing|Simmering|Brewing|Thundering|Nebulizing)$/i,
    pose: (t) => ({ ex: isIn(t, 8, 20) ? 1 : 0, ey: isIn(t, 8, 20) ? -2 : isIn(t, 20, 60) ? 1 : 0, look: isIn(t, 22, 60) ? "shut" : "open", dip: 1.5 * during(t, 20, 62, 4), lean: 1.6 * during(t, 63, 74, 3) * wave2(t - 63, 4) }),
    draw: (t, { x, y, size, into: into2, plain: plain2 }) => {
      const dark = during(t, 2, 76, 12) * into2;
      if (dark === 0) return thought(x, y, plain2, size);
      const cloud = (color) => {
        const hump = Math.min(y - 20, Math.round(3 * dark));
        if (size >= 1 && hump > 0) r(x + 12, y - 20 - hump, 9, hump, color);
        bubble(x, y, size, () => loop(x, y, plain2), color);
      };
      cloud(PALE);
      within(x - LEFT, y - Math.round(24 * dark), x + 36, y, () => cloud(GRAY));
      const now = t + FALLS2 * (1 - into2);
      const [side, top] = paint.head;
      DROPS2.forEach(([dx, after2]) => {
        const u = (now - SOAKS[0] - after2) % FALLS2;
        const began = now - u;
        if (now < SOAKS[0] + after2 || began > Math.min(t, SOAKS[1])) return;
        const isBlown = dressed.cap !== void 0;
        const at3 = x + dx + (isBlown ? 18 * (u / FALLS2) : 0);
        const isOnHim = !isBlown && at3 > side - 2 && at3 < side + 25;
        const ground = isOnHim ? top - (dressed.hat?.over(at3 - side, at3 - side + 1) ?? 0) : top + 16;
        const fallen2 = y - 10 + 34 * (u / FALLS2) ** 1.6;
        if (paint.isCoarse && fallen2 < y - 4) return;
        if (fallen2 + 3 <= ground) r(at3, fallen2, 1, 3, BLUE);
        else if (isOnHim && fallen2 < ground + 3) [-1, 1].forEach((way) => r(at3 + way, ground - 1, 1, 1, BLUE));
      });
    }
  };
  var SILLIES = [bonks, spins, juggles, tangles, blows, rains];

  // mod/hooks/tiny.ts
  var EDGE = 32;
  var SEAT = [18, 26];
  var TINY_HEIGHT = 9;
  var TINY_HOPS = 7;
  var tinyAt = ({ id, age, seat, drop = 0, leaving, cut, isBlinking }, color) => {
    if (seat === void 0 || drop >= TINY_HEIGHT) return;
    const t = age + id * 7;
    const isBusy = leaving === void 0;
    const isCut2 = cut !== void 0 && leaving !== void 0;
    const hop2 = leaving === void 0 || isCut2 || leaving >= TINY_HOPS ? 0 : 3 * Math.sin(leaving / TINY_HOPS * Math.PI);
    const x = SEAT[seat] ?? SEAT[0];
    const top = EDGE - 5 - Math.round(hop2 * 2) / 2 + Math.round(drop * 2) / 2 + (isBusy && t % 31 < 22 && Math.floor(t / 2) % 2 === 1 ? 0.5 : 0);
    within(x - 1, 0, x + 7, EDGE, () => {
      put(x + 2, top - 2, 2, 1, color);
      put(x + 1, top - 1, 4, 1, color);
      put(x, top, 6, 5, CLAY);
      const arm = top + (isCut2 ? 1 : 2.5);
      put(x - 0.5, arm, 0.5, 1, CLAY);
      put(x + 6, arm, 0.5, 1, CLAY);
      [1, 4].forEach((q) => isBlinking === true || !isBusy ? put(x + q - 0.5, top + 2, 1.5, 0.5, INK) : put(x + q, top + 1.5, 1, 1.5, INK));
    });
    if (drop > 0) return;
    const swings2 = isBusy ? Math.floor(t / 9) % 3 : 0;
    times(2, (i) => put(x + 1 + i * 3, Math.min(top + 5, EDGE), 1, 1.5 - (swings2 === i + 1 ? 0.5 : 0), CLAY));
  };

  // mod/hooks/swarm.ts
  var TAU = Math.PI * 2;
  var mix5 = (from, to, p) => from + (to - from) * p;
  var clamp = (n) => Math.max(0, Math.min(1, n));
  var dice = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  var EXACT = 10;
  var manyFor = (done, most) => done <= EXACT ? done : EXACT + (most - EXACT) * (1 - Math.exp(-(done - EXACT) / 60));
  var OPENS = 6;
  var ROLLS = 3;
  var [RUSHES, GREENS, ENDS] = [21, 33, 60];
  var FRAME = 1 / 3;
  var BIG = 1.5;
  var HIGH = 7 * BIG;
  var wideOf = (n) => (String(n).length * 5 - 1) * sizeFor(n);
  var sizeFor = (n) => n >= 1e4 ? 1 : BIG;
  var digits = (cx, y, now, was, rolled, color) => {
    const size = sizeFor(now);
    const is = String(now);
    const old = String(was).padStart(is.length, " ");
    const from = half(cx - wideOf(now) / 2);
    const glyph = (letter2, x, dy, edge2, ink2) => drawnBy(() => timeAt(0, 0, letter2, ink2)).forEach(([a, b, w, h]) => put(x + (a - Math.floor((TIME_WIDE - 4) / 2)) * size - edge2, y + b * size + dy - edge2, w * size + 2 * edge2, h * size + 2 * edge2, ink2));
    within(from - 1, y - 0.5, from + wideOf(now) + 1, y + HIGH + 0.5, () => [...is].forEach((letter2, i) => {
      const x = from + i * 5 * size;
      const before = old[i] ?? " ";
      const isSame = before === letter2 || rolled >= 1;
      const dy = isSame ? 0 : half((1 - ease(rolled, 0, 1)) * (HIGH + 2));
      for (const [edge2, ink2] of [[0.5, INK], [0, color]]) {
        glyph(letter2, x, dy, edge2, ink2);
        if (!isSame && before !== " ") glyph(before, x, dy - HIGH - 2, edge2, ink2);
      }
    }));
  };
  var COARSE = [
    ["###", "#.#", "#.#", "#.#", "###"],
    [".#.", "##.", ".#.", ".#.", "###"],
    ["###", "..#", "###", "#..", "###"],
    ["###", "..#", ".##", "..#", "###"],
    ["#.#", "#.#", "###", "..#", "..#"],
    ["###", "#..", "###", "..#", "###"],
    ["###", "#..", "###", "#.#", "###"],
    ["###", "..#", "..#", ".#.", ".#."],
    ["###", "#.#", "###", "#.#", "###"],
    ["###", "#.#", "###", "..#", "###"]
  ];
  var coarseNumber = (x, y, w, h, n, color) => {
    const [across, down] = [2, 4];
    const letters2 = [...String(n)];
    const left = x + 2 * Math.round((w - (letters2.length * 4 - 1) * across) / 4);
    const top = 4 * Math.round((y + (h - 5 * down) / 2) / 4);
    letters2.forEach((letter2, i) => COARSE[Number(letter2)]?.forEach((row, j) => [...row].forEach((dot2, k) => dot2 === "#" && r(left + (i * 4 + k) * across, top + j * down, across, down, color))));
  };
  var SHADES = ["#1f3d31", "#2f6b52", "#4fae84", "#9df0c8"];
  var amongBy = ({ taken, t }, i) => {
    const from = taken[i];
    return i >= EXACT ? 1 : from === void 0 ? 0 : ease(t, from, from + 16);
  };
  var sizeOf = ({ many }, i) => i < EXACT ? 1 : clamp(many - i);
  var seenAt = (swarm, i, { x, y, z, size = 1 }) => {
    const from = swarm.born[i];
    if (i >= EXACT) return { x, y, z, size };
    if (from === void 0 || swarm.t < from) return { x, y, z, size: 0 };
    const [far, among] = [1 + 1.1 * (1 - ease(swarm.t, from, from + 9)), amongBy(swarm, i)];
    return { x: x * far, y: y * far, z: mix5(1, z, among), size: mix5(1, size, among) };
  };
  var LONG2 = 5.6;
  var placeOf = (i) => i < EXACT ? i / EXACT * LONG2 : i * 0.618034 % 1 * LONG2;
  var wrapped = (s) => ((s + Math.PI) % TAU + TAU) % TAU - Math.PI;
  var [FLOWS, TURNS3] = [0.13, 0.021];
  var TURNS_OFF = 13.6;
  var roundIt = ({ swarm, wide }, i, s, x, y) => {
    const isFront = Math.cos(s) > 0;
    const togo = wrapped(isFront ? s : s - Math.PI);
    const side = Math.sin((swarm.t - togo / FLOWS) * TURNS3) >= 0 ? 1 : -1;
    const clears = ease(TURNS_OFF - Math.abs(x), 0, TURNS_OFF - Math.min(wide + 1.2, 12)) * (isFront ? 1 : 1 - amongBy(swarm, i));
    const high = HIGH / 2 + 1.2 + (i < EXACT ? 0.6 : 3.4) * dice(i + 9);
    const own = side * y;
    return [mix5(y, side * 0.5 * (own + high + Math.sqrt((own - high) ** 2 + 1.5)), clears), clears];
  };
  var ribbon = (flight, i) => {
    const { t } = flight.swarm;
    const s = t * FLOWS - placeOf(i);
    const broad = i < EXACT ? 1.2 : 5;
    const [side, up] = [(dice(i) - 0.5) * broad, (dice(i + 50) - 0.5) * broad];
    const slow = t * TURNS3;
    const x = 13.8 * Math.sin(s);
    const [y, clears] = roundIt(flight, i, s, x, 10 * Math.sin(2 * s + slow) * (0.75 + 0.25 * Math.sin(slow * 1.7)));
    return [
      seenAt(flight.swarm, i, {
        x: x + side * Math.cos(t * 0.17 + i),
        y: y + up * Math.sin(t * 0.19 + i * 2) * (1 - clears),
        z: Math.cos(s + 0.6 * Math.sin(slow)),
        size: sizeOf(flight, i)
      })
    ];
  };
  var [RING2, TWIST] = [0.4, 7.5];
  var vortexAt = (flight, i, ago) => {
    const { swarm } = flight;
    const t = swarm.t - ago;
    const isEarly = i < EXACT;
    const pulled = isEarly ? Math.max(0, t - (swarm.taken[i] ?? Infinity)) : t;
    const gone = isEarly ? pulled - 8 * (1 - Math.exp(-pulled / 8)) : t;
    const f = ((gone * (0.012 + 6e-3 * dice(i)) + (isEarly ? RING2 : dice(i + 20))) % 1 + 1) % 1;
    const turn = (isEarly ? i * 2.39996 + 0.1 * (t - gone) - TWIST * RING2 ** 1.5 : dice(i + 40) * TAU) + TWIST * f ** 1.5 + 0.03 * gone;
    const far = mix5(21, 3, f ** 0.85) + (isEarly ? 1.1 * Math.sin(t * 0.07 + i * 2) * Math.exp(-gone / 10) : 0);
    return seenAt(swarm, i, { x: Math.cos(turn) * far, y: Math.sin(turn) * far * 0.74, z: Math.sin(turn) * 0.8 - 1.3 * clamp(f * 2 - 0.9), size: sizeOf(flight, i) * clamp(f * 8) * clamp((1 - f) * 7) });
  };
  var vortex = (flight, i) => (amongBy(flight.swarm, i) < 0.6 ? [0] : i < 60 ? [0, 0.8, 1.6] : [0, 0.9]).map((ago) => vortexAt(flight, i, ago));
  var SWARM = {
    id: "swarm",
    title: "A swarm of agents",
    when: "While a workflow has more than five of them",
    turns: [
      { id: "ribbon", name: "A ribbon round the number", isInApp: true, most: 230, fly: ribbon },
      { id: "vortex", name: "A vortex round the number", isInApp: true, most: 170, fly: vortex }
    ]
  };
  var wayAt = (way) => pick(SWARM.turns, way);
  var halfWide = ({ shown, was, since, t }) => mix5(wideOf(was), wideOf(shown), ease(t, since, since + 8)) / 2;
  var RESERVED2 = 170;
  var swarming = (x, y, w, h, swarm) => {
    const { t, shown, was, since, over = 0 } = swarm;
    const { most, fly } = wayAt(swarm.way);
    const [cx, cy] = [x + w / 2, y + h / 2];
    const rush = ease(over, 0, RUSHES);
    const flight = { swarm, many: manyFor(swarm.many, most), wide: halfWide(swarm) };
    const [wide, high] = [wideOf(shown) / 2 + 0.5, HIGH / 2 + 0.5];
    const dot2 = ({ x: a, y: b, z, size = 1 }, dim) => {
      const big = size * (z > 0.35 ? 1 : 0.5);
      if (size <= 0.2) return;
      const [left, top] = [cx + a * w * (1 - rush) / 32, cy + b * h * (1 - rush) / 26];
      const long = Math.max(0.5, half(big));
      put(half(left - big / 2), half(top - big / 2), long, long, SHADES[Math.round(clamp((z + 1) / 2 - dim) * 3)] ?? SHADES[0]);
    };
    const isOver = ({ x: a, y: b }) => Math.abs(a) < wide && Math.abs(b) < high;
    const every = rush > 0.97 ? [] : Array.from({ length: Math.ceil(Math.max(EXACT, flight.many)) }, (_, i) => fly(flight, i));
    let spare = MOST_PARTS - RESERVED2 - paint.parts.length - every.length;
    const all2 = every.map((its) => (spare -= its.length - 1) >= 0 ? its : its.slice(0, 1));
    const draw2 = (isFront) => all2.forEach((its, i) => [...its].reverse().forEach((one, j) => {
      if (one.z > 0 === isFront && !(isFront && isOver(one) && i % 4 !== 0 && amongBy(swarm, i) >= 0.5)) dot2(one, (its.length - 1 - j) * 0.22);
    }));
    r(x, y, w, h, INK);
    const green = ease(over, RUSHES - 3, GREENS);
    if (green > 0) r(x, y, w, Math.round(h * green), GREEN);
    draw2(false);
    digits(cx, cy - HIGH / 2 - 0.25, shown, was, (t - since) / ROLLS, PAPER);
    draw2(true);
  };
  var swarmScreen = (x, y, w, h, swarm, bars) => {
    const { open, shown, over = 0 } = swarm;
    if (open < OPENS) bars();
    within(x, y, x + w, y + Math.round(h * open / OPENS), () => {
      if (!paint.isCoarse) return swarming(x, y, w, h, swarm);
      r(x, y, w, h, over > RUSHES ? GREEN : INK);
      coarseNumber(x, y, w, h, shown, PAPER);
    });
  };

  // mod/hooks/trials.ts
  var isIn3 = (t, from, to) => t >= from && t < to;
  var arc3 = (t, from, to) => isIn3(t, from, to) ? Math.sin((t - from) / (to - from) * Math.PI) : 0;
  var [SIDE, WIDE3] = [-11, 11];
  var PAGE = 2;
  var PAGES = 12;
  var ASKEW = [0, 0.5, -0.5, 0.5, 1, 0, -0.5, 0, 0.5, -0.5, 1, 0];
  var stack = (high, give) => {
    if (high < 0.5) return;
    const top = 48 - half(high);
    times(Math.ceil((48 - top) / PAGE), (i) => {
      const y = Math.max(top, 46 - i * PAGE);
      const [x, w] = [SIDE + (ASKEW[i % ASKEW.length] ?? 0) - give, WIDE3 + give * 2];
      const from = Math.max(-12, x - 0.5);
      put(from, y - 0.5, x + w + 0.5 - from, 48 - i * PAGE - y + 0.5, LINE);
      if (i % 5 === 3) put(x + w, y, 1.5, 1, i % 2 === 0 ? CLAY : GOLD);
      put(x, y, w, 48 - i * PAGE - y - 0.5, PAPER);
    });
    put(SIDE, 48, WIDE3, 4, PAPER);
  };
  var fallen = (high, p) => {
    const y = half(-3 + (49.5 - high) * p ** 2);
    put(SIDE - 0.5, y - 0.5, WIDE3 + 1, 2.5, LINE);
    put(SIDE, y, WIDE3, 1.5, PAPER);
  };
  var [SLIPS2, LIES_DOWN] = [15, 12];
  var isFull = (high) => high >= PAGES * PAGE;
  var sheet = (x, y, h) => {
    const [top, high] = [half(y), half(h)];
    if (high <= 0) return;
    if (paint.isCoarse) {
      const from = Math.round((top - 2) / 8) * 8;
      r(x - 1, high < 8 ? top : from, 12, high < 8 ? high : 24, PALE);
      if (high > 7) r(x + 1, from + 4, 8, paint.isCoarsest ? 4 : 2, CLAY);
      return;
    }
    put(x - 0.5, top - 0.5, WIDE3 + 1, high + 1, LINE);
    put(x, top, WIDE3, high, PAPER);
    if (high > 5) put(x + 2, top + 2, 5, 2, CLAY);
    [7, 7, 4].forEach((long, i) => high > 7 + i * 2 && put(x + 2, top + 5.5 + i * 2.5, long, 1, LINE));
  };
  var slip = ({ t, onto = 0 }) => {
    const stays = onto > 0 && !isFull(onto);
    const lies2 = stays ? ease(t, LIES_DOWN, SLIPS2) : 0;
    const high = 14 + (PAGE - 14) * lies2;
    const { drop } = paint;
    paint.drop += (16 + onto) * (1 - ease(t, 0, 4)) - 1.5 * arc3(t, 2.5, 5) + (stays ? 0 : (16 + onto) * Math.max(0, (t - LIES_DOWN) / (SLIPS2 - LIES_DOWN)) ** 2);
    sheet(SIDE, 48 - onto - high, high + (lies2 > 0 ? 0 : 6));
    paint.drop = drop;
  };
  var beside2 = ({ pile, page: page3 }) => {
    const { drop } = paint;
    paint.drop = 0;
    if (page3 !== void 0) slip(page3);
    if (pile !== void 0 && !paint.isCoarse) {
      paint.drop = pile.drop;
      if (pile.falls !== void 0) fallen(pile.high, pile.falls);
      stack(pile.high, pile.give);
    }
    paint.drop = drop;
  };
  var redLine = (x, top, w, by) => within(x, top - 1, x + Math.round(w * by), top + 3, () => {
    r(x, top - 1, w, 4, RED);
    if (!paint.isCoarse) [[2, 5], [8, 9], [18, 4]].forEach(([q = 0, long = 0]) => r(x + q, top, long, 2, "#f3c4bf"));
  });
  var [TRIES, SHRUGS2] = [[12, 18], [23, 32]];
  var [OPENS2, STAYS_OPEN] = [1e3, 9];
  var lock = (left, top, up, isOpen) => {
    put(left + 3, top - 7 - up, 10, 2, PALE);
    put(left + 2, top - 6 - up, 3, 7 + up, PALE);
    put(left + 11, top - 6 - up, 3, isOpen ? 4 : 7, PALE);
    put(left, top, 16, 12, isOpen ? MINT : GOLD);
    put(left + 7, top + 3, 2, 6, INK);
  };
  var coarseLock = (left, top, isOpen) => {
    r(left + 2, top - 8, 12, 4, PALE);
    r(left + 2, top - 4, 4, 4, PALE);
    if (!isOpen) r(left + 10, top - 4, 4, 4, PALE);
    r(left, top, 16, 12, isOpen ? MINT : GOLD);
    r(left + 6, top + 4, 4, 4, INK);
  };
  var padlock = (x, y, w, h, t) => {
    const isOpen = t >= OPENS2;
    r(x, y, w, h, INK);
    if (paint.isCoarse) return coarseLock(Math.round((x + w / 2 - 8) / 4) * 4, Math.round((y + h / 2 - 2) / 4) * 4, isOpen);
    const rattles = isIn3(t, ...TRIES) ? [0, 1, 0, -1][Math.floor(t * 1.5) % 4] ?? 0 : 0;
    const u = Math.min(1, (t - OPENS2) / 3);
    lock(x + Math.round(w / 2) - 8 + rattles, y + Math.round(h / 2) - 2, isOpen ? Math.round(3 * (1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2)) : 0, isOpen);
  };
  var isTryingKey = (t) => isIn3(t, TRIES[0] - 1, TRIES[0] + 2);
  var atLock = (t) => {
    const shrug = ease(t, SHRUGS2[0], SHRUGS2[0] + 2) - ease(t, SHRUGS2[1] - 2, SHRUGS2[1]);
    return { ex: t >= OPENS2 + 2 || isIn3(t, ...SHRUGS2) ? 0 : 2, ey: 0, look: t >= OPENS2 + 2 ? "happy" : "open", dip: isTryingKey(t) ? 1 : 0, arms: Math.round(4 * shrug) };
  };
  var [BLUEPRINT, GRID, WHITE] = ["#2a5b93", "#3a6ca5", "#e4edf6"];
  var HOUSE = [[2, 16, 20, 16], [3, 16, 3, 8], [19, 16, 19, 8], [0, 9, 11, 0], [22, 9, 11, 0], [9, 16, 9, 11], [9, 11, 13, 11], [13, 11, 13, 16]];
  var [EVERY, SHEET2, TURNS4] = [24, 400, 5];
  var stroke = (x, y, [a, b, c, d], long) => {
    const all2 = Math.max(Math.abs(c - a), Math.abs(d - b));
    const n = Math.floor(Math.min(all2, long));
    if (n <= 0) return;
    if (b === d) return r(x + Math.min(a, a + Math.sign(c - a) * n), y + b, n, 1, WHITE);
    if (a === c) return r(x + a, y + Math.min(b, b + Math.sign(d - b) * n), 1, n, WHITE);
    times(n, (j) => r(x + a + (c - a) * j / all2, y + b + (d - b) * (j + 0.5) / all2, 1.5, 1.5, WHITE));
  };
  var COARSE_HOUSE = ["....ww....", "..wwwwww..", "wwwwwwwwww", ".www..www.", ".www..www."];
  var blueprint = (x, y, w, h, t) => {
    const u = t % SHEET2;
    const edge2 = u < SHEET2 - TURNS4 ? 0 : Math.round(h * (u - SHEET2 + TURNS4 + 1) / (TURNS4 + 1));
    r(x, y, w, h, BLUEPRINT);
    if (!paint.isCoarse) {
      times(Math.ceil(w / 6) - 1, (i) => r(x + i * 6 + 4, y, 1, h, GRID));
      times(Math.ceil(h / 6) - 1, (i) => r(x, y + i * 6 + 5, w, 1, GRID));
    }
    if (paint.isCoarse) {
      const built = Math.min(COARSE_HOUSE.length, Math.floor((u + EVERY) / (1.6 * EVERY)));
      const top = 4 * Math.round((y + (h - 20) / 2) / 4);
      return within(x, y + edge2, x + w, y + h, () => dotted(4 * Math.round((x + (w - 20) / 2) / 4), top + 4 * (COARSE_HOUSE.length - built), COARSE_HOUSE.slice(COARSE_HOUSE.length - built), { w: WHITE }));
    }
    within(x, y + edge2, x + w, y + h, () => HOUSE.forEach((line, i) => stroke(x + Math.round((w - 23) / 2), y + Math.round((h - 17) / 2), line, u - i * EVERY - 4)));
  };

  // mod/hooks/note.ts
  var LINES = "#94701c";
  var UNDER = "#fbe3a6";
  var SIZE = 8;
  var HELD2 = 10;
  var [LOOKS_UP2, TAKES2, READS2, BACK2, STUCK] = [3, 9, 12, 22, 25];
  var NOTE_LASTS = 27.5;
  var FLAP = 5;
  var offBy = ({ t = 0, into: into2, stays }) => ease(t, TAKES2, READS2) * (stays ? 1 - ease(t, BACK2, STUCK) : 1) * (stays ? into2 : 1);
  var downBy = ({ t = 0, into: into2, stays }) => stays ? 0 : (HEIGHT - 24) * (1 - (1 - ease(t, BACK2, STUCK)) * into2);
  var attendsTo = (note2, eye = 4) => {
    if (note2?.t === void 0 || !note2.isFree || note2.t < LOOKS_UP2) return void 0;
    if (paint.isCoarse) return looksOver(note2, note2.t, eye);
    const { t, into: into2, stays } = note2;
    const isReading = isIn(t, READS2 - 1, BACK2) && into2 === 1;
    const along3 = (t - READS2) % 5 / 5;
    const slaps = stays && isIn(t, STUCK - 0.6, NOTE_LASTS - 0.8);
    return { ex: isReading ? Math.round(-1 + 3 * Math.max(0, along3)) : 0, ey: isReading ? 2 : isIn(t, TAKES2, READS2) ? 1 : 0, look: slaps ? "shut" : "open", squash: slaps ? 1.6 : 0, isSquinting: t < TAKES2 + 1, hands: offBy(note2) };
  };
  var standsWith = ({ ex, ey, look, squash: squash2, isSquinting, lift = 0 }) => {
    him({ ex, ey, squash: squash2, left: lift, look: isSquinting ? "none" : look });
    if (isSquinting) eyes(18, paint.head[1] + 2, "open", 11);
  };
  var paper = (x, y, high, curls) => {
    if (high <= 0) return;
    put(x, y, SIZE, high, GOLD);
    if (high > 3) put(x + 1.5, y + 2, 5, 1, LINES);
    if (high > 5) put(x + 1.5, y + 4, 3, 1, LINES);
    if (curls) put(x, y + high, SIZE, 1, UNDER);
  };
  var stick = (note2, at3) => {
    if (paint.isCoarse) return holdOn(note2, attendsTo(note2)?.lift ?? 0);
    if (offBy(note2) > 0) return;
    const { body: body2, face } = dressed;
    let again = () => void 0;
    const wear = (x, y) => {
      const { t, flaps, on } = note2;
      const up = t === void 0 || t >= TAKES2 + 1 ? 0 : Math.max(0, Math.sin(flaps / FLAP * Math.PI * 2));
      const high = half(SIZE * Math.min(1, on) - 4 * up);
      const left = x + at3 + Math.round(paint.wider / 2);
      within(x, y - HEIGHT, x + 24 + paint.wider, y + HEIGHT, () => paper(left + paint.turned, y - 1, high, up > 0.3));
    };
    dressed.body = (x, y, h) => {
      body2?.(x, y, h);
      wear(x, y);
      again = () => wear(x, y);
    };
    if (face === void 0) return;
    dressed.face = (left, y, gap) => {
      face(left, y, gap);
      again();
    };
  };
  var holdNote = (note2, at3) => {
    const off = offBy(note2);
    if (off <= 0 || paint.isCoarse) return;
    const [x, top] = paint.head;
    const [a, b] = [x + at3, half(top - 1 + (HELD2 + 1) * off + downBy(note2))];
    paper(a, b, SIZE, false);
    [a - 3, a + SIZE - 1].forEach((q) => r(q, b + 3, 4, 4, HAND));
  };
  var YELLOW = "#f6d145";
  var WRITING = "#b8902f";
  var [ACROSS3, ROWS3] = [4, 4];
  var WIDE4 = 3 * ACROSS3;
  var GRIPS = 2;
  var muchOf = ({ on, t = 0, into: into2, stays }) => Math.min(1, on) * (stays || t < TAKES2 ? 1 : (1 - ease(t, STUCK - 0.5, NOTE_LASTS - 0.5)) * into2);
  var looksOver = (note2, t, eye) => ({
    ex: note2.into > 0.5 && t < STUCK ? 2 - eye : 0,
    ey: 0,
    look: isIn(t, 16.5, 17.5) ? "shut" : "open",
    squash: 0,
    isSquinting: false,
    hands: 0,
    lift: STEP * ease(t, TAKES2, READS2) * (1 - ease(t, BACK2, STUCK)) * note2.into
  });
  var flapOf = ({ t, flaps }) => t === void 0 || t >= TAKES2 + 1 ? 0 : Math.round(Math.sin(flaps / FLAP * Math.PI * 2));
  var stepAt = (y) => STEP * Math.round((y + half(paint.drop)) / STEP) - half(paint.drop);
  var besideArm = (x) => Math.max(-half(paint.origin), ACROSS3 * (Math.ceil(x / ACROSS3) - 1) - WIDE4);
  var inHand = (note2, x, y, end) => {
    const rows = Math.round(ROWS3 * muchOf(note2));
    const [left, row] = [besideArm(x), stepAt(y)];
    if (rows > 0) r(left + WIDE4, row, end - left - WIDE4, STEP, CLAY);
    if (rows < ROWS3) return r(left, row - (rows > 1 ? STEP : 0), WIDE4, rows * STEP, YELLOW);
    const [top, flap] = [row - 2 * STEP, flapOf(note2)];
    r(left, top - flap * STEP, ACROSS3, ROWS3 * STEP, YELLOW);
    r(left + ACROSS3, top, WIDE4 - ACROSS3, ROWS3 * STEP, YELLOW);
    if (flap === 0) r(left + 2, top + STEP, 6, STEP, WRITING);
    else r(left + ACROSS3, top + STEP, ACROSS3, STEP, WRITING);
    r(left + WIDE4 - GRIPS, row, GRIPS, STEP, CLAY);
  };
  var flutters = (note2, u, at3, [x, y]) => {
    if (muchOf(note2) < 0.5) return;
    const [from, to] = [besideArm(x), Math.max(-half(paint.origin), ACROSS3 * Math.floor(at3 / ACROSS3) - WIDE4)];
    const thick = STEP * (u < 0.12 ? ROWS3 : u < 0.3 ? 2 : 1);
    const low = y + 2 * STEP;
    const top = stepAt(Math.min(HEIGHT, low + (HEIGHT - low) * Math.min(1, u / 0.9) ** 2)) - thick;
    const sways = isIn(u, 0.3, 0.9) ? 4 * Math.sin((u - 0.3) / 0.6 * Math.PI) : 0;
    const left = Math.max(-half(paint.origin), ACROSS3 * Math.round((from + (to - from) * u + sways) / ACROSS3));
    const flap = u < 1 ? 0 : flapOf(note2);
    if (flap === 0) return r(left, top, WIDE4, thick, YELLOW);
    r(left + (flap > 0 ? ACROSS3 : 0), top, WIDE4 - ACROSS3, thick, YELLOW);
    r(left + (flap > 0 ? 0 : WIDE4 - ACROSS3), top - STEP, ACROSS3, thick, YELLOW);
  };
  var holdOn = (note2, lift) => {
    const { body: body2 } = dressed;
    const overLid = () => [paint.head[0] - 4, paint.head[1] + 2 * STEP];
    if (muchOf(note2) >= 0.5 / ROWS3) {
      dressed.hold = () => {
        const [x, y] = overLid();
        if (paint.isLetGo !== true) inHand(note2, x, y - lift - paint.shrug, paint.head[0]);
      };
    }
    dressed.falls = (u, at3, from) => flutters(note2, u, at3, from === void 0 ? paint.arms[0] : overLid());
    dressed.body = (x, y, h) => {
      body2?.(x, y, h);
      if (paint.isLetGo === true || paint.isAside === true) return;
      const { lies: lies2 = 0 } = note2;
      const [arm, high] = paint.arms[0];
      if (lies2 > 0) flutters(note2, lies2, BESIDE_HIM, [arm, high]);
      else inHand(note2, arm, high, arm);
    };
  };

  // mod/hooks/phone.ts
  var [WIDE5, TALL3] = [12, 23];
  var SCREEN3 = "#2d4a63";
  var [LEFT_AT, TOP] = [-9, HEIGHT - TALL3];
  var HEAD2 = 28;
  var [IS_UP2, STILLS, HOPS_OUT, SINKS] = [3.5, 6.5, 7.5, 13];
  var LANDS4 = 14;
  var PHONE_LASTS = 18;
  var mix6 = (a, b, p) => a + (b - a) * p;
  var popUp2 = (p) => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;
  var looksAt = (t) => ({ ex: Math.round(mix6(-3, 1, ease(t, HOPS_OUT, LANDS4))), ey: Math.max(paint.isCoarse ? -1 : -3, -Math.round(3 * ease(t, HOPS_OUT - 1, HOPS_OUT + 2))) });
  var IS_HIGH = 10.5;
  var SINKS_THERE = [8.5, 14.5];
  var hopsUp = (t) => {
    const x = -besideHat(0, 12, HEAD2);
    if (t >= IS_HIGH) return thought(x, HEAD2, 0, mix6(0.4, 0.9, (t - IS_HIGH) / (LANDS4 - IS_HIGH)));
    const p = ease(t, HOPS_OUT, IS_HIGH);
    const [left, top] = [mix6(LEFT_AT + 3, x + 14, p), mix6(TOP + 7, HEAD2 - 4 * STEP, p)];
    const by = top > TOP - STEP ? DOWN : STEP;
    r(2 * Math.round(left / 2), by * Math.round(top / by), 2 * ACROSS2, DOWN, PALE);
  };
  var phone = (t, gone) => {
    const { drop } = paint;
    const isBuzzing = t >= IS_UP2 && t < STILLS;
    const down = Math.max(TALL3 * (1 - popUp2(t / IS_UP2)) + TALL3 * (paint.isCoarse ? ease(t, ...SINKS_THERE) : ease(t, SINKS, PHONE_LASTS)), 0) + HEIGHT * gone;
    if (paint.isCoarse) {
      paint.drop += DOWN * Math.round(down / DOWN);
      r(LEFT_AT + 1, 24, 12, 24, GRAY);
      r(LEFT_AT + 3, 28, 8, 16, SCREEN3);
    } else {
      const x = LEFT_AT + (isBuzzing ? Math.floor(t * 1.5) % 2 === 0 ? -0.5 : 0.5 : 0);
      paint.drop += down;
      put(x + 1, TOP, WIDE5 - 2, TALL3, GRAY);
      put(x, TOP + 1, WIDE5, TALL3 - 2, GRAY);
      put(x + 1.5, TOP + 2, WIDE5 - 3, TALL3 - 4, SCREEN3);
      [TOP + 3, TOP + TALL3 - 4].forEach((y) => put(x + 4.5, y, 3, 1, GRAY));
      if (isBuzzing) [3, 15].forEach((dy) => r(LEFT_AT + WIDE5 + 2 + Math.floor(t * 1.5 % 2), TOP + dy, 1, 4, LINE));
    }
    if (t >= 5 && t < LANDS4 && paint.isCoarse) {
      if (t >= HOPS_OUT) paint.drop = drop + DOWN * Math.round(HEIGHT * gone / DOWN);
      hopsUp(t);
    } else if (t >= 5 && t < LANDS4) {
      const p = ease(t, HOPS_OUT, LANDS4);
      const grows = popUp2((t - 5) / 2);
      const [w, h] = [mix6(8 * grows, 24, p), mix6(6 * grows, 10, p)];
      const [cx, cy] = [mix6(LEFT_AT + WIDE5 / 2, 18, p), mix6(TOP + 11, 13, p) - 9 * Math.sin(p * Math.PI)];
      const [left, top, corner] = [half(cx - w / 2), half(Math.max(0.5, cy - h / 2)), Math.round(mix6(1, 2, p))];
      if (p > 0) paint.drop = drop + HEIGHT * gone;
      put(left, top + 1, half(w), half(h) - 2, PALE);
      put(left + corner, top, half(w) - corner * 2, half(h), PALE);
      if (p > 0.8) thought(0, HEAD2, 0, 2 * (p - 0.8));
    }
    paint.drop = drop;
  };

  // mod/hooks/mouse.ts
  var DESKTOP = "#3f70b8";
  var mix7 = (a, b, p) => a + (b - a) * p;
  var clamp2 = (n, from, to) => Math.max(from, Math.min(to, n));
  var isIn4 = (t, from, to) => t >= from && t < to;
  var along2 = (t, from, to) => clamp2((t - from) / (to - from), 0, 1);
  var into = (t, from, to) => along2(t, from, to) ** 2;
  var arc4 = (t, from, to) => t <= from || t >= to ? 0 : Math.sin((t - from) / (to - from) * Math.PI);
  var popUp3 = (p) => p <= 0 ? 0 : 1 + 2.4 * (Math.min(1, p) - 1) ** 3 + 1.4 * (Math.min(1, p) - 1) ** 2;
  var picture3 = (x, y, rows) => rows.forEach((row, j) => {
    for (const run of row.matchAll(/([^.])\1*/g)) put(Math.round(x) + run.index, Math.round(y) + j, run[0].length, 1, run[1] === "i" ? INK : PAPER);
  });
  var SMALL3 = ["w......", "ww.....", "wiw....", "wiiw...", "wiiiw..", "wiiiiw.", "wiiwwww", "wwiw...", "w.www.."];
  var LARGE = ["ww......", "wiw.....", "wiiw....", "wiiiw...", "wiiiiw..", "wiiiiiw.", "wiiiiiiw", "wiiiiwww", "wiiwiiw.", "wiw.wiiw", "ww..wwww"];
  var HUGE = [
    "ww..........",
    "wiw.........",
    "wiiw........",
    "wiiiw.......",
    "wiiiiw......",
    "wiiiiiw.....",
    "wiiiiiiw....",
    "wiiiiiiiw...",
    "wiiiiiiiiw..",
    "wiiiiiiiiiw.",
    "wiiiiiiwwwww",
    "wiiiwiiw....",
    "wiiwwiiiw...",
    "wiw..wiiw...",
    "ww...wiiiw..",
    "w.....www..."
  ];
  var through2 = (t, stops) => {
    const next = stops.findIndex(([at3]) => t < at3);
    const i = next === -1 ? stops.length - 1 : Math.max(1, next);
    const [[from, a, b], [to, c, d]] = [stops[i - 1] ?? [0, 0, 0], stops[i] ?? [0, 0, 0]];
    const p = ease(t, from, to);
    return [mix7(a, c, p), mix7(b, d, p) - (to - from > 5 ? 2 * Math.sin(p * Math.PI) : 0)];
  };
  var TICK2 = ["......w", ".....ww", "w...ww.", "ww.ww..", ".www...", "..w...."];
  var [OPENS3, FIELD, TYPES2, TYPED2, PRESSES, SHUTS, AGAIN2] = [11, 23, 27, 44, 53, 56, 62];
  var ICONS = [GOLD, MINT];
  var isTypingAt = (way, t) => way === 0 && isIn4(t % AGAIN2, TYPES2, TYPED2);
  var POINTER = ["kkk", "kk.", "k.k"];
  var coarseDesktop = (x, y, w, h, t) => {
    const [n, p, dot2] = [Math.floor(t / AGAIN2) % ICONS.length, t % AGAIN2, paint.isCoarsest ? 4 : 2];
    const icon = y + 2 + n * 8;
    const [left, top, wide, tall] = [x + 12, y + 2, w - 14, h - 8];
    const isOpen = isIn4(p, OPENS3 + 2, SHUTS + 2);
    r(x, y, w, h, DESKTOP);
    ICONS.forEach((color, i) => r(x + 2, y + 2 + i * 8, 6, 4, color));
    if (isOpen) {
      r(left, top, wide, tall, PAPER);
      r(left + 2, top + 4, Math.max(2, Math.round((wide - 6) * along2(p, TYPES2, TYPED2))), dot2, isIn4(p, FIELD, SHUTS + 2) ? CLAY : LINE);
      r(left + wide - 8, top + tall - 6, 6, 4, p > PRESSES - 1 ? INK : GREEN);
    }
    const rest = [x + w - 12, y + h - 10];
    const field = [left + 4, top + 4 + dot2 * 2];
    const press = [left + wide - 6, top + tall - 2];
    const [a, b] = through2(p, [[0, ...rest], [8, x + 8, icon + 4], [15, x + 8, icon + 4], [FIELD, ...field], [TYPED2, ...field], [PRESSES - 2, ...press], [SHUTS, ...press], [AGAIN2, ...rest]]);
    within(x, y, x + w, y + h, () => dotted(4 * Math.round(a / 4), b, POINTER, { k: INK }));
  };
  var desktop = (x, y, w, h, t) => {
    if (paint.isCoarse) return coarseDesktop(x, y, w, h, t);
    const [n, p] = [Math.floor(t / AGAIN2) % ICONS.length, t % AGAIN2];
    r(x, y, w, h, DESKTOP);
    r(x, y + h - 3, w, 3, "#26343c");
    times(3, (i) => r(x + 2 + i * 4, y + h - 2, 2, 1, pick([PALE, GOLD, MINT], i)));
    const icon = (i) => [x + 2, y + 2 + i * 7];
    ICONS.forEach((color, i) => {
      const [a, b] = icon(i);
      if (i === n && isIn4(p, OPENS3 - 2, SHUTS + 3)) r(a - 1, b - 1, 7, 7, "#85a9de");
      r(a, b, 5, 5, color);
    });
    const open = popUp3(along2(p, OPENS3, OPENS3 + 4)) * (1 - into(p, SHUTS, SHUTS + 4));
    const [ix, iy] = icon(n);
    const [wide, tall] = [w - 12, h - 8];
    if (open > 0.1) {
      const [a, b, c, d] = [mix7(ix, x + 10, open), mix7(iy, y + 2, open), mix7(5, wide, open), mix7(5, tall, open)];
      r(a, b, c, d, PAPER);
      r(a, b, c, Math.min(3, d), PALE);
      if (open >= 1) {
        r(a + c - 3, b + 1, 1, 1, CLAY);
        r(a + 2, b + 5, c - 4, 4, isIn4(p, FIELD + 1, PRESSES) ? INK : LINE);
        r(a + 3, b + 6, c - 6, 2, PAPER);
        const long = Math.round((c - 8) * along2(p, TYPES2, TYPED2));
        if (long > 0) r(a + 3, b + 6, long, 2, CLAY);
        if (isIn4(p, FIELD + 1, PRESSES) && (isIn4(p, TYPES2, TYPED2) || p % 6 < 3)) r(a + 4 + long, b + 6, 1, 2, INK);
        r(a + c - 10, b + d - 6, 8, 4, p > PRESSES - 1 ? "#1d5a40" : GREEN);
      }
    }
    const rest = [x + w - 12, y + h - 13];
    const [fx, fy, bx, by] = [x + 23, y + 8, x + w - 9, y + tall - 3];
    const [px, py] = through2(p, [[0, ...rest], [8, ix + 2, iy + 2], [15, ix + 2, iy + 2], [FIELD, fx, fy], [TYPED2, fx, fy], [PRESSES - 2, bx, by], [SHUTS, bx, by], [AGAIN2, ...rest]]);
    const click = Math.round(arc4(p, 8.5, OPENS3) + arc4(p, FIELD, FIELD + 2.4) + arc4(p, PRESSES - 1.5, PRESSES + 1));
    within(x, y, x + w, y + h, () => picture3(px + click, py + click, SMALL3));
  };
  var CLICKS = [8, 21, 34, 47];
  var [COMES_IN, NEXT_FOUR] = [51, 62];
  var clickAt = (t) => CLICKS.reduce((sum, at3) => sum + arc4(t % NEXT_FOUR, at3 - 1, at3 + 1.5), 0);
  var tileAt = ([x, y, w, h], i) => {
    const [wide, tall] = [(w - 6) / 2, (h - 6) / 2];
    return [x + 2 + i % 2 * (wide + 2), y + 2 + Math.floor(i / 2) * (tall + 2), wide, tall];
  };
  var aimAt = (glass, t) => {
    const aims = CLICKS.map((at3, i) => {
      const [a2, b2, wide, tall] = tileAt(glass, i);
      return [at3, a2 + wide / 2, b2 + tall / 2 - 2];
    });
    const [, a = 0, b = 0] = aims[0] ?? [];
    return through2(t % NEXT_FOUR, [[0, a + 6, b + 9], ...aims.flatMap(([at3, x, y]) => [[at3 - 1, x, y], [at3 + 3, x, y]]), [NEXT_FOUR, a + 6, b + 9]]);
  };
  var tiles = (x, y, w, h, t) => {
    const p = t % NEXT_FOUR;
    const goes = (w + 2) * ease(p, COMES_IN, NEXT_FOUR - 1);
    r(x, y, w, h, DESKTOP);
    within(x, y, x + w, y + h, () => {
      ;
      [0, 1].forEach((next) => times(4, (i) => {
        const [a, b, wide, tall] = tileAt([x, y, w, h], i);
        const clicked2 = CLICKS[i] ?? 0;
        const [isDone, dips] = [next === 0 && p >= clicked2 + 1, next === 0 ? arc4(p, clicked2 - 0.5, clicked2 + 2.5) : 0];
        const left = Math.round(a - goes + next * (w + 2));
        r(left + dips, b + dips, wide - 2 * dips, tall - 2 * dips, isDone ? GREEN : PAPER);
        if (isDone) return picture3(left + Math.floor((wide - 7) / 2), b + Math.floor((tall - 6) / 2), TICK2);
        r(left + 2, b + 3, wide - 5, 1, LINE);
        r(left + 2, b + 6, wide - 8, 1, LINE);
      }));
      const [px, py] = aimAt([x, y, w, h], t);
      const click = Math.round(clickAt(t));
      picture3(px + click, py + click, LARGE);
    });
  };
  var [POKES, MOVES_ON, NEXT_BOX] = [6, 9, 14];
  var ROW3 = 8;
  var boxAt = ([, y, , h]) => y + (h === 26 ? 12 : 8);
  var list2 = (x, y, w, h, t) => {
    const gone = Math.floor(t / NEXT_BOX) + ease(t % NEXT_BOX, MOVES_ON, NEXT_BOX - 1);
    const isPoked = t % NEXT_BOX >= POKES;
    r(x, y, w, h, PAPER);
    within(x, y, x + w, y + h, () => times(7, (j) => {
      const i = Math.floor(gone) - 2 + j;
      const top = boxAt([x, y, w, h]) + Math.round((i - gone) * ROW3);
      const now = Math.floor(t / NEXT_BOX);
      const isDone = i < now || i === now && isPoked;
      const dips = i === now && isIn4(t % NEXT_BOX, POKES, POKES + 2) ? 1 : 0;
      r(x + 2 + dips, top + dips, 7 - 2 * dips, 6 - 2 * dips, isDone ? GREEN : LINE);
      if (!isDone) r(x + 3, top + 1, 5, 4, PAPER);
      else if (dips === 0) picture3(x + 2, top + 1, [".....w", "w...ww", "ww.ww.", ".www.."]);
      if (top + 5 < y + h) r(x + 13, top + 2, pick([15, 11, 16, 13, 9], i + 5), 2, isDone ? PALE : GRAY);
    }));
  };
  var pokeAt = (t) => {
    const p = t % NEXT_BOX;
    return 4 * (into(p, POKES - 1.5, POKES) - ease(p, POKES + 1.5, POKES + 4)) - 1.5 * arc4(p, POKES - 5, POKES - 0.5);
  };
  var MOUSE = {
    id: "mouse",
    title: "Mouse and keyboard",
    when: "While Claude uses your computer",
    turns: [
      { id: "desktop", name: "A small desktop", still: 46, screen: desktop, round: AGAIN2, calm: [0, 16, 26, 45] },
      { id: "hand", name: "With the mouse in his hand", isInApp: true, still: 25, screen: tiles, round: NEXT_FOUR, calm: [0, 11, 24, 37] },
      { id: "pointer", name: "With the pointer in his hand", isInApp: true, still: 7.5, screen: list2, round: NEXT_BOX, calm: [0] }
    ]
  };
  var wayAt2 = (way = 0) => pick(MOUSE.turns, way);
  var mouseScreen = (x, y, w, h, t, way) => wayAt2(way).screen(x, y, w, h, t);
  var mouseRest = (t, way) => {
    const { round, calm } = wayAt2(way);
    const began = Math.floor(t / round) * round;
    return began + (calm.find((at3) => began + at3 >= t) ?? round);
  };
  var seatFor = (way) => way === void 0 || way % MOUSE.turns.length === 0 ? void 0 : way;
  var MAT = "#33443c";
  var mouse = (x, down, low, at3 = 1) => {
    r(x, 42 + down, 9, 4 - down, PALE);
    r(x - 1, 43 + down, 11, 3 - down, PALE);
    r(x + 6, 42 + down, 1, 2, GRAY);
    hand(x + at3, 38 + down + low);
  };
  var withMouse = ({ computer: computer2, glass, behind: behind2, desk, low, watch: watch2 }, t) => {
    const [px, py] = aimAt(glass, t);
    const [mx, my] = [Math.round(((px - glass[0]) / glass[2] - 0.4) * 5), Math.max(0, Math.round(((py - glass[1]) / glass[3] - 0.4) * 2))];
    const down = Math.round(clickAt(t));
    behind2();
    if (computer2 === 0) {
      desk.keys();
      r(-9, 46, 20, 2, MAT);
      legs(12, 44);
      stub(8, 37);
      stub(35, 35, true);
      body(12, 27, 17);
      hand(39, 35 + low[1]);
      watch2(19, 31);
      mouse(clamp2(mx, -1, 1), down, low[0], 5);
    } else if (computer2 === 1) {
      const x = 1 + mx;
      r(x + 3, 40, 26, 2, PALE);
      r(x + 1, 42, 28, 2, PALE);
      r(x, 44, 29, 2, PALE);
      r(x + 33, 38 + down, 4, 4, GRAY);
      r(x + 30, 40 + down, 7, 2 - down, PALE);
      r(x + 30, 41 + down, 9, 3 - down, PALE);
      r(x + 30, 44, 10, 2, PALE);
      r(x, 46, 40, 2, GRAY);
      r(x + 40, 45, 53 - x - 40, 1, GRAY);
      legs(6 + mx, 36);
      stub(2 + mx, 28 - my);
      stub(29 + mx, 28 - my, true);
      body(6 + mx, 20 + down, 16 - down);
      watch2(13 + mx, 24 + down);
    } else if (computer2 === 2) {
      stub(8, 32);
      stub(35, 34 + my, true);
      body(12, 23, 20);
      watch2(19, 27);
      r(0, 42, 27, 4, PALE);
      r(0, 46, 27, 2, GRAY);
      keys(3, 43, 6, 4);
      r(30, 46, 19, 2, MAT);
      hand(8, 36 + low[0]);
      mouse(35 + mx, down, low[1]);
    } else if (computer2 === 3) {
      r(33, 46, 18, 2, MAT);
      stub(6, 36);
      stub(33, 35 + my, true);
      body(10, 28, 18);
      r(12, 46, 5, 2, HAND);
      r(27, 46, 5, 2, HAND);
      watch2(17, 32);
      mouse(36 + mx, down, low[1]);
    } else {
      Object.assign(paint, { lid: 32, isAside: true });
      body(10, 20, 14);
      Object.assign(paint, { lid: void 0, isAside: false });
      watch2(15, 24);
      desk.keys();
      r(36, 46, 20, 2, MAT);
      dressed.hold?.(2, 41 + low[0]);
      hand(2, 41 + low[0]);
      mouse(38 + mx, down, low[1]);
    }
  };
  var AT_SCREEN = [[27, 17, 0], [20, 16, 0], [23, 20, 4], [28, 18, 0], [20, 14, 3]];
  var movedTo = (way, computer2, glass) => seatFor(way) === 2 ? glass[0] - 27 - ([12, 6, 12, 10, 10][computer2] ?? 12) : 0;
  var withPointer = ({ computer: computer2, glass, behind: behind2, desk, low, watch: watch2 }, t) => {
    const [y, h, along3] = AT_SCREEN[computer2] ?? AT_SCREEN[0];
    const [tipX, tipY] = [glass[0] + 3, boxAt(glass) + 6 - Math.round(pokeAt(t))];
    const x = tipX - 30;
    const down = 3 * low[1];
    const holds2 = Math.min(tipY + 11, 44);
    const keyboard = () => {
      const { origin } = paint;
      paint.origin += along3;
      desk.keys();
      paint.origin = origin;
    };
    behind2();
    if (computer2 === 0 || computer2 === 1) keyboard();
    if (computer2 === 0) legs(x, 44);
    if (computer2 === 1) legs(x, 36);
    stub(x - 4, y + 9);
    stub(x + 23, Math.min(holds2, y + h - 5), true);
    if (computer2 === 4) Object.assign(paint, { lid: 32, isAside: true });
    body(x, y, h);
    if (computer2 === 4) Object.assign(paint, { lid: void 0, isAside: false });
    if (computer2 === 3) [2, 17].forEach((q) => r(x + q, 46, 5, 2, HAND));
    watch2(x + 7, y + 4);
    if (computer2 === 2 || computer2 === 4) keyboard();
    if (computer2 === 4) dressed.hold?.(5, 41 + low[0]);
    if (computer2 === 2 || computer2 === 4) hand(computer2 === 2 ? x - 4 : 5, (computer2 === 2 ? 36 : 41) + low[0]);
    picture3(tipX, tipY + down, HUGE);
    hand(tipX - 3, holds2 + down);
  };
  var atMouse = (way, seated, t) => (seatFor(way) === 2 ? withPointer : withMouse)(seated, t);

  // mod/hooks/scenes.ts
  var rowsIn = (h) => Math.floor((h - 1) / 4);
  var BLACK2 = "#0c0c0c";
  var TERM_GREEN2 = "#5fd38a";
  var TERM_GRAY2 = "#8b9691";
  var COMMANDS = [[3, 4, 6], [4, 2, 7], [3, 3, 3, 5], [5, 8]];
  var OUTPUT = [[4, 7, 3, 6], [2, 5, 9, 4], [6, 3, 5], [3, 8, 2, 7], [5, 4, 4, 8], [2, 11, 3], [7, 5, 6]];
  var words = (x, y, room, lengths, first, rest) => {
    let at3 = 0;
    lengths.forEach((length, i) => {
      if (at3 < room) r(x + at3, y, Math.min(length, room - at3), 2, i === 0 ? first : rest);
      at3 += length + 1;
    });
    return x + Math.max(0, Math.min(at3, room));
  };
  var prompt = (x, y) => {
    if (paint.isCoarse) return r(x, y, 2, 2, TERM_GREEN2);
    r(x, y - 1, 1, 1, TERM_GREEN2);
    r(x + 1, y, 1, 1, TERM_GREEN2);
    r(x, y + 1, 1, 1, TERM_GREEN2);
  };
  var batchLine = (n, line, x, room) => {
    if (line > 0) return void words(x, 0, room, pick(OUTPUT, n * 3 + line), line === 3 ? TERM_GREEN2 : (n + line) % 3 === 0 ? GOLD : TERM_GRAY2, TERM_GRAY2);
    prompt(x, 1);
    words(x + 4, 0, room - 4, pick(COMMANDS, n), PAPER, PAPER);
  };
  var HATS2 = [GOLD, GREEN, BLUE, RED, "#ee8fb4", MINT, "#a89af0", PALE];
  var hatOf3 = (id) => pick(HATS2, id);
  var knownBy = ({ helpers }, id) => ({ color: hatOf3(id), worn: worn(helpers.find((one) => one.id === id)?.wears) });
  var isCut = ({ cut, leaving = -1, reads: reads2 }) => cut !== void 0 && leaving >= 0 && reads2 === void 0;
  var isLit = (t) => t % 10 < 6;
  var page2 = (x, y, w, rows, first, short, line) => within(x, y + 1, x + w, y + 1 + rows * 4, () => times(rows + 1, (j) => {
    const i = first - Math.ceil(short / 4) + j;
    line(i, y + 2 + (i - first) * 4 + short);
  }));
  var sweep = (x, y, w, by, before, after2) => {
    const edge2 = x + Math.round(w * Math.max(0, Math.min(1, by)));
    within(x, y, edge2, y + 4, after2);
    within(edge2, y, x + w, y + 4, before);
  };
  var LAST_LINE = 44;
  var SCREENS = {
    /** A terminal: a command is typed at the prompt, then its output prints line by line. */
    command(x, y, w, h, t, _, pause, __, red) {
      r(x, y, w, h, BLACK2);
      const rows = rowsIn(h);
      const p = t % 60;
      const isTyping = p < 32;
      const last = Math.floor(t / 60) * 5 + (isTyping ? 1 : 1 + Math.min(4, Math.floor((p - 32) / 4))) + 40;
      times(rows, (j) => {
        const i = last - rows + j;
        const top = y + 2 + j * 4;
        const room = w - 4;
        if (i % 5 !== 0) return words(x + 2, top, room, pick(OUTPUT, i), i % 5 === 4 ? TERM_GREEN2 : i % 3 === 0 ? GOLD : TERM_GRAY2, TERM_GRAY2);
        const isNow = i === last - 1;
        const typed = isNow && isTyping ? Math.floor(p * 0.75) : room - 4;
        prompt(x + 2, top);
        const end = words(x + 6, top, Math.min(room - 7, typed), pick(COMMANDS, i / 5), PAPER, PAPER);
        if (isNow && (pause === void 0 ? p < 26 || p % 6 < 3 : isLit(pause))) r(typed > 0 ? end + 1 : end, top - 1, 2, 3, TERM_GREEN2);
      });
      red?.rounds.forEach((round, i) => {
        const j = rows - last + round * 5 + LAST_LINE;
        if (j >= 0 && j < rows) redLine(x, y + 2 + j * 4, w, i === red.rounds.length - 1 ? red.by : 1);
      });
    },
    /** A page filling with lines of writing. */
    reply(x, y, w, h, t, _, pause) {
      r(x, y, w, h, PAPER);
      const rows = rowsIn(h);
      const p = t % 12;
      const last = Math.floor(t / 12) + 1 + rows * 5;
      times(rows, (j) => {
        const i = last - rows + j;
        const isNow = j === rows - 1;
        const length = pick([0.5, 1, 0.9, 1, 0.6], i) * (w - 5);
        const typed = isNow ? Math.min(length, (p + 1) * length / 9) : length;
        r(x + 2, y + 2 + j * 4, typed, 2, i % 5 === 0 ? CLAY : LINE);
        if (isNow && (pause === void 0 || isLit(pause))) r(x + 3 + typed, y + 2 + j * 4, 1, 2, INK);
      });
    },
    /** An editor: one line is struck out and a new one typed in its place, then the next, on down an endless file. */
    code(x, y, w, h, t, _, pause) {
      r(x, y, w, h, "#26343c");
      const rows = rowsIn(h);
      const edits = Math.max(1, rows - 2);
      const round = Math.floor(t / 56);
      const p = t % 56;
      const first = round - round % edits;
      const short = round > 0 && round === first ? Math.round(edits * 4 * Math.max(0, 1 - p / 5)) : 0;
      page2(x, y, w, rows, first, short, (i, top) => {
        const indent = pick([0, 3, 3, 6, 6, 3, 0, 3], i);
        const length = (w - 5 - indent) * pick([0.6, 0.8, 0.5, 0.75, 0.9, 0.6, 0.4, 0.8], i);
        const plain2 = (long) => {
          r(x + 2 + indent, top, long * 0.35, 2, pick([BLUE, GOLD, MINT], i));
          r(x + 3 + indent + long * 0.35, top, long * 0.6, 2, PALE);
        };
        const marked = (long, back, ink2) => {
          r(x + 1, top - 1, w - 2, 4, back);
          r(x + 2 + indent, top, long, 2, ink2);
        };
        const change = (by, before, after2) => sweep(x + 1, top - 1, w - 2, by, before, after2);
        const rewritten = () => plain2((length * 1.1 - 1) / 0.95);
        const struck = () => marked(length * Math.min(1, (23 - p) / 7), "#5a2a2e", "#e0676f");
        const typed = Math.max(0, Math.min(length * 1.1, (p - 23) * 1.2));
        if (i > round + 1 || i < 1) return plain2(length);
        if (i <= round) return rewritten();
        if (p < 23) return change((p - 4) / 3, () => plain2(length), struck);
        change(p < 50 ? (p - 22) / 3 : (55 - p) / 3, p < 50 ? struck : rewritten, () => marked(typed, "#1f4a3a", MINT));
        if (pause === void 0 ? p < 46 : isLit(pause)) r(x + 3 + indent + typed, top, 1, 2, PAPER);
      });
    },
    /** A page being read, one highlighted line at a time. From its last line it scrolls on, until that line is the first. */
    read(x, y, w, h, t) {
      r(x, y, w, h, PAPER);
      const rows = rowsIn(h);
      const most = Math.max(1, rows - 1);
      const now = Math.floor(t / 7);
      const first = now - now % most;
      const short = now > 0 && now === first ? Math.round(most * 4 * (1 - t % 7 / 6)) : 0;
      page2(x, y, w, rows, first, short, (i, top) => {
        if (i === now) r(x + 1, top - 1, w - 2, 4, GOLD);
        if (i !== now || !paint.isCoarse) r(x + 2, top, pick([0.9, 1, 0.7, 0.95, 0.5, 1, 0.8], i) * (w - 5), 2, i === now ? INK : LINE);
      });
    },
    /** A browser: an address bar, then a page that loads, and scrolls on to more that loads. */
    web(x, y, w, h, t) {
      const p = t % 60;
      const round = Math.floor(t / 60);
      const rows = rowsIn(h - 14);
      const tall = h - 5;
      const short = round > 0 ? Math.round(tall * Math.max(0, 1 - p / 9)) : 0;
      const part = (top, n, loaded) => {
        within(x, top, x + w, top + 6 + (n > 0 ? 7 : Math.max(0, Math.min(7, (loaded - 8) * 2.4))), () => {
          r(x + 2, top + 6, w - 4, 7, BLUE);
          r(x + 4, top + 9, 6, 4, GREEN);
          r(x + w - 8, top + 7, 3, 3, GOLD);
        });
        times(rows, (j) => {
          if (loaded > 14 + j * 5) r(x + 2, top + 15 + j * 4, pick([1, 0.8, 0.95, 0.6], j + n) * (w - 5), 2, LINE);
        });
      };
      r(x, y, w, h, PAPER);
      within(x, y + 5, x + w, y + h, () => {
        if (short > 0) part(y + short - tall, round - 1, 60);
        part(y + short, round, p);
      });
      r(x, y, w, 4, PALE);
      r(x + 2, y + 1, w - 4, 2, PAPER);
      if (p < 30) r(x, y + 4, w * p / 30, 1, CLAY);
    },
    /** A bar for every agent, those that aren't beside him too. In a very narrow window, a call with up to two instead. And of a large workflow how many are done. */
    team(x, y, w, h, t, crew) {
      const { helpers, room, most: allowed = MOST_HELPERS, swarm } = crew;
      if (swarm !== void 0) return swarmScreen(x, y, w, h, swarm, () => SCREENS.team(x, y, w, h, t, { ...crew, swarm: void 0 }));
      if (helpers.length === 0) return blank(x, y, w, h, t);
      r(x, y, w, h, INK);
      if (room > 0 || allowed < MOST_HELPERS) {
        const agents = everyAgent(crew);
        const easily = Math.floor((h - 1) / 4);
        const most = agents.length > 3 * easily && !paint.isCoarse ? Math.floor(h / 4) : easily;
        const across = Math.min(3, Math.ceil(agents.length / most));
        const down = Math.min(most, Math.ceil(agents.length / across));
        const gap = Math.max(4, Math.min(8, Math.floor((h - 1) / down)));
        const thick = gap > 5 ? 3 : 2;
        const wide = Math.floor((w - 3) / across);
        const first = y + Math.floor((h - down * gap + gap - thick) / 2);
        return agents.slice(0, across * down).forEach((helper, i) => {
          const left = x + 2 + Math.floor(i / down) * wide;
          const top = first + i % down * gap;
          const from = across === 1 ? 5 : across === 2 ? 3 : 0;
          const long = wide - from - 1;
          const soFar = Math.min(0.92, 1 - 1 / (1 + helper.age / 300));
          const filled = helper.cut === void 0 ? soFar + (1 - soFar) * ease(helper.leaving ?? 0, 0, 5) : soFar;
          const ink2 = isCut(helper) ? GRAY : hatOf3(helper.id);
          if (from > 0) r(left, top, from - 2 + (across === 2 ? 1 : 0), thick, ink2);
          r(left + from, top, long, thick, "#3a4742");
          r(left + from, top, Math.max(1, filled * long), thick, ink2);
        });
      }
      const calls2 = helpers.slice(0, 2);
      const tile = Math.floor((w - 1 - calls2.length) / calls2.length);
      calls2.forEach((helper, i) => {
        const { id, isBlinking } = helper;
        const left = x + 1 + i * (tile + 1);
        if (isCut(helper)) return callDrops(left, y + 1, tile, h - 2, helper.cut === "failed");
        const middle = left + Math.floor(tile / 2);
        const p = t + i * 13;
        const tap = p % 26 < 19 ? Math.floor(p / 2) % 2 : -1;
        const top = y + Math.floor(h / 2) - 4 + (tap === 1 ? 1 : 0);
        const desk = y + Math.floor(h / 2) + 2;
        const { color, worn: on } = knownBy(crew, id);
        r(left, y + 1, tile, h - 2, "#33443c");
        if (on?.character !== void 0) return within(left, y + 1, left + tile, y + h - 1, () => on.character?.(middle - 7, desk + 6, { is: "working", t: p, from: [0, 0] }));
        r(middle - 6, top, 12, desk + 5 - top, CLAY);
        if (on === void 0) ownHat(middle - 6, top, color);
        within(left, y + 1, left + tile, desk + 5, () => on?.body(middle - 6, top, desk + 5));
        on?.face(middle - 4, top + 2);
        if (isBlinking === true) {
          r(middle - 4, top + 3, 2, 1, INK);
          r(middle + 2, top + 3, 2, 1, INK);
        } else {
          r(middle - 4, top + 2, 1, 2, INK);
          r(middle + 3, top + 2, 1, 2, INK);
        }
        r(middle - 5, desk, 10, 5, PALE);
        r(middle - 1, desk + 2, 2, 1, CLAY);
        r(middle - 7, desk + 5, 14, 1, GRAY);
        r(middle - 7, desk + (tap === 0 ? 3 : 2), 2, 2, HAND);
        r(middle + 5, desk + (tap === 1 ? 3 : 2), 2, 2, HAND);
      });
    },
    stuck: signal,
    /** The desktop of this computer, or what he has in his hand for it, whichever way it is this time. */
    mouse: (x, y, w, h, t, _, __, way) => mouseScreen(x, y, w, h, t, way)
  };
  var RESTS2 = {
    command: (t) => Math.ceil(t / 60) * 60,
    reply: (t) => Math.max(t, t - t % 12 + 8),
    code: (t) => Math.max(t, t - t % 56 + 46) + (t % 56 > 52 ? 102 - t % 56 : 0),
    read: (t) => t - t % 7 + 6,
    web: (t) => Math.max(t, t - t % 60 + 30),
    team: (t) => t,
    stuck: signalRest,
    mouse: mouseRest
  };
  var restOf = ({ act, t, way }) => act === "shield" || act === "zeds" || act === "plan" || act === "lock" ? t : RESTS2[act](t, way);
  var blank = (x, y, w, h, t) => {
    r(x, y, w, h, BLACK2);
    prompt(x + 2, y + 2);
    if (t % 10 < 5) r(x + 6, y + 1, 2, 3, TERM_GREEN2);
  };
  var tapOf = ({ hands, beat, isPressing }) => {
    if (hands === "still") return isPressing === true ? 1 : -1;
    if (hands === "try") return beat % TRY < 3 ? 1 : -1;
    if (hands === "scroll") return beat % 14 < 2 ? 1 : -1;
    return beat % 30 < 24 ? Math.floor(beat / 2) % 2 : -1;
  };
  var HOPS2 = { type: [48, 60], scroll: [16, 64], try: [16, TRY] };
  var isFromRight = (beat) => Math.floor(beat / 8) % 2 === 1;
  var handsFor = (scene) => scene === "command" || scene === "reply" || scene === "code" ? "type" : scene === "stuck" ? "try" : "scroll";
  var watch = (left, y, pose) => {
    const [across, down] = [left + paint.lean + (pose.aside ? Math.min(2, paint.toMinis) : pose.ex ?? 0), y + Math.round(paint.dip) + (pose.ey ?? 0) - (pose.isThinking === true ? 1 : 0)];
    if (paint.turned === 0) eyes(across, down, pose.look ?? "open");
    else turnedFace(paint.head[0], Math.round(across), Math.round(down), 12);
  };
  var monitor2 = (screen) => {
    if (paint.isCoarse) r(60, 33, 8, 12, GRAY);
    else r(61, 33, 6, 12, GRAY);
    r(46, 4, 36, 30, GRAY);
    screen(48, 6, 32, 26);
    r(53, 44, 22, 4, PALE);
  };
  var SPARK = [
    "..#...#..",
    "...#.#...",
    "#..#.#.#.",
    ".######..",
    "...######",
    "######...",
    "..#.#.#..",
    ".#..#..#.",
    "....#...."
  ];
  var computer = (about, draw2) => ({ ...about, draw: (pose) => draw2(pose, about.desk) });
  var COMPUTER_LIST = [
    // Right up against it, one stub on the keys.
    computer(
      {
        id: "laptop",
        name: "Laptop",
        head: 27,
        front: 16,
        place: { glass: [48, 14, 32, 25], middle: 24, eyes: 31, stub: [8, 35], side: [37, 25], pass: [31, 35], hands: [void 0, [39, 35]] },
        desk: {
          behind: (screen) => {
            r(46, 12, 36, 30, GRAY);
            screen(48, 14, 32, 25);
          },
          keys: () => {
            r(40, 41, 44, 4, PALE);
            r(40, 45, 44, 3, GRAY);
            keys(43, 42, 10, 4);
          }
        },
        bed: () => ON_LAPTOP
      },
      (pose, desk) => {
        const down = tapOf(pose) === 1 ? 1 : 0;
        const { lift = 0, low } = pose;
        desk.behind(pose.screen);
        desk.keys();
        legs(12, 44);
        stub(8, 35 + down - lift);
        stub(35, 35 + down, true);
        body(12, 27 + down, 17 - down);
        hand(39, (down ? 38 : 35) + (low?.[1] ?? 0));
        watch(19, 31 + down, pose);
      }
    ),
    // Too small to reach, so he hops from key to key.
    computer(
      {
        id: "giant",
        name: "Giant keyboard",
        head: 20,
        front: 16,
        place: { glass: [46, 8, 34, 28], middle: 18, eyes: 24, stub: [2, 28], side: [33, 21], pass: [29, 29], hands: [void 0, void 0] },
        desk: {
          // The screen stands on a foot of its own, clear of the keyboard.
          behind: (screen) => {
            r(44, 6, 38, 34, GRAY);
            screen(46, 8, 34, 28);
            r(60, 40, 6, 5, GRAY);
            r(53, 45, 20, 3, PALE);
          },
          keys: () => {
            r(2, 40, 39, 4, PALE);
            r(2, 44, 39, 4, GRAY);
            keys(5, 41, 9, 4);
          }
        },
        bed: onGiant
      },
      (pose, desk) => {
        const [lasts, again] = pose.hands === "still" ? [0, Infinity] : HOPS2[pose.hands];
        const beat = pose.beat % again;
        const isHopping = beat < lasts;
        const u = isHopping ? beat % 8 / 8 : 0;
        const isLeft = isFromRight(beat) && (isHopping || pose.hands === "still");
        const height = u < 0.75 ? Math.round(Math.sin(u / 0.75 * Math.PI) * 5) : 0;
        const across = 8 * Math.min(1, u / 0.75);
        const x = isLeft ? 14 - across : 6 + across;
        const lift = height > 0 ? 2 : 0;
        desk.behind(pose.screen);
        desk.keys();
        if (u >= 0.75) r((isLeft ? 6 : 14) + 2, 40, 20, 2, GOLD);
        legs(x, 36 - height);
        stub(x - 4, 28 - height - lift - (pose.lift ?? 0));
        stub(x + 23, 28 - height - lift, true);
        body(x, 20 - height);
        watch(x + 7, 24 - height, pose);
      }
    ),
    // Behind it, both stubs going, glancing across at the monitor.
    computer(
      {
        id: "big",
        name: "Big keyboard",
        head: 23,
        front: 16,
        place: { glass: [48, 6, 32, 26], middle: 24, eyes: 27, stub: [8, 32], side: [37, 20], pass: [35, 22], hands: [[8, 36], [36, 36]] },
        desk: {
          behind: monitor2,
          keys: () => {
            if (paint.isCoarse) return times(10, (i) => r(4 + i * 4, 44, 4, 4, i % 2 === 0 ? PALE : GRAY));
            r(4, 42, 40, 4, PALE);
            r(4, 46, 40, 2, GRAY);
            keys(7, 43, 9, 4);
          }
        },
        bed: onBig
      },
      (pose, desk) => {
        const tap = tapOf(pose);
        const down = tap === 1 ? 1 : 0;
        const { lift = 0, low } = pose;
        desk.behind(pose.screen);
        stub(8, 32 + down - lift);
        stub(35, 32 + down, true);
        body(12, 23 + down, 20);
        watch(19, 27 + down, pose);
        desk.keys();
        if (!hasNote()) hand(8 - lift / 3, (tap === 0 ? 39 : 36) - lift * 2 + (low?.[0] ?? 0));
        hand(36, (tap === 1 ? 39 : 36) + (low?.[1] ?? 0));
      }
    ),
    // Sitting on the floor with just his toes out, the keyboard pulled in close.
    computer(
      {
        id: "small",
        name: "Small keyboard",
        head: 28,
        front: 16,
        place: { glass: [48, 6, 32, 26], middle: 22, eyes: 32, stub: [6, 36], side: [36, 21], pass: [34, 22], hands: [void 0, [36, 37]] },
        desk: {
          behind: monitor2,
          keys: () => {
            r(34, 44, 16, 4, PALE);
            keys(36, 45, 5, 3);
          }
        },
        bed: () => ON_SMALL
      },
      (pose, desk) => {
        const down = tapOf(pose) === 1 ? 1 : 0;
        desk.behind(pose.screen);
        stub(6, 36 + down - (pose.lift ?? 0));
        stub(33, 36 + down, true);
        body(10, 28 + down, 18 - down);
        r(12, 46, 5, 2, HAND);
        r(27, 46, 5, 2, HAND);
        watch(17, 32 + down, pose);
        desk.keys();
        hand(36, (down ? 40 : 37) + (pose.low?.[1] ?? 0));
      }
    ),
    // Facing out behind it, his work in a window beside him.
    computer(
      {
        id: "behind",
        name: "Behind the laptop",
        head: 20,
        front: 12,
        place: { glass: [44, 6, 36, 24], middle: 22, eyes: 24, stub: [3, 28], side: [35, 18], pass: [31, 20], hands: [[2, 41], [38, 41]] },
        desk: {
          behind: (screen) => {
            r(42, 2, 40, 30, GRAY);
            r(42, 2, 40, 4, PALE);
            r(44, 3, 2, 2, RED);
            r(47, 3, 2, 2, GOLD);
            r(50, 3, 2, 2, GREEN);
            screen(44, 6, 36, 24);
          },
          keys: () => {
            r(6, 32, 32, 14, PALE);
            if (paint.isCoarse) r(20, 36, 4, 4, CLAY);
            else {
              put(20, 36, 4.5, 5.5, CLAY);
              put(19.5, 36.5, 5.5, 4.5, CLAY);
              stamp(20, 36.5, SPARK, { "#": PAPER });
            }
            r(2, 45, 40, 3, GRAY);
          }
        },
        bed: () => OVER_LID
      },
      (pose, desk) => {
        const tap = tapOf(pose);
        const down = tap === 1 ? 1 : 0;
        const { lift = 0, low } = pose;
        const look = pose.hands === "still" || pose.hands === "try" ? 0 : pick([0, 1, 1, 0], Math.floor(pose.t / 9));
        desk.behind(pose.screen);
        Object.assign(paint, { lid: 32, isAside: true });
        body(10, 20 + down, 14);
        Object.assign(paint, { lid: void 0, isAside: false });
        watch(15 + look, 24 + down, pose);
        desk.keys();
        const [x, y] = [2 + lift * 0.8, (tap === 0 && dressed.hold === void 0 ? 38 : 41) - lift * 2.6 + (low?.[0] ?? 0)];
        dressed.hold?.(x, y);
        if (!hasNote()) hand(x, y);
        hand(38, (tap === 1 ? 38 : 41) + (low?.[1] ?? 0));
      }
    )
  ];
  var COMPUTERS = COMPUTER_LIST.length;
  var computerAt = (place) => pick(COMPUTER_LIST, place);
  var HOPPER = COMPUTER_LIST.findIndex(({ id }) => id === "giant");
  var SLEEPS_AT = COMPUTER_LIST.findIndex(({ id }) => id === "big");
  var JUMP = 13;
  var SPARKS = [3, 11];
  var jumpAt = (t, high) => {
    const arc5 = (from, to) => t <= from || t >= to ? 0 : (t - from) / (to - from);
    const hop2 = (p) => 4 * p * (1 - p);
    const give = (p) => Math.sin(p * Math.PI);
    return {
      up: high * (hop2(arc5(1.5, 7)) + 0.5 * hop2(arc5(8, 11.7))),
      squash: high * (0.22 * give(arc5(0, 1.5)) + 0.22 * give(arc5(7, 8)) + 0.15 * give(arc5(11.7, JUMP)))
    };
  };
  var stand = (look, glance = 0, arms = 0, squash2 = 0) => {
    legs(12, 44);
    stub(8, 36 - arms + squash2);
    stub(35, 36 - arms + squash2, true);
    body(12, 28 + squash2, 16 - squash2);
    eyes(16 + glance, 32 + squash2, look, 14);
  };
  var STANDS_UP = 10;
  var movedAt = ({ computer: computer2, mouse: mouse2, beat }) => mouse2 !== void 0 ? movedTo(mouse2, computer2, computerAt(computer2).place.glass) : computer2 === HOPPER && isFromRight(beat) ? 8 : 0;
  var shifted = (x, y, draw2) => {
    const { origin, drop } = paint;
    Object.assign(paint, { origin: origin + x, drop: drop + y });
    draw2();
    Object.assign(paint, { origin, drop });
  };
  var standsUp = ({ down, desk: left }, t, screen, instead) => {
    const togo = 1 - ease(t, 0, STANDS_UP);
    const under = down * (1 - t / STANDS_UP) ** 2;
    if (left === void 0) return shifted(0, under, instead ?? (() => stand("open")));
    const { head, place, desk } = computerAt(instead === void 0 ? left.computer : 0);
    const sinks = (HEIGHT - down) * (t / STANDS_UP) ** 2;
    const isBehind = instead === void 0 && left.computer > HOPPER;
    shifted(0, down + sinks, () => {
      desk.behind(screen(left.shown));
      if (!isBehind) desk.keys();
    });
    if (instead !== void 0) return shifted(0, under, instead);
    shifted((place.middle - 24 + movedAt(left)) * togo, Math.min(0, head - 28 + sinks) + under, () => stand("open", 3 * togo));
    if (isBehind) shifted(0, down + sinks, desk.keys);
  };
  var smiles = (t, arms = 0, squash2 = 0) => stand(t < 23 ? "happy" : "open", 0, arms, squash2);
  var hopsTwice = (t) => {
    const { up, squash: squash2 } = jumpAt(t, 7);
    if (t >= SPARKS[0] && t < SPARKS[1]) {
      const u = (t - SPARKS[0]) / (SPARKS[1] - SPARKS[0]);
      const spread = 1 - (1 - u) ** 2;
      const sparks = [[-20, -8, GOLD], [-11, -15, GREEN], [0, -18, PALE], [11, -15, RED], [20, -8, GOLD]];
      sparks.forEach(([dx, dy, color]) => r(23 + dx * spread, 28 + dy * spread, u > 0.7 ? 1 : 2, u > 0.7 ? 1 : 2, color));
    }
    paint.drop -= up;
    smiles(t, Math.min(4, up), Math.round(squash2));
  };
  var CHEER = {
    id: "done",
    title: "Finished",
    when: "Once an answer is done",
    mayBeNone: true,
    without: "He only smiles.",
    turns: [{ id: "hops", name: "Hops twice", lasts: JUMP, still: 6, draw: hopsTwice }]
  };
  var letterZ = (x, y, isBig, first, last) => {
    if (paint.isCoarse) return first <= Math.min(last, isBig ? 3 : 2) ? put(x, y, 4, 8, signed(LINE, isBig ? "Z" : "z")) : void 0;
    const rows = isBig ? ["####", "..#.", ".#..", "####"] : ["###", ".#.", "###"];
    rows.forEach((row, j) => {
      if (j < first || j > last) return;
      const from = row.indexOf("#");
      r(x + from * 2, y + j * 2, (row.lastIndexOf("#") - from + 1) * 2, 2, LINE);
    });
  };
  var littleScreen = (x, y, kind, t) => {
    const back = kind === 0 ? BLACK2 : kind === 1 ? PAPER : "#26343c";
    const last = Math.floor(t / 14);
    const lines = (many, line) => times(many, (j) => {
      const i = last + j;
      const indent = kind === 0 && i % 3 === 0 ? 2 : kind === 2 ? pick([0, 2, 2, 4, 2], i) : 0;
      const whole3 = Math.min(12 - indent, pick([9, 6, 11, 4, 8, 10, 5], i));
      line(i, j, indent, j === many - 1 ? Math.min(whole3, t % 14 * 1.1) : whole3);
    });
    r(x, y, 14, 11, back);
    lines(4, (i, j, indent, long) => {
      const color = kind === 0 ? TERM_GREEN2 : kind === 1 ? i % 4 === 0 ? CLAY : LINE : pick([BLUE, PALE, GOLD, MINT, PALE], i);
      if (kind === 0 && i % 3 === 0) r(x + 1, y + 1 + j * 2.5, 1, 1, GOLD);
      r(x + 1 + indent, y + 1 + j * 2.5, long, 1, color);
    });
  };
  var coarseHelper = (helper, { color, worn: on }) => {
    const { id, age, cut, drop: down = 0, stride = 0, isBlinking = false, reads: reads2 } = helper;
    const toStep4 = (n) => STEP * Math.round(n / STEP);
    const under = toStep4(Math.max(0, down));
    paint.drop = under;
    const frame2 = on === void 0 ? GRAY : color;
    if (isCut(helper)) return coarselyGaveOut(helper.leaving ?? 0, cut === "failed", color, frame2, isBlinking, on);
    const leaving = cut === void 0 && reads2 === void 0 ? helper.leaving : void 0;
    const { ey, isNodding: isNodding2 } = reads2 === void 0 ? { ey: 0, isNodding: false } : attends(reads2);
    const isDone = leaving !== void 0;
    const t = age + id * 13;
    const isUp = reads2 === void 0 && (t % 26 >= 19 || Math.floor(t / 2) % 2 === 0);
    const holds2 = reads2 !== void 0 && isHolding(reads2);
    coarseLaptop(frame2, holds2 ? "#3a4742" : PAPER, reads2?.how === "face" ? (x, y, w, h) => coarseFace(x, y, w, h, reads2) : void 0);
    if (isDone && leaving >= SPARKS[0] && leaving < SPARKS[1] - 1) {
      const u = (leaving - SPARKS[0]) / (SPARKS[1] - 1 - SPARKS[0]);
      const spread = 1 - (1 - u) ** 2;
      [[-1, -4, 20, 12], [7, 7, 6, 1], [13, 17, 20, 12]].forEach(([x, x2, y, y2]) => r(1 + 2 * Math.round((x + (x2 - x) * spread - 1) / 2), toStep4(y + (y2 - y) * spread), 2, STEP, GOLD));
    }
    paint.drop = under - toStep4(jumpAt(leaving ?? 0, 2 * STEP).up);
    const top = MINI_TOP + (isNodding2 ? STEP : 0);
    coarseMini(top, color, on, isDone, stride);
    const { length } = paint.parts;
    if (!isDone) coarseHand(isUp ? 1 : 0);
    Object.assign(clicked, { arm: isDone ? [] : [length], sew: void 0, face: void 0 });
    if (holds2) coarsePage(reads2);
    if (clicked.mini?.(id) === true) return;
    coarseEyes(top, isDone ? "happy" : isBlinking && !isNodding2 ? "shut" : "open", ey < 0 && under === 0 ? 1 : 0);
  };
  var helperAt = (left, his2, helper, known3, tiny) => {
    paint.origin = paint.isCoarse ? his2 + 4 * Math.round((left + INSET - his2) / 4) - 1 : left + INSET;
    if (paint.isCoarse) return coarseHelper(helper, known3);
    const { color, worn: on } = known3;
    const { id, age, cut, drop: down = 0, stride = 0, isBlinking, reads: reads2 } = helper;
    const leaving = cut === void 0 && reads2 === void 0 ? helper.leaving : void 0;
    const { ey, isNodding: isNodding2 } = reads2 === void 0 ? { ey: 0, isNodding: false } : attends(reads2);
    const holds2 = reads2 !== void 0 && isHolding(reads2);
    paint.drop = down;
    const sitting = () => tiny.forEach((one) => tinyAt(one, hatOf3(one.id)));
    const character = () => {
      paint.drop = 0;
      within(-INSET, 0, HELPER_WIDTH - INSET, HEIGHT, () => on?.character?.(0, HEIGHT, helper.acts));
    };
    if (isCut(helper)) {
      gaveOut(helper.leaving ?? 0, cut === "failed", color, isBlinking === true, on);
      character();
      return sitting();
    }
    if (on?.character !== void 0) {
      r(17, 32, 16, 13, color);
      littleScreen(18, 33, id % 3, age + id * 13);
      sitting();
      if (reads2?.how === "face") hisFace(18, 33, reads2);
      r(14, 45, 20, 2, PALE);
      r(14, 47, 20, 1, GRAY);
      return character();
    }
    const t = age + id * 13;
    const isDone = leaving !== void 0;
    const isDown = !isDone && reads2 === void 0 && t % 26 < 19 && Math.floor(t / 2) % 2 === 1;
    const { up, squash: squash2 } = jumpAt(leaving ?? 0, 4);
    const give = Math.round(squash2);
    const top = 37 + (isDown || isNodding2 ? 1 : 0) + give;
    r(17, 32, 16, 13, on === void 0 ? GRAY : color);
    littleScreen(18, 33, id % 3, t);
    sitting();
    if (reads2?.how === "face") hisFace(18, 33, reads2);
    if (holds2) heldPage(reads2);
    r(14, 45, 20, 2, PALE);
    r(14, 47, 20, 1, GRAY);
    if (isDone && leaving >= SPARKS[0] && leaving < SPARKS[1] - 1) {
      const u = (leaving - SPARKS[0]) / (SPARKS[1] - 1 - SPARKS[0]);
      const spread = 1 - (1 - u) ** 2;
      const size = u > 0.6 ? 0.5 : 1;
      [[-6, -4], [0, -7], [6, -4]].forEach(([dx, dy]) => put(7 + Math.round(dx * spread * 2) / 2, 30 + Math.round(dy * spread * 2) / 2, size, size, GOLD));
    }
    paint.drop = down - up;
    miniLegs(0, stride);
    const pieces = (draw2) => {
      const { length } = paint.parts;
      draw2();
      return paint.parts.slice(length).map((_, i) => length + i);
    };
    const [leftAt, rightAt] = [top + (isDone ? 2 : 4), top + (isDone || holds2 ? 2 : 4)];
    r(0, leftAt, 2, 2, CLAY);
    on?.arm(0, leftAt, false);
    const arm = pieces(() => {
      r(12, rightAt, 2, 2, CLAY);
      on?.arm(13, rightAt, true);
    });
    on?.side(0, leftAt + 2, top + 5, false);
    on?.side(13, rightAt + 2, top + 5, true);
    r(1, top, 12, 46 - top, CLAY);
    if (on === void 0) ownHat(1, top, color);
    else on.body(1, top, 46);
    const grip = Math.round(isDown ? 43 : holds2 ? holdsAt(reads2) : 41);
    const hold = pieces(() => {
      if (isDone) return;
      r(13, grip, 2, 2, HAND);
      on?.arm(13, grip, true);
    });
    Object.assign(clicked, { arm: [...arm, ...hold], sew: (by) => on?.side(13, rightAt + 2 - by, top + 5, true), face: on?.face });
    if (clicked.mini?.(id) === true) return;
    on?.face(4, top + 2 + (isDone || isNodding2 ? 0 : ey));
    miniEyes().forEach((q) => {
      if (isDone) {
        r(q - 1, top + 3, 1, 1, INK);
        r(q, top + 2, 1, 1, INK);
        r(q + 1, top + 3, 1, 1, INK);
      } else if (isBlinking === true || isNodding2) r(q - 1, top + 3, 2, 1, INK);
      else r(q, top + 2 + ey, 1, 2, INK);
    });
  };
  var isSitting = (scene) => scene === "think" || scene === "pause" || scene === "lost" || scene === "shielded";
  var isAtComputer = (scene) => isSitting(scene) || scene === "nap" || isScreenAct(scene);
  var isScreenAct = (scene) => Object.hasOwn(SCREENS, scene);
  var everyAgent = ({ helpers, tiny = [] }) => {
    const others = tiny.filter((one) => !helpers.some(({ id }) => id === one.id));
    return [...helpers.flatMap((helper) => [helper, ...others.filter(({ of }) => of === helper.id)]), ...others.filter(({ of }) => !helpers.some(({ id }) => id === of))];
  };
  var ALONE = { helpers: [], room: 0 };
  var INSTEAD_AT = 12;
  var WAKES_AT = 9;
  var NODS_OFF = 2;
  var letGoAsleep = (t, aloft) => Math.max(0, Math.min(1, (t - NODS_OFF) / FALLS, aloft));
  var foldedAway = (scene, t, { arriving, phone: rings, press, planes = [], leaving = 0, cap: cap2 = 0 }, isOnRight) => {
    if (planes.length > 0 && !isOnRight) return Math.max(...planes.map((one) => during(one.t, 0, 9, 1.2)));
    if (arriving !== void 0 && arriving.up === void 0) return 1;
    if (rings !== void 0) return during(rings.t, 0, PHONE_LASTS, 2) * (1 - rings.gone);
    if (scene === "compact") return ease(press?.up ?? 1, 0, 0.3);
    return scene === "nap" || scene === "flop" || scene === "spent" || scene === "sleep" && cap2 > 0 ? ease(t, 2, 5) * (1 - leaving) : 0;
  };
  var frame = (scene, t, seat, shown, crew = ALONE, down = 0, idle, isBlinking = false, between2 = {}) => {
    paint.isBlinking = isBlinking;
    paint.parts = [];
    const { helpers, room, isOnRight = false } = crew;
    const instead = paint.isCoarse ? void 0 : hisCharacterOf(between2.outfit);
    const computer2 = instead === void 0 ? seat : 0;
    const { cover, aloft = 1, isResting = false, leaving = 0, off = 0, cap: cap2 = 1, cocoa = 1, show, planes = [], rung, guests = [{}, {}] } = between2;
    const his2 = isOnRight ? 0 : room * HELPER_WIDTH;
    paint.toMinis = isOnRight ? 3 : -3;
    const isBeside = ({ place: place2, isHidden }) => place2 <= room - 1 && isHidden !== true;
    helpers.filter(isBeside).forEach((helper) => helperAt(isOnRight ? WIDTH + helper.place * HELPER_WIDTH : his2 - (helper.place + 1) * HELPER_WIDTH, his2, helper, knownBy(crew, helper.id), (crew.tiny ?? []).filter(({ of }) => of === helper.id)));
    paint.origin = his2 + LEFT;
    if (between2.trying !== void 0) beside2(between2.trying);
    paint.drop = down;
    dress(between2.outfit, between2.cap);
    const note2 = paint.isCoarse && between2.note !== void 0 ? { ...between2.note, on: between2.note.on * (1 - foldedAway(scene, t, between2, isOnRight)) } : between2.note;
    const [notes, noteAt] = [attendsTo(note2, !isAtComputer(scene) ? 4 : computerAt(computer2).front < 16 ? 5 : 7), isAtComputer(scene) ? 10 : 8];
    if (note2 !== void 0 && instead === void 0) stick(note2, noteAt);
    const resting = (x, y, w, h, what) => what === void 0 ? blank(x, y, w, h, t) : what.act === "shield" ? shield(x, y, w, h, scene === "shielded" ? t : SHIELD_IS_UP, leaving, () => resting(x, y, w, h, what.before)) : what.act === "zeds" ? zeds(x, y, w, h, what.t) : what.act === "plan" ? blueprint(x, y, w, h, what.t) : what.act === "lock" ? padlock(x, y, w, h, what.t) : SCREENS[what.act](x, y, w, h, restOf(what), crew, t, what.way, what.red);
    const leftOnScreen = (left) => (x, y, w, h) => left === void 0 || left.act === "zeds" || left.act === "plan" || left.act === "lock" || left.act === "shield" ? resting(x, y, w, h, left) : SCREENS[left.act](x, y, w, h, left.t, crew, void 0, left.way, left.red);
    const covering = (now) => (x, y, w, h) => {
      if (cover === void 0) now(x, y, w, h);
      else {
        const edge2 = y + Math.round(h * cover.by);
        within(x, edge2, x + w, y + h, () => resting(x, y, w, h, cover.from));
        within(x, y, x + w, edge2, () => now(x, y, w, h));
      }
      if (show !== void 0 && staged?.screen !== void 0) {
        const edge2 = y + Math.round(h * (show.isOver === true ? 1 - show.over : show.over));
        within(x, show.isOver === true ? edge2 : y, x + w, show.isOver === true ? y + h : edge2, staged.screen);
      }
      if (off > 0) goesOff(x, y, w, h, off);
    };
    const hisBeat = show?.keys ?? between2.beat;
    const staged = show && stage(show, computerAt(computer2).place, computer2 === HOPPER && isFromRight(hisBeat ?? 0), (id) => knownBy(crew, id));
    const attending = ({ ex, ey, isAside: aside, look, lift, low }) => ({ ex, ey, aside, look, lift, low, hands: show?.keys === void 0 ? "still" : "type" });
    const isCalled = helpers.some((helper) => isCut(helper) && isBeside(helper) && isIn(helper.leaving ?? 0, ...NOTICED));
    const { place, desk } = computerAt(computer2);
    const sits = (pose) => {
      if (between2.mouse === void 0) return computerAt(computer2).draw(pose);
      const { screen, low = [0, 0] } = pose;
      atMouse(between2.mouse, { computer: computer2, glass: place.glass, behind: () => desk.behind(screen), desk, low, watch: (left, y) => watch(left, y, pose) }, shown === void 0 ? 0 : isScreenAct(scene) ? shown.t : restOf(shown));
    };
    const moved = (beat) => movedAt({ computer: computer2, mouse: between2.mouse, beat });
    const hangs = (beat) => moved(beat) - besideHat(moved(beat), moved(beat) + place.middle - 12, computerAt(computer2).head);
    const thoughtAt = (beat, at3, size) => thought(hangs(beat), computerAt(computer2).head, at3, size);
    const silly = between2.silly && SILLIES[between2.silly.which];
    const { t: into2 = 0, into: still = 1 } = between2.silly ?? {};
    const free = (silly?.takesBoth?.(into2) ?? 0) * still;
    const letsGo2 = Math.max(free, staged?.both ?? 0);
    const { lid: hisLid, drops, clock: clockAt } = computerAt(computer2).bed(isFromRight(hisBeat ?? 0));
    const sitsWithout = (draw2) => lettingGo(letsGo2, clockAt < 0 ? BESIDE_HIM : drops, draw2, hisLid === void 0 ? void 0 : [4, 41]);
    const daft = (ex, ey) => {
      const { dip = 0, lean = 0, turned = 0, arms = [0, 0], feet = [0, 0], offKeys = 0, ex: x = ex, ey: y = ey, look = "open" } = silly?.pose(into2) ?? {};
      const back = (from, to) => from + (to - from) * still;
      return { dip: dip * still, lean: lean * still, turned: turned * still, arms: [arms[0] * still, arms[1] * still], feet, offKeys: offKeys * still, ex: back(ex, x), ey: back(ey, y), look: still < 0.5 ? "open" : look };
    };
    paint.lean = 0;
    const isNews = between2.leftOn?.news !== void 0;
    const locked = shown?.act === "lock" ? shown.t : void 0;
    const minds = notes !== void 0 ? void 0 : locked !== void 0 && (scene === "lost" || scene === "think") ? atLock(locked) : between2.trying?.minds;
    const minding = minds && { aside: false, ex: minds.ex, ey: minds.ey, look: minds.look };
    const heeds = (draw2) => {
      if (minds === void 0) return draw2();
      const { dip, raised } = paint;
      Object.assign(paint, { dip: dip + minds.dip, raised: [raised[0] + minds.arms, raised[1] + minds.arms] });
      draw2();
      Object.assign(paint, { dip, raised });
    };
    if (instead !== void 0) {
      const draws = () => within(-LEFT, 0, WIDTH - LEFT, HEIGHT, () => instead.draw(INSTEAD_AT, HEIGHT, between2.acts));
      const up = between2.arriving?.up;
      if (up !== void 0) standsUp(up, between2.arriving?.t ?? 0, leftOnScreen, draws);
      else {
        if (isAtComputer(scene) && between2.arriving === void 0) {
          const { desk: desk2 } = computerAt(computer2);
          desk2.behind(
            covering(
              (x, y, w, h) => scene === "nap" ? zeds(x, y, w, h, shown?.act === "zeds" ? shown.t : STILL_PAGE) : !isScreenAct(scene) ? resting(x, y, w, h, shown) : shown?.act === "plan" ? blueprint(x, y, w, h, shown.t) : SCREENS[scene](x, y, w, h, shown?.t ?? t, crew, void 0, shown?.way, shown?.red)
            )
          );
          desk2.keys();
        }
        draws();
      }
      if (scene === "nap" && between2.clock !== void 0) clock(between2.clock, -12);
      if (scene === "think" || scene === "ponder") thought(0, Math.min(28, HEIGHT - instead.tall), t, aloft);
    } else if (notes !== void 0 && !isAtComputer(scene)) standsWith(notes);
    else if (isSitting(scene)) {
      const beat = hisBeat ?? 0;
      const stares = scene === "shielded" ? facing(t, leaving) : void 0;
      const { dip, lean, turned, arms, offKeys, ex, ey, look } = daft(0, 0);
      if (silly !== void 0) Object.assign(paint, { dip, lean, turned: Math.round(turned), raised: arms });
      if (stares !== void 0) Object.assign(paint, { lean: stares.lean, shrug: stares.shrug });
      const isPressing = locked !== void 0 && scene === "lost" && isTryingKey(locked);
      sitsWithout(() => heeds(() => sits({
        t,
        beat,
        hands: "still",
        // He sits turned a little toward his screen, so any further and an eye would be off his face.
        ...silly !== void 0 && { ex: Math.min(2, ex), ey, look, low: [14 * offKeys, 14 * offKeys] },
        aside: isCalled,
        isPressing: isPressing || off > 0 && off < 0.4,
        isThinking: scene === "think",
        screen: covering((x, y, w, h) => resting(x, y, w, h, shown)),
        ...stares && { ex: stares.ex, ey: stares.ey, look: stares.look },
        ...notes && { ex: notes.isSquinting ? 1 : notes.ex, ey: notes.isSquinting ? -2 : notes.ey, look: notes.look, low: [14 * notes.hands, 14 * notes.hands], lift: notes.lift ?? 0 },
        ...minding,
        ...staged && attending(staged)
      })));
      Object.assign(paint, { dip: 0, turned: 0, raised: [0, 0], shrug: 0 });
      if (silly !== void 0) silly.draw(into2, { x: hangs(beat), y: computerAt(computer2).head, size: aloft, front: computerAt(computer2).front, into: still, plain: t, until: place.glass[0] - 2 });
      else if (scene === "think") thoughtAt(beat, t, aloft);
    } else if (isScreenAct(scene)) {
      const tries = scene === "stuck" ? trying(t, shown?.t ?? t, leaving) : void 0;
      paint.lean += tries?.lean ?? 0;
      paint.shrug = tries?.shrug ?? 0;
      const isTyping = scene === "mouse" && computer2 !== HOPPER && isTypingAt(shown?.way ?? 0, shown?.t ?? 0);
      sitsWithout(() => heeds(() => sits({
        t,
        beat: isTyping ? shown?.t ?? 0 : hisBeat ?? t,
        hands: isResting ? "still" : isTyping ? "type" : handsFor(scene),
        isPressing: off > 0 && off < 0.4,
        ex: tries?.ex,
        look: tries?.look,
        aside: isCalled || scene === "team" && helpers.some(isBeside) && t % 70 > 44,
        screen: covering((x, y, w, h) => shown?.act === "plan" ? blueprint(x, y, w, h, shown.t) : SCREENS[scene](x, y, w, h, shown?.t ?? t, crew, void 0, shown?.way, shown?.red)),
        ...minding,
        ...staged && attending(staged)
      })));
      paint.shrug = 0;
    } else if (scene === "ponder") {
      const looks = t % 60 < 34 ? 2 : -1;
      if (silly === void 0) {
        him(between2.phone !== void 0 ? looksAt(between2.phone.t) : minds === void 0 ? { ex: looks, ey: -1 } : { ex: minds.ex, ey: minds.ey, look: minds.look, squash: minds.dip, left: minds.arms, right: minds.arms });
        thought(-besideHat(0, 12, 28), 28, t, aloft);
      } else {
        const { dip, lean, turned, arms, feet, ex, ey, look } = daft(looks, -1);
        const pose = { squash: dip, lean, left: arms[0], right: arms[1], ex, ey, look, feet: [feet[0], feet[1], feet[0], feet[1]] };
        lettingGo(free, BESIDE_HIM, () => Math.round(turned) === 0 ? him(pose) : turning(turned, pose));
        silly.draw(into2, { x: -besideHat(0, 12, 28), y: 28, size: aloft, front: 16, into: still, plain: t });
      }
    } else if (scene === "done") {
      ;
      (CHEER.turns[between2.cheer ?? 0]?.draw ?? smiles)(t);
    } else if (scene === "sleep") {
      const breath = t % 30 < 15 ? 0 : 1;
      lettingGo(letGoAsleep(t, aloft), BESIDE_HIM, () => {
        legs(12, 44);
        stub(8, 36);
        stub(35, 36, true);
        body(12, 28 + breath, 16 - breath);
        eyes(isNews ? 19 : 16, 32 + breath, isNews || (rung ?? 0) > WAKES_AT ? "open" : "shut", 14);
        nightcap(28 + breath, between2.cap ?? 0);
      });
      [0, 20, 40].forEach((offset) => {
        const u = (t + offset) % 60;
        const rows = u < 18 ? 3 : 4;
        if (u < 46 && u <= t) letterZ(42 + u * 0.46, 20 - u * 0.42, u >= 18, rows - Math.min(46 - u, Math.ceil(rows * aloft)), u);
      });
    } else if (scene === "spent") goodnight(t, cap2, cocoa, leaving, (rung ?? 0) > WAKES_AT);
    else if (scene === "nap") {
      const page3 = shown?.act === "zeds" ? shown.t : STILL_PAGE;
      const { bed, desk: desk2, place: place2 } = computerAt(computer2);
      napping(bed(isFromRight(hisBeat ?? 0)), desk2, place2.glass[0], covering((x, y, w, h) => zeds(x, y, w, h, page3)), { t, rung, leaving }, between2.clock);
    } else if (scene === "flop") flopped({ t, rung, leaving });
    else if (scene === "bar") atTheBar({ t, rung, leaving }, guests, between2.clock);
    else if (between2.arriving?.up !== void 0) {
      standsUp(between2.arriving.up, between2.arriving.t, leftOnScreen);
    } else if (between2.arriving !== void 0) arrive(between2.arriving.which, between2.arriving.t);
    else if (scene === "compact") compacting(between2.press ?? { n: Math.floor(t / ROUND2), p: t % ROUND2, up: 1, sat: 1 }, batchLine, isCalled);
    else {
      const passing = idle === void 0 ? void 0 : IDLES[idle.which];
      const { over, how } = between2.leftOn ?? {};
      const isGlad = over !== void 0 && over > 5 && how === "completed";
      if (passing === void 0 || idle === void 0) stand(isGlad ? "happy" : "open", isCalled ? paint.toMinis : isGlad ? 1 : over !== void 0 || isNews ? 3 : 0);
      else {
        paint.into = idle.into ?? 1;
        passing.draw(idle.t, Math.min(idle.free ?? 0, his2));
        paint.into = 1;
      }
    }
    paint.lean = 0;
    if (staged?.thought !== void 0 && instead === void 0) thoughtAt(hisBeat ?? 0, staged.thought.t, staged.thought.size);
    sew();
    if (note2 !== void 0 && instead === void 0) holdNote(note2, noteAt);
    if (between2.leftOn !== void 0) leftOn(between2.leftOn);
    if (between2.phone !== void 0) phone(between2.phone.t, between2.phone.gone);
    if (between2.clock !== void 0 && (scene === "flop" || scene === "spent" || scene === "sleep" || scene === "bar" && instead !== void 0)) clock(between2.clock);
    if (instead === void 0) staged?.front?.();
    if (planes.length > 0) {
      paint.origin = paint.drop = 0;
      within(0, 0, room * HELPER_WIDTH + WIDTH, HEIGHT, () => planes.forEach((plane2) => flying(plane2, plane2.place ?? helpers.find(({ id }) => id === plane2.to)?.place ?? 0, room, isOnRight)));
    }
    if (paint.isCoarse && between2.arriving === void 0) paint.parts = makingWay(paint.parts);
    return paint.parts;
  };

  // mod/hooks/puppet.ts
  var PARTS = { eyes: ["ex", "ey"], arms: ["left", "right"], feet: ["foot0", "foot1", "foot2", "foot3"] };
  var NAMES = [...Object.values(PARTS).flat(), ...Object.keys(POSE)];
  var AT_FIRST = { look: void 0, pose: Object.fromEntries(NAMES.map((name) => [name, 0])), things: {} };
  var after = (was, step, move) => {
    const pose = { ...was.pose };
    for (const [part, names] of Object.entries(PARTS)) names.forEach((name, i) => pose[name] = step[part]?.[i] ?? pose[name] ?? 0);
    for (const name of Object.keys(POSE)) pose[name] = step[name] ?? pose[name] ?? 0;
    const put2 = (name, spot) => {
      const last = was.things[name];
      return spot === "away" ? { x: last?.x ?? 0, y: last?.y ?? 0, here: 0 } : { x: spot[0], y: spot[1], here: 1 };
    };
    return { look: step.look ?? was.look, pose, things: { ...was.things, ...Object.fromEntries(Object.entries(move).map(([name, spot]) => [name, put2(name, spot)])) } };
  };
  var RESTS3 = { waiting: "open", finished: "happy" };
  var legsOf = ({ steps: steps2, things, when }) => {
    const legs2 = [];
    let [from, was] = [0, AT_FIRST];
    const go = (is, takes, { pace, jump, move }) => {
      const before = Object.fromEntries(Object.entries(is.things).map(([name, to]) => [name, (was.things[name]?.here ?? 0) > 0 ? was.things[name] : { ...to, here: 0 }]));
      legs2.push({ from, takes, pace, jump, was: { ...was, things: before }, is, flies: Object.fromEntries(Object.entries(move).map(([name, spot]) => [name, before[name]?.here === 0 || spot === "away" ? 0 : spot[2]])) });
      from += takes;
      was = is;
    };
    steps2.forEach((step) => go(after(was, step, step.move), step.takes, step));
    const away = Object.fromEntries(Object.keys(things).map((name) => [name, "away"]));
    const isHome = (was.look ?? RESTS3[when]) === RESTS3[when] && Object.values(was.pose).every((one) => one === 0) && Object.values(was.things).every(({ here }) => here === 0);
    if (!isHome) go(after({ ...was, look: void 0, pose: AT_FIRST.pose }, {}, away), HOME[when], { pace: "smooth", jump: 0, move: away });
    return legs2;
  };
  var PACED = { smooth: (p) => ease(p, 0, 1), even: (p) => p, faster: (p) => p * p, slower: (p) => 1 - (1 - p) ** 2 };
  var hop = (p, high) => {
    const air = Math.max(0, Math.min(1, (p - 0.14) / 0.72));
    const crouch = p < 0.14 ? p / 0.14 : p > 0.86 ? (p - 0.86) / 0.14 : 0;
    return { up: high * 4 * air * (1 - air), give: Math.min(3, 0.3 * high) * Math.sin(crouch * Math.PI) };
  };
  var player = (act) => {
    const rests = RESTS3[act.when];
    const legs2 = legsOf(act);
    const lasts = legs2.reduce((sum, { takes }) => sum + takes, 0);
    const things = Object.entries(act.things).map(([name, thing2]) => {
      const [wide, high] = [thing2.picture[0]?.length ?? 0, thing2.picture.length];
      return { ...thing2, name, wide, high, draw: pictureIn(thing2.picture, (letter2) => inkOf(letter2, act.colors) ?? INK) };
    });
    const draw2 = (t) => {
      const leg = legs2.find(({ from, takes }) => t < from + takes) ?? legs2.at(-1);
      if (leg === void 0) return him({ look: rests });
      const p = Math.max(0, Math.min(1, (t - leg.from) / leg.takes));
      const paced = PACED[leg.pace](p);
      const { into: into2 } = paint;
      const to = (from, end, by = paced) => from + (end - from) * by;
      const its = (name) => to(leg.was.pose[name] ?? 0, leg.is.pose[name] ?? 0);
      const { up, give } = hop(p, leg.jump);
      const [squash2, high] = [its("dip") + give, up * into2];
      const mouth = Math.round(its("mouth") * into2);
      const [head, aside] = [28 + Math.round(squash2 * into2) - high, (its("walk") + its("lean")) * into2];
      const put2 = (one) => {
        const [was, is] = [leg.was.things[one.name], leg.is.things[one.name]];
        if (was === void 0 || is === void 0) return;
        const flies = leg.flies[one.name] ?? 0;
        const [x, y] = [to(was.x, is.x, flies > 0 ? p : paced), to(was.y, is.y) + flies * 4 * p * (1 - p)];
        const here = to(was.here, is.here) * into2;
        if (here <= 0) return;
        const tall = one.isOnHead ? dressed.hat?.over(x, x + one.wide) ?? 0 : 0;
        const bottom = one.isOnHead ? head - tall - y : HEIGHT - y;
        const top = bottom - one.high;
        const left = 12 + x + (one.isOnHead ? aside : 0);
        if (one.comes === "grows") within(left - 1, -HEIGHT, left + one.wide + 1, Math.round(bottom), () => one.draw(left, top + one.high * (1 - here)));
        else one.draw(left, one.comes === "above" ? top - Math.max(0, bottom) * (1 - here) : top + (HEIGHT - top) * (1 - here));
      };
      const isAfter = ({ name, isBehind, isOnHead, comes }) => isBehind || isOnHead && comes === "below" && to(leg.was.things[name]?.here ?? 0, leg.is.things[name]?.here ?? 0) * into2 < 1;
      things.filter(isAfter).forEach(put2);
      paint.drop -= high;
      him({
        // Each step begins with him as the one before left him, and so the first with him just standing there.
        look: (p > 0 ? leg.is.look : leg.was.look) ?? rests,
        ex: its("ex"),
        ey: its("ey"),
        left: its("left"),
        right: its("right"),
        feet: [its("foot0"), its("foot1"), its("foot2"), its("foot3")],
        lean: its("lean"),
        dx: its("walk"),
        squash: squash2,
        ...mouth > 0 && { mouth: [mouth, 37] }
      });
      paint.drop += high;
      things.filter((one) => !isAfter(one)).forEach(put2);
    };
    return { lasts, still: clearest(act, legs2), draw: draw2 };
  };
  var clearest = ({ things }, legs2) => {
    const [FROM, TO, TALL4] = [-7, 37, 32];
    const seen = ({ x, y, here }, thing2) => {
      const [wide, high] = [thing2?.picture[0]?.length ?? 0, thing2?.picture.length ?? 0];
      const low = thing2?.isOnHead === true ? y + 20 : y;
      return here === 0 ? 0 : Math.max(0, Math.min(TO, x + wide) - Math.max(FROM, x)) * Math.max(0, Math.min(TALL4, low + high) - low);
    };
    const worth = legs2.map(({ is, from, takes }) => ({
      at: from + takes,
      is: Object.entries(is.things).reduce((sum, [name, one]) => sum + seen(one, things[name]), 0) + Object.values(is.pose).reduce((sum, one) => sum + Math.abs(one), 0)
    }));
    return Math.max(0, worth.reduce((best, one) => one.is > best.is ? one : best, { at: 1, is: -1 }).at - 0.1);
  };
  var SMILES = 23;
  var KINDS = {
    waiting: {
      kind: IDLE,
      make: (id, act) => {
        const { lasts, still, draw: draw2 } = player(act);
        return { id, name: act.name, lasts, still, draw: draw2 };
      }
    },
    finished: {
      kind: CHEER,
      make: (id, act) => {
        const { lasts, still, draw: draw2 } = player(act);
        return { id, name: act.name, lasts, still, draw: (t) => t < lasts ? draw2(t) : him({ look: t < SMILES ? "happy" : "open" }) };
      }
    }
  };
  var teach = (acts2, isKept = false) => {
    const all2 = Object.entries(acts2);
    const { waiting: waiting2, finished } = KINDS;
    addOwn(waiting2.kind, all2.flatMap(([id, act]) => act.when === "waiting" ? [waiting2.make(id, act)] : []), isOwn, isKept);
    addOwn(finished.kind, all2.flatMap(([id, act]) => act.when === "finished" ? [finished.make(id, act)] : []), isOwn, isKept);
  };

  // page/ours.ts
  var OURS = {
    "accomplishing": { word: "Accomplishing", name: "Plants a flag on a mound", when: "waiting", lasts: 84, still: 18.9, text: '{"name":"Plants a flag on a mound","when":"waiting","colors":{},"things":{"flag":{"picture":["TTuuuuu...","TTuuuuuuu.","TTuuuuuuuu","TTuuuuuuuu","TTuuuuuuuu","TTuuuuuuu.","TTuuuuu...","TT........","TT........","TT........","TT........","TT........","TT........","TT........","TT........","TT........","TT........","TT........"],"comes":"below","isBehind":false,"isOnHead":false},"mound":{"picture":["....GGGGGG....","..GGGggggggg..",".gggggggggggg.","gggggggggggggg","gggggggggggggg","gggggggggggggg"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"mound":[36,0,0]},"eyes":[3,2]},{"takes":7,"pace":"smooth","jump":0,"move":{"flag":[28,2,0]},"eyes":[2,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"flag":[28,9,0]},"eyes":[3,-1],"arms":[0,5]},{"takes":9,"pace":"smooth","jump":0,"move":{"flag":[40,9,0]},"eyes":[3,1],"walk":12},{"takes":4,"pace":"smooth","jump":0,"move":{"flag":[40,11,0]},"arms":[0,7],"dip":-2},{"takes":3,"pace":"faster","jump":0,"move":{"flag":[40,3,0]},"eyes":[3,2],"arms":[0,0],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":10,"pace":"smooth","jump":0,"move":{},"eyes":[3,-1],"walk":-3},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,-2]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"dip":1},{"takes":14,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[5,5],"dip":-2},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0}]}' },
    "actioning": { word: "Actioning", name: "Snaps a film clapper", when: "waiting", lasts: 88, still: 20.9, text: '{"name":"Snaps a film clapper","when":"waiting","colors":{"1":"#b6bccd","s":"#46557a","B":"#6d80ad"},"things":{"board":{"picture":["sss111sss111ss","sss111sss111ss","BBBBBBBBBBBBBB","BBBBBBBBBBBBBB","BB1111111111BB","BB1111111111BB","BBBBBBBBBBBBBB","BB111111BBBBBB","BB111111BBBBBB","BBBBBBBBBBBBBB"],"comes":"below","isBehind":false,"isOnHead":false},"shut":{"picture":["111sss111sss11","111sss111sss11","111sss111sss11"],"comes":"grows","isBehind":false,"isOnHead":false},"open":{"picture":["............11","..........ss11","........1sss11","......111sss11","....ss111sss..","..1sss111s....","111sss11......","111sss........","111s..........","11............"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"board":[28,3,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"open":[28,13,0]},"eyes":[3,-1]},{"takes":7,"pace":"smooth","jump":0,"move":{},"arms":[0,1]},{"takes":3,"pace":"faster","jump":0,"move":{"open":"away","shut":[28,13,0]},"eyes":[2,0],"arms":[0,0],"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"shut":"away"},"eyes":[1,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"board":"away"},"eyes":[0,0],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[9,2],"lean":-3,"dip":-2},{"takes":11,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[2,2],"lean":0,"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[2,9],"lean":3,"dip":-2},{"takes":11,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"lean":0,"dip":0}]}' },
    "actualizing": { word: "Actualizing", name: "Makes a dotted box real", when: "waiting", lasts: 87, still: 68.9, text: '{"name":"Makes a dotted box real","when":"waiting","colors":{},"things":{"dots":{"picture":["bb..bb..bb..bb","bb..bb..bb..bb","..............","..............","bb..........bb","bb..........bb","..............","..............","bb..........bb","bb..........bb","..............","..............","bb..bb..bb..bb","bb..bb..bb..bb"],"comes":"below","isBehind":false,"isOnHead":false},"box":{"picture":["uuuuuuuuuuuuuu","uuuuuuuuuuuuuu","uuffffffffffuu","uuffffffffffuu","uuffffffffffuu","uuffffffffffuu","uuffffffffffuu","uuffffffffffuu","uuffffffffffuu","uuffffffffffuu","uuffffffffffuu","uuffffffffffuu","uuuuuuuuuuuuuu","uuuuuuuuuuuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"fill":{"picture":["ffffffffff","ffffffffff","ffffffffff","ffffffffff","ffffffffff","ffffffffff","ffffffffff","ffffffffff","ffffffffff","ffffffffff"],"comes":"grows","isBehind":false,"isOnHead":false},"base":{"picture":["uuuuuuuuuuuuuu","uuuuuuuuuuuuuu"],"comes":"grows","isBehind":false,"isOnHead":false},"left":{"picture":["uu","uu","uu","uu","uu","uu","uu","uu","uu","uu","uu","uu","uu","uu"],"comes":"grows","isBehind":false,"isOnHead":false},"right":{"picture":["uu","uu","uu","uu","uu","uu","uu","uu","uu","uu","uu","uu","uu","uu"],"comes":"grows","isBehind":false,"isOnHead":false},"top":{"picture":["uuuuuuuuuuuuuu","uuuuuuuuuuuuuu"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"dots":[32,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,2]},{"takes":4,"pace":"smooth","jump":0,"move":{"base":[32,0,0]},"arms":[0,2]},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"left":[32,0,0]},"eyes":[3,0],"arms":[0,6]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"arms":[0,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"right":[44,0,0]},"eyes":[3,0],"arms":[0,6]},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"top":[32,12,0]},"eyes":[3,-1],"arms":[0,8]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,2],"arms":[0,1]},{"takes":14,"pace":"smooth","jump":0,"move":{"fill":[34,2,0]},"eyes":[3,-1],"arms":[0,8]},{"takes":6,"pace":"smooth","jump":0,"move":{"box":[32,0,0]},"eyes":[1,0],"arms":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{"dots":"away","fill":"away","base":"away","left":"away","right":"away","top":"away"},"look":"happy","eyes":[0,0],"arms":[4,4]},{"takes":6,"pace":"smooth","jump":0,"move":{"box":"away"},"look":"open","arms":[0,0]}]}' },
    "architecting": { word: "Architecting", name: "Builds an arch out of blocks", when: "waiting", lasts: 82, still: 43.9, text: '{"name":"Builds an arch out of blocks","when":"waiting","colors":{},"things":{"footL":{"picture":["uuuuu","uuuuu","uuuuu","uuuuu","uuuuu","uuuuu","uuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"footR":{"picture":["uuuuu","uuuuu","uuuuu","uuuuu","uuuuu","uuuuu","uuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"sideL":{"picture":["..aaaa",".aaaaa","aaaaaa","aaaaaa","aaaaa.","aaaaa."],"comes":"below","isBehind":false,"isOnHead":false},"sideR":{"picture":["aaaa..","aaaaa.","aaaaaa","aaaaaa",".aaaaa",".aaaaa"],"comes":"below","isBehind":false,"isOnHead":false},"key":{"picture":["rrrrrr","rrrrrr","rrrrrr",".rrrr.",".rrrr."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"footL":[31,0,0],"footR":[44,0,0]},"eyes":[3,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"sideL":[25,14,0]},"eyes":[2,0],"arms":[0,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"sideL":[31,7,5]},"eyes":[3,0],"arms":[0,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"sideR":[25,14,0]},"eyes":[2,0],"arms":[0,2]},{"takes":7,"pace":"smooth","jump":0,"move":{"sideR":[43,7,8]},"eyes":[3,0],"arms":[0,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"key":[25,14,0]},"eyes":[2,0],"arms":[0,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"key":[25,20,0]},"eyes":[3,-2],"arms":[0,8],"dip":-2},{"takes":6,"pace":"slower","jump":0,"move":{"key":[37,20,2]},"eyes":[3,-2]},{"takes":4,"pace":"faster","jump":0,"move":{"key":[37,9,0]},"eyes":[3,0],"arms":[0,2],"dip":1},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[2,2]}]}' },
    "baking": { word: "Baking", name: "Watches a loaf rise", when: "waiting", lasts: 81, still: 41.9, text: '{"name":"Watches a loaf rise","when":"waiting","colors":{"1":"#e39a3f","2":"#ffdf9e","3":"#3a2a2c","4":"#f2e3bd"},"things":{"inside":{"picture":["..................","..................","..................","..................","..................","..................","..33333333333333..","..33333333333333..","..33333333333333..","..33333333333333..","..33333333333333..","..33333333333333..","..33344444444333..","..33444444444433..","..................","..................","..................",".................."],"comes":"below","isBehind":false,"isOnHead":false},"loaf":{"picture":["............","............","............","............","............","............","............","..11111111..",".1111111111.","111221122111","112211221111","111111111111","111111111111",".1111111111.","............","............","............","............"],"comes":"below","isBehind":false,"isOnHead":false},"oven":{"picture":["llllllllllllllllll","llllllllllllllllll","qqqqqqqqqqqqqqqqqq","qqwwqqqqqqqqqqwwqq","qqwwqqqqqqqqqqwwqq","qqqqqqqqqqqqqqqqqq","qq..............qq","qq..............qq","qq..............qq","qq..............qq","qq..............qq","qq..............qq","qq..............qq","qq..............qq","qqaaaaaaaaaaaaaaqq","qqqqqqqqqqqqqqqqqq","qqqqqqqqqqqqqqqqqq","kkkkkkkkkkkkkkkkkk"],"comes":"below","isBehind":false,"isOnHead":false},"steamL":{"picture":[".ll.","ll..","ll..",".ll.","..ll","..ll",".ll."],"comes":"grows","isBehind":false,"isOnHead":false},"steamR":{"picture":[".ll.","..ll","..ll",".ll.","ll..","ll..",".ll."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"oven":[31,0,0],"inside":[31,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,2],"lean":2,"dip":2},{"takes":24,"pace":"slower","jump":0,"move":{"loaf":[34,0,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"steamL":[34,18,0]},"eyes":[3,-1],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"steamR":[42,18,0],"steamL":[34,20,0]},"eyes":[1,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"steamR":[42,20,0],"steamL":[34,21,0]},"look":"shut","dip":-2},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"steamR":[42,21,0]},"dip":-2},{"takes":5,"pace":"smooth","jump":0,"move":{"steamL":"away","steamR":"away"},"eyes":[0,0],"lean":0,"dip":0},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[3,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"oven":"away","inside":"away","loaf":"away"},"look":"open","arms":[0,0]}]}' },
    "beaming": { word: "Beaming", name: "Smiles until he shines", when: "waiting", lasts: 94, still: 79.9, text: '{"name":"Smiles until he shines","when":"waiting","colors":{},"things":{"up":{"picture":["........YY........","........YY........","YY......YY......YY","YY......YY......YY","YY......YY......YY","YY......YY......YY","YY......YY......YY"],"comes":"grows","isBehind":true,"isOnHead":false},"cornerL":{"picture":["oo....","ooo...",".ooo..","..ooo.","...ooo","....oo"],"comes":"grows","isBehind":true,"isOnHead":false},"cornerR":{"picture":["....oo","...ooo","..ooo.",".ooo..","ooo...","oo...."],"comes":"grows","isBehind":true,"isOnHead":false},"sideL":{"picture":["YYYYYY","YYYYYY"],"comes":"grows","isBehind":true,"isOnHead":false},"sideR":{"picture":["YYYYYY","YYYYYY"],"comes":"grows","isBehind":true,"isOnHead":false},"smile":{"picture":["ii....ii","iiiiiiii",".iiiiii."],"comes":"grows","isBehind":false,"isOnHead":false},"grin":{"picture":["iiiiiiiiiiii","iwwwwwwwwwwi","iwwwwwwwwwwi",".iiwwwwwwii.","...iiiiii..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[2,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"smile":[8,7,0]},"look":"happy"},{"takes":6,"pace":"smooth","jump":0,"move":{"up":[3,8,0],"cornerL":[4,8,0],"cornerR":[14,8,0],"sideL":[2,15,0],"sideR":[16,15,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"grin":[6,5,0],"smile":"away"}},{"takes":7,"pace":"slower","jump":0,"move":{"up":[3,22,0],"cornerL":[-8,21,0],"cornerR":[26,21,0],"sideL":[-9,16,0],"sideR":[27,16,0]},"arms":[2,2]},{"takes":5,"pace":"smooth","jump":0,"move":{"up":[3,25,0],"cornerL":[-10,23,0],"cornerR":[28,23,0],"sideL":[-12,16,0],"sideR":[30,16,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"up":[3,22,0],"cornerL":[-8,21,0],"cornerR":[26,21,0],"sideL":[-9,16,0],"sideR":[27,16,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"up":[3,25,0],"cornerL":[-10,23,0],"cornerR":[28,23,0],"sideL":[-12,16,0],"sideR":[30,16,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"up":[3,22,0],"cornerL":[-8,21,0],"cornerR":[26,21,0],"sideL":[-9,16,0],"sideR":[27,16,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"up":[3,25,0],"cornerL":[-10,23,0],"cornerR":[28,23,0],"sideL":[-12,16,0],"sideR":[30,16,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"up":[3,22,0],"cornerL":[-8,21,0],"cornerR":[26,21,0],"sideL":[-9,16,0],"sideR":[27,16,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"up":[3,25,0],"cornerL":[-10,23,0],"cornerR":[28,23,0],"sideL":[-12,16,0],"sideR":[30,16,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"up":[3,22,0],"cornerL":[-8,21,0],"cornerR":[26,21,0],"sideL":[-9,16,0],"sideR":[27,16,0]}},{"takes":7,"pace":"smooth","jump":0,"move":{"smile":[8,7,0],"up":[3,8,0],"cornerL":[4,8,0],"cornerR":[14,8,0],"sideL":[2,15,0],"sideR":[16,15,0]},"arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"grin":"away"}},{"takes":2,"pace":"smooth","jump":0,"move":{"up":"away","cornerL":"away","cornerR":"away","sideL":"away","sideR":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"smile":"away"},"look":"open"}]}' },
    "beboppin": { word: "Beboppin’", name: "Bobs along to a bass line", when: "waiting", lasts: 96, still: 38.9, text: '{"name":"Bobs along to a bass line","when":"waiting","colors":{"B":"#7d5238"},"things":{"bass":{"picture":[".....BBB......",".....BBBB.....","......BB......","......BB......","......BB......","......BB......","......BB......","......BB......","......BB......",".....oBBo.....","....ooBBoo....","...oooBBooo...","..ooooBBoooo..","..ooooBBoooo..","..ooooBBoooo..","..ooooBBoooo..","...oooBBooo...","...oBooooBo...","...oBooooBo...","..ooBooooBoo..",".oooooooooooo.",".ooooBBBBoooo.","oooooooooooooo","oooooooooooooo","oooooooooooooo","oooooooooooooo",".oooooooooooo.","..oooooooooo..","......BB......","......BB......"],"comes":"below","isBehind":true,"isOnHead":false},"beret":{"picture":[".......vv..............","...vvvvvvvvvvv.........",".vvvvvvvvvvvvvvvvv.....","vvvvvvvvvvvvvvvvvvvvv..","vvvvvvvvvvvvvvvvvvvvvv.",".vvvvvvvvvvvvvvvvvvvvv.",".....VVVVVVVVVVVVVVVVVV"],"comes":"above","isBehind":false,"isOnHead":true},"two":{"picture":["...fffffff","...fffffff","...ff...ff","...ff...ff","...ff...ff",".ffff.ffff","ffffffffff",".fff..fff."],"comes":"grows","isBehind":false,"isOnHead":false},"three":{"picture":["...ccc..","...ccccc","...cc.cc","...cc...","...cc...",".cccc...","ccccc...",".ccc...."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":9,"pace":"smooth","jump":0,"move":{"bass":[26,0,0]},"eyes":[3,-1]},{"takes":8,"pace":"smooth","jump":0,"move":{"beret":[-3,0,0]},"eyes":[0,-1]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"arms":[0,4]},{"takes":4,"pace":"smooth","jump":0,"move":{"two":[16,30,0]},"arms":[2,1],"lean":1,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"two":[4,33,0]},"eyes":[1,-3],"arms":[2,4],"lean":-1,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"two":[-8,30,0],"three":[17,30,0]},"eyes":[-1,-3],"arms":[2,1],"lean":1,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"two":[-21,33,0],"three":[4,33,0]},"eyes":[0,-1],"arms":[2,4],"lean":-1,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"two":"away","three":[-7,30,0]},"look":"happy","eyes":[0,0],"arms":[2,1],"lean":1,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"three":[-20,33,0]},"arms":[2,4],"lean":-1,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"three":"away"},"arms":[2,1],"lean":1,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[2,4],"lean":-1,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"lean":0},{"takes":7,"pace":"smooth","jump":0,"move":{"beret":"away"},"look":"open","eyes":[0,-2]},{"takes":7,"pace":"smooth","jump":0,"move":{"bass":"away"},"eyes":[0,0]}]}' },
    "blanching": { word: "Blanching", name: "Blanches a carrot", when: "waiting", lasts: 94, still: 12.9, text: '{"name":"Blanches a carrot","when":"waiting","colors":{"1":"#5b6b86","2":"#7d8fae","3":"#f39a1f","4":"#a9b4c6","5":"#4f9be0","6":"#a5dcf7"},"things":{"steamL":{"picture":[".444.","44444","44444",".444."],"comes":"grows","isBehind":false,"isOnHead":false},"steamR":{"picture":[".444.","44444","44444",".444."],"comes":"grows","isBehind":false,"isOnHead":false},"carrot":{"picture":["......gg.gg..","gggg..gg.gg..","ggggggggggg..","...gggggggg..",".....333333..",".....333333..",".....333333..",".....333333..","......3333...","......3333...","......3333...",".......33....",".......33...."],"comes":"below","isBehind":false,"isOnHead":false},"pot":{"picture":["..2222222222222222..","..2222222222222222..","22.11111111111111.22","22.11111111111111.22","...11111111111111...","...11111111111111...","...11111111111111...","...11111111111111..."],"comes":"below","isBehind":false,"isOnHead":false},"ice":{"picture":[".666........666.",".666........666.","5555555555555555","5555555555555555",".55555555555555.",".55555555555555.",".55555555555555.","..555555555555..","...5555555555..."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"pot":[28,0,0]},"eyes":[3,1]},{"takes":7,"pace":"smooth","jump":0,"move":{"carrot":[27,9,0],"steamR":[41,8,0]},"eyes":[3,0],"arms":[0,9]},{"takes":5,"pace":"smooth","jump":0,"move":{"steamR":[43,17,0]}},{"takes":4,"pace":"faster","jump":0,"move":{"carrot":[27,1,0],"steamR":"away"},"eyes":[3,2],"arms":[0,1]},{"takes":4,"pace":"smooth","jump":0,"move":{"steamR":[41,8,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"steamR":[43,18,0],"steamL":[40,8,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"steamR":"away","steamL":[41,18,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"carrot":[27,9,0],"steamL":"away"},"eyes":[3,0],"arms":[0,9]},{"takes":4,"pace":"smooth","jump":0,"move":{"pot":"away"},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"ice":[30,0,0]}},{"takes":3,"pace":"faster","jump":0,"move":{"carrot":[27,1,0]},"eyes":[3,2],"arms":[0,1]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[29,1,0]},"look":"shut","lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[26,1,0]},"lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[29,1,0]},"look":"shut","lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[26,1,0]},"lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[29,1,0]},"look":"shut","lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[26,1,0]},"lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[29,1,0]},"look":"shut","lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[26,1,0]},"lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[29,1,0]},"look":"shut","lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[26,1,0]},"lean":-1},{"takes":5,"pace":"smooth","jump":0,"move":{"carrot":[27,9,0]},"look":"open","eyes":[1,0],"arms":[0,9],"lean":0,"dip":0},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy","eyes":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"carrot":"away","ice":"away"},"look":"open","arms":[0,0]}]}' },
    "boogieing": { word: "Boogieing", name: "Dances under a disco ball", when: "waiting", lasts: 102, still: 29.9, text: '{"name":"Dances under a disco ball","when":"waiting","colors":{},"things":{"ball":{"picture":[".....yy.....",".....yy.....",".....yy.....",".....yy.....",".....yy.....",".....yy.....",".....yy.....",".....yy.....",".....yy.....",".....yy.....","....ppyy....","..wwppyypp..",".yppccppwwp.",".yppccppwwp.","ppwwffwwppyy","ppwwffwwppyy","wwppyyppccpp","wwppyyppccpp",".pffppwwyyw.",".pffppwwyyw.","..ppwwppff..","....wwpp...."],"comes":"above","isBehind":false,"isOnHead":false},"lights":{"picture":["cccccc......LLLLLL......ffffff","cccccc......LLLLLL......ffffff"],"comes":"grows","isBehind":true,"isOnHead":false}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":12,"pace":"smooth","jump":0,"move":{"ball":[6,28,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"lights":[-6,0,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{"lights":[0,0,0]},"eyes":[3,-3],"arms":[2,9],"lean":2,"dip":-1},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"lights":[-12,0,0]},"eyes":[-2,2],"arms":[2,-2],"lean":-2,"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"lights":[0,0,0]},"eyes":[3,-3],"arms":[2,9],"lean":2,"dip":-1},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"lights":[-12,0,0]},"eyes":[-2,2],"arms":[2,-2],"lean":-2,"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"lights":[0,0,0]},"eyes":[3,-3],"arms":[2,9],"lean":2,"dip":-1},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"lights":[-12,0,0]},"eyes":[-2,2],"arms":[2,-2],"lean":-2,"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"lights":[0,0,0]},"eyes":[0,0],"arms":[2,9],"lean":2,"dip":-1},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":8,"pace":"smooth","jump":0,"move":{"ball":"away","lights":"away"},"look":"open","eyes":[0,-3],"arms":[0,0],"lean":0,"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]}]}' },
    "boondoggling": { word: "Boondoggling", name: "Plaits a very long lanyard", when: "waiting", lasts: 96, still: 49.9, text: '{"name":"Plaits a very long lanyard","when":"waiting","colors":{},"things":{"strandU":{"picture":["uu","uu","uu","uu","uu","uu"],"comes":"below","isBehind":false,"isOnHead":false},"strandO":{"picture":["oo","oo","oo","oo","oo","oo"],"comes":"below","isBehind":false,"isOnHead":false},"first":{"picture":["uuuu..","uuuuoo","uuoooo","..oooo","uuoooo","uuuuoo","..oo..",".uuoo."],"comes":"below","isBehind":false,"isOnHead":false},"plaitA":{"picture":["uuuu..","uuuuoo","uuoooo","..oooo","uuoooo","uuuuoo"],"comes":"grows","isBehind":false,"isOnHead":false},"plaitB":{"picture":["uuuu..","uuuuoo","uuoooo","..oooo","uuoooo","uuuuoo"],"comes":"grows","isBehind":false,"isOnHead":false},"plaitC":{"picture":["uuuu..","uuuuoo","uuoooo","..oooo","uuoooo","uuuuoo"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"first":[28,0,0],"strandU":[28,8,0],"strandO":[32,8,0]},"eyes":[3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{"strandU":[32,8,0],"strandO":[28,8,0]},"arms":[2,2]},{"takes":4,"pace":"smooth","jump":0,"move":{"strandU":[28,8,0],"strandO":[32,8,0]},"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"strandU":[32,14,0],"strandO":[28,14,0],"plaitA":[28,8,0]},"eyes":[3,0],"arms":[2,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"strandU":[28,14,0],"strandO":[32,14,0]},"arms":[0,4]},{"takes":4,"pace":"smooth","jump":0,"move":{"strandU":[32,14,0],"strandO":[28,14,0]},"arms":[2,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"strandU":[28,20,0],"strandO":[32,20,0],"plaitB":[28,14,0]},"eyes":[3,-1],"arms":[0,8]},{"takes":4,"pace":"smooth","jump":0,"move":{"strandU":[32,20,0],"strandO":[28,20,0]},"arms":[2,7]},{"takes":4,"pace":"smooth","jump":0,"move":{"strandU":[28,20,0],"strandO":[32,20,0]},"arms":[0,8]},{"takes":6,"pace":"smooth","jump":0,"move":{"strandU":[32,26,0],"strandO":[28,26,0],"plaitC":[28,20,0]},"eyes":[3,-2],"arms":[2,9]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,9]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[3,-2],"arms":[0,5]},{"takes":3,"pace":"even","jump":0,"move":{"plaitC":"away","strandU":[28,20,0],"strandO":[32,20,0]},"eyes":[3,-1]},{"takes":3,"pace":"even","jump":0,"move":{"plaitB":"away","strandU":[32,14,0],"strandO":[28,14,0]},"eyes":[3,0],"arms":[0,2]},{"takes":3,"pace":"even","jump":0,"move":{"plaitA":"away","strandU":[28,8,0],"strandO":[32,8,0]},"eyes":[3,1],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"first":"away","strandU":"away","strandO":"away"},"eyes":[3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"shut"}]}' },
    "booping": { word: "Booping", name: "Boops a floating button", when: "waiting", lasts: 87, still: 46.9, text: '{"name":"Boops a floating button","when":"waiting","colors":{},"things":{"button":{"picture":["...uuuuuu...",".uuffffffuu.",".uffffffffu.","uffnnffnnffu","uffnnffnnffu","uffffffffffu","uffffffffffu","uffnnffnnffu","uffnnffnnffu",".uffffffffu.",".uuffffffuu.","...uuuuuu..."],"comes":"above","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"button":[22,30,0]},"eyes":[2,-3]},{"takes":6,"pace":"smooth","jump":0,"move":{"button":[22,33,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{"button":[22,29,0]},"arms":[0,2],"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{"button":[22,24,0]},"arms":[0,9],"dip":-3},{"takes":4,"pace":"slower","jump":0,"move":{"button":[22,36,0]},"arms":[0,6],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"button":[18,33,0]},"eyes":[1,-3],"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"button":[6,35,0]},"eyes":[0,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{"button":[6,36,0]},"eyes":[0,0]},{"takes":3,"pace":"faster","jump":0,"move":{"button":[6,17,0]},"look":"shut","dip":3},{"takes":2,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"slower","jump":0,"move":{"button":[6,34,0]},"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"button":[6,32,0]},"look":"open","eyes":[0,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"button":[6,34,0]},"eyes":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"button":[6,32,0]},"look":"happy","arms":[5,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"button":[6,34,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{"button":"away"},"arms":[0,0]}]}' },
    "bootstrapping": { word: "Bootstrapping", name: "Pulls up his bootstraps", when: "waiting", lasts: 93, still: 64.9, text: '{"name":"Pulls up his bootstraps","when":"waiting","colors":{},"things":{"straps":{"picture":["oo..........................oo","oo..........................oo","oo..........................oo","oo..........................oo","oo..........................oo","oo..........................oo","oo..........................oo","oo..........................oo","oo..........................oo"],"comes":"below","isBehind":true,"isOnHead":false},"boots":{"picture":["..ttttttttttt........ttttttttttt..","..TTTTTTTTTTT........TTTTTTTTTTT..","..TTTTTTTTTTT........TTTTTTTTTTT..",".TTTTTTTTTTTT........TTTTTTTTTTTT.","TTTTTTTTTTTTT........TTTTTTTTTTTTT","ddddddddddddd........ddddddddddddd"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"boots":[-5,0,0]},"eyes":[0,3]},{"takes":6,"pace":"smooth","jump":0,"move":{"straps":[-3,0,0]},"look":"happy","eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,3],"dip":3},{"takes":4,"pace":"smooth","jump":0,"move":{"straps":[-3,6,0]},"eyes":[0,-2],"arms":[4,4],"dip":-2},{"takes":3,"pace":"smooth","jump":0,"move":{"straps":[-3,0,0]},"eyes":[0,3],"arms":[0,0],"dip":2},{"takes":7,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"shut","eyes":[0,0],"dip":3},{"takes":4,"pace":"smooth","jump":0,"move":{"straps":[-3,6,0]},"arms":[4,4],"dip":-2},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":1},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":1},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":1},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":-1},{"takes":8,"pace":"smooth","jump":0,"move":{"boots":[-5,3,0],"straps":[-3,9,0]},"look":"open","arms":[6,6],"feet":[3,3,3,3],"lean":0,"dip":-3},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,3]},{"takes":6,"pace":"smooth","jump":0,"move":{"boots":[-5,2,0],"straps":[-3,8,0]},"look":"happy","eyes":[0,0],"arms":[5,5],"feet":[2,2,2,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"boots":[-5,3,0],"straps":[-3,9,0]},"arms":[6,6],"feet":[3,3,3,3]},{"takes":2,"pace":"faster","jump":0,"move":{"boots":[-5,0,0],"straps":[-3,0,0]},"look":"shut","arms":[0,0],"feet":[0,0,0,0],"dip":3},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"happy","dip":0}]}' },
    "bunning": { word: "Bunning", name: "Is the filling in a bun", when: "waiting", lasts: 96, still: 40.9, text: '{"name":"Is the filling in a bun","when":"waiting","colors":{"1":"#f6e3ac","s":"#d9a441","S":"#b87a2a"},"things":{"lettuce":{"picture":["..GGGGGGGGGGGGGGGGGGGGGGGGGGGG..","GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG","GGGG..GGGGGG..GGGGGG..GGGGGG..GG"],"comes":"above","isBehind":false,"isOnHead":true},"top":{"picture":["..........ssssssssssss..........","......ssssssssssssssssssss......","....ssss11ssssss11ssssss11ss....","...sssss11ssssss11ssssss11sss...","..ssssssssssssssssssssssssssss..",".ssss11ssssss11ssssss11ssssssss.",".ssss11ssssss11ssssss11ssssssss.","ssssssssssssssssssssssssssssssss","SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS"],"comes":"above","isBehind":false,"isOnHead":true},"bottom":{"picture":["11111111111111111111111111111111","ssssssssssssssssssssssssssssssss","ssssssssssssssssssssssssssssssss","SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS","..SSSSSSSSSSSSSSSSSSSSSSSSSSSS.."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"bottom":[-4,0,0]},"eyes":[0,3]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":8,"pace":"smooth","jump":0,"move":{"lettuce":[-4,0,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,-2]},{"takes":9,"pace":"smooth","jump":0,"move":{"top":[-4,3,0]},"eyes":[0,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"dip":3},{"takes":5,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"happy","dip":1},{"takes":5,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"dip":1},{"takes":5,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"top":"away"},"look":"open","eyes":[0,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{"lettuce":"away","bottom":"away"},"eyes":[0,0]}]}' },
    "burrowing": { word: "Burrowing", name: "Digs in, pops up over there", when: "waiting", lasts: 107, still: 70, text: '{"name":"Digs in, pops up over there","when":"waiting","colors":{},"things":{"clodL":{"picture":[".ttt.","ttttt","ttttt","TTTTT"],"comes":"grows","isBehind":false,"isOnHead":false},"clodR":{"picture":[".ttt.","ttttt","ttttt","TTTTT"],"comes":"grows","isBehind":false,"isOnHead":false},"low":{"picture":["........TTTTTTTTTTTTTTTTTTTTTTTT........","....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....","..TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..",".TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"],"comes":"below","isBehind":false,"isOnHead":false},"mid":{"picture":["..........TTTTTTTTTTTTTTTTTTTT..........",".......TTTTTTTTTTTTTTTTTTTTTTTTTT.......",".....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.....","....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....","...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...","...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...","..TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..","..TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..",".TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.",".TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"],"comes":"below","isBehind":false,"isOnHead":false},"full":{"picture":["............TTTTTTTTTTTTTTTT............",".........TTTTTTTTTTTTTTTTTTTTTT.........","......TTTTTTTTTTTTTTTTTTTTTTTTTTTT......","......TTTTTTTTTTTTTTTTTTTTTTTTTTTT......",".....TTTTTtttTTTTTTTTTTTTTTTTTTTTTT.....",".....TTTTTtttTTTTTTTTTTTTTTTTTTTTTT.....","....TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT....","....TTTTTTTTTTTTTTTTTTTTTdddTTTTTTTT....","...TTTTTTTTTTTTTTTTTTTTTTdddTTTTTTTTT...","...TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT...","..TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..","..TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT..","..TTTTTTTdddTTTTTTTTTTTTTTTTTTTTTTTTTT..",".TTTTTTTTdddTTTTTTTTTTTTTTTTTtttTTTTTTT.",".TTTTTTTTTTTTTTTTTTTTTTTTTTTTtttTTTTTTT.",".TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT.","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT"],"comes":"below","isBehind":false,"isOnHead":false},"tuft":{"picture":["GG..GG..GG","GG..GG..GG",".GG.GG.GG.",".GGGGGGGG.","..GGGGGG..","..GGGGGG.."],"comes":"grows","isBehind":false,"isOnHead":true}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{},"feet":[2,0,2,0],"walk":-5},{"takes":4,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":-10},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"low":[-18,0,0]},"arms":[6,0],"dip":2},{"takes":1,"pace":"smooth","jump":0,"move":{"clodL":[-14,0,0],"clodR":[13,0,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"clodL":[-24,0,12]},"arms":[0,6],"dip":3},{"takes":5,"pace":"smooth","jump":0,"move":{"mid":[-18,0,0],"clodR":[24,0,12]},"arms":[6,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"full":[-18,0,0]},"eyes":[0,0],"arms":[0,0],"dip":4},{"takes":5,"pace":"smooth","jump":0,"move":{"tuft":[7,0,0],"low":"away","mid":"away"}},{"takes":8,"pace":"smooth","jump":0,"move":{"full":[-6,0,0]},"walk":2},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":8,"pace":"smooth","jump":0,"move":{"full":[4,0,0]},"walk":12},{"takes":5,"pace":"smooth","jump":0,"move":{"clodR":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{"full":"away"},"arms":[7,7],"dip":-3},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":7,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{"clodL":"away"},"feet":[2,0,2,0],"walk":6},{"takes":4,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":0}]}' },
    "calculating": { word: "Calculating", name: "Counts on beads and feet", when: "waiting", lasts: 84, still: 12.9, text: '{"name":"Counts on beads and feet","when":"waiting","colors":{},"things":{"frame":{"picture":["TTTTTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTTTTTTTT","TT................TT","TTyyyyyyyyyyyyyyyyTT","TTyyyyyyyyyyyyyyyyTT","TT................TT","TT................TT","TT................TT","TTyyyyyyyyyyyyyyyyTT","TTyyyyyyyyyyyyyyyyTT","TT................TT","TT................TT","TT................TT","TTyyyyyyyyyyyyyyyyTT","TTyyyyyyyyyyyyyyyyTT","TT................TT","TTTTTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTTTTTTTT"],"comes":"below","isBehind":false,"isOnHead":false},"top":{"picture":[".........",".........","uuuu.uuuu","uuuu.uuuu","uuuu.uuuu","uuuu.uuuu"],"comes":"below","isBehind":false,"isOnHead":false},"mid":{"picture":[".........",".........",".........",".........",".........",".........",".........","oooo.oooo","oooo.oooo","oooo.oooo","oooo.oooo"],"comes":"below","isBehind":false,"isOnHead":false},"low":{"picture":[".........",".........",".........",".........",".........",".........",".........",".........",".........",".........",".........",".........","gggg.gggg","gggg.gggg","gggg.gggg","gggg.gggg"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"frame":[30,0,0],"top":[32,12,0],"mid":[32,7,0],"low":[32,2,0]},"eyes":[3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,-1],"arms":[0,4],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"top":[39,12,0]},"lean":3},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"arms":[0,0],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"mid":[39,7,0]},"lean":3},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,3],"arms":[0,-2],"lean":1,"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[39,2,0]},"lean":3},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,3],"arms":[2,2],"lean":0,"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-3,3],"feet":[3,0,0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-2,3],"feet":[0,3,0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[2,3],"feet":[0,0,3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,3],"feet":[0,0,0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0],"feet":[0,0,0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[5,5]}]}' },
    "caramelizing": { word: "Caramelizing", name: "Torches a sugar cube", when: "waiting", lasts: 84, still: 12.9, text: '{"name":"Torches a sugar cube","when":"waiting","colors":{"0":"#4aa8ff","1":"#dfe5ee","2":"#a3aec0","5":"#f0a01e","6":"#c47a12","7":"#ff8a2a","8":"#3f73d8","9":"#8a96aa","w":"#fff0b8","P":"#7b88a0","y":"#ffc83a"},"things":{"torch":{"picture":["..999999999999999","..999999999999999","..999.........999","..999.........999","8888888..........","8888888..........","8888888..........","8888888..........","8888888..........","8888888..........","8888888..........","8888888.........."],"comes":"below","isBehind":false,"isOnHead":false},"amber":{"picture":["555555555566","5ww555555566","5ww555555566","5ww555555566","5ww555555566","555555555566","555555555566","555555555566","555555555566","555555555566","555555555566"],"comes":"below","isBehind":false,"isOnHead":false},"w3":{"picture":["............","............","............","............","............","............","............","............","111111111122","111111111122","111111111122"],"comes":"below","isBehind":false,"isOnHead":false},"w2":{"picture":["............","............","11...11...22","111.111.1122","111111111122","111111111122","111111111122","111111111122"],"comes":"below","isBehind":false,"isOnHead":false},"w1":{"picture":["111111111122","111111111122","111111111122","111111111122"],"comes":"below","isBehind":false,"isOnHead":false},"flame":{"picture":["..0000..","..0000..",".000000.",".00ww00.",".00ww00.",".00ww00.",".0yyyy0.","yyyyyyyy"],"comes":"grows","isBehind":false,"isOnHead":false},"puddle":{"picture":[".................",".................",".................",".................",".................",".................",".................",".................",".................","..55555555555555.","55555555555555566"],"comes":"below","isBehind":false,"isOnHead":false},"plate":{"picture":["..................","..................","..................","..................","..................","..................","..................","..................","..................","..................","..................","PPPPPPPPPPPPPPPPPP","PPPPPPPPPPPPPPPPPP"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"torch":[26,11,0]},"eyes":[3,1],"arms":[0,6]},{"takes":7,"pace":"smooth","jump":0,"move":{"plate":[31,0,0],"amber":[34,2,0],"w1":[34,9,0],"w2":[34,5,0],"w3":[34,2,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"flame":[37,12,0]}},{"takes":2,"pace":"even","jump":0,"move":{"flame":[37,11,0]}},{"takes":2,"pace":"even","jump":0,"move":{"flame":[37,12,0]}},{"takes":3,"pace":"even","jump":0,"move":{"flame":[37,11,0],"w1":[34,8,0]}},{"takes":3,"pace":"even","jump":0,"move":{"flame":[37,12,0],"w1":[34,6,0]}},{"takes":3,"pace":"even","jump":0,"move":{"flame":[37,11,0],"w1":[34,5,0]}},{"takes":3,"pace":"even","jump":0,"move":{"flame":[37,12,0],"w1":[34,4,0],"w2":[34,4,0]}},{"takes":3,"pace":"even","jump":0,"move":{"flame":[37,11,0],"w1":[34,3,0],"w2":[34,3,0]}},{"takes":3,"pace":"even","jump":0,"move":{"flame":[37,12,0],"w1":[34,2,0],"w2":[34,2,0]}},{"takes":3,"pace":"even","jump":0,"move":{"flame":[37,11,0],"w1":"away","w2":"away","w3":"away"}},{"takes":3,"pace":"even","jump":0,"move":{"flame":[37,12,0],"puddle":[32,2,0]}},{"takes":2,"pace":"even","jump":0,"move":{"flame":[37,11,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"flame":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{"torch":"away"},"eyes":[2,1],"arms":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"lean":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"lean":0},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]}]}' },
    "cascading": { word: "Cascading", name: "Watches a fountain spill", when: "waiting", lasts: 90, still: 40.9, text: '{"name":"Watches a fountain spill","when":"waiting","colors":{},"things":{"high":{"picture":["ff..ff","ff..ff","ff..ff","ff..ff","ff..ff"],"comes":"grows","isBehind":false,"isOnHead":false},"low":{"picture":["fff......fff","fff......fff","fff......fff","fff......fff","fff......fff"],"comes":"grows","isBehind":false,"isOnHead":false},"jet":{"picture":[".ff.","ffff","ffff",".ff.",".ff.",".ff."],"comes":"grows","isBehind":false,"isOnHead":false},"fountain":{"picture":["......llllllll......","......yyyyyyyy......","......yyyyyyyy......","......yyyyyyyy......",".......yyyyyy.......",".........yy.........",".........yy.........",".........yy.........",".........yy.........",".........yy.........","...llllllllllllll...","...yyyyyyyyyyyyyy...","...yyyyyyyyyyyyyy...","...yyyyyyyyyyyyyy...","....yyyyyyyyyyyy....","........yyyy........","........yyyy........","........yyyy........","........yyyy........","........yyyy........","llllllllllllllllllll","yyyyyyyyyyyyyyyyyyyy","yyyyyyyyyyyyyyyyyyyy","yyyyyyyyyyyyyyyyyyyy",".yyyyyyyyyyyyyyyyyy."],"comes":"below","isBehind":false,"isOnHead":false},"pool":{"picture":["..ffffffffffff..","ffffffffffffffff"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"fountain":[30,0,0]},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"jet":[38,25,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"jet":"away","high":[37,20,0],"low":[34,10,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"high":[37,15,0]},"eyes":[3,-1]},{"takes":5,"pace":"smooth","jump":0,"move":{"high":[37,10,0],"low":[34,5,0]},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"high":"away","low":[34,0,0],"pool":[32,4,0]},"eyes":[3,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"jet":[38,25,0],"low":"away"},"eyes":[3,-3],"dip":-1},{"takes":3,"pace":"smooth","jump":0,"move":{"high":[37,20,0],"low":[34,10,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"high":[37,15,0]},"eyes":[3,-1]},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[34,5,0],"jet":[38,23,0]},"eyes":[3,2]},{"takes":4,"pace":"smooth","jump":0,"move":{"jet":[38,25,0]},"eyes":[1,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"jet":[38,23,0]},"look":"happy","arms":[3,3]},{"takes":4,"pace":"smooth","jump":0,"move":{"jet":[38,25,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"jet":[38,23,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"jet":[38,25,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"jet":[38,23,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"jet":"away","high":[37,10,0]},"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"high":"away","low":[34,0,0],"pool":"away"},"look":"open","eyes":[2,1]},{"takes":3,"pace":"smooth","jump":0,"move":{"low":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{"fountain":"away"},"eyes":[0,0]}]}' },
    "catapulting": { word: "Catapulting", name: "Fires a tiny catapult", when: "waiting", lasts: 83, still: 33.9, text: '{"name":"Fires a tiny catapult","when":"waiting","colors":{},"things":{"base":{"picture":["........TT........",".......TTTT.......",".......TTTT.......","......TTTTTT......",".ooo.TTTTTTTT.ooo.","ooooTTTTTTTTTToooo","ooddoTTTTTTTToddoo","ooddo........oddoo","ooooo........ooooo",".ooo..........ooo."],"comes":"below","isBehind":false,"isOnHead":false},"armDown":{"picture":["...........rr.",".........rrrr.","......rrrrrr..","...rrrrrrr....","rrrrrrrr......","rrrrrr........"],"comes":"grows","isBehind":false,"isOnHead":false},"armUp":{"picture":["rrrr","rrrr","rrrr","rrrr",".rr.",".rr.",".rr.",".rr.",".rr.",".rr.",".rr.",".rr.",".rr.",".rr."],"comes":"grows","isBehind":false,"isOnHead":false},"pebble":{"picture":[".yyy.","yppyy","yppyy","yyyyy",".yyy."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"base":[32,0,0]},"eyes":[3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{"armDown":[30,7,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"pebble":[25,0,0]},"eyes":[3,3],"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"pebble":[25,17,0]},"eyes":[3,0],"arms":[0,5],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"pebble":[30,9,3]},"eyes":[3,1],"arms":[0,2],"lean":2},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,-2],"arms":[0,7],"lean":-2,"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":2,"pace":"faster","jump":0,"move":{"armDown":"away","armUp":[39,9,0],"pebble":[38,21,0]},"arms":[0,0],"lean":1,"dip":2},{"takes":4,"pace":"even","jump":0,"move":{"pebble":[45,48,0]},"eyes":[3,-3],"dip":0},{"takes":10,"pace":"smooth","jump":0,"move":{"pebble":"away"},"lean":1,"dip":-1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"lean":0,"dip":0},{"takes":5,"pace":"smooth","jump":5,"move":{},"look":"happy","arms":[6,6]},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"armUp":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{"base":"away"}}]}' },
    "cerebrating": { word: "Cerebrating", name: "His brain lifts weights", when: "waiting", lasts: 94, still: 34.9, text: '{"name":"His brain lifts weights","when":"waiting","colors":{"1":"#cfe5f8","2":"#6f9fd0","3":"#ee7fa8","4":"#b83f73","5":"#2b3f73","6":"#5a6680"},"things":{"puffs":{"picture":["....222.","...21112","...21112","....222.",".22.....","222....."],"comes":"grows","isBehind":false,"isOnHead":false},"bubble":{"picture":["........2222222.....2222222.........","......22111111122.221111111222......",".....21111111111121111111111112.....","....2111111111111111111111111112....","....21111111111111111111111111112...","..22111111111111111111111111111112..",".2111111111111111111111111111111112.","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112",".2111111111111111111111111111111112.",".2111111111111111111111111111111112.","..21111111111111111111111111111112..","...211111111111111111111111111112...","....2211111111111111111111111122....","......222111111222211111111222......",".........222222....22222222........."],"comes":"grows","isBehind":false,"isOnHead":false},"bar":{"picture":["555..................555","555..................555","555666666666666666666555","555666666666666666666555","555....44......44....555","555....44......44....555",".......44......44.......",".......44......44.......",".......44......44......."],"comes":"grows","isBehind":false,"isOnHead":false},"brain":{"picture":["...3333433333...",".33343334333433.",".33433334333343.","3334444334443333","3333333433333333","3344433433344433","3333343334333333",".33333333333333.","...333333444...."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{"puffs":[16,21,0]},"eyes":[1,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{"bubble":[6,27,0]},"eyes":[2,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{"brain":[16,30,0],"bar":[12,30,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"bar":[12,36,0]},"arms":[7,7],"dip":-1},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"bar":[12,30,0]},"arms":[1,1],"dip":1},{"takes":6,"pace":"smooth","jump":0,"move":{"bar":[12,36,0]},"arms":[7,7],"dip":-1},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"bar":[12,30,0]},"arms":[1,1],"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{},"dip":1},{"takes":6,"pace":"smooth","jump":0,"move":{"bar":[12,33,0]},"arms":[4,4],"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"bar":[13,33,0],"brain":[17,30,0]},"lean":1},{"takes":2,"pace":"smooth","jump":0,"move":{"bar":[11,33,0],"brain":[15,30,0]},"lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{"bar":[13,33,0],"brain":[17,30,0]},"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"bar":[12,36,0],"brain":[16,30,0]},"eyes":[0,0],"arms":[8,8],"lean":0,"dip":-1},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{"bar":[12,30,0]},"look":"open","arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"bar":"away","brain":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{"bubble":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"puffs":"away"}}]}' },
    "channeling": { word: "Channeling", name: "Digs a channel to a glass", when: "waiting", lasts: 89, still: 50.9, text: '{"name":"Digs a channel to a glass","when":"waiting","colors":{"1":"#8b9fae","2":"#3f9be0"},"things":{"drop":{"picture":["2222","2222","2222"],"comes":"grows","isBehind":false,"isOnHead":false},"fill":{"picture":["22222222","22222222","22222222","22222222","22222222","22222222"],"comes":"grows","isBehind":false,"isOnHead":false},"shovel":{"picture":[".OO.",".OO.",".OO.",".OO.",".OO.",".OO.",".OO.","llll","llll","llll",".ll."],"comes":"below","isBehind":false,"isOnHead":false},"bank":{"picture":["GGGGGGGGGGGGGGGGGGGGGGGG","gggggggggggggggggggggggg","gggggggggggggggggggggggg","TTTTTTTTTTTTTTTTTTTTTTTT","TTddTTTTTTTTTTddTTTTTTTT","TTddTTTTTTTTTTddTTTTTTTT","TTTTTTTTddTTTTTTTTTTddTT","TTTTTTTTddTTTTTTTTTTddTT","TTTTTTTTTTTTTTTTTTTTTTTT"],"comes":"below","isBehind":false,"isOnHead":false},"waterA":{"picture":["22222222","22222222","22222222"],"comes":"grows","isBehind":false,"isOnHead":false},"waterB":{"picture":["22222222","22222222","22222222"],"comes":"grows","isBehind":false,"isOnHead":false},"waterC":{"picture":["22222222","22222222","22222222"],"comes":"grows","isBehind":false,"isOnHead":false},"glass":{"picture":["11......11","11......11","11......11","11......11","11......11","11......11","11......11","1111111111"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":9,"pace":"smooth","jump":0,"move":{"bank":[14,0,0],"glass":[39,0,0]},"eyes":[3,2],"walk":-12},{"takes":6,"pace":"smooth","jump":0,"move":{"shovel":[15,11,0]},"arms":[0,5]},{"takes":3,"pace":"smooth","jump":0,"move":{"shovel":[15,5,0]},"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"shovel":[15,11,0],"waterA":[14,6,0]},"arms":[0,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"shovel":[23,11,0]},"walk":-4},{"takes":3,"pace":"smooth","jump":0,"move":{"shovel":[23,5,0]},"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"shovel":[23,11,0],"waterB":[22,6,0]},"arms":[0,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"shovel":[31,11,0]},"walk":4},{"takes":3,"pace":"smooth","jump":0,"move":{"shovel":[31,5,0]},"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"shovel":[31,11,0],"waterC":[30,6,0]},"arms":[0,5]},{"takes":3,"pace":"smooth","jump":0,"move":{"drop":[35,6,0],"shovel":[31,5,0]},"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"drop":[42,1,5]},"eyes":[3,3]},{"takes":8,"pace":"smooth","jump":0,"move":{"fill":[40,1,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{"waterA":"away","waterB":"away","waterC":"away","shovel":"away"},"look":"open"}]}' },
    "clauding": { word: "Clauding", name: "Waves at his reflection", when: "waiting", lasts: 91, still: 17.9, text: '{"name":"Waves at his reflection","when":"waiting","colors":{"1":"#4f7f9e"},"things":{"mirror":{"picture":["..OOOOOOOOOOOOOOOOOO..",".OOooooooooooooooooOO.","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOo1111111111111111oOO","OOooooooooooooooooooOO","OOOOOOOOOOOOOOOOOOOOOO"],"comes":"below","isBehind":false,"isOnHead":false},"twin":{"picture":["............","............","............","............","............","............","............","............","............","............","............","............","xxxxxxxxxxxx","xxxxxxxxxxxx","xixxxxxxixxx","xixxxxxxixxx","xixxxxxxixxx","xxxxxxxxxxxx","xxxxxxxxxxxx","xxxxxxxxxxxx",".xx......xx.",".xx......xx.","............","............"],"comes":"below","isBehind":false,"isOnHead":false},"twinArm":{"picture":["...","...","...","...","...","...","...","...","...","...","...","...","...","...","...","...","xxx","xxx","...","...","...","...","...","..."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"mirror":[27,0,0],"twin":[33,0,0],"twinArm":[30,0,0]},"eyes":[3,0],"walk":-8},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,8]},{"takes":4,"pace":"smooth","jump":0,"move":{"twinArm":[30,4,0]},"arms":[0,3]},{"takes":4,"pace":"smooth","jump":0,"move":{"twinArm":[30,1,0]},"arms":[0,8]},{"takes":4,"pace":"smooth","jump":0,"move":{"twinArm":[30,4,0]},"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"twinArm":[30,0,0]}},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[2,1],"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,8]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"twinArm":[30,4,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"twinArm":[30,0,0]},"look":"open"}]}' },
    "coalescing": { word: "Coalescing", name: "Catches one big drop", when: "waiting", lasts: 84, still: 45.9, text: '{"name":"Catches one big drop","when":"waiting","colors":{},"things":{"dropA":{"picture":[".ff.",".ff.","ffff","ffff",".ff."],"comes":"grows","isBehind":false,"isOnHead":false},"dropB":{"picture":[".ff.",".ff.","ffff","ffff",".ff."],"comes":"grows","isBehind":false,"isOnHead":false},"dropC":{"picture":[".ff.",".ff.","ffff","ffff",".ff."],"comes":"grows","isBehind":false,"isOnHead":false},"dropD":{"picture":[".ff.",".ff.","ffff","ffff",".ff."],"comes":"grows","isBehind":false,"isOnHead":false},"mid":{"picture":["..ff..","..ff..",".ffff.","ffffff","ffffff","ffffff",".ffff."],"comes":"grows","isBehind":false,"isOnHead":false},"big":{"picture":["....ff....","....ff....","...ffff...","..ffffff..",".ffffffff.","ffffffffff","fwwfffffff","fwwfffffff","ffwwffffff",".ffffffff.","...ffff..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"dropA":[14,33,0],"dropB":[42,30,0]},"eyes":[2,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{"dropC":[38,16,0],"dropD":[30,41,0]},"eyes":[3,-1]},{"takes":9,"pace":"smooth","jump":0,"move":{"dropA":[26,30,0],"dropB":[28,30,0]},"eyes":[2,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{"mid":[26,29,0],"dropA":"away","dropB":"away"}},{"takes":9,"pace":"smooth","jump":0,"move":{"dropC":[27,29,0],"dropD":[27,31,0]},"eyes":[3,-2],"arms":[0,3]},{"takes":4,"pace":"smooth","jump":0,"move":{"big":[24,27,0],"dropC":"away","dropD":"away"},"eyes":[2,-3]},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[24,29,0],"mid":"away"}},{"takes":4,"pace":"faster","jump":0,"move":{"big":[24,15,0]},"eyes":[3,-1]},{"takes":3,"pace":"smooth","jump":0,"move":{"big":[24,12,0]},"eyes":[2,0],"arms":[0,0],"dip":2},{"takes":5,"pace":"smooth","jump":0,"move":{"big":[24,17,0]},"eyes":[1,0],"arms":[0,5],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[24,15,0]},"look":"happy","arms":[0,3]},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[24,17,0]},"arms":[0,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[24,15,0]},"arms":[0,3]},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[24,17,0]},"arms":[0,5]}]}' },
    "cogitating": { word: "Cogitating", name: "Gears turn in his head", when: "waiting", lasts: 98.5, still: 46.9, text: '{"name":"Gears turn in his head","when":"waiting","colors":{"1":"#cfe5f8","2":"#6f9fd0","3":"#2f6fc0","4":"#7a4bb5","5":"#e39a1c"},"things":{"puffs":{"picture":["....222.","...21112","...21112","....222.",".22.....","222....."],"comes":"grows","isBehind":false,"isOnHead":false},"bubble":{"picture":[".........222222222.....22222222.........","......2221111111112222211111111222......","....22111111111111111111111111111122....","..221111111111111111111111111111111122..",".21111111111111111111111111111111111112.","2111111111111111111111111111111111111112","2111111111111111111111111111111111111112","2111111111111111111111111111111111111112","2111111111111111111111111111111111111112","2111111111111111111111111111111111111112","2111111111111111111111111111111111111112","2111111111111111111111111111111111111112","2111111111111111111111111111111111111112",".21111111111111111111111111111111111112.","..221111111111111111111111111111111122..","....22211111111111111111111111111222....",".......22221111111222211111112222.......","...........2222222....2222222..........."],"comes":"grows","isBehind":false,"isOnHead":false},"pairB":{"picture":["...33..33..................44..44...","...33..33..................44..44...","..33333333................44444444..","333333333333............444444444444","333333333333............444444444444","..333..333................444..444..","..333..333................444..444..","333333333333............444444444444","333333333333............444444444444","..33333333................44444444..","...33..33..................44..44...","...33..33..................44..44..."],"comes":"grows","isBehind":false,"isOnHead":false},"wipeP":{"picture":["...111111..................111111...",".1111111111..............1111111111.",".1111111111..............1111111111.","111111111111............111111111111","111111111111............111111111111","111111111111............111111111111","111111111111............111111111111","111111111111............111111111111","111111111111............111111111111",".1111111111..............1111111111.",".1111111111..............1111111111.","...111111..................111111..."],"comes":"grows","isBehind":false,"isOnHead":false},"pairA":{"picture":[".....33......................44.....",".33..33..33..............44..44..44.",".3333333333..............4444444444.","..33333333................44444444..","..33333333................44444444..","33333..33333............44444..44444","33333..33333............44444..44444","..33333333................44444444..","..33333333................44444444..",".3333333333..............4444444444.",".33..33..33..............44..44..44.",".....33......................44....."],"comes":"grows","isBehind":false,"isOnHead":false},"midB":{"picture":["...55..55...","...55..55...","..55555555..","555555555555","555555555555","..555..555..","..555..555..","555555555555","555555555555","..55555555..","...55..55...","...55..55..."],"comes":"above","isBehind":false,"isOnHead":false},"wipeM":{"picture":["...111111...",".1111111111.",".1111111111.","111111111111","111111111111","111111111111","111111111111","111111111111","111111111111",".1111111111.",".1111111111.","...111111..."],"comes":"grows","isBehind":false,"isOnHead":false},"midA":{"picture":[".....55.....",".55..55..55.",".5555555555.","..55555555..","..55555555..","55555..55555","55555..55555","..55555555..","..55555555..",".5555555555.",".55..55..55.",".....55....."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{"puffs":[18,21,0]},"eyes":[1,-2]},{"takes":5,"pace":"smooth","jump":0,"move":{"bubble":[5,27,0]},"eyes":[2,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"pairB":[7,30,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":[7,30,0],"pairA":[7,30,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[1,-3]},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":"away","pairA":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[2,-3]},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":[7,30,0],"pairA":[7,30,0]}},{"takes":7,"pace":"faster","jump":0,"move":{"midB":[19,30,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":1},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":"away","pairA":"away","wipeM":[19,30,0],"midA":[19,30,0]},"arms":[3,1],"dip":0},{"takes":2.5,"pace":"smooth","jump":0,"move":{}},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":[7,30,0],"pairA":[7,30,0],"wipeM":"away","midA":"away"},"arms":[1,3],"dip":1},{"takes":2.5,"pace":"smooth","jump":0,"move":{}},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":"away","pairA":"away","wipeM":[19,30,0],"midA":[19,30,0]},"arms":[3,1],"dip":0},{"takes":2.5,"pace":"smooth","jump":0,"move":{}},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":[7,30,0],"pairA":[7,30,0],"wipeM":"away","midA":"away"},"arms":[1,3],"dip":1},{"takes":2.5,"pace":"smooth","jump":0,"move":{}},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":"away","pairA":"away","wipeM":[19,30,0],"midA":[19,30,0]},"arms":[3,1],"dip":0},{"takes":2.5,"pace":"smooth","jump":0,"move":{}},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":[7,30,0],"pairA":[7,30,0],"wipeM":"away","midA":"away"},"arms":[1,3],"dip":1},{"takes":2.5,"pace":"smooth","jump":0,"move":{}},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":"away","pairA":"away","wipeM":[19,30,0],"midA":[19,30,0]},"arms":[3,1],"dip":0},{"takes":2.5,"pace":"smooth","jump":0,"move":{}},{"takes":1.5,"pace":"smooth","jump":0,"move":{"wipeP":[7,30,0],"pairA":[7,30,0],"wipeM":"away","midA":"away"},"arms":[1,3],"dip":1},{"takes":2.5,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"wipeP":"away","pairA":"away","wipeM":[19,30,0],"midA":[19,30,0]},"eyes":[0,0],"arms":[0,0],"dip":0},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":2,"pace":"smooth","jump":0,"move":{"wipeM":"away","midA":"away"},"look":"open"},{"takes":5,"pace":"smooth","jump":0,"move":{"pairB":"away","midB":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{"bubble":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"puffs":"away"}}]}' },
    "combobulating": { word: "Combobulating", name: "Puts a puzzle together", when: "waiting", lasts: 99, still: 13.9, text: '{"name":"Puts a puzzle together","when":"waiting","colors":{},"things":{"topR":{"picture":["YYYYYYYY","YYYYYYYY","YYYYYYYY","..YYYYYY","..YYYYYY","YYYYYYYY","YYY..YYY","YYY..YYY"],"comes":"below","isBehind":false,"isOnHead":false},"topL":{"picture":["GGGGGGGG..","GGGGGGGG..","GGGGGGGG..","GGGGGGGGGG","GGGGGGGGGG","GGGGGGGG..","GGG..GGG..","GGG..GGG.."],"comes":"below","isBehind":false,"isOnHead":false},"lowR":{"picture":["........","........","........","........","........","........","...uu...","...uu...","uuuuuuuu","uuuuuuuu","uuuuuuuu","..uuuuuu","..uuuuuu","uuuuuuuu","uuuuuuuu","uuuuuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"lowL":{"picture":["..........","..........","..........","..........","..........","..........","...rr.....","...rr.....","rrrrrrrr..","rrrrrrrr..","rrrrrrrr..","rrrrrrrrrr","rrrrrrrrrr","rrrrrrrr..","rrrrrrrr..","rrrrrrrr.."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"lowL":[29,0,0],"lowR":[42,0,0]},"eyes":[3,3]},{"takes":7,"pace":"smooth","jump":0,"move":{"topL":[-12,0,0],"topR":[-12,8,0]},"eyes":[-3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"lowL":[34,0,0]},"arms":[0,-2],"walk":5},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0],"arms":[0,0],"walk":0},{"takes":5,"pace":"smooth","jump":0,"move":{"topR":[-12,14,0]},"eyes":[-3,-1],"arms":[6,0]},{"takes":11,"pace":"smooth","jump":0,"move":{"topR":[42,8,22]},"eyes":[3,-2],"arms":[2,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[-3,2],"arms":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"topL":[-12,14,0]},"eyes":[-3,-1],"arms":[6,0]},{"takes":11,"pace":"smooth","jump":0,"move":{"topL":[34,8,22]},"eyes":[3,-1],"arms":[2,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[5,5]},{"takes":9,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,0]}]}' },
    "composing": { word: "Composing", name: "Writes a tune and hums it", when: "waiting", lasts: 89, still: 33.9, text: '{"name":"Writes a tune and hums it","when":"waiting","colors":{"1":"#c9b78c","s":"#efe3c2","S":"#a8875a"},"things":{"sheet":{"picture":["SSSSSSSSSSSSSSSSSSSSSS","SSSSSSSSSSSSSSSSSSSSSS","SSssssssssssssssssssSS","SSssssssssssssssssssSS","SS111111111111111111SS","SSssssssssssssssssssSS","SSssssssssssssssssssSS","SSssssssssssssssssssSS","SS111111111111111111SS","SSssssssssssssssssssSS","SSssssssssssssssssssSS","SSssssssssssssssssssSS","SS111111111111111111SS","SSssssssssssssssssssSS","SSssssssssssssssssssSS","SSssssssssssssssssssSS","SSSSSSSSSSSSSSSSSSSSSS","SSSSSSSSSSSSSSSSSSSSSS","..........SS..........","..........SS..........","..........SS..........","..........SS..........","......SSSSSSSSSS......"],"comes":"below","isBehind":true,"isOnHead":false},"one":{"picture":[".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......","...uu..","...uuu.","...uuuu","...uu.u","...uu..",".uuuu..","uuuuu..","uuuuu..",".uuu..."],"comes":"grows","isBehind":true,"isOnHead":false},"two":{"picture":[".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......","...CC..","...CCC.","...CCCC","...CC.C","...CC..",".CCCC..","CCCCC..","CCCCC..",".CCC..."],"comes":"grows","isBehind":true,"isOnHead":false},"humOne":{"picture":["...uu..","...uuu.","...uuuu","...uu.u","...uu..",".uuuu..","uuuuu..","uuuuu..",".uuu..."],"comes":"grows","isBehind":false,"isOnHead":false},"humTwo":{"picture":["...CC..","...CCC.","...CCCC","...CC.C","...CC..",".CCCC..","CCCCC..","CCCCC..",".CCC..."],"comes":"grows","isBehind":false,"isOnHead":false},"quill":{"picture":["qqq.....","qqqq....","qqmqq...","qqmqqq..","qqmmqq..",".qqmqqq.",".qqmmqq.","..qqmqq.","..qqmq..","...qm...","....yy..","....yy..","....yy..",".....KK.",".....KK."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"sheet":[24,0,0]},"eyes":[3,0],"walk":-5},{"takes":6,"pace":"smooth","jump":0,"move":{"quill":[19,9,0]},"eyes":[2,0],"arms":[0,2]},{"takes":5,"pace":"smooth","jump":0,"move":{"quill":[22,11,0]},"eyes":[3,0],"arms":[0,4],"walk":-2},{"takes":5,"pace":"smooth","jump":0,"move":{"quill":[22,14,0],"one":[27,11,0]},"arms":[0,7]},{"takes":5,"pace":"smooth","jump":0,"move":{"quill":[29,12,0]},"arms":[0,5],"walk":5},{"takes":5,"pace":"smooth","jump":0,"move":{"quill":[29,15,0],"two":[36,12,0]},"arms":[0,8]},{"takes":6,"pace":"smooth","jump":0,"move":{"quill":"away"},"eyes":[2,0],"arms":[0,0],"walk":-3},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"humOne":[-3,23,0],"one":[27,13,0]},"look":"happy","lean":-2,"mouth":3},{"takes":6,"pace":"smooth","jump":0,"move":{"humOne":[-5,31,0],"one":[27,11,0]},"mouth":1},{"takes":4,"pace":"smooth","jump":0,"move":{"humTwo":[12,23,0],"two":[36,14,0]},"lean":2,"mouth":3},{"takes":6,"pace":"smooth","jump":0,"move":{"humTwo":[14,31,0],"two":[36,12,0]},"mouth":1},{"takes":5,"pace":"smooth","jump":0,"move":{"humOne":"away"},"lean":0,"mouth":0},{"takes":5,"pace":"smooth","jump":0,"move":{"humTwo":"away"}},{"takes":7,"pace":"smooth","jump":0,"move":{},"walk":0}]}' },
    "computing": { word: "Computing", name: "Feeds a card to a mainframe", when: "waiting", lasts: 95, still: 15.9, text: '{"name":"Feeds a card to a mainframe","when":"waiting","colors":{},"things":{"tape":{"picture":["YYYYYY","YYkkYY","YYkkYY","YYYYYY","YYkkYY","YYkkYY","YYYYYY","YYkkYY","YYkkYY","YYYYYY","YYkkYY","YYkkYY","YYYYYY","YYkkYY","YYkkYY","YYYYYY"],"comes":"below","isBehind":false,"isOnHead":false},"card":{"picture":["ooooo..","oooooo.","okkokko","okkokko","ooooooo","ooooooo"],"comes":"below","isBehind":false,"isOnHead":false},"machine":{"picture":["..uuuuuuuuuuuuuuuu","..uuuuuuuuuuuuuuuu","..uulllluuuulllluu","..ulllllluullllllu","..ullkklluullkkllu","..ullkklluullkkllu","..ulllllluullllllu","..uulllluuuulllluu","..uuuuuuuuuuuuuuuu","..uuuuuuuuuuuuuuuu","..unnnnnnnnnnnnnnu","..unnNNnnNNnnNNnnu","yyunnNNnnNNnnNNnnu","yyunnnnnnnnnnnnnnu","yyunnnnnnnnnnnnnnu","yyunnNNnnNNnnNNnnu","yyunnNNnnNNnnNNnnu","yyunnnnnnnnnnnnnnu","yyuuuuuuuuuuuuuuuu","yyuuuuuuuuuuuuuuuu","..uuuuuuuuuuuuuuuu","..uuuuuuuuuuuuuuuu","..uuuuuuuuuuuuuuuu","..uuuuuuuuuuuuuuuu","..uuuuuuuuuuuuuuuu","..uuuuuuuuuuuuuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"one":{"picture":["LL......LL","LL......LL","..........","..........","....YY....","....YY...."],"comes":"grows","isBehind":false,"isOnHead":false},"two":{"picture":["....cc....","....cc....","..........","..........","LL......LL","LL......LL"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":9,"pace":"smooth","jump":0,"move":{"machine":[32,0,0],"tape":[40,8,0]},"eyes":[3,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"card":[25,8,0]},"eyes":[3,2],"arms":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"lean":-1},{"takes":7,"pace":"smooth","jump":0,"move":{"card":[33,8,0]},"lean":3},{"takes":3,"pace":"smooth","jump":0,"move":{"card":"away"},"lean":0},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[37,9,0],"two":"away"},"eyes":[3,-1]},{"takes":3,"pace":"smooth","jump":0,"move":{"two":[37,9,0],"one":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[37,9,0],"two":"away"},"eyes":[3,-1]},{"takes":3,"pace":"smooth","jump":0,"move":{"two":[37,9,0],"one":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[37,9,0],"two":"away"},"eyes":[3,-1]},{"takes":3,"pace":"smooth","jump":0,"move":{"two":[37,9,0],"one":"away"}},{"takes":3,"pace":"even","jump":0,"move":{"one":[37,9,0],"two":"away","tape":[40,12,0]},"eyes":[3,-2]},{"takes":3,"pace":"even","jump":0,"move":{"two":[37,9,0],"one":"away","tape":[40,16,0]}},{"takes":3,"pace":"even","jump":0,"move":{"one":[37,9,0],"two":"away","tape":[40,20,0]},"eyes":[3,-3]},{"takes":3,"pace":"even","jump":0,"move":{"two":[37,9,0],"one":"away","tape":[40,24,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{"two":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[5,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"tape":[40,8,0]},"look":"open","eyes":[1,0],"arms":[0,0]}]}' },
    "concocting": { word: "Concocting", name: "Mixes red and blue", when: "waiting", lasts: 101, still: 50.9, text: '{"name":"Mixes red and blue","when":"waiting","colors":{"1":"#a9d8f2","2":"#e8364f","3":"#3f86f0","4":"#9a5be0","5":"#c79bf5"},"things":{"red":{"picture":[".ww.",".ww.","2222","2222","2222","2222","2222","2222"],"comes":"grows","isBehind":false,"isOnHead":false},"blue":{"picture":[".ww.",".ww.","3333","3333","3333","3333","3333","3333"],"comes":"grows","isBehind":false,"isOnHead":false},"pourRed":{"picture":["2222222....","2222222ww..","2222222ww22","2222222..22",".........22",".........22",".........22",".........22",".........22",".........22",".........22",".........22",".........22"],"comes":"grows","isBehind":false,"isOnHead":false},"pourBlue":{"picture":["3333333....","3333333ww..","3333333ww33","3333333..33",".........33",".........33",".........33",".........33",".........33"],"comes":"grows","isBehind":false,"isOnHead":false},"low":{"picture":[".222222222222.","22222222222222","22222222222222","22222222222222"],"comes":"grows","isBehind":false,"isOnHead":false},"full":{"picture":["..............","..............","..............","..............","..............","...44444444...","..4444444444..","..4444444444..",".444444444444.",".444444444444.","44444444444444","44444444444444","44444444444444",".............."],"comes":"grows","isBehind":false,"isOnHead":false},"flask":{"picture":["....11....11....","....11....11....","....11....11....","....11....11....","...11......11...","...11......11...","..11........11..","..11........11..",".11..........11.",".11..........11.","11............11","11............11","11............11",".11111111111111."],"comes":"below","isBehind":false,"isOnHead":false},"puff":{"picture":["......4444......","....44444444....","...445544444444.",".44455444444444.","4444444444444444","4444444444444444",".44444444444444.","..4444..444444..","........4444...."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"flask":[30,0,0]},"eyes":[3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{"red":[26,2,0]},"eyes":[3,3],"arms":[0,-2]},{"takes":7,"pace":"smooth","jump":0,"move":{"red":[26,13,0]},"eyes":[3,-1],"arms":[0,7]},{"takes":2,"pace":"smooth","jump":0,"move":{"red":"away","pourRed":[27,5,0]},"arms":[0,6]},{"takes":6,"pace":"smooth","jump":0,"move":{"low":[31,1,0]},"eyes":[3,1]},{"takes":2,"pace":"smooth","jump":0,"move":{"pourRed":"away","red":[26,13,0]},"arms":[0,7]},{"takes":5,"pace":"smooth","jump":0,"move":{"red":[26,2,0]},"eyes":[3,3],"arms":[0,-2]},{"takes":2,"pace":"smooth","jump":0,"move":{"red":"away"}},{"takes":2,"pace":"smooth","jump":0,"move":{"blue":[26,2,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{"blue":[26,13,0]},"eyes":[3,-1],"arms":[0,7]},{"takes":1,"pace":"smooth","jump":0,"move":{"blue":"away","pourBlue":[27,9,0]},"arms":[0,6]},{"takes":7,"pace":"slower","jump":0,"move":{"full":[31,0,0]},"eyes":[3,1]},{"takes":1,"pace":"smooth","jump":0,"move":{"pourBlue":"away","blue":[26,13,0],"low":"away"},"arms":[0,7]},{"takes":5,"pace":"smooth","jump":0,"move":{"blue":[26,2,0]},"arms":[0,-2]},{"takes":2,"pace":"smooth","jump":0,"move":{"blue":"away"},"eyes":[3,0],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"puff":[30,14,0]},"eyes":[2,-2],"arms":[3,3],"lean":-2,"mouth":4},{"takes":6,"pace":"even","jump":0,"move":{"puff":[30,24,0]},"eyes":[2,-3]},{"takes":12,"pace":"even","jump":0,"move":{"puff":[30,48,0]},"eyes":[0,0],"arms":[0,0],"lean":0,"mouth":0},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]},{"takes":5,"pace":"smooth","jump":0,"move":{"flask":"away","full":"away"},"look":"open","arms":[0,0]}]}' },
    "considering": { word: "Considering", name: "Weighs an apple and a banana", when: "waiting", lasts: 93, still: 70.9, text: '{"name":"Weighs an apple and a banana","when":"waiting","colors":{},"things":{"apple":{"picture":["....TT..","...TT...",".gggggg.","gGGggggg","gGGggggg","gggggggg","gggggggg",".gggggg."],"comes":"below","isBehind":false,"isOnHead":false},"banana":{"picture":[".......TT",".......YY","......YYY",".....YYYo","T...YYYYo","TYYYYYYoo",".YYYYYoo.","..oooo..."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"apple":[-9,15,0],"banana":[25,15,0]},"eyes":[0,1],"arms":[3,3]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":8,"pace":"smooth","jump":0,"move":{"apple":[-9,19,0],"banana":[25,12,0]},"arms":[7,0]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":8,"pace":"smooth","jump":0,"move":{"apple":[-9,12,0],"banana":[25,19,0]},"arms":[0,7]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"apple":[-9,17,0],"banana":[25,13,0]},"eyes":[-3,0],"arms":[5,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"apple":[-9,14,0],"banana":[25,16,0]},"eyes":[3,0],"arms":[2,4]},{"takes":6,"pace":"smooth","jump":0,"move":{"apple":[-9,15,0],"banana":[25,15,0]},"eyes":[0,0],"arms":[3,3]},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"apple":[-9,19,0],"banana":[25,19,0]},"look":"happy","arms":[7,7]},{"takes":10,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"apple":"away","banana":"away"},"arms":[0,0]}]}' },
    "contemplating": { word: "Contemplating", name: "A flower looks back at him", when: "waiting", lasts: 99, still: 38.9, text: '{"name":"A flower looks back at him","when":"waiting","colors":{},"things":{"flower":{"picture":["..vvv....vvv..",".vvvvv..vvvvv.","vvvvvvvvvvvvvv","vvvvvvvvvvvvvv",".vvvvvvvvvvvv.","..vvvvvvvvvv..","..vvvvvvvvvv..",".vvvvvvvvvvvv.","vvvvvvvvvvvvvv","vvvvvvvvvvvvvv",".vvvvv..vvvvv.","..vvv.gg.vvv..","......gg......","......gg......","......gg..gg..",".ggg..ggggg...","..ggggggg.....","......gg......","......gg......","......gg......"],"comes":"below","isBehind":false,"isOnHead":false},"face":{"picture":["......","......","......",".oooo.","oooooo","odoodo","odoodo","oooooo",".oooo.","......","......","......","......","......","......","......","......","......","......","......"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":9,"pace":"smooth","jump":0,"move":{"flower":[33,0,0],"face":[40,0,0]},"eyes":[3,1]},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"lean":2},{"takes":14,"pace":"smooth","jump":0,"move":{}},{"takes":9,"pace":"smooth","jump":0,"move":{"face":[34,0,0]}},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":3,"move":{},"eyes":[1,0],"lean":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":3,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[3,0]},{"takes":10,"pace":"smooth","jump":0,"move":{},"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"face":[35,0,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"face":[34,0,0]},"eyes":[1,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","lean":0},{"takes":7,"pace":"smooth","jump":0,"move":{"flower":"away","face":"away"}}]}' },
    "cooking": { word: "Cooking", name: "Stirs and tastes the soup", when: "waiting", lasts: 98, still: 26.9, text: '{"name":"Stirs and tastes the soup","when":"waiting","colors":{"1":"#2f6fc4","2":"#ffc23d","3":"#e6e9ef","4":"#5b9bea"},"things":{"hat":{"picture":["....wwwww..wwwww....","..wwwwwwwwwwwwwwww..",".wwwwwwwwwwwwwwwwww.","wwwwwwwwwwwwwwwwwwww","wwwwwwwwwwwwwwwwwwww",".wwwwwwwwwwwwwwwwww.","...wwwwwwwwwwwwww...","...wwwwwwwwwwwwww...","...llllllllllllll...","...llllllllllllll..."],"comes":"above","isBehind":false,"isOnHead":true},"spoon":{"picture":["333......","3333.....",".3333....","..333....","...333...","...333...","....333..","....333..",".....333.",".....333.","......333","......333"],"comes":"below","isBehind":false,"isOnHead":false},"pot":{"picture":["..222222222222..","..222222222222..","4444444444444444","4444444444444444",".11111111111111.",".11111111111111.",".11111111111111.",".11111111111111.",".11111111111111.","..111111111111.."],"comes":"below","isBehind":false,"isOnHead":false},"taste":{"picture":[".2222...........","322223..........","3333333333333333",".333333333333333"],"comes":"grows","isBehind":false,"isOnHead":false},"clean":{"picture":[".3333...........","333333..........","3333333333333333",".333333333333333"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"pot":[31,0,0]},"eyes":[3,1]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":6,"pace":"faster","jump":0,"move":{"hat":[2,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"spoon":[27,5,0]},"eyes":[3,1],"arms":[0,5]},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[30,5,0]},"eyes":[3,2],"lean":3},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[27,5,0]},"eyes":[2,2],"lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[30,5,0]},"eyes":[3,2],"lean":3},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[27,5,0]},"eyes":[2,2],"lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[30,5,0]},"eyes":[3,2],"lean":3},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[27,5,0]},"eyes":[2,2],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{"spoon":"away"},"eyes":[1,2],"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"taste":[15,8,0]},"eyes":[1,0],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"mouth":5},{"takes":4,"pace":"smooth","jump":0,"move":{"taste":[11,8,0]},"eyes":[0,0],"mouth":5},{"takes":2,"pace":"smooth","jump":0,"move":{"taste":"away","clean":[11,8,0]},"look":"shut","mouth":0},{"takes":4,"pace":"smooth","jump":0,"move":{"clean":[15,8,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"clean":"away"}},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]},{"takes":6,"pace":"smooth","jump":0,"move":{"hat":"away","pot":"away"},"look":"open","arms":[0,0]}]}' },
    "crafting": { word: "Crafting", name: "Cuts a chain of paper Clawds", when: "waiting", lasts: 102, still: 64.9, text: '{"name":"Cuts a chain of paper Clawds","when":"waiting","colors":{"s":"#3f97d6","S":"#2c6f9f","K":"#17202a"},"things":{"left":{"picture":["..ssssssss..","..ssssssss..","..sKssssKs..","..sKssssKs..","ssssssssssss","ssssssssssss","..ssssssss..","..ss....ss..","..ss....ss.."],"comes":"below","isBehind":true,"isOnHead":false},"right":{"picture":["..ssssssss..","..ssssssss..","..sKssssKs..","..sKssssKs..","ssssssssssss","ssssssssssss","..ssssssss..","..ss....ss..","..ss....ss.."],"comes":"below","isBehind":true,"isOnHead":false},"mid":{"picture":["..ssssssss..","..ssssssss..","..sKssssKs..","..sKssssKs..","ssssssssssss","ssssssssssss","..ssssssss..","..ss....ss..","..ss....ss.."],"comes":"below","isBehind":true,"isOnHead":false},"sheet":{"picture":["ssssssssssssSS","ssssssssssssSS","ssssssssssssSS","ssssssssssssSS","ssssssssssssSS","ssssssssssssSS","ssssssssssssSS","ssssssssssssSS","ssssssssssssSS","ssssssssssssSS","ssssssssssssSS","ssssssssssssSS"],"comes":"below","isBehind":false,"isOnHead":false},"bladeUp":{"picture":["......yyyyy","..yyyyyyyy.","yyyyyyy...."],"comes":"below","isBehind":false,"isOnHead":false},"bladeLow":{"picture":["yyyyyyy....","..yyyyyyyy.","......yyyyy"],"comes":"below","isBehind":false,"isOnHead":false},"handles":{"picture":[".vvvv...","vv..vv..","vv..vv..",".vvvvvvv","....vvvv","....vvvv",".vvvvvvv","vv..vv..","vv..vv..",".vvvv..."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"sheet":[36,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"handles":[26,6,0],"bladeUp":[33,11,0],"bladeLow":[33,8,0]},"eyes":[2,1],"arms":[0,1]},{"takes":3,"pace":"smooth","jump":0,"move":{"left":[36,0,0],"right":[36,0,0],"mid":[36,0,0],"bladeUp":[33,9,0],"bladeLow":[33,10,0],"handles":[26,6,0]},"eyes":[3,1],"arms":[0,1]},{"takes":3,"pace":"smooth","jump":0,"move":{"handles":[26,4,0],"bladeUp":[33,9,0],"bladeLow":[33,6,0]},"eyes":[3,1],"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"handles":[26,4,0],"bladeUp":[33,7,0],"bladeLow":[33,8,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"handles":[26,2,0],"bladeUp":[33,7,0],"bladeLow":[33,4,0]},"eyes":[3,2],"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{"handles":[26,2,0],"bladeUp":[33,5,0],"bladeLow":[33,6,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"handles":"away","bladeUp":"away","bladeLow":"away"},"eyes":[2,1],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"sheet":"away"},"eyes":[3,2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[0,-1],"dip":3,"walk":7},{"takes":6,"pace":"smooth","jump":0,"move":{"left":[29,9,0],"right":[29,9,0],"mid":[29,9,0]},"eyes":[3,0],"arms":[0,4],"dip":0,"walk":3},{"takes":5,"pace":"smooth","jump":0,"move":{"left":[25,21,0],"right":[25,21,0],"mid":[25,21,0]},"eyes":[2,-2],"arms":[0,9],"walk":0},{"takes":6,"pace":"smooth","jump":0,"move":{"left":[6,21,0],"right":[6,21,0],"mid":[6,21,0]},"eyes":[0,-3],"arms":[9,9]},{"takes":4,"pace":"smooth","jump":0,"move":{},"dip":1},{"takes":7,"pace":"smooth","jump":0,"move":{"left":[-6,21,0],"right":[18,21,0]},"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":14,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "creating": { word: "Creating", name: "Paints one brush stroke", when: "waiting", lasts: 88, still: 42.9, text: '{"name":"Paints one brush stroke","when":"waiting","colors":{"s":"#a8703c","S":"#4a3222"},"things":{"sheet":{"picture":[".............",".............","wwwwwwwwwwwww","wwwwwwwwwwwww","wwwwwwwwwwwww","wwwwwwwwwwwww","wwwwwwwwwwwww","wwwwwwwwwwwww","wwwwwwwwwwwww","wwwwwwwwwwwww","wwwwwwwwwwwww","wwwwwwwwwwwww","wwwwwwwwwwwww"],"comes":"below","isBehind":false,"isOnHead":false},"low":{"picture":["..........","..........","..........","..........","..........","..........","..........","..........","..........","..uuuuuuuu","uuuuuuuuu.","uuuuuuu..."],"comes":"below","isBehind":false,"isOnHead":false},"mid":{"picture":["......","......","......","......","......","......","..uuuu",".uuuuu","uuuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"top":{"picture":["....","....","....","..uu",".uuu","uuuu"],"comes":"below","isBehind":false,"isOnHead":false},"easel":{"picture":["sssssssssssssssss","sssssssssssssssss","ss.............ss","ss.............ss","ss.............ss","ss.............ss","ss.............ss","ss.............ss","ss.............ss","ss.............ss","ss.............ss","ss.............ss","ss.............ss","sssssssssssssssss","sssssssssssssssss","ssSSSSSSSSSSSSSss","ssSSSSSSSSSSSSSss","ssSSSSSSSSSSSSSss","ssSSSSSSSSSSSSSss","ssSSSSSSSSSSSSSss","ssSSSSSSSSSSSSSss"],"comes":"below","isBehind":false,"isOnHead":false},"brush":{"picture":["..........uuu.","ooooooooKKuuuu","ooooooooKKuuuu","..........uuu."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":9,"pace":"smooth","jump":0,"move":{"easel":[33,0,0],"sheet":[35,8,0]},"eyes":[3,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"brush":[23,9,0]},"eyes":[2,1],"arms":[0,1],"walk":-4},{"takes":5,"pace":"smooth","jump":0,"move":{"brush":[24,10,0]},"eyes":[3,1],"arms":[0,2],"walk":-3},{"takes":6,"pace":"smooth","jump":0,"move":{"brush":[30,9,0],"low":[36,9,0]},"eyes":[3,0],"arms":[0,1],"walk":3},{"takes":4,"pace":"smooth","jump":0,"move":{"brush":[31,12,0],"mid":[41,12,0]},"eyes":[3,-1],"arms":[0,4],"walk":4},{"takes":4,"pace":"smooth","jump":0,"move":{"brush":[32,15,0],"top":[43,15,0]},"eyes":[3,-2],"arms":[0,7],"walk":5},{"takes":8,"pace":"smooth","jump":0,"move":{"brush":[21,9,0]},"eyes":[2,0],"arms":[0,1],"walk":-6},{"takes":5,"pace":"smooth","jump":0,"move":{"brush":"away"},"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,-1]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,1],"dip":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,-1],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,1],"dip":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"dip":0},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "crystallizing": { word: "Crystallizing", name: "Grows crystals on a string", when: "waiting", lasts: 90, still: 64.9, text: '{"name":"Grows crystals on a string","when":"waiting","colors":{"1":"#2f78b8","L":"#ffc2e6","M":"#f078b8","D":"#b8357e"},"things":{"jar":{"picture":["hhhhhhhhhhhhhhhhhh","hhhhhhhhhhhhhhhhhh",".pp.....hh.....pp.",".pp.....hh.....pp.",".pp11111hh11111pp.",".pp11111hh11111pp.",".pp11111hh11111pp.",".pp11111hh11111pp.",".pp11111hh11111pp.",".pp11111hh11111pp.",".pp11111hh11111pp.",".pp11111hh11111pp.",".pp11111hh11111pp.",".pp111111111111pp.",".pp111111111111pp.",".pp111111111111pp.",".pp111111111111pp.",".pp111111111111pp.",".pppppppppppppppp.","..pppppppppppppp.."],"comes":"grows","isBehind":false,"isOnHead":false},"first":{"picture":["....","....","....","....","....","....","....","....","....","....","....","....","....","....","....","....","MMMM","MMMM","MMMM","MMMM"],"comes":"grows","isBehind":false,"isOnHead":false},"second":{"picture":["..........","..........","..........","..........","..........","..........","..........","..........","..........","..........",".......DDD",".......DDD","...MMMMDDD","...MMMMDDD","LLLMMMM...","LLLMMMM...","LLLDDDD...","LLLDDDD...","...DDDD...","...DDDD..."],"comes":"grows","isBehind":false,"isOnHead":false},"third":{"picture":["..........","..........","..........","..........","..........","..........","..........","..........","...LLLL...","...LLLL...","DDDLLLLDDD","DDDLLLLDDD","DDDMMMMDDD","DDDMMMMDDD","LLLMMMMLLL","LLLMMMMLLL","LLLDDDDLLL","LLLDDDDLLL","...DDDD...","...DDDD..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"jar":[29,0,0]},"eyes":[3,1]},{"takes":7,"pace":"smooth","jump":0,"move":{},"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{"first":[36,7,0]}},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":5,"pace":"smooth","jump":0,"move":{"second":[33,3,0]},"look":"open","eyes":[3,0]},{"takes":7,"pace":"smooth","jump":0,"move":{},"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":5,"pace":"smooth","jump":0,"move":{"third":[33,3,0]},"look":"open","eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"arms":[3,3],"dip":-1},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":8,"pace":"smooth","jump":0,"move":{}},{"takes":7,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0}]}' },
    "cultivating": { word: "Cultivating", name: "Rakes a plot, plants a seed", when: "waiting", lasts: 94, still: 39.9, text: '{"name":"Rakes a plot, plants a seed","when":"waiting","colors":{"1":"#8a5a3a","2":"#a97148","3":"#d9a441","4":"#7f8ba0","5":"#ffd257"},"things":{"seed":{"picture":[".55.","5555","5555",".55."],"comes":"below","isBehind":false,"isOnHead":false},"soil":{"picture":["111111111111111111","111111111111111111","111111111111111111"],"comes":"below","isBehind":false,"isOnHead":false},"ridgeL":{"picture":[".22..22...","2222222222","1111111111","1111111111","1111111111"],"comes":"grows","isBehind":false,"isOnHead":false},"ridgeR":{"picture":[".22..22.","22222222","11111111","11111111","11111111"],"comes":"grows","isBehind":false,"isOnHead":false},"mound":{"picture":["...2222...","..222222..",".22222222.","2222222222","2222222222","1111111111","1111111111","1111111111"],"comes":"grows","isBehind":false,"isOnHead":false},"rake":{"picture":["33..............","3333............",".3333...........","...3333.........",".....3333.......",".......3333.....",".........333....","......4444444444","......4444444444","......44.44.44.4","......44.44.44.4"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"soil":[32,0,0]},"eyes":[3,2]},{"takes":7,"pace":"smooth","jump":0,"move":{"rake":[27,3,0]},"arms":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"rake":[33,3,0]},"walk":6},{"takes":8,"pace":"smooth","jump":0,"move":{"rake":[25,3,0],"ridgeR":[42,0,0]},"walk":-2},{"takes":5,"pace":"smooth","jump":0,"move":{"rake":[33,6,0]},"arms":[0,5],"walk":6},{"takes":8,"pace":"smooth","jump":0,"move":{"rake":[25,3,0],"ridgeL":[32,0,0]},"arms":[0,3],"walk":-2},{"takes":5,"pace":"smooth","jump":0,"move":{"rake":"away"},"eyes":[2,1],"arms":[0,0],"walk":0},{"takes":6,"pace":"smooth","jump":0,"move":{"seed":[27,16,0]},"eyes":[3,-1],"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"faster","jump":0,"move":{"seed":[39,4,6]},"eyes":[3,2],"arms":[0,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"mound":[36,0,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{"seed":"away"},"look":"happy","arms":[4,4]}]}' },
    "deciphering": { word: "Deciphering", name: "Cranks a code into a smile", when: "waiting", lasts: 88, still: 77.9, text: '{"name":"Cranks a code into a smile","when":"waiting","colors":{},"things":{"disc":{"picture":["......qqqqqqqq......","....qqqqqqqqqqqq....","...qqqqqqqqqqqqqq...","..qqqqqqqqqqqqqqqq..",".qqqqqqqqqqqqqqqqqq.",".qqqqqqqqqqqqqqqqqq.","qqqqqqqqqqqqqqqqqqqq","qqqqqqqqqqqqqqqqqqqq","qqqqqqqqqqqqqqqqqqqq","qqqqqqqqqqqqqqqqqqqq","qqqqqqqqqqqqqqqqqqqq","qqqqqqqqqqqqqqqqqqqq","qqqqqqqqqqqqqqqqqqqq","qqqqqqqqqqqqqqqqqqqq",".qqqqqqqqqqqqqqqqqq.",".qqqqqqqqqqqqqqqqqq.","..qqqqqqqqqqqqqqqq..","...qqqqqqqqqqqqqq...","....qqqqqqqqqqqq....","......qqqqqqqq......"],"comes":"below","isBehind":false,"isOnHead":false},"glow":{"picture":["......oooooooo......","....oooooooooooo....","...oooooooooooooo...","..oooooooooooooooo..",".oooooooooooooooooo.",".oooooooooooooooooo.","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo","oooooooooooooooooooo",".oooooooooooooooooo.",".oooooooooooooooooo.","..oooooooooooooooo..","...oooooooooooooo...","....oooooooooooo....","......oooooooo......"],"comes":"grows","isBehind":false,"isOnHead":false},"eyeL":{"picture":["nnn","nnn","nnn","nnn"],"comes":"grows","isBehind":false,"isOnHead":false},"eyeR":{"picture":["nnn","nnn","nnn","nnn"],"comes":"grows","isBehind":false,"isOnHead":false},"endL":{"picture":["nn","nn"],"comes":"grows","isBehind":false,"isOnHead":false},"endR":{"picture":["nn","nn"],"comes":"grows","isBehind":false,"isOnHead":false},"bar":{"picture":["nnnnnnnn","nnnnnnnn"],"comes":"grows","isBehind":false,"isOnHead":false},"knob":{"picture":[".vvv.","vvvvv","vvvvv","vvvvv",".vvv."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"disc":[30,0,0],"knob":[27,14,0]},"eyes":[3,0],"arms":[0,6]},{"takes":3,"pace":"smooth","jump":0,"move":{"eyeL":[39,14,0],"eyeR":[33,4,0],"endL":[45,12,0],"endR":[35,11,0],"bar":[39,7,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":7,"pace":"smooth","jump":0,"move":{"knob":[27,6,0],"eyeL":[44,7,0],"eyeR":[35,13,0],"endL":[39,10,0],"endR":[33,7,0],"bar":[36,3,0]},"arms":[0,-2]},{"takes":5,"pace":"smooth","jump":0,"move":{"knob":[27,14,0]},"eyes":[3,-1],"arms":[0,6]},{"takes":7,"pace":"smooth","jump":0,"move":{"knob":[27,6,0],"eyeL":[38,3,0],"eyeR":[44,11,0],"endL":[34,10,0],"endR":[44,6,0],"bar":[35,14,0]},"eyes":[3,1],"arms":[0,-2]},{"takes":5,"pace":"smooth","jump":0,"move":{"knob":[27,14,0]},"eyes":[3,-1],"arms":[0,6]},{"takes":7,"pace":"smooth","jump":0,"move":{"knob":[27,6,0],"eyeL":[35,11,0],"eyeR":[42,11,0],"endL":[34,6,0],"endR":[44,6,0],"bar":[36,4,0]},"eyes":[3,1],"arms":[0,-2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"knob":"away"},"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"glow":[30,0,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":14,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[5,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"eyeL":"away","eyeR":"away","endL":"away","endR":"away","bar":"away"},"look":"open","arms":[0,0]}]}' },
    "deliberating": { word: "Deliberating", name: "Lets a gavel decide", when: "waiting", lasts: 94, still: 57.9, text: '{"name":"Lets a gavel decide","when":"waiting","colors":{"1":"#cfe5f8","2":"#6f9fd0","3":"#2f6fc0","4":"#e39a1c","5":"#a8703a","6":"#7d4a22"},"things":{"puffs":{"picture":[".222....","21112...","21112...",".222....",".....22.",".....222"],"comes":"grows","isBehind":false,"isOnHead":false},"bubble":{"picture":["........222222222222........",".....222111111111111222.....","...2211111111111111111122...","..211111111111111111111112..",".21111111111111111111111112.",".21111111111111111111111112.","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112",".21111111111111111111111112.",".21111111111111111111111112.","..211111111111111111111112..","...2211111111111111111122...",".....222111111111111222.....","........222222222222........"],"comes":"grows","isBehind":false,"isOnHead":false},"blue":{"picture":[".3333.","333333","333333","333333","333333",".3333."],"comes":"grows","isBehind":false,"isOnHead":false},"gold":{"picture":[".4444.","444444","444444","444444","444444",".4444."],"comes":"grows","isBehind":false,"isOnHead":false},"block":{"picture":["..............","..............","..............","..............","..............","..............","..............","..............","..............","..............",".555555555555.",".555555555555.","66666666666666","66666666666666"],"comes":"below","isBehind":false,"isOnHead":false},"gavel":{"picture":[".........55555555",".........55555555",".........44444444",".........55555555","66666666655555555","66666666655555555",".........55555555",".........44444444",".........55555555",".........55555555",".................",".................",".................","................."],"comes":"below","isBehind":false,"isOnHead":false},"bang":{"picture":["444............444","444............444"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{"puffs":[4,21,0]},"eyes":[0,-2]},{"takes":5,"pace":"smooth","jump":0,"move":{"bubble":[-8,27,0]},"eyes":[-1,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"blue":[-4,33,0],"gold":[9,33,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":7,"pace":"smooth","jump":0,"move":{"blue":[9,33,5],"gold":[-4,33,0]},"eyes":[2,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{},"lean":1},{"takes":7,"pace":"smooth","jump":0,"move":{"blue":[-4,33,0],"gold":[9,33,5]},"eyes":[-2,-3],"lean":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"lean":-1},{"takes":7,"pace":"smooth","jump":0,"move":{"blue":[9,33,5],"gold":[-4,33,0]},"eyes":[2,-3],"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{"block":[35,0,0],"gavel":[28,0,0]},"eyes":[3,1]},{"takes":5,"pace":"slower","jump":0,"move":{"gavel":[28,9,0]},"eyes":[3,-1],"arms":[0,9]},{"takes":2,"pace":"faster","jump":0,"move":{"gavel":[28,0,0]},"eyes":[3,1],"arms":[0,0],"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"bang":[32,4,0],"blue":[9,36,0],"gold":[-4,36,0]},"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{"blue":[9,33,0],"gold":[-4,33,0]},"eyes":[1,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{"bang":"away","gold":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{"blue":[3,33,0]},"eyes":[0,-1]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[3,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{"blue":"away","gavel":"away","block":"away"},"look":"open","arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"bubble":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"puffs":"away"}}]}' },
    "determining": { word: "Determining", name: "Flips a coin and peeks", when: "waiting", lasts: 98, still: 22.9, text: '{"name":"Flips a coin and peeks","when":"waiting","colors":{},"things":{"rowA":{"picture":["..OOOO..",".OooooO."],"comes":"below","isBehind":false,"isOnHead":false},"rowB":{"picture":["OooYYooO","OoYYYYoO"],"comes":"below","isBehind":false,"isOnHead":false},"rowC":{"picture":["OoYYYYoO","OooYYooO"],"comes":"below","isBehind":false,"isOnHead":false},"rowD":{"picture":[".OooooO.","..OOOO.."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"rowA":[25,18,0],"rowB":[25,16,0],"rowC":[25,14,0],"rowD":[25,12,0]},"eyes":[3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"rowA":[25,12,0],"rowB":[25,12,0],"rowC":[25,12,0],"rowD":[25,12,0]},"eyes":[3,-1]},{"takes":2,"pace":"faster","jump":0,"move":{"rowA":[25,17,0],"rowB":[25,17,0],"rowC":[25,17,0],"rowD":[25,17,0]},"arms":[0,5]},{"takes":2,"pace":"even","jump":0,"move":{"rowA":[25,29,0],"rowB":[25,27,0],"rowC":[25,25,0],"rowD":[25,23,0]},"eyes":[3,-2]},{"takes":2,"pace":"even","jump":0,"move":{"rowA":[25,33,0],"rowB":[25,33,0],"rowC":[25,33,0],"rowD":[25,33,0]},"eyes":[3,-3]},{"takes":2,"pace":"even","jump":0,"move":{"rowA":[25,40,0],"rowB":[25,38,0],"rowC":[25,36,0],"rowD":[25,34,0]}},{"takes":2,"pace":"even","jump":0,"move":{"rowA":[25,38,0],"rowB":[25,38,0],"rowC":[25,38,0],"rowD":[25,38,0]}},{"takes":2,"pace":"even","jump":0,"move":{"rowA":[25,40,0],"rowB":[25,38,0],"rowC":[25,36,0],"rowD":[25,34,0]}},{"takes":2,"pace":"even","jump":0,"move":{"rowA":[25,33,0],"rowB":[25,33,0],"rowC":[25,33,0],"rowD":[25,33,0]}},{"takes":2,"pace":"even","jump":0,"move":{"rowA":[25,29,0],"rowB":[25,27,0],"rowC":[25,25,0],"rowD":[25,23,0]},"eyes":[3,-1]},{"takes":2,"pace":"even","jump":0,"move":{"rowA":[25,17,0],"rowB":[25,17,0],"rowC":[25,17,0],"rowD":[25,17,0]},"eyes":[2,0]},{"takes":3,"pace":"slower","jump":0,"move":{"rowA":[25,13,0],"rowB":[25,13,0],"rowC":[25,13,0],"rowD":[25,13,0]},"eyes":[1,0],"arms":[0,1]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[3,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"rowA":[25,21,0],"rowB":[25,19,0],"rowC":[25,17,0],"rowD":[25,15,0]},"arms":[0,3]},{"takes":8,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"rowA":[25,25,0],"rowB":[25,23,0],"rowC":[25,21,0],"rowD":[25,19,0]},"look":"happy","arms":[0,7]},{"takes":10,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"rowA":"away","rowB":"away","rowC":"away","rowD":"away"},"arms":[0,0]}]}' },
    "dilly-dallying": { word: "Dilly-dallying", name: "Picks a daisy's petals", when: "waiting", lasts: 100, still: 53.9, text: `{"name":"Picks a daisy's petals","when":"waiting","colors":{"1":"#d3daf8","2":"#93a6e6"},"things":{"left":{"picture":[".22111","221111","221111","221111",".22111"],"comes":"grows","isBehind":false,"isOnHead":false},"low":{"picture":["..111",".1111","21111","2211.","222.."],"comes":"grows","isBehind":false,"isOnHead":false},"top":{"picture":[".2222.","222222","111111","111111","111111",".1111."],"comes":"grows","isBehind":false,"isOnHead":false},"right":{"picture":["11122.","111122","111122","111122","11122."],"comes":"grows","isBehind":false,"isOnHead":false},"last":{"picture":["111..","1111.","11112",".1122","..222"],"comes":"grows","isBehind":false,"isOnHead":false},"daisy":{"picture":["...oooo...","..oooooo..","..oooooo..","..oooooo..","..oooooo..","...oooo...","....gg....","....gg....","....gg....","....gg....","....gg....","....gg....","....gg.ggg","....ggggg.","ggg.ggg...",".ggggg....","....gg....","....gg...."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"daisy":[33,0,0]},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"left":[29,13,0],"low":[31,7,0],"top":[35,18,0],"right":[41,13,0],"last":[40,7,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[0,5],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"left":[26,13,0]},"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{"left":[25,0,0]},"eyes":[2,3],"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"arms":[0,1],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[28,7,0]},"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{"low":[31,0,0]},"eyes":[2,3],"arms":[0,0]},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[3,-2],"arms":[0,9],"lean":3,"walk":5},{"takes":5,"pace":"smooth","jump":0,"move":{"top":[28,17,0]},"lean":0,"walk":0},{"takes":7,"pace":"smooth","jump":0,"move":{"top":[28,0,0]},"eyes":[2,3],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":5,"pace":"faster","jump":0,"move":{"right":[42,0,0]}},{"takes":4,"pace":"faster","jump":0,"move":{"last":[37,0,0]},"eyes":[3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":6,"pace":"smooth","jump":0,"move":{"left":"away","low":"away","top":"away","right":"away","last":"away","daisy":"away"}}]}` },
    "doing": { word: "Doing", name: "Ticks a box on his list", when: "waiting", lasts: 86, still: 37.9, text: '{"name":"Ticks a box on his list","when":"waiting","colors":{"1":"#f4f1ea"},"things":{"list":{"picture":[".....yyyyyyyy.....","TTTTTyyyyyyyyTTTTT","TTwwwwwggwwwwwwwTT","TTwuuugggwwwwwwwTT","TTwggwggwyyyyyywTT","TTwgggggwyyyyyywTT","TTwugggwwwwwwwwwTT","TTwwwwwwwwwwwwwwTT","TTwwwwwwwwwwwwwwTT","TTwuuuuwwwwwwwwwTT","TTwuwwuwwyyyyyywTT","TTwuwwuwwyyyyyywTT","TTwuuuuwwwwwwwwwTT","TTwwwwwwwwwwwwwwTT","TTwwwwwwwwwwwwwwTT","TTwuuuuwwwwwwwwwTT","TTwuwwuwwyyyywwwTT","TTwuwwuwwyyyywwwTT","TTwuuuuwwwwwwwwwTT","TTwwwwwwwwwwwwwwTT","TTTTTTTTTTTTTTTTTT"],"comes":"below","isBehind":false,"isOnHead":false},"tick":{"picture":["......","......","......","......","......","......","......","......","....gg","...ggg","gg.gg.","ggggg.",".ggg.."],"comes":"below","isBehind":false,"isOnHead":false},"side":{"picture":["yyyy.....","yyyyTTTTT","1111111TT","1111111TT","yyyyyy1TT","yyyyyy1TT","1111111TT","1111111TT","1111111TT","1111111TT","yyyyyy1TT","yyyyyy1TT","1111111TT","1111111TT","1111111TT","1111111TT","yyyy111TT","yyyy111TT","1111111TT","1111111TT","TTTTTTTTT"],"comes":"below","isBehind":false,"isOnHead":false},"pencil":{"picture":["ooooootd","ooooootd"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":9,"pace":"smooth","jump":0,"move":{"list":[32,0,0],"side":[41,0,0],"tick":[41,8,0]},"eyes":[3,-1]},{"takes":6,"pace":"smooth","jump":0,"move":{"pencil":[28,9,0]},"eyes":[2,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"pencil":[28,11,0]},"arms":[0,2]},{"takes":3,"pace":"smooth","jump":0,"move":{"pencil":[29,8,0]},"arms":[0,0],"lean":1,"dip":1},{"takes":1,"pace":"even","jump":0,"move":{"pencil":[30,9,0],"tick":[35,8,0]},"arms":[0,1],"lean":2},{"takes":3,"pace":"smooth","jump":0,"move":{"pencil":[31,13,0]},"arms":[0,4],"lean":3,"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"pencil":[28,9,0]},"arms":[0,0],"lean":0},{"takes":7,"pace":"smooth","jump":0,"move":{"pencil":"away"},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"happy","dip":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"dip":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":8,"pace":"smooth","jump":0,"move":{}},{"takes":7,"pace":"smooth","jump":0,"move":{"list":"away","tick":"away","side":"away"},"look":"open","eyes":[0,0]}]}' },
    "doodling": { word: "Doodling", name: "Draws a friend who waves", when: "waiting", lasts: 109, still: 94.9, text: '{"name":"Draws a friend who waves","when":"waiting","colors":{"s":"#3f97d6"},"things":{"head":{"picture":["..ssss..",".ssssss.","sss..sss","ss....ss","ss....ss","sss..sss",".ssssss.","..ssss.."],"comes":"grows","isBehind":false,"isOnHead":false},"torso":{"picture":["....ss","...sss","..ssss",".ss.ss","ss..ss","....ss","....ss","....ss"],"comes":"grows","isBehind":false,"isOnHead":false},"legs":{"picture":["....ss....","...ssss...","..ss..ss..","..ss..ss..",".ss....ss.",".ss....ss.","ss......ss","ss......ss"],"comes":"grows","isBehind":false,"isOnHead":false},"arm":{"picture":[".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".......",".....ss",".....ss",".....ss",".....ss",".....ss","sssssss","sssssss"],"comes":"grows","isBehind":false,"isOnHead":false},"pencil":{"picture":["CCoooooooo...","CCooooooootK.","CCooooooootKK","CCoooooooo..."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"pencil":[21,9,0]},"eyes":[3,0],"arms":[0,2],"walk":-4},{"takes":5,"pace":"smooth","jump":0,"move":{"pencil":[23,15,0]},"eyes":[3,-2],"arms":[0,8],"walk":-2},{"takes":3,"pace":"faster","jump":0,"move":{"pencil":[25,16,0]},"arms":[0,8.5],"walk":0},{"takes":3,"pace":"slower","jump":0,"move":{"pencil":[27,17,0],"head":[35,16,0]},"arms":[0,9],"walk":2},{"takes":2.5,"pace":"faster","jump":0,"move":{"pencil":[26.5,14,0]},"eyes":[3,-1],"arms":[0,6.5],"walk":1.5},{"takes":2.5,"pace":"slower","jump":0,"move":{"pencil":[26,11,0],"torso":[34,8,0]},"eyes":[3,0],"arms":[0,4],"walk":1},{"takes":3,"pace":"faster","jump":0,"move":{"pencil":[26,6.5,0]},"eyes":[3,1],"arms":[0,1],"dip":1.5},{"takes":3,"pace":"slower","jump":0,"move":{"pencil":[26,2,0],"legs":[34,0,0]},"eyes":[3,2],"arms":[0,-2],"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"pencil":[29,13,0],"arm":[38,12,0]},"eyes":[3,0],"arms":[0,5],"dip":0,"walk":4},{"takes":6,"pace":"smooth","jump":0,"move":{"pencil":"away"},"eyes":[1,0],"arms":[0,0],"walk":-3},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"happy","eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"arm":[40,12,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"arm":[38,12,0]},"look":"open","eyes":[2,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"arm":[40,12,0]},"eyes":[3,-1],"dip":-2},{"takes":3,"pace":"smooth","jump":0,"move":{"arm":[38,12,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"arm":[40,12,0]},"eyes":[1,0],"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{"arm":[38,12,0]},"arms":[0,6]},{"takes":4,"pace":"smooth","jump":0,"move":{"arm":[40,12,0]},"look":"happy","eyes":[0,0],"arms":[0,9]},{"takes":4,"pace":"smooth","jump":0,"move":{"arm":[38,12,0]},"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"arm":[40,12,0]},"look":"happy","eyes":[0,0],"arms":[0,9]},{"takes":4,"pace":"smooth","jump":0,"move":{"arm":[38,12,0]},"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"arm":[40,12,0]},"look":"happy","eyes":[0,0],"arms":[0,9]},{"takes":4,"pace":"smooth","jump":0,"move":{"arm":[38,12,0]},"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"arm":[33,12,0]},"arms":[0,0],"walk":0},{"takes":3,"pace":"even","jump":0,"move":{"head":"away","arm":"away"},"look":"open","eyes":[2,0]},{"takes":2.5,"pace":"even","jump":0,"move":{"torso":"away"},"eyes":[2,2]},{"takes":2.5,"pace":"even","jump":0,"move":{"legs":"away"}}]}' },
    "ebbing": { word: "Ebbing", name: "Listens to a seashell", when: "waiting", lasts: 93, still: 21.9, text: '{"name":"Listens to a seashell","when":"waiting","colors":{"1":"#d3aef0","s":"#a5d8ec"},"things":{"shell":{"picture":["..11v11v11..",".v11v11v11v.","1v11v11v11v1","1v11v11v11v1",".1v1v11v1v1.","..1v1111v1..","...vv11vv...","....vvvv...."],"comes":"grows","isBehind":true,"isOnHead":false},"sea":{"picture":["ffffffffff","ffffffffff","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu"],"comes":"below","isBehind":true,"isOnHead":false},"waveA":{"picture":["ffffffffff","ffffffffff","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu"],"comes":"below","isBehind":true,"isOnHead":false},"waveB":{"picture":["ffffffffff","ffffffffff","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu","uuuuuuuuuu"],"comes":"below","isBehind":true,"isOnHead":false},"crest":{"picture":["...sssffffff",".ssssfffffff",".sssuuuuuuuu","sssuuuuuuuuu","ssuuuuuuuuuu","ssuuuuuuuuuu","ssuuuuuuuuuu","ssuuuuuuuuuu"],"comes":"below","isBehind":true,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"sea":[40,0,0],"waveA":[40,0,0],"waveB":[40,0,0],"crest":[38,0,0]},"eyes":[3,2]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":8,"pace":"smooth","jump":0,"move":{"waveA":[31,0,0],"waveB":[22,0,0],"crest":[11,0,0]},"eyes":[1,3],"dip":-2},{"takes":4,"pace":"smooth","jump":0,"move":{"shell":[26,0,0]}},{"takes":9,"pace":"smooth","jump":0,"move":{"waveA":[40,0,0],"waveB":[40,0,0],"crest":[38,0,0]},"eyes":[3,3],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"sea":"away","waveA":"away","waveB":"away","crest":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{},"lean":2,"dip":3},{"takes":7,"pace":"smooth","jump":0,"move":{"shell":[25,12,0]},"eyes":[3,0],"arms":[0,4],"lean":0,"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"shell":[26,12,0]},"look":"shut","lean":1},{"takes":7,"pace":"smooth","jump":0,"move":{"shell":[24,12,0]},"lean":-1},{"takes":7,"pace":"smooth","jump":0,"move":{"shell":[26,12,0]},"lean":1},{"takes":7,"pace":"smooth","jump":0,"move":{"shell":[25,12,0]},"look":"happy","lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"shell":[26,0,0]},"look":"open","eyes":[2,2],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"shell":"away"},"eyes":[0,0]}]}' },
    "effecting": { word: "Effecting", name: "Tips a domino, rings a bell", when: "waiting", lasts: 77, still: 28.9, text: '{"name":"Tips a domino, rings a bell","when":"waiting","colors":{},"things":{"bell":{"picture":["...OO...","..oooo..",".oooooo.",".oooooo.",".oooooo.","oooooooo","OOOOOOOO","...OO..."],"comes":"below","isBehind":false,"isOnHead":false},"up1":{"picture":["uuu","uuu","ufu","uuu","uuu","uuu","uuu","ufu","uuu","uuu","uuu"],"comes":"below","isBehind":false,"isOnHead":false},"up2":{"picture":["qqq","qqq","qmq","qqq","qqq","qqq","qqq","qmq","qqq","qqq","qqq"],"comes":"below","isBehind":false,"isOnHead":false},"tip1":{"picture":["....uuu","....uuu","...uuuu","...uuu.","..uuuu.","..uuu..",".uuuu..",".uuu...","uuuu...","uuu...."],"comes":"below","isBehind":false,"isOnHead":false},"low1":{"picture":["......uuu","....uuuuu","..uuuuuu.","uuuuuu...","uuuu.....","uu......."],"comes":"below","isBehind":false,"isOnHead":false},"tip2":{"picture":["......qq",".....qqq","....qqqq","...qqqq.","..qqqq..",".qqqq...","qqqq....","qqq....."],"comes":"below","isBehind":false,"isOnHead":false},"ring":{"picture":["oo..oo..oo","oo..oo..oo",".oo.oo.oo.",".oo....oo."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"up1":[30,0,0],"up2":[36,0,0],"bell":[41,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"arms":[0,5],"lean":-1},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"faster","jump":0,"move":{},"eyes":[3,1],"arms":[0,1],"lean":2},{"takes":2,"pace":"smooth","jump":0,"move":{"tip1":[30,0,0],"up1":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,2],"arms":[0,0],"lean":0},{"takes":2,"pace":"smooth","jump":0,"move":{"tip2":[36,0,0],"up2":"away","low1":[31,0,0],"tip1":"away"}},{"takes":2,"pace":"smooth","jump":0,"move":{"bell":[41,2,0],"ring":[40,11,0]},"eyes":[3,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"bell":[40,0,0]},"arms":[2,2]},{"takes":2,"pace":"smooth","jump":0,"move":{"bell":[41,1,0],"ring":"away"}},{"takes":2,"pace":"smooth","jump":0,"move":{"bell":[40,0,0],"ring":[40,11,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"bell":[41,1,0],"ring":"away"}},{"takes":2,"pace":"smooth","jump":0,"move":{"bell":[40,0,0],"ring":[40,11,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"bell":[41,1,0],"ring":"away"}},{"takes":2,"pace":"smooth","jump":0,"move":{"bell":[40,0,0],"ring":[40,11,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"bell":[41,0,0]},"eyes":[0,0]},{"takes":10,"pace":"smooth","jump":0,"move":{"ring":"away"},"look":"happy","arms":[6,6]},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[3,1],"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"low1":"away","tip2":"away","bell":"away"},"eyes":[0,0]}]}' },
    "elucidating": { word: "Elucidating", name: "Sheds light on a tangle", when: "waiting", lasts: 88, still: 33.9, text: '{"name":"Sheds light on a tangle","when":"waiting","colors":{"1":"#ffd95a"},"things":{"light":{"picture":["......1111111111......","......1111111111......","......1111111111......","......1111111111......",".....111111111111.....",".....111111111111.....",".....111111111111.....",".....111111111111.....",".....111111111111.....","....11111111111111....","....11111111111111....","....11111111111111....","....11111111111111....","....11111111111111....","...1111111111111111...","...1111111111111111...","...1111111111111111...","...1111111111111111...","...1111111111111111...","..111111111111111111..","..111111111111111111..","..111111111111111111..","..111111111111111111..","..111111111111111111..",".11111111111111111111.",".11111111111111111111.",".11111111111111111111.",".11111111111111111111.",".11111111111111111111.","1111111111111111111111","1111111111111111111111","1111111111111111111111","1111111111111111111111","1111111111111111111111","1111111111111111111111"],"comes":"grows","isBehind":false,"isOnHead":false},"chain":{"picture":[".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.",".yy.","cccc","cccc","cccc","cccc"],"comes":"above","isBehind":false,"isOnHead":false},"lamp":{"picture":[".........yy.........",".........yy.........",".........yy.........",".........yy.........",".........yy.........",".........yy.........","....qqqqqqqqqqqq....","...qqqqqqqqqqqqqq...","..qqqqqqqqqqqqqqqq..",".qqqqqqqqqqqqqqqqqq.",".qqqqqqqqqqqqqqqqqq.","qqqqqqqqqqqqqqqqqqqq","qqqqqqqqqqqqqqqqqqqq","....................","....................","....................","....................","....................","....................","....................","....................","....................","....................","....................","....................","....................","....................","....................","....................","...................."],"comes":"above","isBehind":false,"isOnHead":false},"tangle":{"picture":["....vvvvvv....","..vvvv..vvvv..",".vv..vvvv..vv.","vv.vvv..vvv.vv","vvvv..vv..vvvv","vv.vvvvvvvv.vv","vv..vv..vv..vv",".vvvv.vv.vvvv.","vvv.vvvvvv.vvv","vv.vv....vv.vv","vvvvvvvvvvvvvv","..vvv....vvv.."],"comes":"grows","isBehind":false,"isOnHead":false},"loop":{"picture":[".....vvvvvv.....","....vv....vv....","....vv....vv....","....vv....vv....",".....vv..vv.....","......vvvv......","vvvvvvvvvvvvvvvv","vvvvvv....vvvvvv"],"comes":"grows","isBehind":false,"isOnHead":false},"bow":{"picture":["vvvv........vvvv","vvvvvv....vvvvvv","vv..vvvvvvvv..vv","vv....vvvv....vv","vv..vvvvvvvv..vv","vvvvvv.vv.vvvvvv","vvvv..vvvv..vvvv","....vvv..vvv....","...vvv....vvv...","...vv......vv..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"tangle":[33,1,0]},"eyes":[3,3]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":8,"pace":"smooth","jump":0,"move":{"lamp":[30,18,0],"chain":[30,18,0]},"eyes":[3,-3]},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[0,9],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"chain":[30,14,0]},"arms":[0,5],"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{"chain":[30,18,0],"light":[28,0,0]},"arms":[0,9],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,2],"arms":[0,0],"lean":0},{"takes":3,"pace":"smooth","jump":0,"move":{"loop":[32,1,0],"tangle":"away"}},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"bow":[32,1,0],"loop":"away"}},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[3,3]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":14,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]},{"takes":4,"pace":"smooth","jump":0,"move":{"light":"away","bow":"away"},"look":"open","arms":[0,0]}]}' },
    "embellishing": { word: "Embellishing", name: "Puts a bow on a bow", when: "waiting", lasts: 94, still: 67.9, text: '{"name":"Puts a bow on a bow","when":"waiting","colors":{},"things":{"bowTop":{"picture":["............","............","rrr......rrr","rrrrr..rrrrr","rrrrrRRrrrrr","rrrrrRRrrrrr","rrrrr..rrrrr","rrr.rrrr.rrr","...rr..rr...","..rr....rr.."],"comes":"below","isBehind":false,"isOnHead":false},"bowTiny":{"picture":["oo....oo","oooOOooo","oooOOooo","oo....oo"],"comes":"below","isBehind":false,"isOnHead":false},"box":{"picture":["................","................","................","................","................","................","................","................","................","................","qqqqqqqrrqqqqqqq","qqqqqqqrrqqqqqqq","qqqqqqqrrqqqqqqq","qqqqqqqrrqqqqqqq","qqqqqqqrrqqqqqqq","qqqqqqqrrqqqqqqq","qqqqqqqrrqqqqqqq","qqqqqqqrrqqqqqqq","qqqqqqqrrqqqqqqq","qqqqqqqrrqqqqqqq"],"comes":"below","isBehind":false,"isOnHead":false},"bowFront":{"picture":["..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","ooo....ooo","oooo..oooo","ooooOOoooo","ooooOOoooo","oooo..oooo","ooo....ooo"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"box":[32,0,0]},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"arms":[0,3],"lean":3},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"bowTop":[34,10,0]},"arms":[0,4]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"arms":[0,0],"lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,2],"arms":[0,1],"lean":3,"dip":3},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"bowFront":[35,2,0]},"arms":[0,2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"arms":[0,0],"lean":0,"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,-2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,7],"lean":3,"dip":-3},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"bowTiny":[36,16,0]},"arms":[0,7]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0],"lean":0,"dip":0},{"takes":14,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[2,2]}]}' },
    "enchanting": { word: "Enchanting", name: "Has his coffee stir itself", when: "waiting", lasts: 96, still: 35.9, text: '{"name":"Has his coffee stir itself","when":"waiting","colors":{},"things":{"spoon":{"picture":["ll","ll","ll","ll","ll","ll","ll","ll","ll","ll","ll","ll"],"comes":"below","isBehind":false,"isOnHead":false},"cup":{"picture":["............","............","............","............","............","............","wTTTTTTw....","wwwwwwwwwwww","wwwwwwwwwwww","wwwwwwww..ww","qqqqqqqq..ww","qqqqqqqqwwww","wwwwwwwwwww.","wwwwwwww....",".wwwwww....."],"comes":"below","isBehind":false,"isOnHead":false},"wand":{"picture":["......YY..","......YY..","....YYYYYY","....YYYYYY","......YY..",".....vYY..","....vvv...","...vvv....","..vvv.....",".vvv......","vvv.......","vv........"],"comes":"below","isBehind":false,"isOnHead":false},"sparkA":{"picture":[".YY.","YYYY","YYYY",".YY."],"comes":"grows","isBehind":false,"isOnHead":false},"sparkB":{"picture":[".YY.","YYYY","YYYY",".YY."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"cup":[38,0,0],"spoon":[39,3,0]},"eyes":[3,2]},{"takes":7,"pace":"smooth","jump":0,"move":{"wand":[26,9,0]},"eyes":[2,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"wand":[26,15,0]},"eyes":[3,-1],"arms":[0,6]},{"takes":3,"pace":"smooth","jump":0,"move":{"wand":[26,9,0]},"eyes":[3,1],"arms":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{"wand":[26,14,0],"cup":[38,14,0],"spoon":[39,17,0]},"eyes":[3,-1],"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"wand":[26,16,0],"spoon":[43,17,0],"sparkA":"away","sparkB":[45,7,0]},"arms":[0,7]},{"takes":4,"pace":"smooth","jump":0,"move":{"wand":[26,14,0],"spoon":[39,17,0],"sparkB":"away","sparkA":[38,5,0]},"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"wand":[26,16,0],"spoon":[43,17,0],"sparkA":"away","sparkB":[45,7,0]},"arms":[0,7]},{"takes":4,"pace":"smooth","jump":0,"move":{"wand":[26,14,0],"spoon":[39,17,0],"sparkB":"away","sparkA":[38,5,0]},"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"wand":[26,16,0],"spoon":[43,17,0],"sparkA":"away","sparkB":[45,7,0]},"arms":[0,7]},{"takes":4,"pace":"smooth","jump":0,"move":{"wand":[26,14,0],"spoon":[39,17,0],"sparkB":"away","sparkA":[38,5,0]},"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"wand":[26,16,0],"spoon":[43,17,0],"sparkA":"away","sparkB":[45,7,0]},"arms":[0,7]},{"takes":4,"pace":"smooth","jump":0,"move":{"wand":[26,14,0],"spoon":[39,17,0],"sparkB":"away","sparkA":[38,5,0]},"arms":[0,5]},{"takes":3,"pace":"smooth","jump":0,"move":{"sparkA":"away"}},{"takes":9,"pace":"smooth","jump":0,"move":{"wand":[26,9,0],"cup":[38,0,0],"spoon":[39,3,0]},"eyes":[3,2],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "envisioning": { word: "Envisioning", name: "Sees himself in a crystal", when: "waiting", lasts: 95, still: 65.9, text: '{"name":"Sees himself in a crystal","when":"waiting","colors":{"1":"#4b47b8","2":"#8f8bf0"},"things":{"ball":{"picture":["......111111......","....1111111111....","...111111111111...","..11111111111111..",".1111111111111111.",".1111111111111111.","111111111111111111","111111111111111111","111111111111111111","111111111111111111","111111111111111111","111111111111111111",".1111111111111111.",".1111111111111111.","..11111111111111..","...111111111111...","....1111111111....","...oooooooooooo...","..oooooooooooooo..","..OOOOOOOOOOOOOO.."],"comes":"below","isBehind":false,"isOnHead":false},"mist":{"picture":["..2222222...","22222222222.","......222222",".222222222..","222222......",".22222222..."],"comes":"grows","isBehind":false,"isOnHead":false},"mini":{"picture":["xx.xxxxxx.xx","xx.xixxix.xx","xxxxixxixxxx","...xxxxxx...","...xxxxxx...","...xx..xx..."],"comes":"grows","isBehind":false,"isOnHead":false},"bits":{"picture":["....YY....LL","LL..YY....LL","LL....ff....","......ff...."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"ball":[31,0,0]},"eyes":[3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"mist":[33,8,0]},"eyes":[3,1],"arms":[0,5],"lean":2},{"takes":6,"pace":"smooth","jump":0,"move":{"mist":[36,8,0]},"arms":[0,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"mist":[32,8,0]},"arms":[0,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"mist":[35,8,0]},"arms":[0,2]},{"takes":4,"pace":"smooth","jump":0,"move":{"mist":"away","mini":[34,5,0]},"arms":[0,0],"lean":3},{"takes":5,"pace":"smooth","jump":0,"move":{},"dip":-1},{"takes":3,"pace":"smooth","jump":0,"move":{"mini":[34,9,0],"bits":[34,14,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"mini":[34,5,0],"bits":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"mini":[34,9,0],"bits":[34,14,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"mini":[34,5,0],"bits":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"mini":[34,9,0],"bits":[34,14,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"mini":[34,5,0],"bits":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"lean":0,"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"mini":[34,9,0],"bits":[34,14,0]},"look":"happy","arms":[8,8]},{"takes":4,"pace":"smooth","jump":0,"move":{"mini":[34,5,0],"bits":"away"},"arms":[5,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"mini":[34,9,0],"bits":[34,14,0]},"look":"happy","arms":[8,8]},{"takes":4,"pace":"smooth","jump":0,"move":{"mini":[34,5,0],"bits":"away"},"arms":[5,5]},{"takes":7,"pace":"smooth","jump":0,"move":{},"arms":[7,7]},{"takes":4,"pace":"smooth","jump":0,"move":{"mini":"away"},"look":"open","arms":[0,0]}]}' },
    "flambeing": { word: "Flambéing", name: "Flames whoosh from his pan", when: "waiting", lasts: 74, still: 31.9, text: '{"name":"Flames whoosh from his pan","when":"waiting","colors":{"1":"#f0452e","2":"#ff9a2b","3":"#ffe14d"},"things":{"big":{"picture":[".....11.......",".....111......","....1111......","....11111..1..",".1..111111.11.",".11.1111111111",".1111122111111",".1111122211111","11111222211111","11112222221111","11122222222111","11122233222111","11122333322211","11222333332211","11223333332211",".122333333221.",".112333333211.","..1223333221.."],"comes":"grows","isBehind":false,"isOnHead":false},"wild":{"picture":["........11....",".......111....",".......1111...","..1...11111...",".11..1111111..",".1111111111111","11111112211111","11111122211111","11111222211111","11112222221111","11122222222111","11122233222111","11222333322111","11223333322211","11223333332211",".122333333221.",".112333333211.","..1223333221.."],"comes":"grows","isBehind":false,"isOnHead":false},"small":{"picture":["...22...","..222...","..2222..",".223322.",".223332.","..2332.."],"comes":"grows","isBehind":false,"isOnHead":false},"pan":{"picture":["......llllllllllllllll","kkkkkkkkkkkkkkkkkkkkkk","kkkkkkkkkkkkkkkkkkkkk.",".......KKKKKKKKKKKKK.."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"pan":[26,9,0]},"eyes":[3,0],"arms":[0,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"pan":[26,8,0]},"eyes":[3,1],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"pan":[26,10,0]},"arms":[0,2]},{"takes":4,"pace":"smooth","jump":0,"move":{"pan":[26,9,0],"small":[37,12,0]},"arms":[0,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":3,"pace":"slower","jump":0,"move":{"pan":[23,9,0],"big":[31,12,0],"small":"away"},"eyes":[3,-3],"arms":[5,0],"lean":-3,"dip":-1,"mouth":4},{"takes":3,"pace":"smooth","jump":0,"move":{"wild":[31,12,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"big":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"big":[31,12,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"wild":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{"big":"away","small":[34,12,0]},"eyes":[3,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"pan":[26,9,0],"small":[37,12,0]},"eyes":[1,0],"arms":[0,1],"lean":0,"dip":0,"mouth":0},{"takes":4,"pace":"smooth","jump":0,"move":{"small":"away"}},{"takes":11,"pace":"smooth","jump":0,"move":{"pan":[26,11,0]},"look":"happy","eyes":[0,0],"arms":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"pan":"away"},"look":"open","arms":[0,0]}]}' },
    "flowing": { word: "Flowing", name: "Sails a paper boat", when: "waiting", lasts: 88, still: 21.9, text: '{"name":"Sails a paper boat","when":"waiting","colors":{"1":"#cfe0f4","2":"#7e9dc8","3":"#a6c1e4","4":"#6d8cba"},"things":{"boat":{"picture":["..........11..........","..........11..........",".........1122.........",".........1122.........","........111222........","33......111222......33","3333...11112222...3333","333333.11112222.333333",".33333331112223333333.","..333333333333333333..","...4444444444444444...","....44444444444444....","......................","......................"],"comes":"below","isBehind":false,"isOnHead":false},"stream":{"picture":["....................................","....................................","....................................","....................................","....................................","....................................","....................................","....................................","ffffffffffffffffffffffffffffffffffff","uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"ripple":{"picture":["ffff....ffff"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[2,2],"feet":[2,0,2,0],"walk":-5},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":-10},{"takes":6,"pace":"smooth","jump":0,"move":{"boat":[14,13,0]},"eyes":[3,-1],"arms":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"stream":[14,0,0]},"eyes":[3,3]},{"takes":7,"pace":"smooth","jump":0,"move":{"boat":[16,1,0]},"arms":[0,0],"lean":2,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{"ripple":[16,1,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{},"lean":-1,"dip":1},{"takes":3,"pace":"smooth","jump":0,"move":{"boat":[18,1,0],"ripple":[18,1,0]},"eyes":[3,2],"arms":[0,2],"lean":2},{"takes":7,"pace":"even","jump":0,"move":{"boat":[21,2,0],"ripple":[24,1,0]},"arms":[0,0],"lean":0,"dip":0},{"takes":7,"pace":"even","jump":0,"move":{"boat":[25,1,0],"ripple":[30,1,0]},"eyes":[3,1]},{"takes":6,"pace":"slower","jump":0,"move":{"boat":[28,1,0],"ripple":[34,1,0]},"eyes":[1,0]},{"takes":3,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[0,8]},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,4]},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,8]},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,4]},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,8]},{"takes":3,"pace":"smooth","jump":0,"move":{"ripple":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{"boat":"away","stream":"away"},"look":"open","eyes":[3,2],"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"feet":[0,2,0,2],"walk":-5},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":0}]}' },
    "fluttering": { word: "Fluttering", name: "Flaps until he flies", when: "waiting", lasts: 101, still: 33.9, text: '{"name":"Flaps until he flies","when":"waiting","colors":{"s":"#77716a"},"things":{"shadow":{"picture":[".ssssssssssssssssss.","ssssssssssssssssssss"],"comes":"grows","isBehind":true,"isOnHead":false}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0],"arms":[4,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"arms":[0,4]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"shut","dip":3},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[8,8],"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[8,8],"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[8,8],"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9],"dip":0},{"takes":2,"pace":"smooth","jump":2,"move":{"shadow":[2,0,0]},"arms":[0,0],"feet":[3,3,3,3],"dip":-3},{"takes":2,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,3],"arms":[9,9]},{"takes":2,"pace":"smooth","jump":5,"move":{},"arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9]},{"takes":2,"pace":"smooth","jump":5,"move":{},"arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9]},{"takes":2,"pace":"smooth","jump":5,"move":{},"arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9]},{"takes":2,"pace":"smooth","jump":5,"move":{},"arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9]},{"takes":2,"pace":"smooth","jump":5,"move":{},"arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9]},{"takes":2,"pace":"smooth","jump":5,"move":{},"eyes":[0,0],"arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9]},{"takes":2,"pace":"smooth","jump":9,"move":{},"look":"happy","arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9]},{"takes":2,"pace":"smooth","jump":9,"move":{},"look":"happy","arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9]},{"takes":2,"pace":"smooth","jump":9,"move":{},"look":"happy","arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"arms":[9,9]},{"takes":2,"pace":"faster","jump":0,"move":{"shadow":"away"},"arms":[2,2],"feet":[0,0,0,0],"dip":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[2,2],"dip":-2},{"takes":5,"pace":"smooth","jump":0,"move":{},"lean":-2},{"takes":5,"pace":"smooth","jump":0,"move":{},"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"lean":0,"dip":0}]}' },
    "forging": { word: "Forging", name: "Hammers out a glowing key", when: "waiting", lasts: 97, still: 53.9, text: '{"name":"Hammers out a glowing key","when":"waiting","colors":{"s":"#8a94a6"},"things":{"hammer":{"picture":[".........lllll",".........lllll","TTTTTTTTTlllll","TTTTTTTTTlllll",".........lllll",".........lllll"],"comes":"below","isBehind":false,"isOnHead":false},"anvil":{"picture":["ssssssssssssssss","ssssssssssssssss","....ssssssss....","....ssssssss....","..ssssssssssss..","..ssssssssssss.."],"comes":"below","isBehind":false,"isOnHead":false},"bar":{"picture":["aaaaaaaaaaaa","aaaaaaaaaaaa","aaaaaaaaaaaa","aaaaaaaaaaaa"],"comes":"grows","isBehind":false,"isOnHead":false},"key":{"picture":[".YYYY........","YYYYYY.......","YY..YYYYYYYYY","YY..YYYYYYYYY","YYYYYY..YY.YY",".YYYY...YY.YY"],"comes":"grows","isBehind":false,"isOnHead":false},"sparkL":{"picture":["oo...","oo...","...YY","...YY"],"comes":"grows","isBehind":false,"isOnHead":false},"sparkR":{"picture":["...oo","...oo","YY...","YY..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"anvil":[32,0,0]},"eyes":[3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{"bar":[34,6,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"hammer":[25,10,0]},"eyes":[2,0],"arms":[0,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"hammer":[25,19,0],"sparkL":"away","sparkR":"away"},"eyes":[3,-1],"arms":[0,9],"dip":-2},{"takes":3,"pace":"faster","jump":0,"move":{"hammer":[25,10,0]},"eyes":[3,1],"arms":[0,3],"dip":1},{"takes":3,"pace":"smooth","jump":0,"move":{"sparkL":[29,11,0],"sparkR":[44,11,0]},"arms":[0,2],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"hammer":[25,19,0],"sparkL":"away","sparkR":"away"},"eyes":[3,-1],"arms":[0,9],"dip":-2},{"takes":3,"pace":"faster","jump":0,"move":{"hammer":[25,10,0]},"eyes":[3,1],"arms":[0,3],"dip":1},{"takes":3,"pace":"smooth","jump":0,"move":{"sparkL":[29,11,0],"sparkR":[44,11,0]},"arms":[0,2],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"hammer":[25,19,0],"sparkL":"away","sparkR":"away","key":[33,6,0],"bar":"away"},"eyes":[3,-1],"arms":[0,9],"dip":-2},{"takes":3,"pace":"faster","jump":0,"move":{"hammer":[25,12,0]},"eyes":[3,1],"arms":[0,5],"dip":1},{"takes":3,"pace":"smooth","jump":0,"move":{"sparkL":[28,13,0],"sparkR":[44,13,0]},"arms":[0,4],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"hammer":"away","sparkL":"away","sparkR":"away"},"arms":[0,0]},{"takes":8,"pace":"smooth","jump":0,"move":{"key":[26,18,3]},"eyes":[1,0],"arms":[0,6]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":7,"pace":"smooth","jump":0,"move":{"key":[29,0,0],"anvil":"away"},"look":"open","arms":[0,0]}]}' },
    "forming": { word: "Forming", name: "Throws a vase on a wheel", when: "waiting", lasts: 83, still: 45.9, text: '{"name":"Throws a vase on a wheel","when":"waiting","colors":{},"things":{"lump":{"picture":["..........","..........","..........","..........","..........","..........","..........","..qqqqqq..",".qqqqqqqq.","qqqqqqqqqq","qqqqqqqqqq","qqqqqqqqqq"],"comes":"below","isBehind":false,"isOnHead":false},"tall":{"picture":["..........","..........","..........","..qqqqqq..",".qqqqqqqq.",".qqqqqqqq.",".qqqqqqqq.",".qqqqqqqq.",".qqqqqqqq.",".qqqqqqqq.",".qqqqqqqq.",".qqqqqqqq."],"comes":"below","isBehind":false,"isOnHead":false},"vase":{"picture":[".qqqqqqqq.","..qqqqqq..","...qqqq...","...qqqq...","..qqqqqq..",".qqqqqqqq.","qqqqqqqqqq","qqqqqqqqqq","qqqqqqqqqq",".qqqqqqqq.","..qqqqqq..","..qqqqqq.."],"comes":"below","isBehind":false,"isOnHead":false},"rim":{"picture":["................","................","................","................","................","................","................","................","................","................","................","................","llllllllllllllll","llllllllllllllll","llllllllllllllll","................","................","................","................"],"comes":"below","isBehind":false,"isOnHead":false},"ma":{"picture":["....","....","....","....","....","....","....","....","....","....","....","....","uuuu","uuuu","uuuu"],"comes":"below","isBehind":false,"isOnHead":false},"mb":{"picture":["....","....","....","....","....","....","....","....","....","....","....","....","uuuu","uuuu","uuuu"],"comes":"below","isBehind":false,"isOnHead":false},"base":{"picture":["................","................","................","................","................","................","................","................","................","................","................","................","................","................","................",".yyyyyyyyyyyyyy.",".yyyyyyyyyyyyyy.",".yyyyyyyyyyyyyy.",".yyyyyyyyyyyyyy."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"rim":[31,0,0],"base":[31,0,0],"ma":[32,4,0],"mb":[42,0,0]},"eyes":[3,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"lump":[34,7,0]},"eyes":[3,1]},{"takes":4,"pace":"even","jump":0,"move":{"ma":[42,4,0],"mb":[32,0,0]},"arms":[0,0],"lean":2,"walk":4},{"takes":1,"pace":"even","jump":0,"move":{"ma":[42,0,0],"mb":[32,4,0]}},{"takes":3,"pace":"even","jump":0,"move":{"mb":[42,4,0],"ma":[32,0,0]},"arms":[0,1]},{"takes":1,"pace":"even","jump":0,"move":{"mb":[42,0,0],"ma":[32,4,0]}},{"takes":5,"pace":"even","jump":0,"move":{"ma":[42,4,0],"mb":[32,0,0],"tall":[34,7,0]},"eyes":[3,0],"arms":[0,3]},{"takes":1,"pace":"even","jump":0,"move":{"ma":[42,0,0],"mb":[32,4,0]}},{"takes":3,"pace":"even","jump":0,"move":{"mb":[42,4,0],"ma":[32,0,0],"lump":"away"},"arms":[0,1]},{"takes":1,"pace":"even","jump":0,"move":{"mb":[42,0,0],"ma":[32,4,0]}},{"takes":3,"pace":"even","jump":0,"move":{"ma":[42,4,0],"mb":[32,0,0]},"arms":[0,2]},{"takes":1,"pace":"even","jump":0,"move":{"ma":[42,0,0],"mb":[32,4,0]}},{"takes":3,"pace":"even","jump":0,"move":{"mb":[42,4,0],"ma":[32,0,0]},"arms":[0,4]},{"takes":1,"pace":"even","jump":0,"move":{"mb":[42,0,0],"ma":[32,4,0]}},{"takes":6,"pace":"even","jump":0,"move":{"ma":[42,4,0],"mb":[32,0,0],"vase":[34,7,0]},"eyes":[3,-1],"arms":[0,7]},{"takes":1,"pace":"even","jump":0,"move":{"ma":[42,0,0],"mb":[32,4,0]}},{"takes":3,"pace":"even","jump":0,"move":{"mb":[42,4,0],"ma":[32,0,0],"tall":"away"},"arms":[0,5]},{"takes":1,"pace":"even","jump":0,"move":{"mb":[42,0,0],"ma":[32,4,0]}},{"takes":3,"pace":"even","jump":0,"move":{"ma":[42,4,0],"mb":[32,0,0]},"arms":[0,6]},{"takes":1,"pace":"even","jump":0,"move":{"ma":[42,0,0],"mb":[32,4,0]}},{"takes":6,"pace":"slower","jump":0,"move":{"mb":[38,4,0]},"eyes":[3,0],"arms":[0,0],"lean":0,"walk":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[2,2]}]}' },
    "frolicking": { word: "Frolicking", name: "Skips in a daisy crown", when: "waiting", lasts: 100, still: 31.9, text: '{"name":"Skips in a daisy crown","when":"waiting","colors":{"1":"#b9c5f6"},"things":{"crown":{"picture":["..11......11......11..",".1111....1111....1111.","11oo11gg11oo11gg11oo11","11oo11gg11oo11gg11oo11",".1111....1111....1111.","..11......11......11.."],"comes":"above","isBehind":false,"isOnHead":true},"flowerR":{"picture":["..cc..","cccccc","ccoocc","ccoocc","cccccc","..cc..","..gg..","..gg..","gggg.."],"comes":"grows","isBehind":true,"isOnHead":false},"flowerL":{"picture":["..vv..","vvvvvv","vvoovv","vvoovv","vvvvvv","..vv..","..gg..","..gg..","..gggg"],"comes":"grows","isBehind":true,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"crown":[1,0,0]},"eyes":[0,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"dip":1},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"happy","dip":0},{"takes":5,"pace":"smooth","jump":5,"move":{},"look":"open","eyes":[2,0],"arms":[6,1],"feet":[0,3,0,3],"lean":2,"walk":4},{"takes":5,"pace":"smooth","jump":5,"move":{},"arms":[1,6],"feet":[3,0,3,0],"lean":-2,"walk":8},{"takes":5,"pace":"smooth","jump":5,"move":{},"arms":[6,1],"feet":[0,3,0,3],"lean":1,"walk":12},{"takes":4,"pace":"smooth","jump":0,"move":{"flowerR":[43,0,0]},"eyes":[3,1],"arms":[3,3],"feet":[0,0,0,0],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-2,0]},{"takes":5,"pace":"smooth","jump":5,"move":{},"arms":[1,6],"feet":[3,0,3,0],"lean":-2,"walk":7},{"takes":5,"pace":"smooth","jump":5,"move":{},"arms":[6,1],"feet":[0,3,0,3],"lean":2,"walk":2},{"takes":5,"pace":"smooth","jump":5,"move":{},"arms":[1,6],"feet":[3,0,3,0],"lean":-2,"walk":-3},{"takes":5,"pace":"smooth","jump":5,"move":{},"arms":[6,1],"feet":[0,3,0,3],"lean":1,"walk":-8},{"takes":4,"pace":"smooth","jump":0,"move":{"flowerL":[-21,0,0]},"eyes":[-3,1],"arms":[3,3],"feet":[0,0,0,0],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":5,"pace":"smooth","jump":5,"move":{},"arms":[6,1],"feet":[0,3,0,3],"lean":2,"walk":-4},{"takes":5,"pace":"smooth","jump":5,"move":{},"eyes":[0,0],"arms":[6,6],"feet":[0,0,0,0],"lean":0,"walk":0},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[3,3]},{"takes":7,"pace":"smooth","jump":0,"move":{"crown":"away","flowerR":"away","flowerL":"away"},"arms":[0,0]}]}' },
    "frosting": { word: "Frosting", name: "Frosts a cupcake and himself", when: "waiting", lasts: 92, still: 64.9, text: '{"name":"Frosts a cupcake and himself","when":"waiting","colors":{"1":"#ff86bd","2":"#d9508f","3":"#4aa8e8","4":"#2f7fc0"},"things":{"bag":{"picture":["....33....","..wwwwww..","wwwwwwwwww","wwwwwwwwww","1111111111",".wwwwwwww.",".wwwwwwww.","..wwwwww..","...wwww...","...wwww...","....ll....","....ll...."],"comes":"grows","isBehind":false,"isOnHead":false},"over":{"picture":[".......1ww..",".....ww1ww..","....www1www.","..wwwww1www.","llwwwww1www3","llwwwww1www3","..wwwww1www.","....www1www.",".....ww1ww..",".......1ww.."],"comes":"grows","isBehind":false,"isOnHead":false},"three":{"picture":["......11......",".....1111.....","....222222....","..............","..............","..............","..............","..............","..............","..............","..............","..............","..............","..............",".............."],"comes":"grows","isBehind":false,"isOnHead":false},"two":{"picture":["...11111111...","..1111111111..","..2222222222..","..............","..............","..............","..............","..............","..............","..............","..............",".............."],"comes":"grows","isBehind":false,"isOnHead":false},"one":{"picture":[".111111111111.","11111111111111","22222222222222","..............","..............","..............","..............","..............",".............."],"comes":"grows","isBehind":false,"isOnHead":false},"cup":{"picture":["TTTTTTTTTTTTTT","34433443344334","34433443344334","34433443344334",".443344334433.",".443344334433."],"comes":"below","isBehind":false,"isOnHead":false},"dab":{"picture":["...11...","..1111..",".111111.","22222222"],"comes":"grows","isBehind":false,"isOnHead":true}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"cup":[29,0,0]},"eyes":[3,1]},{"takes":3,"pace":"smooth","jump":0,"move":{"bag":[31,0,0]},"eyes":[3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{"bag":[31,6,0]},"eyes":[3,0],"arms":[0,4],"lean":3},{"takes":7,"pace":"slower","jump":0,"move":{"bag":[31,9,0],"one":[29,0,0]},"eyes":[3,1],"arms":[0,7]},{"takes":7,"pace":"slower","jump":0,"move":{"bag":[31,12,0],"two":[29,0,0]},"eyes":[3,0],"arms":[0,9]},{"takes":7,"pace":"slower","jump":0,"move":{"bag":[31,13,0],"three":[29,0,0]},"eyes":[3,-1]},{"takes":5,"pace":"smooth","jump":0,"move":{"bag":[31,0,0]},"eyes":[1,0],"arms":[0,0],"lean":0},{"takes":7,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[1,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{"bag":[28,11,0]},"arms":[0,9]},{"takes":2,"pace":"smooth","jump":0,"move":{"bag":"away","over":[17,21,0]}},{"takes":7,"pace":"slower","jump":0,"move":{"dab":[13,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"over":"away","bag":[28,11,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"bag":[31,0,0]},"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"bag":"away"},"eyes":[0,0]},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]},{"takes":6,"pace":"smooth","jump":0,"move":{"dab":"away","cup":"away","one":"away","two":"away","three":"away"},"look":"open","arms":[0,0]}]}' },
    "gallivanting": { word: "Gallivanting", name: "Strolls off for a souvenir", when: "waiting", lasts: 106, still: 79.9, text: '{"name":"Strolls off for a souvenir","when":"waiting","colors":{},"things":{"tree":{"picture":["....GGGGGG....","..GGGGGGGGGG..",".GGGGGGGGGGGG.","GGGGGGGGGGGGGG","GGGGGGGGGGGGGG","GGGGGGGGGGGGGG","gggggggggggggg","gggggggggggggg",".gggggggggggg.","..gggggggggg..",".....TTTT.....",".....TTTT.....",".....TTTT.....",".....TTTT.....",".....TTTT.....",".....TTTT....."],"comes":"below","isBehind":true,"isOnHead":false},"pine":{"picture":["....qq....","...qqqq...","...qqqq...","..qqqqqq..","..qqqqqq..",".qqqqqqqq.",".qqqqqqqq.","qqqqqqqqqq","qqqqqqqqqq","....TT....","....TT....","....TT...."],"comes":"below","isBehind":true,"isOnHead":false},"tower":{"picture":["......OO......","......OO......","......OO......","......OO......",".....OOOO.....",".....OOOO.....",".....OOOO.....",".....OOOO.....","....OOOOOO....","....OOOOOO....","...OOOOOOOO...","...OOOOOOOO...","....OO..OO....","....OO..OO....","...OOO..OOO...","...OOO..OOO...","..OOOOOOOOOO..","..OOOOOOOOOO..","..OOO....OOO..","..OOO....OOO..",".OOO......OOO.",".OOO......OOO.","OOOO......OOOO","OOO........OOO","OOO........OOO"],"comes":"below","isBehind":true,"isOnHead":false},"souvenir":{"picture":["....oo....","....oo....","....oo....","....oo....","...oooo...","...oooo...","...oooo...","..oooooo..","..oooooo..",".oooooooo.",".oooooooo.",".ooo..ooo.","ooo....ooo"],"comes":"below","isBehind":false,"isOnHead":false},"hat":{"picture":["...................LLLLL....",".................LLLLLLLLL..","......vvvvvvvvvvLLLLLLLLLLL.","......vvvvvvvvvLLLLvvv.LLLL.","......vvvvvvvvLLLvvvvv..LLL.","......vvvvvvvvLLvvvvvv..LL..","......oooooooooooooooo......","vv....oooooooooooooooo....vv","vvvvvvvvvvvvvvvvvvvvvvvvvvvv","..vvvvvvvvvvvvvvvvvvvvvvvv.."],"comes":"above","isBehind":false,"isOnHead":true}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"hat":[-2,0,0]},"eyes":[0,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,9]},{"takes":4,"pace":"smooth","jump":0,"move":{"hat":[3,2,0]},"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"hat":[-2,0,0]},"eyes":[2,0],"arms":[0,0],"dip":0},{"takes":4,"pace":"even","jump":0,"move":{"tree":[36,0,0]},"eyes":[3,0],"feet":[2,0,2,0]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[21,0,0]},"feet":[0,2,0,2]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[6,0,0],"pine":[40,0,0]},"feet":[2,0,2,0]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[-9,0,0],"pine":[25,0,0]},"feet":[0,2,0,2]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[-24,0,0],"pine":[10,0,0]},"feet":[2,0,2,0]},{"takes":4,"pace":"even","jump":0,"move":{"tree":"away","pine":[-5,0,0],"tower":[36,0,0]},"feet":[0,2,0,2]},{"takes":4,"pace":"even","jump":0,"move":{"pine":[-20,0,0],"tower":[34,0,0]},"feet":[0,0,0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"pine":"away"},"eyes":[3,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"souvenir":[26,0,0]},"eyes":[3,2],"dip":2},{"takes":5,"pace":"smooth","jump":0,"move":{"souvenir":[26,16,0]},"eyes":[3,-1],"arms":[0,4],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"even","jump":0,"move":{"tower":"away","tree":[-24,0,0]},"eyes":[-3,0],"feet":[0,2,0,2]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[-9,0,0]},"feet":[2,0,2,0]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[6,0,0]},"feet":[0,2,0,2]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[21,0,0]},"feet":[2,0,2,0]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[36,0,0]},"feet":[0,2,0,2]},{"takes":4,"pace":"smooth","jump":0,"move":{"tree":"away"},"eyes":[0,0],"feet":[0,0,0,0]},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "galloping": { word: "Galloping", name: "Rides a stick horse", when: "waiting", lasts: 84, still: 27.9, text: '{"name":"Rides a stick horse","when":"waiting","colors":{},"things":{"bushA":{"picture":["...gggg...",".gggggggg.","gggggggggg","gggggggggg","gggggggggg"],"comes":"below","isBehind":true,"isOnHead":false},"bushB":{"picture":["...gggg...",".gggggggg.","gggggggggg","gggggggggg","gggggggggg"],"comes":"below","isBehind":true,"isOnHead":false},"stick":{"picture":["...........................OOOOOOOOO",".........................OOOOOOOOO..","......................OOOOOOOOO.....","....................OOOOOOOOO.......",".................OOOOOOOOO..........","...............OOOOOOOOO............","............OOOOOOOOO...............","..........OOOOOOOOO.................",".......OOOOOOOOO....................",".....OOOOOOOOO......................","..OOOOOOOOO.........................","OOOOOOOOO..........................."],"comes":"below","isBehind":true,"isOnHead":false},"horse":{"picture":[".......TT.TT........","......oTT.TT........",".....ooTTTTTT.......","....oooTTTTTTTT.....","...ooooTTTiiTTTTT...","...oooTTTTiiTTTTTT..","..ooooTTTTTTTTTTttt.","..oooTTTTTTTTTTTtttt","..oooTTTTTTTTTTTtttt","..oooTTTTTTT..TTttt.","...oooTTTTT.........","...oooTTTTT.........","...oooTTTTT.........","...oooTTTTT.........","....rrrrrrr.........","....rrrrrrr........."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"stick":[-6,1,0],"horse":[26,12,0]},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,2],"lean":1},{"takes":5,"pace":"smooth","jump":0,"move":{"stick":[-8,4,0],"horse":[24,15,0]},"arms":[6,5],"feet":[0,0,3,3],"lean":-2},{"takes":3,"pace":"even","jump":5,"move":{"stick":[-4,0,5],"horse":[28,11,5],"bushA":[40,0,0]},"arms":[0,1],"feet":[3,3,0,0],"lean":2},{"takes":3,"pace":"even","jump":0,"move":{"stick":[-7,3,0],"horse":[25,14,0],"bushA":[30,0,0]},"arms":[3,4],"feet":[0,0,3,3],"lean":-1},{"takes":3,"pace":"even","jump":5,"move":{"stick":[-4,0,5],"horse":[28,11,5],"bushA":[20,0,0]},"arms":[0,1],"feet":[3,3,0,0],"lean":2},{"takes":3,"pace":"even","jump":0,"move":{"stick":[-7,3,0],"horse":[25,14,0],"bushA":[10,0,0]},"arms":[3,4],"feet":[0,0,3,3],"lean":-1},{"takes":3,"pace":"even","jump":5,"move":{"stick":[-4,0,5],"horse":[28,11,5],"bushA":[0,0,0]},"arms":[0,1],"feet":[3,3,0,0],"lean":2},{"takes":3,"pace":"even","jump":0,"move":{"stick":[-7,3,0],"horse":[25,14,0],"bushA":[-10,0,0]},"arms":[3,4],"feet":[0,0,3,3],"lean":-1},{"takes":3,"pace":"even","jump":5,"move":{"stick":[-4,0,5],"horse":[28,11,5],"bushA":[-20,0,0],"bushB":[40,0,0]},"arms":[0,1],"feet":[3,3,0,0],"lean":2},{"takes":3,"pace":"even","jump":0,"move":{"stick":[-7,3,0],"horse":[25,14,0],"bushA":"away","bushB":[30,0,0]},"arms":[3,4],"feet":[0,0,3,3],"lean":-1},{"takes":3,"pace":"even","jump":5,"move":{"stick":[-4,0,5],"horse":[28,11,5],"bushB":[20,0,0]},"arms":[0,1],"feet":[3,3,0,0],"lean":2},{"takes":3,"pace":"even","jump":0,"move":{"stick":[-7,3,0],"horse":[25,14,0],"bushB":[10,0,0]},"arms":[3,4],"feet":[0,0,3,3],"lean":-1},{"takes":3,"pace":"even","jump":5,"move":{"stick":[-4,0,5],"horse":[28,11,5],"bushB":[0,0,0]},"arms":[0,1],"feet":[3,3,0,0],"lean":2},{"takes":3,"pace":"even","jump":0,"move":{"stick":[-7,3,0],"horse":[25,14,0],"bushB":[-10,0,0]},"arms":[3,4],"feet":[0,0,3,3],"lean":-1},{"takes":3,"pace":"even","jump":5,"move":{"stick":[-4,0,5],"horse":[28,11,5],"bushB":[-20,0,0]},"arms":[0,1],"feet":[3,3,0,0],"lean":2},{"takes":3,"pace":"smooth","jump":0,"move":{"stick":[-7,3,0],"horse":[25,14,0],"bushB":"away"},"eyes":[1,0],"arms":[3,4],"feet":[0,0,3,3],"lean":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"stick":[-6,1,0],"horse":[26,12,0]},"arms":[0,2],"feet":[0,0,0,0],"lean":0},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":6,"pace":"smooth","jump":0,"move":{"stick":"away","horse":"away"},"arms":[0,0]}]}' },
    "garnishing": { word: "Garnishing", name: "Sets a leaf on a huge plate", when: "waiting", lasts: 80, still: 19.9, text: '{"name":"Sets a leaf on a huge plate","when":"waiting","colors":{"1":"#4f9bd9","2":"#f4f1ea","3":"#d3d6de","4":"#35a848","5":"#8fe08a"},"things":{"tongs":{"picture":["llllllllllllll","ll............","llllllllllllll"],"comes":"below","isBehind":false,"isOnHead":false},"plate":{"picture":["......1111111111111111......","..111122222222222222221111..",".11222222333333333322222211.","1122222333333333333332222211","1122222333333333333332222211",".11222222333333333322222211.","..111122222222222222221111..","......1111111111111111......"],"comes":"grows","isBehind":false,"isOnHead":false},"leaf":{"picture":["....444.","..444554",".4445544",".445544.","55544..."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"feet":[2,0,2,0],"walk":-3},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":-6},{"takes":7,"pace":"smooth","jump":0,"move":{"tongs":[19,15,0],"leaf":[32,14,0]},"eyes":[3,0],"arms":[0,6]},{"takes":7,"pace":"smooth","jump":0,"move":{"plate":[22,0,0]},"eyes":[3,2]},{"takes":7,"pace":"smooth","jump":0,"move":{"tongs":[22,15,0],"leaf":[35,14,0]},"eyes":[3,1],"lean":3},{"takes":8,"pace":"smooth","jump":0,"move":{"tongs":[22,9,0],"leaf":[35,8,0]},"eyes":[3,2],"arms":[0,0]},{"takes":3,"pace":"faster","jump":0,"move":{"leaf":[35,3,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{"tongs":[17,12,0]},"arms":[0,3],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{"tongs":[14,12,0]},"feet":[2,0,2,0],"walk":-9},{"takes":4,"pace":"smooth","jump":0,"move":{"tongs":"away"},"eyes":[1,1],"arms":[0,0],"feet":[0,2,0,2],"walk":-12},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"feet":[0,0,0,0]},{"takes":14,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[2,2]},{"takes":5,"pace":"smooth","jump":0,"move":{"leaf":"away","plate":"away"},"look":"open","eyes":[0,0],"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[2,0,2,0],"walk":-6},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":0}]}' },
    "generating": { word: "Generating", name: "Cranks a bulb alight", when: "waiting", lasts: 78, still: 51.9, text: '{"name":"Cranks a bulb alight","when":"waiting","colors":{"1":"#a07a1c"},"things":{"rays":{"picture":[".......YY.......",".......YY.......",".YY..........YY.",".YYY........YYY.","................","................","................","YY............YY","YY............YY"],"comes":"below","isBehind":false,"isOnHead":false},"off":{"picture":["........","........","........","........","..yyyy..",".yyyyyy.","yyyyyyyy","yyyyyyyy","yyyyyyyy",".yyyyyy.","..yyyy.."],"comes":"below","isBehind":false,"isOnHead":false},"dim":{"picture":["........","........","........","........","..1111..",".111111.","11111111","11111111","11111111",".111111.","..1111.."],"comes":"below","isBehind":false,"isOnHead":false},"warm":{"picture":["........","........","........","........","..oooo..",".oooooo.","oooooooo","oooooooo","oooooooo",".oooooo.","..oooo.."],"comes":"below","isBehind":false,"isOnHead":false},"full":{"picture":["........","........","........","........","..YYYY..",".YYYYYY.","YYYYYYYY","YYYYYYYY","YYYYYYYY",".YYYYYY.","..YYYY.."],"comes":"below","isBehind":false,"isOnHead":false},"box":{"picture":["................","................","................","................","................","................","................","................","................","................","................","......llll......","......llll......","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu","uuuuuuuuuuuuuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"crank":{"picture":["ll","ll","ll","ll","ll","ll"],"comes":"below","isBehind":false,"isOnHead":false},"knob":{"picture":["rrrrr","rrrrr","rrrrr"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":9,"pace":"smooth","jump":0,"move":{"box":[33,0,0],"off":[37,14,0],"crank":[31,6,0],"knob":[27,6,0]},"eyes":[3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"dip":3},{"takes":7,"pace":"smooth","jump":0,"move":{"crank":[31,10,0],"knob":[27,14,0],"dim":[37,14,0]},"eyes":[3,-2],"arms":[0,5],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"crank":[31,6,0],"knob":[27,6,0]},"eyes":[3,1],"arms":[0,0],"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"crank":[31,10,0],"knob":[27,14,0],"warm":[37,14,0]},"eyes":[3,-2],"arms":[0,5],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"crank":[31,6,0],"knob":[27,6,0]},"eyes":[3,1],"arms":[0,0],"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"crank":[31,10,0],"knob":[27,14,0],"full":[37,14,0]},"eyes":[3,-2],"arms":[0,5],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"crank":[31,6,0],"knob":[27,6,0],"rays":[33,16,0]},"eyes":[3,0],"arms":[0,0],"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"dip":0},{"takes":14,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[2,2]}]}' },
    "germinating": { word: "Germinating", name: "Watches a seed sprout", when: "waiting", lasts: 94, still: 43.9, text: '{"name":"Watches a seed sprout","when":"waiting","colors":{"1":"#e0a63c","2":"#fbf3dc","3":"#8fc7ea","s":"#6b4632"},"things":{"jar":{"picture":["3333333333333333",".33..........33.","33............33","33............33","33ssssssssssss33","33ssssssssssss33","33ssssssssssss33","33ssssssssssss33","33ssssssssssss33","33ssssssssssss33","33ssssssssssss33","33ssssssssssss33","33ssssssssssss33","33ssssssssssss33","33ssssssssssss33","3333333333333333",".33333333333333."],"comes":"below","isBehind":false,"isOnHead":false},"tip":{"picture":["22...","22..2","22222",".222."],"comes":"below","isBehind":false,"isOnHead":false},"root":{"picture":["22","22","22","22","22"],"comes":"below","isBehind":false,"isOnHead":false},"seedL":{"picture":[".111","1111","1111","1111",".111"],"comes":"below","isBehind":false,"isOnHead":false},"seedR":{"picture":["111.","1111","1111","1111","111."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"jar":[31,0,0],"tip":[38,9,0],"root":[38,8,0],"seedL":[35,8,0],"seedR":[39,8,0]},"eyes":[3,1]},{"takes":8,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"lean":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":3,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[3,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"tip":[37,9,0],"root":[37,8,0],"seedL":[34,8,0],"seedR":[38,8,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"tip":[39,9,0],"root":[39,8,0],"seedL":[36,8,0],"seedR":[40,8,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"tip":[37,9,0],"root":[37,8,0],"seedL":[34,8,0],"seedR":[38,8,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"tip":[39,9,0],"root":[39,8,0],"seedL":[36,8,0],"seedR":[40,8,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"tip":[38,9,0],"root":[38,8,0],"seedL":[35,8,0],"seedR":[39,8,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"seedL":[34,8,0],"seedR":[40,8,0]},"arms":[4,4],"lean":0,"dip":-2},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"arms":[0,0],"dip":0},{"takes":9,"pace":"smooth","jump":0,"move":{"tip":[38,4,0],"root":[38,5,0]},"eyes":[3,2],"lean":2},{"takes":9,"pace":"smooth","jump":0,"move":{"tip":[38,2,0]},"eyes":[3,3]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"lean":0},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[3,3]}]}' },
    "gesticulating": { word: "Gesticulating", name: "Explains a chart to nobody", when: "waiting", lasts: 95, still: 41.9, text: '{"name":"Explains a chart to nobody","when":"waiting","colors":{"s":"#dfe6ee"},"things":{"chart":{"picture":["TTTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTTTTTT","TTssssssssssssssTT","TTssssssssssssssTT","TTssssssssssssssTT","TTssssssssssssssTT","TTssssssssssssssTT","TTsssssgggssssssTT","TTsssssgggssssssTT","TTsuuusgggssssssTT","TTsuuusgggssssssTT","TTsuuusgggssssssTT","TTTTTTTTTTTTTTTTTT","TTTTTTTTTTTTTTTTTT","...TT........TT...","...TT........TT...","..TT..........TT..","..TT..........TT.."],"comes":"below","isBehind":false,"isOnHead":false},"bar":{"picture":["vvv","vvv","vvv","vvv","vvv","vvv","vvv","vvv"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"chart":[31,0,0]},"eyes":[3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[2,2],"mouth":1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-1,0],"arms":[7,1],"mouth":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"arms":[1,7],"mouth":1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-1,0],"arms":[7,1],"mouth":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"arms":[1,7],"mouth":1},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"arms":[2,4],"mouth":0},{"takes":7,"pace":"smooth","jump":0,"move":{"bar":[42,6,0]},"eyes":[3,-1],"arms":[9,9],"mouth":4},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[6,9],"mouth":1},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[9,6],"mouth":4},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[6,9],"mouth":1},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[9,6],"mouth":4},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[4,4],"mouth":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":7,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]},{"takes":4,"pace":"smooth","jump":0,"move":{"bar":"away"},"look":"open","arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"chart":"away"}}]}' },
    "gitifying": { word: "Gitifying", name: "Branches off and merges back", when: "waiting", lasts: 95, still: 60.9, text: '{"name":"Branches off and merges back","when":"waiting","colors":{"s":"#35b35f"},"things":{"low":{"picture":["..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","..........","......oooo","....oooooo","..oooooooo","oooooooo..","oooooo....","oooo......"],"comes":"below","isBehind":false,"isOnHead":false},"high":{"picture":["..........","..........","..........","..........","..........","oooo......","oooooo....","oooooooo..","..oooooooo","....oooooo","......oooo"],"comes":"below","isBehind":false,"isOnHead":false},"work":{"picture":[".......",".......",".......",".......",".......",".......",".......",".......",".......","..ooo..","..ooo..","..ooo..",".ooooo.","ooooooo","ooooooo","ooooooo","ooooooo","ooooooo",".ooooo.","..ooo..","..ooo..","..ooo.."],"comes":"below","isBehind":false,"isOnHead":false},"merge":{"picture":[".uuuuu.","uuuuuuu","uuuuuuu","uuuuuuu","uuuuuuu","uuuuuuu",".uuuuu."],"comes":"below","isBehind":false,"isOnHead":false},"trunk":{"picture":[".......",".......",".......",".......","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..","..uuu..",".uuuuu.","uuuuuuu","uuuuuuu","uuuuuuu","uuuuuuu","uuuuuuu",".uuuuu."],"comes":"below","isBehind":false,"isOnHead":false},"tick":{"picture":[".........ss","........sss",".......sss.","ss....sss..","sss..sss...",".ssssss....","..ssss.....","...ss......"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,2]},{"takes":9,"pace":"even","jump":0,"move":{"trunk":[30,0,0]},"eyes":[3,-1],"arms":[0,6]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"arms":[0,1]},{"takes":6,"pace":"slower","jump":0,"move":{"low":[33,6,0]},"arms":[0,2]},{"takes":6,"pace":"slower","jump":0,"move":{"work":[40,10,0]},"eyes":[3,0],"arms":[0,4]},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"slower","jump":0,"move":{"high":[33,21,0]},"eyes":[3,-1],"arms":[0,6]},{"takes":7,"pace":"smooth","jump":0,"move":{"merge":[30,25,0]},"eyes":[3,-2],"arms":[0,8]},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,2],"dip":2},{"takes":5,"pace":"smooth","jump":0,"move":{"tick":[29,34,0]},"eyes":[3,-3],"arms":[0,9],"dip":-2},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"arms":[0,4],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[2,2]},{"takes":14,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{"tick":"away"}},{"takes":7,"pace":"smooth","jump":0,"move":{"low":"away","high":"away","work":"away","merge":"away","trunk":"away"},"look":"open","arms":[0,0]}]}' },
    "grooving": { word: "Grooving", name: "Sways in his headphones", when: "waiting", lasts: 89, still: 21.9, text: '{"name":"Sways in his headphones","when":"waiting","colors":{},"things":{"phones":{"picture":[".....ffffffffffffffffffff.....","...ffffffffffffffffffffffff...","..fff....................fff..","uuuu......................uuuu","uuuu......................uuuu","uuuu......................uuuu","uuuu......................uuuu","uuuu......................uuuu","uuuu......................uuuu","uuuu......................uuuu"],"comes":"above","isBehind":false,"isOnHead":false},"noteA":{"picture":[".ggggggg",".ggggggg",".gg...gg",".gg...gg","ggg..ggg","ggg..ggg"],"comes":"grows","isBehind":false,"isOnHead":false},"noteB":{"picture":[".vvvvvvv",".vvvvvvv",".vv...vv",".vv...vv","vvv..vvv","vvv..vvv"],"comes":"grows","isBehind":false,"isOnHead":false},"noteC":{"picture":[".CCCCCCC",".CCCCCCC",".CC...CC",".CC...CC","CCC..CCC","CCC..CCC"],"comes":"grows","isBehind":false,"isOnHead":false},"noteD":{"picture":[".uuuuuuu",".uuuuuuu",".uu...uu",".uu...uu","uuu..uuu","uuu..uuu"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"phones":[-3,12,0]},"eyes":[0,-3],"arms":[5,5]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":7,"pace":"smooth","jump":0,"move":{"phones":[0,12,0],"noteA":[35,14,0]},"look":"shut","arms":[2,0],"feet":[2,0,0,0],"lean":3},{"takes":9,"pace":"smooth","jump":0,"move":{"phones":[-6,12,0],"noteA":[38,24,0],"noteB":[-19,14,0]},"arms":[0,2],"feet":[0,0,0,2],"lean":-3},{"takes":9,"pace":"smooth","jump":0,"move":{"phones":[0,12,0],"noteA":"away","noteB":[-22,24,0],"noteC":[35,14,0]},"arms":[2,0],"feet":[2,0,0,0],"lean":3},{"takes":9,"pace":"smooth","jump":0,"move":{"phones":[-6,12,0],"noteB":"away","noteC":[38,24,0],"noteD":[-19,14,0]},"arms":[0,2],"feet":[0,0,0,2],"lean":-3},{"takes":9,"pace":"smooth","jump":0,"move":{"phones":[0,12,0],"noteC":"away","noteD":[-22,24,0]},"arms":[2,0],"feet":[2,0,0,0],"lean":3},{"takes":7,"pace":"smooth","jump":0,"move":{"phones":[-3,12,0],"noteD":"away"},"arms":[0,0],"feet":[0,0,0,0],"lean":0},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","arms":[5,5]},{"takes":6,"pace":"smooth","jump":0,"move":{"phones":"away"},"eyes":[0,-2],"arms":[7,7]}]}' },
    "gusting": { word: "Gusting", name: "Loses to the wind", when: "waiting", lasts: 101, still: 75.9, text: '{"name":"Loses to the wind","when":"waiting","colors":{"s":"#86a9bd"},"things":{"gustA":{"picture":["....ssssssss","ssssssss...."],"comes":"grows","isBehind":true,"isOnHead":false},"gustB":{"picture":["....ssssssss","ssssssss...."],"comes":"grows","isBehind":true,"isOnHead":false},"stick":{"picture":["yy","yy","yy","yy","yy","yy","yy","yy","yy","yy","yy","yy","yy","yy","yy","yy","yy","yy"],"comes":"below","isBehind":false,"isOnHead":false},"top":{"picture":[".........qq.........","......qqqmmqqq......","....qqqqmmmmqqqq....","..mmqqqqmmmmqqqqmm..",".mmmqqqqmmmmqqqqmmm.","mmmmqqqqmmmmqqqqmmmm","mmm..qqq.mm.qqq..mmm"],"comes":"grows","isBehind":false,"isOnHead":false},"flipped":{"picture":["mm................mm","mmmm............mmmm",".mmmqq........qqmmm.","..mmqqqq....qqqqmm..","....qqqqmmmmqqqq....","......qqmmmmqq......",".........mm........."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{"stick":[25,13,0]},"eyes":[2,-2],"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"top":[16,27,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"gustA":[38,38,0]},"eyes":[3,0]},{"takes":7,"pace":"even","jump":0,"move":{"gustA":[-24,38,0],"stick":[27,13,0],"top":[18,27,0],"gustB":[38,6,0]},"lean":2},{"takes":7,"pace":"even","jump":0,"move":{"gustA":"away","gustB":[-24,6,0],"stick":[28,11,0],"top":[19,25,0]},"lean":3,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"gustB":"away","gustA":[38,24,0],"stick":[27,11,0],"top":[18,25,0]},"look":"shut","eyes":[0,0],"lean":2},{"takes":2,"pace":"smooth","jump":0,"move":{"stick":[28,11,0],"top":[19,25,0]},"lean":3},{"takes":7,"pace":"even","jump":0,"move":{"gustA":[-24,24,0],"gustB":[38,40,0],"stick":[27,11,0],"top":[18,25,0]},"lean":2},{"takes":2,"pace":"even","jump":0,"move":{"gustA":"away","gustB":[24,40,0],"top":"away","flipped":[18,27,0]},"look":"open"},{"takes":2,"pace":"even","jump":0,"move":{"gustB":[8,40,0],"stick":[23,14,0],"flipped":[14,29,0]},"arms":[0,6],"lean":-2,"dip":0},{"takes":4,"pace":"even","jump":0,"move":{"gustB":[-24,40,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"gustB":"away","stick":[25,14,0],"flipped":[16,29,0]},"eyes":[1,-3],"lean":0},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":7,"pace":"smooth","jump":0,"move":{},"look":"open"},{"takes":4,"pace":"smooth","jump":0,"move":{"stick":[25,9,0],"flipped":[16,24,0]},"arms":[0,3],"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{"stick":[25,14,0],"flipped":"away","top":[16,28,0]},"arms":[0,6],"dip":0},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":3,"pace":"smooth","jump":0,"move":{"top":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{"stick":"away"},"arms":[0,0]}]}' },
    "harmonizing": { word: "Harmonizing", name: "Sings a three-note chord", when: "waiting", lasts: 93, still: 42.9, text: '{"name":"Sings a three-note chord","when":"waiting","colors":{"1":"#3f8fe0","2":"#2fae7d","3":"#a765d8"},"things":{"low":{"picture":["......11","......11","......11","......11","......11","......11",".1111111","11111111","11111111","11111111",".111111."],"comes":"grows","isBehind":false,"isOnHead":false},"mid":{"picture":["......22","......22","......22","......22","......22","......22",".2222222","22222222","22222222","22222222",".222222."],"comes":"grows","isBehind":false,"isOnHead":false},"high":{"picture":["......333..","......33333","......33.33","......33.33","......33...","......33...",".3333333...","33333333...","33333333...","33333333...",".333333...."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[2,-1],"arms":[2,2],"dip":-1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"low":[30,6,0]},"look":"shut","dip":1,"mouth":3},{"takes":6,"pace":"smooth","jump":0,"move":{"low":[37,2,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":0,"mouth":0},{"takes":5,"pace":"smooth","jump":0,"move":{"mid":[30,10,0]},"arms":[2,2],"mouth":4},{"takes":6,"pace":"smooth","jump":0,"move":{"mid":[37,8,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"mouth":0},{"takes":5,"pace":"smooth","jump":0,"move":{"high":[30,15,0]},"arms":[4,4],"dip":-2,"mouth":5},{"takes":6,"pace":"smooth","jump":0,"move":{"high":[37,14,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0,"mouth":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[3,-1]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"low":[37,4,0],"mid":[37,10,0],"high":[37,16,0]},"look":"happy","arms":[6,6],"dip":-1,"mouth":5},{"takes":5,"pace":"smooth","jump":0,"move":{"low":[37,2,0],"mid":[37,8,0],"high":[37,14,0]},"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"low":[37,4,0],"mid":[37,10,0],"high":[37,16,0]},"dip":-1},{"takes":5,"pace":"smooth","jump":0,"move":{"low":[37,2,0],"mid":[37,8,0],"high":[37,14,0]},"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"mouth":0},{"takes":5,"pace":"smooth","jump":0,"move":{"low":"away","mid":"away","high":"away"},"look":"open"}]}' },
    "hatching": { word: "Hatching", name: "An egg hatches", when: "waiting", lasts: 86, still: 15.9, text: '{"name":"An egg hatches","when":"waiting","colors":{},"things":{"baby":{"picture":[".xxxxxxxxxx.",".xxxxxxxxxx.",".xxiixxiixx.",".xxiixxiixx.","xxxxxxxxxxxx","xxxxxxxxxxxx",".xxxxxxxxxx.",".xxxxxxxxxx.",".xxxxxxxxxx.","..xxxxxxxx..","...xxxxxx..."],"comes":"grows","isBehind":false,"isOnHead":false},"lid":{"picture":[".....bbbb.....","...bbbbbbbb...","..bbbbbbbbbb..","..bbwwbbbbbb..",".bbbwwbbbbbbb.",".bbbbbbbbwwbb.","bbbbbbbbbwwbbb","bbbbbbbbbbbbbb","bbbb.bbbbb.bbb",".bb...bbb...b."],"comes":"below","isBehind":false,"isOnHead":false},"cup":{"picture":["....b.....b...","b..bbb...bbb.b","bbbbbbbbbbbbbb","bbwwbbbbbbbbbb","bbwwbbbbbwwbbb",".bbbbbbbbwwbb.","..bbbbbbbbbb..","...bbbbbbbb..."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"lid":[32,6,0],"cup":[32,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"baby":[33,3,0]},"lean":2},{"takes":2,"pace":"smooth","jump":0,"move":{"baby":[32,1,0],"lid":[31,6,0],"cup":[31,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"baby":[34,1,0],"lid":[33,6,0],"cup":[33,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"baby":[32,1,0],"lid":[31,6,0],"cup":[31,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"baby":[34,1,0],"lid":[33,6,0],"cup":[33,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"baby":[33,1,0],"lid":[32,6,0],"cup":[32,0,0]}},{"takes":7,"pace":"smooth","jump":0,"move":{},"lean":0,"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{"baby":[33,1,0],"lid":[32,10,0]},"arms":[4,4],"dip":-2},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"baby":[32,1,0],"lid":[31,10,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"baby":[34,1,0],"lid":[33,10,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"baby":[33,3,0],"lid":[32,12,0]},"eyes":[1,0],"arms":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[0,8]},{"takes":4,"pace":"smooth","jump":0,"move":{"baby":[33,3,2],"lid":[32,12,2]},"arms":[0,4]},{"takes":4,"pace":"smooth","jump":0,"move":{"baby":[33,3,2],"lid":[32,12,2]},"arms":[0,8]},{"takes":4,"pace":"smooth","jump":0,"move":{"baby":[33,3,2],"lid":[32,12,2]},"arms":[0,4]},{"takes":4,"pace":"smooth","jump":0,"move":{"baby":[33,3,2],"lid":[32,12,2]},"arms":[0,8]},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[0,0]}]}' },
    "herding": { word: "Herding", name: "Minds a wandering sheep", when: "waiting", lasts: 89, still: 7.9, text: '{"name":"Minds a wandering sheep","when":"waiting","colors":{"1":"#c9cbd6","2":"#a3a6b8","3":"#5c5470","4":"#b07a45"},"things":{"crook":{"picture":["..444..",".44444.","44...44","44...44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44",".....44"],"comes":"below","isBehind":false,"isOnHead":false},"wool":{"picture":["..11.11...",".11111111.","1111111111","1111111111","1111111111","2111111112",".22222222.","..33..33..","..33..33.."],"comes":"below","isBehind":false,"isOnHead":false},"face":{"picture":["3333","3333","3333",".33."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"crook":[-10,0,0],"wool":[31,0,0],"face":[29,3,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"face":[39,3,0]},"look":"shut"},{"takes":4,"pace":"smooth","jump":0,"move":{"wool":[33,0,2],"face":[41,3,2]}},{"takes":4,"pace":"smooth","jump":0,"move":{"wool":[35,0,2],"face":[43,3,2]}},{"takes":4,"pace":"smooth","jump":0,"move":{"wool":[37,0,2],"face":[45,3,2]},"look":"open","eyes":[3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"crook":[-10,5,0]},"arms":[5,0]},{"takes":2,"pace":"faster","jump":0,"move":{"crook":[-10,0,0]},"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"crook":[-10,5,0]},"arms":[5,0]},{"takes":2,"pace":"faster","jump":0,"move":{"crook":[-10,0,0]},"arms":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"face":[35,3,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"wool":[35,0,2],"face":[33,3,2]}},{"takes":4,"pace":"smooth","jump":0,"move":{"wool":[33,0,2],"face":[31,3,2]}},{"takes":4,"pace":"smooth","jump":0,"move":{"wool":[31,0,2],"face":[29,3,2]},"eyes":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":5,"pace":"smooth","jump":0,"move":{"face":[39,3,0]},"look":"open"},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"crook":"away","wool":"away","face":"away"},"eyes":[0,0]}]}' },
    "hyperspacing": { word: "Hyperspacing", name: "Jumps to light speed", when: "waiting", lasts: 100, still: 33.9, text: '{"name":"Jumps to light speed","when":"waiting","colors":{},"things":{"stars":{"picture":["........................................","..............vv........................","..............vv...............bb.......","oo.............................bb.......","oo......................................","........................................","........................................","....................bb................vv",".......bb...........bb................vv",".......bb...............................","..........................oo............","..........................oo............"],"comes":"above","isBehind":true,"isOnHead":false},"rayA":{"picture":["bb","bb","bb","bb","bb","bb","bb","bb","bb","bb","bb","bb"],"comes":"grows","isBehind":true,"isOnHead":false},"rayB":{"picture":["....oo","....oo","....oo","..oooo","..oooo","..oo..","..oo..","oooo..","oooo..","oo....","oo....","oo...."],"comes":"grows","isBehind":true,"isOnHead":false},"rayC":{"picture":["........bbbb","........bbbb","......bbbb..","......bbbb..","....bbbb....","....bbbb....","..bbbb......","..bbbb......","bbbb........","bbbb........"],"comes":"grows","isBehind":true,"isOnHead":false},"rayD":{"picture":["........vvvvvv","........vvvvvv","....vvvvvv....","....vvvvvv....","vvvvvv........","vvvvvv........"],"comes":"grows","isBehind":true,"isOnHead":false},"rayE":{"picture":["vv....","vv....","vv....","vvvv..","vvvv..","..vv..","..vv..","..vvvv","..vvvv","....vv","....vv","....vv"],"comes":"grows","isBehind":true,"isOnHead":false},"rayF":{"picture":["bbbb........","bbbb........","..bbbb......","..bbbb......","....bbbb....","....bbbb....","......bbbb..","......bbbb..","........bbbb","........bbbb"],"comes":"grows","isBehind":true,"isOnHead":false},"rayG":{"picture":["oooooo........","oooooo........","....oooooo....","....oooooo....","........oooooo","........oooooo"],"comes":"grows","isBehind":true,"isOnHead":false}},"steps":[{"takes":10,"pace":"smooth","jump":0,"move":{"stars":[-8,26,0]},"eyes":[0,-2]},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[-2,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[1,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"lean":2,"dip":2},{"takes":5,"pace":"faster","jump":0,"move":{"stars":"away","rayA":[11,24,0],"rayB":[20,24,0],"rayC":[30,20,0],"rayD":[30,13,0],"rayE":[-2,24,0],"rayF":[-18,20,0],"rayG":[-20,13,0]},"eyes":[0,-2],"arms":[5,5],"lean":-2,"dip":-1,"mouth":3},{"takes":24,"pace":"even","jump":0,"move":{"rayA":[11,34,0],"rayB":[25,34,0],"rayC":[36,26,0],"rayD":[35,15,0],"rayE":[-7,34,0],"rayF":[-24,26,0],"rayG":[-24,15,0]},"arms":[7,7],"lean":-3,"mouth":4},{"takes":5,"pace":"smooth","jump":0,"move":{"rayA":"away","rayB":"away","rayC":"away","rayD":"away","rayE":"away","rayF":"away","rayG":"away"},"arms":[0,0],"lean":2,"dip":2,"mouth":2},{"takes":8,"pace":"smooth","jump":0,"move":{"stars":[-8,26,0]},"lean":0,"dip":0,"mouth":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy","dip":-1},{"takes":7,"pace":"smooth","jump":0,"move":{"stars":"away"},"dip":0}]}' },
    "ideating": { word: "Ideating", name: "Has three ideas", when: "waiting", lasts: 89, still: 26.9, text: '{"name":"Has three ideas","when":"waiting","colors":{},"things":{"rays":{"picture":["...o..........o...","....o........o....","..................","..................","oo..............oo","..................","..................","....o........o....","...o..........o..."],"comes":"grows","isBehind":false,"isOnHead":true},"one":{"picture":["..KKKK..",".KKKKKK.","KKKKKKKK","KKKKKKKK",".KKKKKK.","..KKKK..","..llll..","..llll..","...ll..."],"comes":"grows","isBehind":false,"isOnHead":true},"two":{"picture":["..KKKK..",".KKKKKK.","KKKKKKKK","KKKKKKKK",".KKKKKK.","..KKKK..","..llll..","..llll..","...ll..."],"comes":"grows","isBehind":false,"isOnHead":true},"three":{"picture":["..KKKK..",".KKKKKK.","KKKKKKKK","KKKKKKKK",".KKKKKK.","..KKKK..","..llll..","..llll..","...ll..."],"comes":"grows","isBehind":false,"isOnHead":true},"dim":{"picture":["..TTTT..",".TTTTTT.","TTTTTTTT","TTTTTTTT",".TTTTTT.","..TTTT.."],"comes":"grows","isBehind":false,"isOnHead":true},"fair":{"picture":["..OOOO..",".OOOOOO.","OOOOOOOO","OOOOOOOO",".OOOOOO.","..OOOO.."],"comes":"grows","isBehind":false,"isOnHead":true},"bright":{"picture":["..YYYY..",".YwwYYY.","YYwwYYYY","YYYYYYYY",".YYYYYY.","..YYYY.."],"comes":"grows","isBehind":false,"isOnHead":true}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[-1,-2],"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{"one":[-7,3,0]},"eyes":[-3,-3],"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{"dim":[-7,6,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"two":[8,3,0]},"eyes":[0,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{"fair":[8,6,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"three":[23,3,0]},"eyes":[3,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{"bright":[23,6,0]},"dip":-1},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[-3,-3],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{"dim":"away","fair":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"one":"away","two":"away"}},{"takes":7,"pace":"smooth","jump":0,"move":{"three":[8,0,0],"bright":[8,3,0]},"eyes":[0,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":6,"pace":"smooth","jump":6,"move":{"rays":[3,2,0]},"look":"happy","eyes":[0,0],"arms":[8,8],"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{"rays":"away"},"arms":[6,6]},{"takes":3,"pace":"smooth","jump":0,"move":{"rays":[3,2,0]}},{"takes":12,"pace":"smooth","jump":0,"move":{},"arms":[0,0]}]}' },
    "imagining": { word: "Imagining", name: "Dreams up castles and whales", when: "waiting", lasts: 86, still: 61.9, text: '{"name":"Dreams up castles and whales","when":"waiting","colors":{"0":"#1f569c","1":"#cfe5f8","2":"#6f9fd0","3":"#a48be0","4":"#6a45b8","5":"#f0ac1f","6":"#8dbfe8","7":"#2f74c8","8":"#9fd0f5","9":"#14233f"},"things":{"puffs":{"picture":["....222.","...21112","...21112","....222.",".22.....","222....."],"comes":"grows","isBehind":false,"isOnHead":false},"bubble":{"picture":["........222222222222........",".....222111111111111222.....","...2211111111111111111122...","..211111111111111111111112..",".21111111111111111111111112.",".21111111111111111111111112.","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112",".21111111111111111111111112.",".21111111111111111111111112.","..211111111111111111111112..","...2211111111111111111122...",".....222111111111111222.....","........222222222222........"],"comes":"grows","isBehind":false,"isOnHead":false},"cloud":{"picture":["............66666666............","..........666666666666..........",".........66666666666666.........","........6666666666666666........","....6666666666666666666666......","..6666666666666666666666666.....",".6666666666666666666666666666...",".66666666666666666666666666666..","6666666666666666666666666666666.","66666666666666666666666666666666","66666666666666666666666666666666","66666666666666666666666666666666",".222222222222222222222222222222.","..2222222222222222222222222222.."],"comes":"grows","isBehind":false,"isOnHead":false},"castle":{"picture":["...5555..................5555.","...5555..................5555.","...44....................44...","..4444..................4444..",".444444................444444.","44444444..............44444444",".333333................333333.",".333333................333333.",".336633..33..3333..33..336633.",".336633..33..3333..33..336633.",".3333333333333333333333333333.",".3333333333333333333333333333.",".3333333333334444333333333333.",".3333333333344444433333333333.",".3333333333344444433333333333.",".3333333333344444433333333333.",".3333333333344444433333333333.",".3333333333344444433333333333.","444444444444444444444444444444"],"comes":"grows","isBehind":false,"isOnHead":false},"whale":{"picture":["........................777..777","........................77777777",".........................777777.","..........................7777..","..........................7777..","....777777777.............7777..","..77777777777777..........7777..",".77777777777777777........7777..","77777997777777777777......7777..","7777799777777777777777....7777..","777777777777777777777777777777..","777777777777777700007777777777..","88888888888888777000077777777...",".888888888888877777777777777....","..888888888888777777777777......","....888888888877777777.........."],"comes":"grows","isBehind":false,"isOnHead":false},"spout":{"picture":["66....66","666..666","6.6666.6","...66...","...66...","...66..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{"puffs":[16,21,0]},"eyes":[1,-2]},{"takes":5,"pace":"smooth","jump":0,"move":{"bubble":[10,27,0]},"eyes":[2,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"bubble":"away","cloud":[8,27,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"cloud":[11,27,0]},"eyes":[3,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{"cloud":[8,27,0]},"eyes":[2,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{"cloud":"away","castle":[9,27,0]},"arms":[4,4]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[1,-3],"dip":-1},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,-3],"arms":[1,1],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"castle":"away","whale":[8,27,0]},"eyes":[2,-3],"arms":[5,5]},{"takes":5,"pace":"smooth","jump":0,"move":{"whale":[8,29,0]},"eyes":[1,-3],"arms":[2,2]},{"takes":5,"pace":"smooth","jump":0,"move":{"whale":[8,27,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"spout":[13,38,0]},"eyes":[0,-2],"arms":[7,7],"dip":-1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"spout":"away"},"look":"happy","dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"whale":[8,29,0]},"arms":[3,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"whale":[8,27,0]},"arms":[6,6]},{"takes":4,"pace":"smooth","jump":0,"move":{"whale":"away"},"look":"open","arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"puffs":"away"}}]}' },
    "improvising": { word: "Improvising", name: "Drums on a pot with a spoon", when: "waiting", lasts: 91, still: 59.9, text: '{"name":"Drums on a pot with a spoon","when":"waiting","colors":{"1":"#3d8fc4","2":"#2a6a9a","3":"#8fb3c9","s":"#d3a35a"},"things":{"pot":{"picture":["..111111111111..","2211111111111122","2.111111111111.2","2211111111111122","..111111111111..","..111111111111..","..111111111111..","..222222222222..","...2222222222..."],"comes":"below","isBehind":false,"isOnHead":false},"lid":{"picture":[".....2222.....",".....2222.....",".333333333333.","33333333333333"],"comes":"below","isBehind":false,"isOnHead":false},"spoon":{"picture":[".....ssss","sssssssss","sssssssss",".....ssss"],"comes":"below","isBehind":false,"isOnHead":false},"ring":{"picture":["...oo","..ooo","ooo..","oo...",".....","..ooo","..ooo"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-3,2]},{"takes":7,"pace":"smooth","jump":0,"move":{"pot":[30,0,0],"lid":[31,9,0]},"eyes":[3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[26,11,0]},"eyes":[3,0],"arms":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[26,17,0],"ring":"away"},"eyes":[3,-1],"arms":[2,9]},{"takes":2,"pace":"faster","jump":0,"move":{"spoon":[26,11,0]},"eyes":[3,0],"arms":[0,3]},{"takes":4,"pace":"smooth","jump":0,"move":{"ring":[45,12,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[26,17,0],"ring":"away"},"eyes":[3,-1],"arms":[2,9]},{"takes":2,"pace":"faster","jump":0,"move":{"spoon":[26,11,0]},"eyes":[3,0],"arms":[0,3]},{"takes":4,"pace":"smooth","jump":0,"move":{"ring":[45,12,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"spoon":[26,14,0],"ring":"away"},"eyes":[1,0],"arms":[0,6]},{"takes":2,"pace":"faster","jump":0,"move":{"spoon":[26,11,0]},"look":"happy","arms":[4,3],"feet":[2,0,0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"spoon":[26,14,0]},"arms":[0,6],"feet":[0,0,0,0]},{"takes":2,"pace":"faster","jump":0,"move":{"spoon":[26,11,0]},"look":"happy","arms":[4,3],"feet":[2,0,0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"spoon":[26,14,0]},"arms":[0,6],"feet":[0,0,0,0]},{"takes":2,"pace":"faster","jump":0,"move":{"spoon":[26,11,0]},"look":"happy","arms":[4,3],"feet":[2,0,0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"spoon":[26,14,0]},"arms":[0,6],"feet":[0,0,0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"spoon":[26,19,0]},"look":"open","eyes":[3,-2],"arms":[5,9],"dip":-2},{"takes":2,"pace":"faster","jump":0,"move":{"spoon":[26,11,0]},"eyes":[3,0],"arms":[0,3],"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"spoon":[26,13,0],"ring":[45,12,0]},"eyes":[3,-2],"arms":[0,5],"dip":0},{"takes":7,"pace":"smooth","jump":0,"move":{"lid":[31,9,9],"spoon":[26,0,0]},"eyes":[3,0],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"ring":"away"},"eyes":[0,0]},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[3,3]},{"takes":6,"pace":"smooth","jump":0,"move":{"spoon":"away","lid":"away","pot":"away"},"look":"open","arms":[0,0]}]}' },
    "inferring": { word: "Inferring", name: "Tracks his own footprints", when: "waiting", lasts: 95, still: 55.9, text: '{"name":"Tracks his own footprints","when":"waiting","colors":{"1":"#dff3fb"},"things":{"trail":{"picture":["uuu......uuu......uuu....","uuu......uuu......uuu....",".........................","....uuu......uuu......uuu","....uuu......uuu......uuu"],"comes":"below","isBehind":true,"isOnHead":false},"paintL":{"picture":["uu..uu","uu..uu"],"comes":"below","isBehind":false,"isOnHead":false},"paintR":{"picture":["uu..uu","uu..uu"],"comes":"below","isBehind":false,"isOnHead":false},"glass":{"picture":["........oooooo....","......oooooooooo..",".....ooo111111ooo.",".....oo11111111oo.","....oo1111111111oo","TTTToo1111111111oo","TTTToo1111111111oo","TTTToo1111111111oo","....oo1111111111oo","....oo1111111111oo",".....oo11111111oo.",".....ooo111111ooo.","......oooooooooo..","........oooooo...."],"comes":"below","isBehind":false,"isOnHead":false},"print":{"picture":["..uu.uu..","..uu.uu..","uu.....uu","uu.uuu.uu","..uuuuu..","..uuuuu..","...uuu..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{"trail":[25,0,0]},"eyes":[3,3]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":7,"pace":"smooth","jump":0,"move":{"glass":[26,0,0]},"eyes":[3,1],"arms":[0,-2]},{"takes":4,"pace":"smooth","jump":0,"move":{"glass":[29,0,0]},"eyes":[3,2],"feet":[2,0,2,0],"walk":3},{"takes":4,"pace":"smooth","jump":0,"move":{"glass":[32,0,0]},"feet":[0,2,0,2],"walk":6},{"takes":3,"pace":"smooth","jump":0,"move":{"print":[38.5,4,0]},"feet":[0,0,0,0]},{"takes":10,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{"glass":[29,0,0],"print":[35.5,4,0]},"eyes":[3,2],"feet":[0,2,0,2],"walk":3},{"takes":4,"pace":"smooth","jump":0,"move":{"glass":[26,0,0],"print":[32.5,4,0]},"feet":[0,0,0,0],"walk":0},{"takes":4,"pace":"smooth","jump":0,"move":{"paintL":[2,0,0],"paintR":[16,0,0]},"eyes":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"paintL":[2,3,0]},"eyes":[-2,3],"feet":[3,3,0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"paintL":[2,0,0]},"feet":[0,0,0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"print":"away"},"look":"happy","arms":[4,-2]},{"takes":12,"pace":"smooth","jump":0,"move":{"glass":"away"},"arms":[4,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"trail":"away","paintL":"away","paintR":"away"},"look":"open","arms":[0,0]}]}' },
    "ionizing": { word: "Ionizing", name: "Rubs a balloon on his head", when: "waiting", lasts: 104, still: 49.9, text: '{"name":"Rubs a balloon on his head","when":"waiting","colors":{},"things":{"balloon":{"picture":["....ffffff.......","..ffffffffff.....",".ffwwffffffff....",".fwwwffffffff....","ffwwffffffffff...","ffffffffffffff...","ffffffffffffff...","fffffffffffffff..",".ffffffffffffff.u",".fffffffffffffuuu","..fffffffffff.uuu","....ffffff.....uu"],"comes":"above","isBehind":false,"isOnHead":true},"boltA":{"picture":["...YYY","..YYY.",".YYY..","YYYYYY","...YYY","..YY..",".YY...","YY...."],"comes":"grows","isBehind":false,"isOnHead":true},"boltB":{"picture":["YYY...",".YYY..","..YYY.","YYYYYY","YYY...","..YY..","...YY.","....YY"],"comes":"grows","isBehind":false,"isOnHead":true},"boltC":{"picture":["YYY...",".YYY..","..YYY.","YYYYYY","YYY...","..YY..","...YY.","....YY"],"comes":"grows","isBehind":false,"isOnHead":true},"boltD":{"picture":["...YYY","..YYY.",".YYY..","YYYYYY","...YYY","..YY..",".YY...","YY...."],"comes":"grows","isBehind":false,"isOnHead":true}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"balloon":[11,0,0]},"eyes":[2,-3],"arms":[0,9]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"balloon":[4,0,0]},"look":"shut","lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"balloon":[11,0,0]},"look":"shut","lean":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"balloon":[4,0,0]},"look":"shut","lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"balloon":[11,0,0]},"look":"shut","lean":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"balloon":[4,0,0]},"look":"shut","lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"balloon":[11,0,0]},"look":"shut","lean":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"balloon":[5,0,0]},"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,-3],"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"boltA":[-4,0,0],"boltC":[20,9,0],"boltB":"away","boltD":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"boltB":[-2,9,0],"boltD":[23,1,0],"boltA":"away","boltC":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"boltA":[-4,0,0],"boltC":[20,9,0],"boltB":"away","boltD":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"boltB":[-2,9,0],"boltD":[23,1,0],"boltA":"away","boltC":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"boltB":"away","boltD":"away"},"lean":-3},{"takes":4,"pace":"smooth","jump":0,"move":{},"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"lean":-3},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"lean":0},{"takes":3,"pace":"smooth","jump":0,"move":{"boltA":[-4,0,0],"boltC":[20,9,0],"boltB":"away","boltD":"away"},"look":"happy"},{"takes":3,"pace":"smooth","jump":0,"move":{"boltB":[-2,9,0],"boltD":[23,1,0],"boltA":"away","boltC":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"boltA":[-4,0,0],"boltC":[20,9,0],"boltB":"away","boltD":"away"},"look":"happy"},{"takes":3,"pace":"smooth","jump":0,"move":{"boltB":[-2,9,0],"boltD":[23,1,0],"boltA":"away","boltC":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"boltB":"away","boltD":"away"}},{"takes":9,"pace":"smooth","jump":0,"move":{"balloon":"away"},"look":"open","eyes":[0,-3]}]}' },
    "jitterbugging": { word: "Jitterbugging", name: "Dances in quick blue shoes", when: "waiting", lasts: 88, still: 61.9, text: '{"name":"Dances in quick blue shoes","when":"waiting","colors":{"u":"#3f86f0","v":"#7d5bc4","s":"#d5cbee","k":"#3b2c63","g":"#e8a92a","c":"#d9589a","o":"#f2c14a"},"things":{"one":{"picture":["uuu","uuu","uuu"],"comes":"below","isBehind":false,"isOnHead":false},"two":{"picture":["uuu","uuu","uuu"],"comes":"below","isBehind":false,"isOnHead":false},"three":{"picture":["uuu","uuu","uuu"],"comes":"below","isBehind":false,"isOnHead":false},"four":{"picture":["uuu","uuu","uuu"],"comes":"below","isBehind":false,"isOnHead":false},"box":{"picture":["..llllllllllllll..","..ll..........ll..","vvvvvvvvvvvvvvvvvv","vvssssvvvvvvssssvv","vssssssvoovssssssv","vsskkssvoovsskkssv","vsskkssvvvvsskkssv","vssssssvvvvssssssv","vvssssvvvvvvssssvv","vvvvvvvvvvvvvvvvvv"],"comes":"below","isBehind":false,"isOnHead":false},"na":{"picture":[".ggggggg",".ggggggg",".gg...gg",".gg...gg","ggg..ggg","ggg..ggg"],"comes":"grows","isBehind":false,"isOnHead":false},"nb":{"picture":["..ccccc","..ccccc","..cc.cc","..cc...","cccc...","cccc..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"box":[31,0,0]},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"two":[5,0,0],"three":[16,0,0],"four":[20,0,0]},"eyes":[0,3]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"one":[1,3,0],"na":[31,12,0]},"arms":[2,5],"feet":[3,0,0,0],"lean":-1,"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"two":[5,3,0],"na":[32,16,0]},"arms":[0,7],"feet":[0,3,0,0],"lean":-2,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"two":[5,0,0],"three":[16,3,0],"na":[31,20,0],"nb":[41,12,0]},"arms":[5,2],"feet":[0,0,3,0],"lean":1,"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"three":[16,0,0],"four":[20,3,0],"na":"away","nb":[42,16,0]},"arms":[7,0],"feet":[0,0,0,3],"lean":2,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"four":[20,0,0],"one":[1,3,0],"na":[31,12,0],"nb":[41,20,0]},"arms":[2,5],"feet":[3,0,0,0],"lean":-1,"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"two":[5,3,0],"na":[32,16,0],"nb":"away"},"arms":[0,7],"feet":[0,3,0,0],"lean":-2,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"two":[5,0,0],"three":[16,3,0],"na":[31,20,0],"nb":[41,12,0]},"arms":[5,2],"feet":[0,0,3,0],"lean":1,"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"three":[16,0,0],"four":[20,3,0],"na":"away","nb":[42,16,0]},"arms":[7,0],"feet":[0,0,0,3],"lean":2,"dip":1},{"takes":3,"pace":"smooth","jump":0,"move":{"four":[20,0,0],"nb":"away"},"arms":[0,0],"feet":[0,0,0,0],"lean":0,"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"four":[20,3,0],"na":[31,12,0]},"arms":[5,2],"feet":[0,0,0,3],"lean":1,"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"four":[20,0,0],"three":[16,3,0],"na":[32,16,0]},"arms":[7,0],"feet":[0,0,3,0],"lean":2,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"three":[16,0,0],"two":[5,3,0],"na":[31,20,0],"nb":[41,12,0]},"arms":[2,5],"feet":[0,3,0,0],"lean":-1,"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"two":[5,0,0],"one":[1,3,0],"na":"away","nb":[42,16,0]},"arms":[0,7],"feet":[3,0,0,0],"lean":-2,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"four":[20,3,0],"na":[31,12,0],"nb":[41,20,0]},"arms":[5,2],"feet":[0,0,0,3],"lean":1,"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"four":[20,0,0],"three":[16,3,0],"na":[32,16,0],"nb":"away"},"arms":[7,0],"feet":[0,0,3,0],"lean":2,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"three":[16,0,0],"two":[5,3,0],"na":[31,20,0],"nb":[41,12,0]},"arms":[2,5],"feet":[0,3,0,0],"lean":-1,"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"two":[5,0,0],"one":[1,3,0],"na":"away","nb":[42,16,0]},"arms":[0,7],"feet":[3,0,0,0],"lean":-2,"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"nb":"away"},"arms":[0,0],"feet":[0,0,0,0],"lean":0,"dip":3},{"takes":4,"pace":"smooth","jump":0,"move":{"na":[31,14,0],"nb":[41,17,0]},"arms":[8,8],"dip":-3},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":5,"pace":"smooth","jump":0,"move":{"na":"away","nb":"away"},"arms":[0,0],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"one":"away","two":"away","three":"away","four":"away","box":"away"}}]}' },
    "julienning": { word: "Julienning", name: "Cuts a carrot into sticks", when: "waiting", lasts: 89, still: 53.9, text: '{"name":"Cuts a carrot into sticks","when":"waiting","colors":{"1":"#f39a1f","2":"#ffc04d","3":"#2f9aa0","4":"#a9b4c6","5":"#7b879b","6":"#4a5468"},"things":{"whole":{"picture":["....1111111111..gg.","..111111111111ggggg","11111111111111gggg.","11111111111111ggggg","..111111111111..gg."],"comes":"below","isBehind":false,"isOnHead":false},"half":{"picture":["....111.11.11..gg..","..11111.11.11.ggggg","1111111.11.11.gggg.","1111111.11.11.ggggg","..11111.11.11..gg.."],"comes":"grows","isBehind":false,"isOnHead":false},"cut":{"picture":["......11.11.11..gg.","...11.11.11.11ggggg","11.11.11.11.11gggg.","11.11.11.11.11ggggg","11.11.11.11.11..gg."],"comes":"grows","isBehind":false,"isOnHead":false},"pile":{"picture":["....11.11.11.11.gg.","...11.11.11.11.gggg","..11.11.11.11..gggg",".11.11.11.11....gg.","2222222222222222...","2222222222222222...","...................","...................","..................."],"comes":"grows","isBehind":false,"isOnHead":false},"board":{"picture":["33333333333333333333","33333333333333333333","33333333333333333333"],"comes":"below","isBehind":false,"isOnHead":false},"knife":{"picture":["666666444444444444444.","666666444444444444444.","......4444444444444444","......4444444444444444","......4444444444444444","......5555555555555555"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"board":[30,0,0],"whole":[31,3,0]},"eyes":[3,1]},{"takes":7,"pace":"smooth","jump":0,"move":{"knife":[25,11,0]},"eyes":[3,0],"arms":[0,6]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":2,"pace":"faster","jump":0,"move":{"knife":[25,3,0]},"arms":[0,0],"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"half":[31,3,0],"whole":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{"knife":[25,11,0]},"arms":[0,6],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":2,"pace":"faster","jump":0,"move":{"knife":[25,3,0]},"arms":[0,0],"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"cut":[31,3,0],"half":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{"knife":[25,11,0]},"arms":[0,6],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":2,"pace":"faster","jump":0,"move":{"knife":[25,3,0]},"arms":[0,0],"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"pile":[31,0,0],"cut":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{"knife":[25,11,0]},"arms":[0,6],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"knife":"away"},"eyes":[1,1],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]}]}' },
    "kerfuffling": { word: "Kerfuffling", name: "Fights a pigeon for a crumb", when: "waiting", lasts: 88, still: 39, text: '{"name":"Fights a pigeon for a crumb","when":"waiting","colors":{"1":"#7f8aa3","2":"#56607a","3":"#a39a8c","4":"#f2b632","5":"#cfc7ba","6":"#e3b96f","7":"#a8702f"},"things":{"pigeon":{"picture":[".1111.....",".1k111....","oo1111....","..ggg.....","..vvv111..",".111111111",".111222211",".11111111.","..11111...","...CC.CC..","...CC.CC.."],"comes":"below","isBehind":false,"isOnHead":false},"crumb":{"picture":[".6666.","666667","666677","777777"],"comes":"below","isBehind":false,"isOnHead":false},"cloud":{"picture":["......................555555........","....555555...........55555555.555...","..5555555555..5555..555555555555555.","..55555555555555555555555555555555..",".555553333555555555555533335555555..",".5555335555555555555533555555555555.","555533555555555555553355555555555555","555533555555533335555555555555555555","555555555553355555555555555533335555",".5555555533355555555555553335555555.",".5555555555555555555555555555555555.",".555555533355555555553335555555555..","..5555555...555555555...55555555...."],"comes":"grows","isBehind":false,"isOnHead":false},"starL":{"picture":["...4...","...4...","4444444",".44444.",".44.44.",".4...4."],"comes":"grows","isBehind":false,"isOnHead":false},"starR":{"picture":["...4...","...4...","4444444",".44444.",".44.44.",".4...4."],"comes":"grows","isBehind":false,"isOnHead":false},"feather":{"picture":["..11",".111","111.","11.."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"crumb":[30,0,0],"pigeon":[40,0,0]},"eyes":[3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"pigeon":[37,0,2]},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"arms":[3,3],"lean":-2},{"takes":4,"pace":"smooth","jump":0,"move":{"cloud":[2,0,0],"pigeon":[31,5,0],"crumb":[27,22,4]},"eyes":[0,0],"arms":[5,5],"lean":1,"walk":4},{"takes":4,"pace":"smooth","jump":0,"move":{"cloud":[3,0,0],"pigeon":[30,10,0],"crumb":[27,25,0],"starL":[-6,20,0]},"look":"shut","arms":[9,2],"lean":-1},{"takes":4,"pace":"smooth","jump":5,"move":{"cloud":[1,0,0],"pigeon":[31,5,0],"crumb":[29,21,0],"feather":[37,23,0]},"arms":[2,9],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"cloud":[3,0,0],"pigeon":[30,10,0],"crumb":[27,26,0],"starL":"away","starR":[42,14,0],"feather":[33,29,0]},"arms":[9,2],"lean":-1},{"takes":4,"pace":"smooth","jump":5,"move":{"cloud":[1,0,0],"pigeon":[31,5,0],"crumb":[29,21,0],"feather":[27,31,0]},"arms":[2,9],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"cloud":[2,0,0],"pigeon":[31,9,0],"crumb":[28,14,0],"starR":"away","feather":[21,29,0]},"arms":[4,4],"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{"cloud":"away","pigeon":[38,0,0],"crumb":[35,5,0],"feather":[15,25,0]},"arms":[0,0],"walk":0},{"takes":6,"pace":"smooth","jump":0,"move":{"feather":[10,20,0]},"look":"open","eyes":[0,-2]},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"pigeon":"away","crumb":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":3,"pace":"smooth","jump":0,"move":{"feather":"away"},"look":"open"}]}' },
    "levitating": { word: "Levitating", name: "Floats, and checks below", when: "waiting", lasts: 106, still: 59.9, text: '{"name":"Floats, and checks below","when":"waiting","colors":{},"things":{"shadow":{"picture":["..yyyyyyyyyyyyyyyyyyyy..","yyyyyyyyyyyyyyyyyyyyyyyy"],"comes":"grows","isBehind":true,"isOnHead":false},"bug":{"picture":["..LLL...LLLL",".LLLLLLLLLkL","LL.LLL.LLLLL"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"shut","eyes":[0,0],"arms":[3,3]},{"takes":6,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":10,"pace":"smooth","jump":0,"move":{"shadow":[0,0,0]},"arms":[6,6],"feet":[3,3,3,3],"dip":-3},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[2,2,2,2],"dip":-2},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[3,3,3,3],"dip":-3},{"takes":3,"pace":"smooth","jump":0,"move":{},"look":"open"},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"bug":[-20,0,0]},"eyes":[-3,3],"lean":-2},{"takes":14,"pace":"even","jump":0,"move":{"bug":[6,0,0]},"eyes":[0,3],"lean":0},{"takes":14,"pace":"even","jump":0,"move":{"bug":[32,0,0]},"eyes":[3,3],"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{"bug":"away"},"eyes":[1,0],"lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"happy","feet":[2,2,2,2],"dip":-2},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[3,3,3,3],"dip":-3},{"takes":4,"pace":"faster","jump":0,"move":{"shadow":"away"},"arms":[0,0],"feet":[0,0,0,0],"dip":2},{"takes":7,"pace":"smooth","jump":0,"move":{},"dip":0}]}' },
    "lollygagging": { word: "Lollygagging", name: "Loafs with a lollipop", when: "waiting", lasts: 100, still: 49.9, text: '{"name":"Loafs with a lollipop","when":"waiting","colors":{},"things":{"lamp":{"picture":["....KKK....","..KKKKKKK..","KKKKKKKKKKK",".KYYYYYYYK.",".KYYYYYYYK.",".KYYYYYYYK.",".KYYYYYYYK.","..KYYYYYK..","..KYYYYYK..","..KKKKKKK..","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","....KKK....","..KKKKKKK..","..KKKKKKK.."],"comes":"below","isBehind":true,"isOnHead":false},"lolly":{"picture":["...ccrr...","..ccccrr..",".crcccrrr.","rrrrrccrrc","rrrcccrrcc","rrccrrrccc","rccrrccccc",".cccrrrcr.","..ccrrrr..","...ccrr...","....tt....","....tt....","....tt....","....tt....","....tt....","....tt....","....tt...."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"lamp":[26,0,0]},"eyes":[3,-2]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"feet":[0,2,0,2],"lean":1,"walk":3},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,3],"feet":[0,0,0,0],"lean":3},{"takes":6,"pace":"smooth","jump":0,"move":{"lolly":[-2,7,0]},"eyes":[0,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"lolly":[-2,10,0]},"eyes":[0,0],"arms":[3,3]},{"takes":7,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":5,"pace":"smooth","jump":0,"move":{"lolly":[-2,7,0]},"look":"open","eyes":[1,-2],"arms":[0,3]},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,2]},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,2]},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0]},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"lolly":[-2,10,0]},"eyes":[0,0],"arms":[3,3]},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":5,"pace":"smooth","jump":0,"move":{"lolly":[-2,7,0]},"look":"open","arms":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"lolly":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[1,-1],"arms":[0,0],"lean":0,"walk":0},{"takes":6,"pace":"smooth","jump":0,"move":{"lamp":"away"},"eyes":[0,0]}]}' },
    "manifesting": { word: "Manifesting", name: "Wishes a gift into being", when: "waiting", lasts: 101, still: 54.9, text: '{"name":"Wishes a gift into being","when":"waiting","colors":{"1":"#9a94b8"},"things":{"ghost":{"picture":[".111....111.",".1111..1111.","...111111...","111111111111","111111111111","111111111111","111111111111","111111111111","111111111111","111111111111","111111111111"],"comes":"grows","isBehind":false,"isOnHead":true},"gift":{"picture":[".ooo....ooo.",".oooo..oooo.","...oooooo...","vvvvvoovvvvv","vvvvvoovvvvv","VVVVVooVVVVV","vvvvvoovvvvv","vvvvvoovvvvv","vvvvvoovvvvv","vvvvvoovvvvv","vvvvvoovvvvv"],"comes":"grows","isBehind":false,"isOnHead":true},"sparkL":{"picture":["..oo..","..oo..","oooooo","oooooo","..oo..","..oo.."],"comes":"grows","isBehind":false,"isOnHead":false},"sparkR":{"picture":["..oo..","..oo..","oooooo","oooooo","..oo..","..oo.."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,-2]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"shut","arms":[7,7]},{"takes":6,"pace":"smooth","jump":0,"move":{"sparkL":[-13,19,0]},"lean":-2,"mouth":1},{"takes":6,"pace":"smooth","jump":0,"move":{"sparkR":[31,19,0],"sparkL":"away"},"lean":2},{"takes":7,"pace":"smooth","jump":0,"move":{"ghost":[6,0,0],"sparkR":"away"},"lean":-2},{"takes":7,"pace":"smooth","jump":0,"move":{},"lean":2},{"takes":14,"pace":"smooth","jump":0,"move":{"gift":[6,0,0]},"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{"ghost":"away"},"mouth":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"dip":0},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[8,8],"dip":-2},{"takes":5,"pace":"smooth","jump":0,"move":{},"dip":0}]}' },
    "meandering": { word: "Meandering", name: "Follows a loopy path", when: "waiting", lasts: 96, still: 39.9, text: '{"name":"Follows a loopy path","when":"waiting","colors":{},"things":{"one":{"picture":[".....qqq","qqq..qqq","qqq..qqq","qqq....."],"comes":"grows","isBehind":true,"isOnHead":false},"two":{"picture":[".....qqq",".....qqq",".....qqq","qqq.....","qqq.....","qqq....."],"comes":"grows","isBehind":true,"isOnHead":false},"up":{"picture":["...qqq","...qqq","...qqq","......","......","qqq...","qqq...","qqq..."],"comes":"grows","isBehind":true,"isOnHead":false},"over":{"picture":["qqq.....","qqq.....","qqq.....",".....qqq",".....qqq",".....qqq"],"comes":"grows","isBehind":true,"isOnHead":false},"down":{"picture":["..qqq","..qqq","..qqq",".....",".....",".....","qqq..","qqq..","qqq.."],"comes":"grows","isBehind":true,"isOnHead":false},"cross":{"picture":["qqq","qqq","qqq"],"comes":"grows","isBehind":true,"isOnHead":false},"out":{"picture":["qqq..........","qqq..........","qqq..qqq.....",".....qqq..qqq",".....qqq..qqq","..........qqq"],"comes":"grows","isBehind":true,"isOnHead":false}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-2,0],"feet":[2,0,2,0],"lean":-2,"walk":-4},{"takes":4,"pace":"smooth","jump":0,"move":{},"feet":[0,2,0,2],"lean":2,"walk":-8},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,2],"feet":[0,0,0,0],"lean":0,"walk":-12},{"takes":4,"pace":"smooth","jump":0,"move":{"one":[16,0,0]},"eyes":[3,3]},{"takes":4,"pace":"smooth","jump":0,"move":{"two":[26,3,0]},"eyes":[3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{"up":[36,9,0]},"eyes":[3,-1]},{"takes":4,"pace":"smooth","jump":0,"move":{"over":[32,20,0]},"eyes":[3,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"down":[25,14,0]},"eyes":[1,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"cross":[27,9,0]},"eyes":[1,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"out":[36,0,0]},"eyes":[3,2]},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"one":"away"},"eyes":[3,1],"feet":[2,0,2,0],"lean":2,"walk":-6},{"takes":5,"pace":"smooth","jump":0,"move":{"two":"away"},"eyes":[3,0],"feet":[0,2,0,2],"lean":-2,"walk":0},{"takes":5,"pace":"smooth","jump":4,"move":{"up":"away"},"eyes":[3,-2],"feet":[2,0,2,0],"lean":2,"walk":4},{"takes":6,"pace":"smooth","jump":8,"move":{"over":"away"},"eyes":[0,-3],"feet":[2,2,2,2],"lean":-2,"walk":5},{"takes":5,"pace":"smooth","jump":4,"move":{"down":"away","cross":"away"},"eyes":[1,1],"feet":[0,2,0,2],"lean":0,"walk":6},{"takes":5,"pace":"smooth","jump":0,"move":{"out":"away"},"eyes":[3,1],"feet":[2,0,2,0],"lean":2,"walk":12},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"feet":[0,0,0,0],"lean":0},{"takes":7,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[-2,0],"feet":[2,0,2,0],"lean":-2,"walk":8},{"takes":4,"pace":"smooth","jump":0,"move":{},"feet":[0,2,0,2],"lean":2,"walk":4},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"feet":[0,0,0,0],"lean":0,"walk":0}]}' },
    "metamorphosing": { word: "Metamorphosing", name: "Comes out with wings", when: "waiting", lasts: 98, still: 52, text: '{"name":"Comes out with wings","when":"waiting","colors":{"1":"#a9cf6b","2":"#6b9a3e","3":"#8a6242","4":"#4f9d45","s":"#8a5fd0","S":"#4fa3e0"},"things":{"wingL":{"picture":["..ssssss........","ssssssssss......","ssssssssssss....","sssoooossssss...","sssoooosssssss..","sssoooossssssss.","ssssssssssssssss",".sssssssssssssss","..ssssssssssssss","...sssssssssssss","..SSSSSSSSSSSSSS",".SSSSSSSSSSSSSSS",".SSSooSSSSSSSSS.",".SSSooSSSSSSSS..",".SSSSSSSSSSSS...","..SSSSSSSSSS....","...SSSSSSS......","....SSS........."],"comes":"below","isBehind":true,"isOnHead":false},"wingR":{"picture":["........ssssss..","......ssssssssss","....ssssssssssss","...ssssssoooosss","..sssssssoooosss",".ssssssssoooosss","ssssssssssssssss","sssssssssssssss.","ssssssssssssss..","sssssssssssss...","SSSSSSSSSSSSSS..","SSSSSSSSSSSSSSS.",".SSSSSSSSSooSSS.","..SSSSSSSSooSSS.","...SSSSSSSSSSSS.","....SSSSSSSSSS..","......SSSSSSS...",".........SSS...."],"comes":"below","isBehind":true,"isOnHead":false},"halfL":{"picture":["...............3","...............3",".............111",".............111",".............111","..........111111","..........111111","..........111111",".......111111111",".......111111111",".......111111111","....222222111111","....222222222222","....111111222222","....111111111111","..11111111111111","..11111111111111","..11111111111111","..11222222222222","111122..........","111122..........","111122..........","111122..........","111122..........","111122..........","1111222222222222","1111111111111111","1111111111111111","2222111111111111","2222222222111111","..11222222222222","..11111111222222","..11111111111111","..11111111111111","....111111111111","....111111111111"],"comes":"above","isBehind":false,"isOnHead":false},"halfR":{"picture":["3...............","3...............","111.............","111.............","111.............","111111..........","111111..........","111111..........","111111111.......","111111111.......","111111111.......","111111222222....","222222222222....","222222111111....","111111111111....","11111111111111..","11111111111111..","11111111111111..","22222222222211..","..........221111","..........221111","..........221111","..........221111","..........221111","..........221111","2222222222221111","1111111111111111","1111111111111111","1111111111112222","1111112222222222","22222222222211..","22222211111111..","11111111111111..","11111111111111..","111111111111....","111111111111...."],"comes":"above","isBehind":false,"isOnHead":false},"twig":{"picture":["....................................","........................44444.......","333333333333333333333333333333333333","333333333333333333333333333333333333","....................................","...................................."],"comes":"above","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"twig":[-6,34,0]},"eyes":[0,-3]},{"takes":10,"pace":"smooth","jump":0,"move":{"halfL":[-4,0,0],"halfR":[12,0,0]},"eyes":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{"wingL":[0,4,0],"wingR":[8,4,0]},"look":"shut"},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":2,"pace":"smooth","jump":0,"move":{"halfL":[-5,0,0],"halfR":[11,0,0]},"look":"open","lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{"halfL":[-3,0,0],"halfR":[13,0,0]},"lean":1},{"takes":2,"pace":"smooth","jump":0,"move":{"halfL":[-5,0,0],"halfR":[11,0,0]},"look":"open","lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{"halfL":[-3,0,0],"halfR":[13,0,0]},"lean":1},{"takes":2,"pace":"smooth","jump":0,"move":{"halfL":[-4,0,0],"halfR":[12,0,0]},"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"halfL":[-18,0,0],"halfR":[26,0,0]}},{"takes":7,"pace":"smooth","jump":0,"move":{"halfL":"away","halfR":"away","twig":"away","wingL":[-15,7,0],"wingR":[23,7,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"wingL":[-9,6,0],"wingR":[17,6,0]},"eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"wingL":[-15,9,0],"wingR":[23,9,0]},"look":"happy","arms":[3,3],"feet":[3,3,3,3],"dip":-3},{"takes":4,"pace":"smooth","jump":0,"move":{"wingL":[-9,7,0],"wingR":[17,7,0]},"feet":[1,1,1,1],"dip":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"wingL":[-15,9,0],"wingR":[23,9,0]},"feet":[3,3,3,3],"dip":-3},{"takes":5,"pace":"smooth","jump":0,"move":{"wingL":[-15,6,0],"wingR":[23,6,0]},"arms":[0,0],"feet":[0,0,0,0],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{}}]}' },
    "moseying": { word: "Moseying", name: "Ambles by in a cowboy hat", when: "waiting", lasts: 104, still: 27.9, text: '{"name":"Ambles by in a cowboy hat","when":"waiting","colors":{},"things":{"cactus":{"picture":["......ggg......",".....ggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg..ggg","ggg..ggGgg..ggg","ggg..ggGgg..ggg","ggg..ggGgg..ggg","ggg..ggGggggggg","ggg..ggGggggggg","ggggggggggggg..","gggggggggg.....",".ggggggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg.....",".....ggGgg....."],"comes":"below","isBehind":true,"isOnHead":false},"hat":{"picture":["..........TTTT....TTTT..........",".........TTTTTTTTTTTTTT.........",".........TTTTTTTTTTTTTT.........",".........TTTTTTTTTTTTTT.........",".........TTTTTTTTTTTTTT.........","TT.......TTTTTTTTTTTTTT.......TT","TTT......oooooooooooooo......TTT",".TTTT....oooooooooooooo....TTTT.","..TTTTTTTTTTTTTTTTTTTTTTTTTTTT..","....TTTTTTTTTTTTTTTTTTTTTTTT...."],"comes":"above","isBehind":false,"isOnHead":true}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"hat":[-4,0,0]},"eyes":[0,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"dip":1},{"takes":5,"pace":"smooth","jump":0,"move":{"cactus":[35,0,0]},"dip":0},{"takes":6,"pace":"even","jump":0,"move":{"cactus":[28,0,0]},"feet":[2,0,2,0],"lean":2},{"takes":6,"pace":"even","jump":0,"move":{"cactus":[22,0,0]},"feet":[0,2,0,2],"lean":-2},{"takes":6,"pace":"even","jump":0,"move":{"cactus":[15,0,0]},"feet":[2,0,2,0],"lean":2},{"takes":6,"pace":"even","jump":0,"move":{"cactus":[9,0,0]},"feet":[0,2,0,2],"lean":-2},{"takes":6,"pace":"even","jump":0,"move":{"cactus":[2,0,0]},"feet":[2,0,2,0],"lean":2},{"takes":6,"pace":"even","jump":0,"move":{"cactus":[-4,0,0]},"eyes":[-2,0],"feet":[0,2,0,2],"lean":-2},{"takes":6,"pace":"even","jump":0,"move":{"cactus":[-11,0,0]},"feet":[2,0,2,0],"lean":2},{"takes":6,"pace":"even","jump":0,"move":{"cactus":[-17,0,0]},"eyes":[1,0],"feet":[0,2,0,2],"lean":-2},{"takes":6,"pace":"even","jump":0,"move":{"cactus":[-24,0,0]},"feet":[2,0,2,0],"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{"cactus":"away"},"eyes":[0,0],"feet":[0,0,0,0],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[0,9]},{"takes":9,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"hat":"away"}}]}' },
    "mulling": { word: "Mulling", name: "Stirs up a thought", when: "waiting", lasts: 98, still: 42.9, text: '{"name":"Stirs up a thought","when":"waiting","colors":{"1":"#cfe5f8","2":"#6f9fd0","3":"#1f9e8f","4":"#2f6fc0","5":"#6b3f22","8":"#8aa3c4","9":"#a06ad8"},"things":{"puffs":{"picture":["....222.","...21112","...21112","....222.",".22.....","222....."],"comes":"grows","isBehind":false,"isOnHead":false},"bubble":{"picture":["........222222222222........",".....222111111111111222.....","...2211111111111111111122...","..211111111111111111111112..",".21111111111111111111111112.",".21111111111111111111111112.","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112","2111111111111111111111111112",".21111111111111111111111112.",".21111111111111111111111112.","..211111111111111111111112..","...2211111111111111111122...",".....222111111111111222.....","........222222222222........"],"comes":"grows","isBehind":false,"isOnHead":false},"spoon":{"picture":["999...........","9999..........",".9999.........","..9999........","...999........","....999.......",".....999......","......999.....",".......99999..",".......999999.",".......9999999","........999999",".........9999."],"comes":"below","isBehind":false,"isOnHead":false},"mug":{"picture":["3555555555553....","3333333333333....","33333333333333333","33333333333333333","3333333333333..33","3333333333333..33","3333333333333..33","33333333333333333","3333333333333333.","3333333333333....",".33333333333....."],"comes":"below","isBehind":false,"isOnHead":false},"steam":{"picture":[".88....88....88",".88....88....88","88....88....88.","88....88....88.",".88....88....88",".88....88....88"],"comes":"grows","isBehind":false,"isOnHead":false},"one":{"picture":[".444.","44444","44444","44444",".444."],"comes":"grows","isBehind":false,"isOnHead":false},"two":{"picture":[".444.","44444","44444","44444",".444."],"comes":"grows","isBehind":false,"isOnHead":false},"three":{"picture":[".444.","44444","44444","44444",".444."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"mug":[30,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"spoon":[25,12,0]},"eyes":[3,0],"arms":[0,9]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"spoon":[26,6,0]},"eyes":[3,1],"arms":[0,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"spoon":[29,5,0]},"eyes":[3,0],"arms":[0,4],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"spoon":[26,6,0],"steam":[31,12,0]},"arms":[0,5],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{"spoon":[29,5,0],"steam":[31,13,0]},"arms":[0,4],"lean":3},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[26,6,0],"steam":[30,21,0],"puffs":[14,21,0]},"eyes":[3,-1],"arms":[0,5],"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{"steam":[29,33,0],"bubble":[22,27,0]},"eyes":[3,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"steam":"away","one":[28,34,0],"two":[34,34,0],"three":[40,34,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":2.5,"pace":"smooth","jump":0,"move":{"one":[28,37,0]}},{"takes":2.5,"pace":"smooth","jump":0,"move":{"one":[28,34,0],"two":[34,37,0]}},{"takes":2.5,"pace":"smooth","jump":0,"move":{"two":[34,34,0],"three":[40,37,0]}},{"takes":2.5,"pace":"smooth","jump":0,"move":{"three":[40,34,0]}},{"takes":2.5,"pace":"smooth","jump":0,"move":{"one":[28,37,0]}},{"takes":2.5,"pace":"smooth","jump":0,"move":{"one":[28,34,0],"two":[34,37,0]}},{"takes":2.5,"pace":"smooth","jump":0,"move":{"two":[34,34,0],"three":[40,37,0]}},{"takes":2.5,"pace":"smooth","jump":0,"move":{"three":[40,34,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{"one":"away","two":"away","three":"away","spoon":"away"},"look":"open","arms":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"bubble":"away","mug":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"puffs":"away"}}]}' },
    "mustering": { word: "Mustering", name: "Whistles thoughts into line", when: "waiting", lasts: 86, still: 34.9, text: '{"name":"Whistles thoughts into line","when":"waiting","colors":{"1":"#cfe5f8","2":"#6f9fd0","3":"#2f6fc0","4":"#e39a1c","5":"#8a45b5","6":"#3f86d6","7":"#15305e","8":"#f0b429"},"things":{"puffs":{"picture":["....222.","...21112","...21112","....222.",".22.....","222....."],"comes":"grows","isBehind":false,"isOnHead":false},"bubble":{"picture":["........2222222.....2222222.........","......22111111122.221111111222......",".....21111111111121111111111112.....","....2111111111111111111111111112....","....21111111111111111111111111112...","..22111111111111111111111111111112..",".2111111111111111111111111111111112.","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112","211111111111111111111111111111111112",".2111111111111111111111111111111112.",".2111111111111111111111111111111112.","..21111111111111111111111111111112..","...211111111111111111111111111112...","....2211111111111111111111111122....","......222111111222211111111222......",".........222222....22222222........."],"comes":"grows","isBehind":false,"isOnHead":false},"one":{"picture":[".3333.","333333","333333","333333","333333",".3333."],"comes":"grows","isBehind":false,"isOnHead":false},"two":{"picture":[".4444.","444444","444444","444444","444444",".4444."],"comes":"grows","isBehind":false,"isOnHead":false},"three":{"picture":[".5555.","555555","555555","555555","555555",".5555."],"comes":"grows","isBehind":false,"isOnHead":false},"whistle":{"picture":["666666666...66666666...","666666666...666666666..","66666666666666666666888","666666666666666666668.8","66666666666666666666888","........6666666666666..","........6666677776666..","........6666677776666..","........6666677776666..",".........66666666666...","..........666666666...."],"comes":"below","isBehind":false,"isOnHead":false},"toot":{"picture":["88...88...88","88...88...88",".88..88..88.",".88..88..88."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{"puffs":[16,21,0]},"eyes":[1,-2]},{"takes":5,"pace":"smooth","jump":0,"move":{"bubble":[6,27,0]},"eyes":[2,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"one":[21,37,0],"two":[30,30,0],"three":[11,31,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"one":[24,36,0],"two":[32,33,0],"three":[10,34,0]},"eyes":[3,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{"one":[20,38,0],"two":[29,31,0],"three":[12,31,0]},"eyes":[1,-3]},{"takes":6,"pace":"smooth","jump":0,"move":{"whistle":[18,2,0]},"eyes":[2,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"whistle":[18,3,0]},"eyes":[2,-2],"arms":[2,1],"dip":-1},{"takes":2,"pace":"smooth","jump":0,"move":{"whistle":[18,1,0],"toot":[26,14,0]},"arms":[0,0],"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{"one":[21,34,0],"three":[13,34,0]},"eyes":[2,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{"toot":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{"whistle":[18,3,0]},"arms":[2,1],"dip":-1},{"takes":2,"pace":"smooth","jump":0,"move":{"whistle":[18,1,0],"toot":[26,14,0]},"arms":[0,0],"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{"two":[29,34,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"whistle":[18,2,0],"toot":"away"},"dip":0},{"takes":3,"pace":"slower","jump":0,"move":{"one":[21,37,0],"three":[13,37,0],"two":[29,37,0]}},{"takes":2,"pace":"faster","jump":0,"move":{"one":[21,34,0],"three":[13,34,0],"two":[29,34,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"whistle":"away"},"eyes":[0,0]},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[0,8]},{"takes":4,"pace":"smooth","jump":0,"move":{"one":"away","two":"away","three":"away"},"look":"open","arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"bubble":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"puffs":"away"}}]}' },
    "nesting": { word: "Nesting", name: "Gets a nest on his head", when: "waiting", lasts: 102, still: 62.9, text: '{"name":"Gets a nest on his head","when":"waiting","colors":{"1":"#cf9a5a","2":"#3f97d6","3":"#f5b335","4":"#bfe2f5","5":"#17202a","s":"#a9713c","S":"#7d4f28"},"things":{"bird":{"picture":["....2222....","...222222...","...22255233.","22.222552333","222222222...","2222224444..",".222244444..","..22444444..","...444444...","....4444...."],"comes":"above","isBehind":false,"isOnHead":true},"twigA":{"picture":["SS..SSSSSSSSSSSS","SSSSSSSSSSSS..SS"],"comes":"above","isBehind":false,"isOnHead":true},"twigB":{"picture":["11..............11","..1111111111111111","1111111111111111.."],"comes":"above","isBehind":false,"isOnHead":true},"twigC":{"picture":["ss................ss","ssssssssssssssssss..","..ssssssssssssssssss"],"comes":"above","isBehind":false,"isOnHead":true}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":6,"pace":"faster","jump":0,"move":{"twigA":[4,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{},"look":"shut","eyes":[0,0],"dip":1},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,-3],"dip":0},{"takes":6,"pace":"faster","jump":0,"move":{"twigB":[3,2,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{},"look":"shut","eyes":[0,0],"dip":1},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,-3],"dip":0},{"takes":6,"pace":"faster","jump":0,"move":{"twigC":[2,4,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{},"look":"shut","eyes":[0,0],"dip":1},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[1,-3],"dip":0},{"takes":6,"pace":"slower","jump":0,"move":{"bird":[6,11,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{"bird":[6,4,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":3,"pace":"smooth","jump":0,"move":{"bird":[6,6,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"bird":[6,4,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"bird":[6,6,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"bird":[6,4,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":7,"pace":"smooth","jump":0,"move":{"bird":"away","twigA":"away","twigB":"away","twigC":"away"},"look":"open","eyes":[0,-3]}]}' },
    "newspapering": { word: "Newspapering", name: "Reads a very big newspaper", when: "waiting", lasts: 101, still: 6.5, text: '{"name":"Reads a very big newspaper","when":"waiting","colors":{},"things":{"left":{"picture":["yyyyyyyyyyyyyyyyyyyy","yppppppppppppppppppy","ypKKKKKKKKKKKKKKKKpy","ypKKKKKKKKKKKKKKKKpy","yppppppppppppppppppy","ypyyyyyyyppyyyyyyypy","ypyyyyyyyppyyyyyyypy","yppppppppppppppppppy","ypyyyyyyyppyyyyyyypy","ypyyyyyyyppyyyyyyypy","yppppppppppppppppppy","yyyyyyyyyyyyyyyyyyyy"],"comes":"below","isBehind":false,"isOnHead":false},"right":{"picture":["yyyyyyyyyyyyyyyyyyyy","yppppppppppppppppppy","ypuuuuuuuuppyyyyyypy","ypuuuuuuuuppyyyyyypy","ypuuuuuuuupppppppppy","ypuuuuuuuuppyyyyyypy","ypuuuuuuuuppyyyyyypy","yppppppppppppppppppy","ypyyyyyyyyyyyyyyyypy","ypyyyyyyyyyyyyyyyypy","yppppppppppppppppppy","yyyyyyyyyyyyyyyyyyyy"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"left":[2,0,0],"right":[2,0,0]},"eyes":[0,1]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":8,"pace":"smooth","jump":0,"move":{"left":[-8,0,0],"right":[12,0,0]},"arms":[3,3]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":10,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,1]},{"takes":10,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"left":[-8,5,0],"right":[12,5,0]},"arms":[7,7]},{"takes":8,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"left":[-8,0,0],"right":[12,0,0]},"arms":[3,3]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":6,"pace":"smooth","jump":0,"move":{"left":[2,0,0],"right":[2,0,0]},"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"left":"away","right":"away"},"look":"open"}]}' },
    "nucleating": { word: "Nucleating", name: "Watches soda start to fizz", when: "waiting", lasts: 96, still: 59.9, text: '{"name":"Watches soda start to fizz","when":"waiting","colors":{},"things":{"glass":{"picture":[".........LLLLL..",".........LLLLL..",".........LL.....",".........LL.....",".........LL.....","ff.......LL...ff","ff.......LL...ff","ff.......LL...ff","ff.......LL...ff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffvvvvvvvvvvvvff","ffffffffffffffff","ffffffffffffffff"],"comes":"below","isBehind":false,"isOnHead":false},"one":{"picture":[".ww.","wwww","wwww",".ww."],"comes":"grows","isBehind":false,"isOnHead":false},"s1":{"picture":["www","www","www"],"comes":"grows","isBehind":false,"isOnHead":false},"s2":{"picture":["ww","ww"],"comes":"grows","isBehind":false,"isOnHead":false},"s3":{"picture":["ww","ww"],"comes":"grows","isBehind":false,"isOnHead":false},"s4":{"picture":["www","www","www"],"comes":"grows","isBehind":false,"isOnHead":false},"s5":{"picture":["ww","ww"],"comes":"grows","isBehind":false,"isOnHead":false},"s6":{"picture":["www","www","www"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":9,"pace":"smooth","jump":0,"move":{"glass":[32,0,0]},"eyes":[3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,2],"lean":2},{"takes":7,"pace":"smooth","jump":0,"move":{"one":[38,2,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,3]},{"takes":10,"pace":"smooth","jump":0,"move":{"one":[38,12,0]},"eyes":[3,-1]},{"takes":3,"pace":"smooth","jump":0,"move":{"one":"away"}},{"takes":5,"pace":"even","jump":0,"move":{"s1":[35,2,0],"s2":[42,2,0]},"eyes":[3,2]},{"takes":5,"pace":"even","jump":0,"move":{"s1":[35,13,0],"s2":[42,14,0],"s3":[39,2,0],"s4":[42,2,0]},"lean":0},{"takes":5,"pace":"even","jump":0,"move":{"s1":"away","s2":"away","s3":[39,14,0],"s4":[42,13,0],"s5":[35,2,0],"s6":[38,2,0]},"eyes":[3,-1]},{"takes":5,"pace":"even","jump":0,"move":{"s1":[35,2,0],"s2":[42,2,0],"s3":"away","s4":"away","s5":[35,14,0],"s6":[38,13,0]},"eyes":[3,1]},{"takes":5,"pace":"even","jump":0,"move":{"s1":[35,13,0],"s2":[42,14,0],"s3":[39,2,0],"s4":[42,2,0],"s5":"away","s6":"away"},"eyes":[3,-1]},{"takes":5,"pace":"even","jump":0,"move":{"s1":"away","s2":"away","s3":[39,14,0],"s4":[42,13,0],"s5":[35,2,0],"s6":[38,2,0]},"eyes":[3,1]},{"takes":5,"pace":"even","jump":0,"move":{"s1":[35,2,0],"s2":[42,2,0],"s3":"away","s4":"away","s5":[35,14,0],"s6":[38,13,0]},"eyes":[1,0]},{"takes":5,"pace":"even","jump":0,"move":{"s1":[35,13,0],"s2":[42,14,0],"s3":[39,2,0],"s4":[42,2,0],"s5":"away","s6":"away"},"look":"happy"},{"takes":5,"pace":"even","jump":0,"move":{"s1":"away","s2":"away","s3":[39,14,0],"s4":[42,13,0]}},{"takes":5,"pace":"even","jump":0,"move":{"s3":"away","s4":"away"}}]}' },
    "onioning": { word: "Onioning", name: "Peels an onion", when: "waiting", lasts: 80, still: 16.9, text: '{"name":"Peels an onion","when":"waiting","colors":{"1":"#ecc4de","2":"#cf86b6","s":"#a2457f","S":"#7d2f61"},"things":{"core":{"picture":["..GG..","..GG..",".1111.","111111","111111",".1111."],"comes":"grows","isBehind":false,"isOnHead":false},"midL":{"picture":["....1","..111",".1121","11211","11211","11211",".1121","..111"],"comes":"grows","isBehind":false,"isOnHead":false},"midR":{"picture":["1....","111..","1211.","11211","11211","11211","1211.","111.."],"comes":"grows","isBehind":false,"isOnHead":false},"skinL":{"picture":["....G.","....GG",".....G","....ss","..ssss",".sssSs","sssSss","sssSss","sssSss",".sssSs","..ssss","....hh"],"comes":"below","isBehind":false,"isOnHead":false},"skinR":{"picture":[".G....","GG....","G.....","ss....","ssss..","sSsss.","ssSsss","ssSsss","ssSsss","sSsss.","ssss..","hh...."],"comes":"below","isBehind":false,"isOnHead":false},"tearL":{"picture":[".ff.",".ff.","ffff","ffff"],"comes":"grows","isBehind":false,"isOnHead":false},"tearR":{"picture":[".ff.",".ff.","ffff","ffff"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"skinL":[34,0,0],"skinR":[40,0,0]},"eyes":[3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{"midL":[35,1,0],"midR":[40,1,0]},"arms":[0,1],"lean":2,"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{"skinL":[31,0,0],"skinR":[43,0,0]},"arms":[0,5],"lean":0,"dip":0},{"takes":5,"pace":"faster","jump":0,"move":{"skinL":"away","skinR":"away"},"eyes":[1,1],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"tearL":[5,8,0]},"look":"shut","eyes":[1,0]},{"takes":5,"pace":"faster","jump":0,"move":{"tearL":[5,0,0],"core":[37,1,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"tearL":"away"},"look":"open","eyes":[3,2],"arms":[0,1],"lean":2,"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{"midL":[32,1,0],"midR":[43,1,0]},"arms":[0,5],"lean":0,"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"midL":"away","midR":"away"},"eyes":[1,1],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"tearR":[19,8,0]},"look":"shut","eyes":[1,0]},{"takes":5,"pace":"faster","jump":0,"move":{"tearR":[19,0,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"tearR":"away"},"look":"open","eyes":[3,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"core":[25,18,0]},"eyes":[3,-1],"arms":[0,6]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "osmosing": { word: "Osmosing", name: "Lets a book soak in", when: "waiting", lasts: 109, still: 23.9, text: '{"name":"Lets a book soak in","when":"waiting","colors":{"1":"#2f6fe0","2":"#1f4fae","3":"#d3dae6"},"things":{"book":{"picture":["1111111111111111","1111111111111111","2233333333333333","2233333333333333","2233333333333333","1111111111111111","1111111111111111"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"book":[28,0,0]},"eyes":[3,3]},{"takes":6,"pace":"smooth","jump":0,"move":{"book":[25,13,0]},"eyes":[3,0],"arms":[0,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"book":[24,20,0]},"eyes":[3,-3],"arms":[0,9]},{"takes":6,"pace":"smooth","jump":0,"move":{"book":[4,20,0]},"eyes":[0,-3],"arms":[0,5]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"shut"},{"takes":16,"pace":"even","jump":0,"move":{"book":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[-3,0]},{"takes":6,"pace":"even","jump":0,"move":{},"eyes":[3,0]},{"takes":2,"pace":"smooth","jump":0,"move":{},"eyes":[-3,1]},{"takes":6,"pace":"even","jump":0,"move":{},"eyes":[3,1]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]}]}' },
    "perambulating": { word: "Perambulating", name: "Pushes a pram", when: "waiting", lasts: 87, still: 16.9, text: '{"name":"Pushes a pram","when":"waiting","colors":{},"things":{"baby":{"picture":["..................","..................",".....YYYYYY.......","...YYYYYYYYY......","...YYYYYYYYY......","...xxxxxxxxx......","...xiixxxiix......","...xxxxxxxxx......","...xxxxxxxxx......","...xxxxxxxxx......","..................","..................","..................","..................","..................","..................","..................",".................."],"comes":"below","isBehind":false,"isOnHead":false},"pram":{"picture":["..........uuuuuu..","........uuuuuuuuu.",".........uuuuuuuuu","..........uuuuuuuu","...........uuuuuuu","............uuuuuu","yy..........uuuuuu","yyy.........uuuuuu","..yyffffffffffffff","...uuuuuuuuuuuuuuu","...uuuuuuuuuuuuuuu","....uuuuuuuuuuuuu.",".....uuuuuuuuuuu..","....yyy......yyy..","...yyyyy....yyyyy.","...yyoyy....yyoyy.","...yyyyy....yyyyy.","....yyy......yyy.."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-2,0],"feet":[2,0,2,0],"walk":-6},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":-12},{"takes":7,"pace":"smooth","jump":0,"move":{"baby":[15,0,0],"pram":[15,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"baby":[15,1,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{"baby":[15,0,0]}},{"takes":6,"pace":"even","jump":0,"move":{"baby":[19,1,0],"pram":[19,0,0]},"eyes":[3,0],"feet":[2,0,2,0],"lean":1,"walk":-8},{"takes":6,"pace":"even","jump":0,"move":{"baby":[23,0,0],"pram":[23,0,0]},"feet":[0,2,0,2],"walk":-4},{"takes":6,"pace":"even","jump":0,"move":{"baby":[27,1,0],"pram":[27,0,0]},"feet":[2,0,2,0],"walk":0},{"takes":6,"pace":"even","jump":0,"move":{"baby":[31,0,0],"pram":[31,0,0]},"feet":[0,0,0,0],"lean":0,"walk":4},{"takes":6,"pace":"smooth","jump":0,"move":{"baby":[31,1,0]},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"baby":[31,0,0]},"eyes":[1,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"baby":[31,1,0]},"look":"happy","eyes":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"baby":[31,0,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{"baby":"away","pram":"away"},"look":"open"},{"takes":5,"pace":"smooth","jump":0,"move":{},"walk":0}]}' },
    "perusing": { word: "Perusing", name: "Reads a very long scroll", when: "waiting", lasts: 95, still: 21.9, text: '{"name":"Reads a very long scroll","when":"waiting","colors":{"s":"#e3c27a","S":"#c79a4b"},"things":{"partC":{"picture":["ssssssssssssss","ssTTTTTTTTTTss","ssTTTTTTTTTTss","ssssssssssssss"],"comes":"below","isBehind":false,"isOnHead":false},"partB":{"picture":["ssssssssssssss","ssTTTTTTTTTTss","ssTTTTTTTTTTss","ssssssssssssss"],"comes":"below","isBehind":false,"isOnHead":false},"partA":{"picture":["ssssssssssssss","ssTTTTTTTTTTss","ssTTTTTTTTTTss","ssssssssssssss"],"comes":"below","isBehind":false,"isOnHead":false},"rod":{"picture":["..SSSSSSSSSSSSSS..","TTSSSSSSSSSSSSSSTT","TTSSSSSSSSSSSSSSTT","..SSSSSSSSSSSSSS.."],"comes":"below","isBehind":false,"isOnHead":false},"roll":{"picture":["..SSSSSSSSSSSSSS..","TTSSSSSSSSSSSSSSTT","TTSSSSSSSSSSSSSSTT","..SSSSSSSSSSSSSS.."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"partA":[28,8,0],"partB":[28,8,0],"partC":[28,8,0],"rod":[26,8,0],"roll":[26,8,0]},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"partA":[28,16,0],"partB":[28,16,0],"partC":[28,16,0],"rod":[26,16,0],"roll":[26,16,0]},"eyes":[3,-1],"arms":[0,8]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":7,"pace":"faster","jump":0,"move":{"partA":[28,12,0],"partB":[28,8,0],"partC":[28,4,0],"roll":[26,0,0]},"eyes":[3,3]},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[1,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,-2]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,2]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":7,"pace":"smooth","jump":0,"move":{"partA":[28,16,0],"partB":[28,16,0],"partC":[28,16,0],"roll":[26,16,0]},"look":"open","eyes":[3,0]},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"partA":[28,8,0],"partB":[28,8,0],"partC":[28,8,0],"rod":[26,8,0],"roll":[26,8,0]},"eyes":[2,0],"arms":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"partA":"away","partB":"away","partC":"away","rod":"away","roll":"away"},"eyes":[0,0]}]}' },
    "philosophizing": { word: "Philosophizing", name: "Lectures a marble bust", when: "waiting", lasts: 96, still: 27.9, text: '{"name":"Lectures a marble bust","when":"waiting","colors":{"1":"#c3c8d4","2":"#858da0","3":"#596175"},"things":{"wreath":{"picture":["..GG...GG......GG...GG..",".GGGG.GGGG....GGGG.GGGG.","GGGgGGGgGG.oo.GGgGGGgGGG","gggggggggggooggggggggggg","GGgGGGgGGG.oo.GGGgGGGgGG",".GG..GG..G....G..GG..GG."],"comes":"above","isBehind":false,"isOnHead":false},"bust":{"picture":[".....222222.....","...2222222222...","..222222222222..","..221111111122..","..211111111112..","..213311113312..","..213311113312..","..211112211112..","..211112211112..","..222111111222..","..222222222222..","...2222222222...","....22222222....",".....222222.....",".....111111.....","...1111111111...",".11111111111111.","1111111111111111","1111111111111111","1111111111111111","....33333333....","....33333333....","..333333333333..","..333333333333.."],"comes":"below","isBehind":false,"isOnHead":false},"lids":{"picture":["11....11","33....33"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"bust":[34,0,0]},"eyes":[3,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"wreath":[0,16,0]},"eyes":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"shut","eyes":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[3,0],"arms":[0,9]},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,7],"mouth":4},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,9],"mouth":1},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,8],"mouth":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,9],"mouth":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,7],"mouth":4},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,9],"mouth":1},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,8],"mouth":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,9],"mouth":0},{"takes":3,"pace":"smooth","jump":0,"move":{"lids":[38,17,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,7],"mouth":4},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,9],"mouth":1},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"arms":[0,5],"mouth":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":6,"pace":"smooth","jump":0,"move":{"lids":"away","wreath":"away"},"look":"open"}]}' },
    "photosynthesizing": { word: "Photosynthesizing", name: "Grows a leaf in the sun", when: "waiting", lasts: 97, still: 53.9, text: '{"name":"Grows a leaf in the sun","when":"waiting","colors":{"1":"#fcc42e","2":"#f59a23","3":"#55b84c","4":"#358a3a"},"things":{"sun":{"picture":["......22......","......22......","..22......22..","..22.1111.22..","....111111....","...11111111...","22.11111111.22","22.11111111.22","...11111111...","....111111....","..22.1111.22..","..22......22..","......22......","......22......"],"comes":"above","isBehind":false,"isOnHead":false},"bud":{"picture":["33..","333.",".44.",".44."],"comes":"grows","isBehind":false,"isOnHead":true},"leaf":{"picture":["......3333.","....333333.","...33334433","...33443333","...44333333","..44333333.","..44.333...","..44.......","..44......."],"comes":"grows","isBehind":false,"isOnHead":true}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,-3]},{"takes":10,"pace":"slower","jump":0,"move":{"sun":[33,27,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{},"lean":1,"dip":-2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,-1]},{"takes":7,"pace":"smooth","jump":0,"move":{"sun":[33,28,0]},"look":"happy","eyes":[1,-1],"arms":[3,3]},{"takes":7,"pace":"smooth","jump":0,"move":{"sun":[33,27,0],"bud":[10,0,0]}},{"takes":7,"pace":"smooth","jump":0,"move":{"sun":[33,28,0]}},{"takes":8,"pace":"smooth","jump":0,"move":{"sun":[33,27,0],"leaf":[9,0,0]},"arms":[5,5],"dip":-3},{"takes":6,"pace":"smooth","jump":0,"move":{"sun":[33,28,0],"bud":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,-3],"arms":[0,0],"lean":0,"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":8,"pace":"smooth","jump":0,"move":{"sun":"away"}}]}' },
    "polishing": { word: "Polishing", name: "Buffs a gem to a sparkle", when: "waiting", lasts: 104, still: 21.9, text: '{"name":"Buffs a gem to a sparkle","when":"waiting","colors":{"1":"#3aa0ea","2":"#1f6fc0","3":"#8fd4fa","6":"#96928e","7":"#7d7a78","P":"#8a4fb8","Q":"#6d3a96","Z":"#f2c22e","z":"#c9951a","S":"#f5b81c"},"things":{"gem":{"picture":["...33333111...","..3333311111..",".333333111111.","11111111111111","11222111122211",".122211112221.","..1221111221..","...12111121...","....111111....",".....1111....."],"comes":"below","isBehind":false,"isOnHead":false},"dustL":{"picture":["..............","...6667.......","..666677......",".66667777.....",".6667777......","...777........","..............","..............","..............",".............."],"comes":"below","isBehind":false,"isOnHead":false},"dustR":{"picture":["..............","..............","........6666..",".......666677.",".......6677777","......66777...",".......7777...","........77....","..............",".............."],"comes":"below","isBehind":false,"isOnHead":false},"cushion":{"picture":[".PPPPPPPPPPPPPP.","PPPPPPPPPPPPPPPP","QQQQQQQQQQQQQQQQ",".QQQQQQQQQQQQQQ."],"comes":"below","isBehind":false,"isOnHead":false},"cloth":{"picture":["..ZZZZZZZ",".ZZZZZZZz","ZZZZZZZzz","ZZZZZZzzZ","ZZZZZzzZZ","ZZZZzzZZZ","ZZZzzZZ..","ZZzz....."],"comes":"below","isBehind":false,"isOnHead":false},"sparkle":{"picture":["...SS...","...SS...","..SSSS..","SSSwwSSS","SSSwwSSS","..SSSS..","...SS...","...SS..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"gem":[30,3,0],"dustL":[30,3,0],"dustR":[30,3,0],"cushion":[29,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{"cloth":[26,6,0]},"arms":[0,2],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[27,10,0]},"arms":[0,6],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[29,5,0]},"arms":[0,1],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[27,10,0]},"arms":[0,6],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[29,5,0]},"arms":[0,1],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[28,10,0],"dustL":"away"},"arms":[0,6],"lean":2},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[33,9,0]},"arms":[0,5],"lean":2,"walk":3},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[34,5,0]},"arms":[0,1],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[32,10,0]},"arms":[0,6],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[34,5,0]},"arms":[0,1],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[32,10,0]},"arms":[0,6],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":[34,5,0],"dustR":"away"},"arms":[0,1],"lean":3},{"takes":6,"pace":"smooth","jump":0,"move":{"cloth":[22,0,0]},"arms":[0,0],"lean":0,"walk":0},{"takes":4,"pace":"smooth","jump":0,"move":{"cloth":"away"},"eyes":[3,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"sparkle":[39,9,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"sparkle":"away"},"look":"happy","arms":[3,3]},{"takes":8,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"gem":"away","cushion":"away"},"look":"open","arms":[0,0]}]}' },
    "pollinating": { word: "Pollinating", name: "Gets dusted by a bee", when: "waiting", lasts: 99, still: 47.9, text: '{"name":"Gets dusted by a bee","when":"waiting","colors":{},"things":{"flower":{"picture":["..cc..cc..",".cccccccc.","cccYYYYccc","cccYYYYccc",".cccccccc.","..cc..cc..","....gg....","....gg.gg.",".gg.gggg..","..gggg....","....gg....","....gg...."],"comes":"grows","isBehind":false,"isOnHead":false},"dust":{"picture":["...YY......YY...",".YYYYYY..YYYYYY.","YYYYYYYYYYYYYYYY"],"comes":"grows","isBehind":false,"isOnHead":true},"bee":{"picture":["....fff....","...ffff....","...fff.....",".YYYddYYdd.","YkYYddYYddY","YYYYddYYddY",".YYYddYYdd."],"comes":"above","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"flower":[35,0,0]},"eyes":[3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,-3]},{"takes":10,"pace":"smooth","jump":0,"move":{"bee":[34,11,0]},"eyes":[3,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"bee":[33,10,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"bee":[36,11,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"bee":[33,10,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"bee":[36,11,0]}},{"takes":10,"pace":"smooth","jump":0,"move":{"bee":[6,20,9]},"eyes":[0,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"bee":[3,20,0],"dust":[4,0,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"bee":[10,20,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"bee":[7,20,0]}},{"takes":8,"pace":"faster","jump":0,"move":{"bee":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":3,"pace":"smooth","jump":0,"move":{},"look":"shut","lean":2},{"takes":4,"pace":"smooth","jump":0,"move":{"dust":"away"},"lean":-2},{"takes":3,"pace":"smooth","jump":0,"move":{},"lean":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{"flower":"away"},"look":"open"}]}' },
    "pondering": { word: "Pondering", name: "A pigeon lands on his head", when: "waiting", lasts: 105, still: 41.9, text: '{"name":"A pigeon lands on his head","when":"waiting","colors":{},"things":{"body":{"picture":["....llllllll....","KKllllllllllll..","KKlllllllllllll.","..llllllllllll..","....llllllll....","......cc.cc.....","......cc.cc....."],"comes":"above","isBehind":false,"isOnHead":true},"head":{"picture":[".yyyy..","yyyyyy.","yykkyoo","yykkyoo","yyyyyy.","qqqqqq.","qqqqqq.",".qqqq..",".......",".......",".......","......."],"comes":"above","isBehind":false,"isOnHead":true},"wing":{"picture":["yyyyyyyy",".yyyyyyy","..yyyyy.","........","........","........"],"comes":"above","isBehind":false,"isOnHead":true}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[2,-3]},{"takes":14,"pace":"smooth","jump":0,"move":{}},{"takes":9,"pace":"smooth","jump":0,"move":{"body":[3,7,0],"head":[13,7,0],"wing":[4,7,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"wing":[4,12,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"wing":[4,7,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"body":[3,3,0],"head":[13,3,0],"wing":[4,8,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"body":[3,0,0],"head":[13,0,0],"wing":[4,0,0]}},{"takes":10,"pace":"smooth","jump":0,"move":{}},{"takes":2,"pace":"smooth","jump":0,"move":{"head":[14,0,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"head":[13,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"head":[14,0,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"head":[13,0,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":3,"pace":"smooth","jump":0,"move":{"wing":[4,5,0]},"look":"open","eyes":[0,-3]},{"takes":8,"pace":"smooth","jump":0,"move":{"body":"away","head":"away","wing":"away"}}]}' },
    "pouncing": { word: "Pouncing", name: "Pounces on a red dot", when: "waiting", lasts: 98, still: 64.9, text: '{"name":"Pounces on a red dot","when":"waiting","colors":{"s":"#ff4038"},"things":{"dot":{"picture":[".ss.","ssss","ssss",".ss."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{"dot":[36,0,0]},"eyes":[3,3]},{"takes":4,"pace":"smooth","jump":0,"move":{"dot":[43,0,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"dot":[37,0,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{},"lean":-2,"dip":4},{"takes":2,"pace":"smooth","jump":0,"move":{},"feet":[0,0,2,0],"lean":0},{"takes":2,"pace":"smooth","jump":0,"move":{},"feet":[2,0,0,0],"lean":-2},{"takes":2,"pace":"smooth","jump":0,"move":{},"feet":[0,0,2,0],"lean":0},{"takes":2,"pace":"smooth","jump":0,"move":{},"feet":[2,0,0,0],"lean":-2},{"takes":2,"pace":"smooth","jump":0,"move":{},"feet":[0,0,2,0],"lean":0},{"takes":2,"pace":"smooth","jump":0,"move":{},"feet":[2,0,0,0],"lean":-2},{"takes":6,"pace":"smooth","jump":10,"move":{},"feet":[0,0,0,0],"lean":2,"dip":1,"walk":12},{"takes":7,"pace":"smooth","jump":0,"move":{"dot":[-12,0,0]},"eyes":[0,3],"lean":0,"dip":3},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[0,0,3,3],"lean":-1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,3],"feet":[0,0,0,0],"lean":0,"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"dot":[22,16,0]},"eyes":[0,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"dot":"away"},"arms":[9,9],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0],"arms":[0,0],"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[2,0,2,0],"walk":8},{"takes":3,"pace":"smooth","jump":0,"move":{},"feet":[0,2,0,2],"walk":4},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"feet":[0,0,0,0],"walk":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0],"lean":-1,"dip":1},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"lean":1},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"lean":0,"dip":0}]}' },
    "processing": { word: "Processing", name: "Stamps boxes on a belt", when: "waiting", lasts: 108, still: 32.9, text: '{"name":"Stamps boxes on a belt","when":"waiting","colors":{"1":"#c99a5b","2":"#8f6532","3":"#2f8fd8","4":"#1d5f9a","5":"#5d6b7a","6":"#a9b6c4","7":"#28b36a","8":"#9a6b3f","9":"#3c4754"},"things":{"boxA":{"picture":["22222222","11111111","11111111","11111111","11111111","11111111","11111111","11111111"],"comes":"below","isBehind":false,"isOnHead":false},"markA":{"picture":["........","........","..7777..","..7777..","..7777..","..7777..","........","........"],"comes":"below","isBehind":false,"isOnHead":false},"boxB":{"picture":["22222222","11111111","11111111","11111111","11111111","11111111","11111111","11111111"],"comes":"below","isBehind":false,"isOnHead":false},"markB":{"picture":["........","........","..7777..","..7777..","..7777..","..7777..","........","........"],"comes":"below","isBehind":false,"isOnHead":false},"belt":{"picture":["5555555555555555555555","5555555555555555555555","9669966996699669966996","9669966996699669966996","9999999999999999999999"],"comes":"below","isBehind":false,"isOnHead":false},"tunnel":{"picture":["....oooo...","....oooo...","33333333333","33333333333","33333333333","33333333333","99333333333","99333333333","99333333333","99333333333","99333333333","99333333333","99333333333","99333333333","44444444444","44444444444","44444444444"],"comes":"below","isBehind":false,"isOnHead":false},"stamp":{"picture":[".888888.",".888888.","...88...","...88...","77777777","77777777","77777777"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"belt":[28,0,0],"tunnel":[39,0,0]},"eyes":[3,1],"walk":-4},{"takes":6,"pace":"smooth","jump":0,"move":{"stamp":[22,15,0],"boxA":[41,5,0]},"eyes":[3,0],"arms":[0,9],"lean":0,"dip":-1},{"takes":7,"pace":"smooth","jump":0,"move":{"boxA":[28,5,0]},"eyes":[3,1],"lean":0},{"takes":3,"pace":"faster","jump":0,"move":{"stamp":[27,8,0]},"arms":[0,3],"lean":3,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"markA":[28,5,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"stamp":[21,16,0],"boxB":[41,5,0]},"arms":[0,9],"lean":-1,"dip":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"boxA":[20,5,0],"markA":[20,5,0],"boxB":[34,5,0]},"eyes":[2,2]},{"takes":3,"pace":"faster","jump":0,"move":{"boxA":"away","markA":"away","boxB":[28,5,0]}},{"takes":3,"pace":"faster","jump":0,"move":{"stamp":[27,8,0]},"eyes":[3,1],"arms":[0,3],"lean":3,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"markB":[28,5,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"stamp":[21,16,0],"boxA":[41,5,0]},"arms":[0,9],"lean":-1,"dip":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"boxB":[20,5,0],"markB":[20,5,0]},"eyes":[2,2]},{"takes":3,"pace":"faster","jump":0,"move":{"boxB":"away","markB":"away"}},{"takes":7,"pace":"smooth","jump":0,"move":{"boxA":[28,5,0]},"eyes":[3,1],"lean":0},{"takes":3,"pace":"faster","jump":0,"move":{"stamp":[27,8,0]},"arms":[0,3],"lean":3,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"markA":[28,5,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"stamp":[21,16,0],"boxB":[41,5,0]},"arms":[0,9],"lean":-1,"dip":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"boxA":[20,5,0],"markA":[20,5,0],"boxB":[34,5,0]},"eyes":[2,2]},{"takes":3,"pace":"faster","jump":0,"move":{"boxA":"away","markA":"away","boxB":[28,5,0]}},{"takes":3,"pace":"faster","jump":0,"move":{"stamp":[27,8,0]},"eyes":[3,1],"arms":[0,3],"lean":3,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"markB":[28,5,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"stamp":[21,16,0],"boxA":[41,5,0]},"arms":[0,9],"lean":-1,"dip":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"boxB":[20,5,0],"markB":[20,5,0]},"eyes":[2,2]},{"takes":3,"pace":"faster","jump":0,"move":{"boxB":"away","markB":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{"stamp":"away"},"eyes":[0,0],"arms":[0,0],"lean":0,"dip":0,"walk":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "propagating": { word: "Propagating", name: "Makes two plants out of one", when: "waiting", lasts: 96, still: 31.9, text: '{"name":"Makes two plants out of one","when":"waiting","colors":{},"things":{"sprig":{"picture":["LL..LL","LLLLLL",".LLLL.","..LL..","..LL..","..LL.."],"comes":"below","isBehind":false,"isOnHead":false},"again":{"picture":["LL..LL","LLLLLL",".LLLL.","..LL..","..LL..","..LL.."],"comes":"below","isBehind":false,"isOnHead":false},"plant":{"picture":["gg....gg","ggg..ggg",".gggggg.","..gggg..","...gg...","...gg..."],"comes":"below","isBehind":false,"isOnHead":false},"young":{"picture":["gg....gg","ggg..ggg",".gggggg.","..gggg..","...gg...","...gg..."],"comes":"below","isBehind":false,"isOnHead":false},"potL":{"picture":["bbbbbbbbbb","bbbbbbbbbb",".uuuuuuuu.",".uuuuuuuu.",".uuuuuuuu.",".uuuuuuuu."],"comes":"below","isBehind":false,"isOnHead":false},"potR":{"picture":["bbbbbbbbbb","bbbbbbbbbb",".uuuuuuuu.",".uuuuuuuu.",".uuuuuuuu.",".uuuuuuuu."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":9,"pace":"smooth","jump":0,"move":{"potR":[33,0,0],"plant":[34,5,0],"sprig":[35,9,0]},"eyes":[3,1]},{"takes":8,"pace":"smooth","jump":0,"move":{"potL":[-19,0,0]},"eyes":[-3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,3],"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{"sprig":[28,19,0]},"eyes":[3,-2],"arms":[0,7],"lean":0},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":10,"pace":"smooth","jump":0,"move":{"sprig":[-9,17,10]},"eyes":[-3,-1],"arms":[6,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"sprig":[-17,4,0]},"eyes":[-3,2],"arms":[1,0],"lean":-3,"walk":-4},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"lean":0,"walk":0},{"takes":9,"pace":"smooth","jump":0,"move":{"young":[-18,5,0],"sprig":[-17,9,0],"again":[35,9,0]},"eyes":[-3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]},{"takes":8,"pace":"smooth","jump":0,"move":{"potL":"away","potR":"away","plant":"away","young":"away","again":"away","sprig":"away"},"look":"open","arms":[0,0]}]}' },
    "puttering": { word: "Puttering", name: "Putts a golf ball", when: "waiting", lasts: 98, still: 40.9, text: '{"name":"Putts a golf ball","when":"waiting","colors":{},"things":{"flag":{"picture":["......rrll","...rrrrrll","rrrrrrrrll","rrrrrrrrll","...rrrrrll","......rrll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll","........ll"],"comes":"below","isBehind":false,"isOnHead":false},"ball":{"picture":[".YYY.","YYYYY","YYYYY","oYYYo",".ooo."],"comes":"below","isBehind":false,"isOnHead":false},"green":{"picture":["GGGGGGGGGGGGGGGGGGGGGGGGGGkkkkkkkGGG","ggggggggggggggggggggggggggkkkkkkkggg","ggggggggggggggggggggggggggkkkkkkkggg","gggggggggggggggggggggggggggggggggggg"],"comes":"below","isBehind":false,"isOnHead":false},"club":{"picture":["uu....","uu....","uu....","uu....","yy....","yy....","yy....","yy....","yy....","yy....","yyyyy.","yyyyy."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-2,0],"feet":[2,0,2,0],"walk":-6},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":-12},{"takes":7,"pace":"smooth","jump":0,"move":{"green":[14,0,0],"flag":[35,2,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"ball":[22,4,0],"club":[14,4,0]},"arms":[0,1]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,-1]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[2,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"club":[12,4,0]},"lean":-2},{"takes":2,"pace":"faster","jump":0,"move":{"club":[17,4,0]},"lean":3},{"takes":9,"pace":"slower","jump":0,"move":{"ball":[36,4,0]},"eyes":[3,1]},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[3,2]},{"takes":4,"pace":"smooth","jump":0,"move":{"club":[14,4,0]},"lean":0,"dip":2},{"takes":2,"pace":"slower","jump":0,"move":{"club":[14,7,0]},"feet":[3,3,3,3],"dip":-3},{"takes":2,"pace":"faster","jump":0,"move":{"club":[14,4,0]},"feet":[0,0,0,0],"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{"ball":[41,4,0]},"dip":0},{"takes":3,"pace":"faster","jump":0,"move":{"ball":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy","eyes":[0,0],"arms":[6,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"club":"away","flag":"away","green":"away"},"look":"open","arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"feet":[0,2,0,2],"walk":-6},{"takes":4,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":0}]}' },
    "quantumizing": { word: "Quantumizing", name: "Finds one cat in two boxes", when: "waiting", lasts: 99, still: 74.9, text: '{"name":"Finds one cat in two boxes","when":"waiting","colors":{"1":"#7f7a9c","2":"#b98a52","3":"#8a6234"},"things":{"catL":{"picture":["11......11","111....111","1111111111","1YY1111YY1","1YY1111YY1","1111cc1111","1111111111","1111111111"],"comes":"below","isBehind":false,"isOnHead":false},"catR":{"picture":["11......11","111....111","1111111111","1YY1111YY1","1YY1111YY1","1111cc1111","1111111111","1111111111"],"comes":"below","isBehind":false,"isOnHead":false},"boxL":{"picture":["33333333333333","33333333333333","22222222222222","22222222222222","22222332222222","22222332222222","22222222222222","22222222222222","22222222222222"],"comes":"below","isBehind":false,"isOnHead":false},"boxR":{"picture":["33333333333333","33333333333333","22222222222222","22222222222222","22222332222222","22222332222222","22222222222222","22222222222222","22222222222222"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"boxL":[-22,0,0],"boxR":[32,0,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"catL":[-20,0,0],"catR":[34,0,0]},"eyes":[3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{"catR":[34,8,0]},"eyes":[3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"catR":[34,0,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"catL":[-20,8,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"catL":[-20,0,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"catR":[34,8,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"catR":[34,0,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"catL":[-20,8,0],"catR":[34,8,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"mouth":2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[4,4],"mouth":3},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"mouth":0},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{"catL":[-20,0,0],"catR":[34,0,0]},"look":"open"}]}' },
    "recombobulating": { word: "Recombobulating", name: "Loses his hat to a gust", when: "waiting", lasts: 90, still: 7.9, text: '{"name":"Loses his hat to a gust","when":"waiting","colors":{"1":"#7fa9c4","2":"#8a5fd0"},"things":{"windA":{"picture":["111111111111111111","111111111111111111"],"comes":"grows","isBehind":true,"isOnHead":false},"windB":{"picture":["11111111111111","11111111111111"],"comes":"grows","isBehind":true,"isOnHead":false},"windC":{"picture":["1111111111","1111111111"],"comes":"grows","isBehind":true,"isOnHead":false},"bag":{"picture":["....TTTT....","...TT..TT...","...TT..TT...","qqqqqqqqqqqq","qqqqqqqqqqqq","qqqqqYYqqqqq","qqqqqYYqqqqq","qqqqqqqqqqqq","qqqqqqqqqqqq"],"comes":"below","isBehind":false,"isOnHead":false},"hat":{"picture":["..2222222222..","..2222222222..","..2222222222..","..2222222222..","..YYYYYYYYYY..","22222222222222","22222222222222"],"comes":"above","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"hat":[5,20,0],"bag":[22,2,0]},"eyes":[1,-2],"arms":[0,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"windA":[-24,25,0],"windB":[-24,12,0],"windC":[-24,4,0]},"look":"shut"},{"takes":8,"pace":"smooth","jump":0,"move":{"windA":[32,25,0],"windB":[36,12,0],"windC":[40,4,0],"bag":[37,0,4],"hat":[35,14,8]},"arms":[3,6],"lean":3},{"takes":5,"pace":"faster","jump":0,"move":{"hat":[36,6,0],"windA":"away","windB":"away","windC":"away"},"arms":[0,0],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,3]},{"takes":8,"pace":"smooth","jump":0,"move":{"hat":[5,20,10]},"eyes":[1,-3],"arms":[0,8]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"bag":[22,2,4]},"eyes":[1,0],"arms":[0,2]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","eyes":[0,0]}]}' },
    "roosting": { word: "Roosting", name: "Naps on a branch", when: "waiting", lasts: 110, still: 43.9, text: '{"name":"Naps on a branch","when":"waiting","colors":{"1":"#a9713f","2":"#7d4f2b","3":"#4aa8d8","4":"#2f7fb5","5":"#f0a184"},"things":{"perch":{"picture":[".ggggg..................................","GGggggg.................................","GGggggg.................................","ggggggg.................................","ggggggg.................................","ggggggg.................................","22222...................................","22222...................................","22222...................................","22222...................................","22222...................................","22222...................................","22222...................................","22222...................................","22222...................................","22222...................................","22222...................................","22211111111111111111111111111111111111..","222111111111111111111111111111111111111.","222111111111111111111111111111111111111.","222111111111111111111111111111111111ggg.","22222..............................ggggg","22222..............................ggggg","22222..............................ggggg"],"comes":"below","isBehind":false,"isOnHead":false},"feather":{"picture":["......333","....33333","...333433","..3334333",".3334333.",".334333..",".34333...",".433.....","44.......","44......."],"comes":"above","isBehind":false,"isOnHead":false},"toes":{"picture":["55..55........55..55","55..55........55..55"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,3],"dip":2},{"takes":7,"pace":"smooth","jump":8,"move":{"perch":[-13,0,0]},"eyes":[0,1],"feet":[3,3,3,3],"dip":-3},{"takes":3,"pace":"smooth","jump":0,"move":{"toes":[2,5,0]},"eyes":[0,2]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"shut","dip":-2},{"takes":6,"pace":"smooth","jump":0,"move":{},"dip":-3},{"takes":7,"pace":"smooth","jump":0,"move":{"feather":[38,30,0]},"dip":-2},{"takes":8,"pace":"smooth","jump":0,"move":{"feather":[33,22,0]},"dip":-3},{"takes":8,"pace":"smooth","jump":0,"move":{"feather":[40,14,0]},"dip":-2},{"takes":8,"pace":"smooth","jump":0,"move":{"feather":[34,6,0]},"dip":-3},{"takes":7,"pace":"smooth","jump":0,"move":{"feather":[38,0,0]},"dip":-2},{"takes":7,"pace":"smooth","jump":0,"move":{},"dip":-3},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[3,2]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"mouth":4},{"takes":8,"pace":"smooth","jump":0,"move":{"feather":"away"},"eyes":[3,-3],"mouth":4},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"mouth":0},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":3,"pace":"smooth","jump":0,"move":{"toes":"away"},"look":"open"}]}' },
    "ruminating": { word: "Ruminating", name: "Chews slowly, like a cow", when: "waiting", lasts: 96, still: 66.9, text: '{"name":"Chews slowly, like a cow","when":"waiting","colors":{"1":"#8f5238","2":"#e3cf96","3":"#f4bdb4","4":"#4fae3a","5":"#7ccf4e","6":"#9c4f4c","7":"#d07f7c"},"things":{"tuft":{"picture":["5...4..5","55..4.55","45.44.54","44.44.44","44444444",".444444.",".444444."],"comes":"grows","isBehind":false,"isOnHead":false},"long":{"picture":["............5555",".......55555555.","4444444455555...","44444444........"],"comes":"grows","isBehind":false,"isOnHead":false},"jaw":{"picture":["..............","..............","..............","..............","..............","77777777777777","77777777777777",".777777777777."],"comes":"below","isBehind":false,"isOnHead":false},"snout":{"picture":["..33333333333333..","333333333333333333","333663333333366333","333663333333366333",".3333333333333333."],"comes":"below","isBehind":false,"isOnHead":false},"horns":{"picture":["......22....................22......","......222..................222......","......2222................2222......","11111..2222..............2222..11111","1111111.2222............2222.1111111",".1111111.222............222.1111111."],"comes":"above","isBehind":false,"isOnHead":true}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"horns":[-6,0,0],"snout":[3,7,0],"jaw":[5,4,0]},"eyes":[0,-1]},{"takes":5,"pace":"smooth","jump":0,"move":{"tuft":[29,0,0]},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"tuft":[27,12,0]},"eyes":[3,0],"arms":[0,5]},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"tuft":[11,4,0]},"eyes":[1,0],"arms":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"tuft":"away","long":[5,5,0]},"eyes":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"long":[17,4,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"jaw":[3,4,0],"long":[15,5,0]},"look":"shut"},{"takes":5,"pace":"smooth","jump":0,"move":{"jaw":[7,4,0],"long":[18,4,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"jaw":[3,4,0],"long":[15,5,0]},"look":"shut"},{"takes":5,"pace":"smooth","jump":0,"move":{"jaw":[7,4,0],"long":[18,4,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"jaw":[3,4,0],"long":[12,5,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"jaw":[7,4,0],"long":[14,4,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"jaw":[3,4,0],"long":[10,5,0]},"look":"open","eyes":[-2,-1]},{"takes":5,"pace":"smooth","jump":0,"move":{"jaw":[7,4,0],"long":[11,4,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{"jaw":[5,4,0],"long":[5,5,0]},"eyes":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"long":"away"}},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":7,"pace":"smooth","jump":0,"move":{"horns":"away","snout":"away","jaw":"away"},"look":"open"}]}' },
    "sauteing": { word: "Sautéing", name: "Tosses vegetables in a pan", when: "waiting", lasts: 81, still: 33.9, text: '{"name":"Tosses vegetables in a pan","when":"waiting","colors":{"1":"#f08a24","2":"#4fae4a","3":"#dc3d3d","s":"#8792a3","S":"#5f6a7c"},"things":{"carrot":{"picture":["1111","1111","1111","1111"],"comes":"below","isBehind":false,"isOnHead":false},"pea":{"picture":["2222","2222","2222","2222"],"comes":"below","isBehind":false,"isOnHead":false},"pepper":{"picture":["3333","3333","3333","3333"],"comes":"below","isBehind":false,"isOnHead":false},"pan":{"picture":["TTTTTTTssssssssssssssss","TTTTTTTssssssssssssssss",".......SSSSSSSSSSSSSSSS","........SSSSSSSSSSSSSS."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"pan":[26,7,0],"carrot":[34,10,0],"pea":[39,10,0],"pepper":[44,10,0]},"eyes":[3,1]},{"takes":3,"pace":"smooth","jump":0,"move":{"pan":[27,7,0],"carrot":[36,10,0],"pea":[41,10,0],"pepper":[45,10,0]},"lean":1},{"takes":3,"pace":"smooth","jump":0,"move":{"pan":[26,7,0],"carrot":[34,10,0],"pea":[39,10,0],"pepper":[44,10,0]},"lean":0},{"takes":3,"pace":"smooth","jump":0,"move":{"pan":[27,7,0],"carrot":[36,10,0],"pea":[41,10,0],"pepper":[45,10,0]},"lean":1},{"takes":3,"pace":"smooth","jump":0,"move":{"pan":[26,7,0],"carrot":[34,10,0],"pea":[39,10,0],"pepper":[44,10,0]},"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{"pan":[26,5,0],"carrot":[34,8,0],"pea":[39,8,0],"pepper":[44,8,0]},"dip":2},{"takes":3,"pace":"faster","jump":0,"move":{"pan":[26,13,0],"carrot":[34,17,0],"pea":[39,18,0],"pepper":[44,17,0]},"eyes":[3,-1],"arms":[0,5],"dip":-1},{"takes":5,"pace":"slower","jump":0,"move":{"pan":[26,9,0],"carrot":[32,27,0],"pea":[39,36,0],"pepper":[46,30,0]},"eyes":[3,-3],"arms":[0,2],"dip":0},{"takes":2,"pace":"smooth","jump":0,"move":{"carrot":[32,28,0],"pea":[39,37,0],"pepper":[46,31,0]}},{"takes":5,"pace":"faster","jump":0,"move":{"carrot":[34,12,0],"pea":[39,12,0],"pepper":[44,12,0]},"eyes":[3,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"pan":[26,6,0],"carrot":[34,9,0],"pea":[39,9,0],"pepper":[44,9,0]},"eyes":[3,1],"arms":[0,1],"dip":2},{"takes":5,"pace":"smooth","jump":0,"move":{"pan":[26,7,0],"carrot":[34,10,0],"pea":[39,10,0],"pepper":[44,10,0]},"arms":[0,0],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"pan":[26,10,0],"carrot":[34,13,0],"pea":[39,13,0],"pepper":[44,13,0]},"look":"happy","arms":[0,3]},{"takes":8,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"pan":[26,7,0],"carrot":[34,10,0],"pea":[39,10,0],"pepper":[44,10,0]},"arms":[0,0]}]}' },
    "scampering": { word: "Scampering", name: "Dashes off with an acorn", when: "waiting", lasts: 105, still: 21.9, text: '{"name":"Dashes off with an acorn","when":"waiting","colors":{},"things":{"puffR":{"picture":["...lll....",".llllll...",".lllllll..","llllllllll","llllllllll"],"comes":"grows","isBehind":false,"isOnHead":false},"puffL":{"picture":["....lll...","...llllll.","..lllllll.","llllllllll","llllllllll"],"comes":"grows","isBehind":false,"isOnHead":false},"acorn":{"picture":["......TT......","......TT......","...TTTTTTTT...",".TTTTTTTTTTTT.","TTTTTTTTTTTTTT","TTTTTTTTTTTTTT",".OOhhOOOOOOOO.",".OOhhOOOOOOOO.",".OOhhOOOOOOOO.","..OOOOOOOOOO..","...OOOOOOOO...",".....OOOO....."],"comes":"below","isBehind":false,"isOnHead":true}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":6,"pace":"smooth","jump":0,"move":{"acorn":[5,0,0]},"arms":[9,9]},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"puffR":[-10,0,0]},"feet":[3,0,3,0],"lean":2,"walk":3},{"takes":2,"pace":"even","jump":0,"move":{},"feet":[0,3,0,3],"walk":7},{"takes":2,"pace":"even","jump":0,"move":{},"feet":[3,0,3,0],"walk":11},{"takes":2,"pace":"smooth","jump":0,"move":{"puffR":"away"},"feet":[0,0,0,0],"lean":0,"dip":1,"walk":12},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":2,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":2,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0],"dip":2},{"takes":2,"pace":"even","jump":0,"move":{"puffL":[37,0,0]},"feet":[0,3,0,3],"lean":-2,"dip":0,"walk":8},{"takes":2,"pace":"even","jump":0,"move":{},"feet":[3,0,3,0],"walk":3},{"takes":2,"pace":"even","jump":0,"move":{},"feet":[0,3,0,3],"walk":-2},{"takes":2,"pace":"even","jump":0,"move":{"puffL":"away"},"feet":[3,0,3,0],"walk":-7},{"takes":2,"pace":"even","jump":0,"move":{},"feet":[0,3,0,3],"walk":-11},{"takes":2,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"lean":0,"dip":1,"walk":-12},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":2,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"dip":2},{"takes":2,"pace":"even","jump":0,"move":{"puffR":[-23,0,0]},"feet":[3,0,3,0],"lean":2,"dip":0,"walk":-8},{"takes":2,"pace":"even","jump":0,"move":{},"feet":[0,3,0,3],"walk":-4},{"takes":2,"pace":"smooth","jump":0,"move":{"puffR":"away"},"eyes":[0,0],"feet":[0,0,0,0],"lean":0,"walk":0},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":7,"pace":"smooth","jump":0,"move":{"acorn":"away"},"arms":[0,0]}]}' },
    "schlepping": { word: "Schlepping", name: "Drags a stuffed suitcase", when: "waiting", lasts: 103, still: 45.9, text: '{"name":"Drags a stuffed suitcase","when":"waiting","colors":{},"things":{"sock":{"picture":["uuuu....","uuuu....","YYYY....","YYYY....","uuuu....","uuuuuuu.","uuuuuuuu","uuuuuuuu"],"comes":"below","isBehind":true,"isOnHead":false},"shut":{"picture":["..qqqqqqqqqqqqq.....","qqqqqqqqqqqqqqqqq...","ooqqqqqqqqqqqqqooyyy","ooqqqqqqqqqqqqqooyyy","ccccccYYYYYvvvvvv...","ccccccYYYYYvvvvvv...","qqcccqqYYqqqqvvvq...","qqqccqqYYqqqqqvvq...","qqqqqqqqqqqqqqqqq...","qqqqqqqqqqqqqqqqq...","ooqqqqqqqqqqqqqoo...","ooqqqqqqqqqqqqqoo..."],"comes":"below","isBehind":false,"isOnHead":false},"open":{"picture":["ooq.................","ooq.................","qqq...cccc..........","qqq..cccccc.YYY.....","qqq.cccccccYYYYY....","qqq.ccccvvvvYYYY....","ooqcccvvvvvvvYYYY...","ooqvvvvvvvvvvvYYY...","qqqqqqqqqqqqqqqqq...","qqqqqqqqqqqqqqqqq...","qqqqqqqqqqqqqqqqq...","qqqqqqqqqqqqqqqqq...","ooqqqqqqqqqqqqqoo...","ooqqqqqqqqqqqqqoo..."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"shut":[-23,0,0]},"eyes":[-3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"feet":[0,0,2,0],"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{"shut":[-19,0,0]},"feet":[0,0,0,0],"lean":0,"dip":1,"walk":4},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[0,0,2,0],"lean":2,"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"shut":[-15,0,0]},"feet":[0,0,0,0],"lean":0,"dip":1,"walk":8},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[0,0,2,0],"lean":2,"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{"shut":[-11,0,0]},"feet":[0,0,0,0],"lean":0,"dip":1,"walk":12},{"takes":6,"pace":"smooth","jump":0,"move":{"sock":[-6,1,0]},"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{"open":[-11,0,0]},"eyes":[-3,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"shut":"away"}},{"takes":8,"pace":"smooth","jump":0,"move":{"sock":[20,20,16]},"eyes":[0,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{"sock":[20,18,0]},"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{"sock":[20,20,0]},"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[-3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":7,"pace":"smooth","jump":0,"move":{"sock":[-6,1,12]},"look":"open","eyes":[-3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"sock":"away"},"eyes":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"open":"away"},"feet":[0,2,0,2],"walk":6},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0],"walk":0}]}' },
    "scurrying": { word: "Scurrying", name: "Hurries with a paper stack", when: "waiting", lasts: 100, still: 47.9, text: '{"name":"Hurries with a paper stack","when":"waiting","colors":{"1":"#d3daf8","2":"#7f95d6"},"things":{"plant":{"picture":[".....gg.....",".gg..gg..gg.",".ggg.gg.ggg.","..gggggggg..","gg.gggggg.gg","gggggggggggg","..gggggggg..","....gggg....",".....gg.....",".....gg.....","..oooooooo..","..oooooooo..","...oooooo...","...oooooo...","...oooooo..."],"comes":"below","isBehind":true,"isOnHead":false},"sheetA":{"picture":["1111111..","11111111.","111111111","122222211","111111111","122222221","111111111","122222211","111111111","111111111"],"comes":"grows","isBehind":true,"isOnHead":false},"sheetB":{"picture":["1111111..","11111111.","111111111","122222211","111111111","122222221","111111111","122222211","111111111","111111111"],"comes":"grows","isBehind":true,"isOnHead":false},"low":{"picture":["..1111111111111111111111","..1111111111111111111111","..2222222222222222222222",".1111111111111111111111.",".1111111111111111111111.",".2222222222222222222222.","1111111111111111111111..","1111111111111111111111..","2222222222222222222222.."],"comes":"above","isBehind":false,"isOnHead":true},"top":{"picture":["1111111111111111111111..","1111111111111111111111..","2222222222222222222222..","..1111111111111111111111","..1111111111111111111111","..2222222222222222222222"],"comes":"above","isBehind":false,"isOnHead":true}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"low":[0,0,0]},"eyes":[0,-3]},{"takes":6,"pace":"smooth","jump":0,"move":{"top":[0,9,0]},"arms":[7,7]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"dip":2},{"takes":2,"pace":"even","jump":0,"move":{"top":[0,9,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[-1,9,0],"sheetA":[8,23,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[-2,9,0],"sheetA":[3,31,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[-2,9,0],"sheetA":[-3,35,0]},"eyes":[-2,-3],"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[-1,9,0],"sheetA":[-9,35,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[1,9,0],"sheetA":[-14,31,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[2,9,0],"sheetA":[-17,26,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[2,9,0],"sheetA":[-16,21,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[1,9,0],"sheetA":[-18,16,0],"plant":[38,0,0]},"eyes":[2,0],"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[0,9,0],"sheetA":[-21,11,0],"plant":[33,0,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[-1,9,0],"sheetA":[-22,6,0],"plant":[28,0,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[-2,9,0],"sheetA":[-24,0,0],"plant":[23,0,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[-2,9,0],"sheetA":"away","plant":[18,0,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[-1,9,0],"plant":[13,0,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[1,9,0],"plant":[8,0,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[2,9,0],"sheetB":[8,23,0],"plant":[3,0,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[2,9,0],"sheetB":[3,31,0],"plant":[-2,0,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[1,9,0],"sheetB":[-3,35,0],"plant":[-7,0,0]},"eyes":[-2,-3],"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[0,9,0],"sheetB":[-9,35,0],"plant":[-12,0,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[-1,9,0],"sheetB":[-14,31,0],"plant":[-17,0,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[-2,9,0],"sheetB":[-17,26,0],"plant":"away"},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[-2,9,0],"sheetB":[-16,21,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[-1,9,0],"sheetB":[-18,16,0]},"eyes":[2,0],"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[1,9,0],"sheetB":[-21,11,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[2,9,0],"sheetB":[-22,6,0]},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[2,9,0],"sheetB":[-24,0,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":2,"pace":"even","jump":0,"move":{"top":[1,9,0],"sheetB":"away"},"arms":[8,7],"feet":[3,0,0,3],"lean":3,"dip":0},{"takes":2,"pace":"even","jump":0,"move":{"top":[0,9,0]},"arms":[7,8],"feet":[0,3,3,0],"lean":2,"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{"top":[0,9,0]},"eyes":[0,0],"arms":[7,7],"feet":[0,0,0,0],"lean":0,"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":6,"pace":"smooth","jump":0,"move":{"low":"away","top":"away"},"arms":[0,0]}]}' },
    "seasoning": { word: "Seasoning", name: "Salts a steak with flair", when: "waiting", lasts: 97, still: 38.9, text: '{"name":"Salts a steak with flair","when":"waiting","colors":{"3":"#dbe7f5","4":"#8fabd0","s":"#5b9bd8","S":"#76839a","m":"#b8353a","f":"#eeb9a4","b":"#f7e6c8","w":"#ffffff"},"things":{"shaker":{"picture":[".sssssss.",".sssssss.",".s33333s.",".s33333s.",".swwwwws.",".swwwwws.","SSSSSSSSS","SSSSSSSSS",".SSSSSSS.","...SSS..."],"comes":"below","isBehind":false,"isOnHead":false},"steak":{"picture":["...ffffffffffff.....",".ffbbmmmmmmmmfffff..","ffmbbmmmmmmmmmmmmff.","fmmbbbbbbbmmmmmmmmff","fmmbbbbbbbmmmmmmmmmf","ffmbbmmmmmmmmmmmmmff",".fffmmmmmmmmmmmffff.","...fffffffffffff...."],"comes":"below","isBehind":false,"isOnHead":false},"crust":{"picture":["ww.........","ww...ww....",".....ww..ww",".........ww","...ww......","...ww......"],"comes":"grows","isBehind":false,"isOnHead":false},"sa":{"picture":["44.....","44.....",".....44",".....44","..44...","..44..."],"comes":"grows","isBehind":false,"isOnHead":false},"sb":{"picture":[".....44",".....44",".44....",".44....","....44.","....44."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"steak":[28,0,0]},"eyes":[3,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"shaker":[27,8,0]},"eyes":[3,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"shaker":[29,17,0]},"eyes":[3,-2],"arms":[0,9],"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"shaker":[29,15,0],"sa":[30,10,0]},"look":"happy","arms":[0,7]},{"takes":4,"pace":"even","jump":0,"move":{"shaker":[29,17,0],"sa":[30,3,0],"sb":[30,11,0]},"arms":[0,9]},{"takes":3,"pace":"smooth","jump":0,"move":{"shaker":[29,15,0],"sa":"away","sb":[30,8,0],"crust":[36,1,0]},"arms":[0,7]},{"takes":4,"pace":"even","jump":0,"move":{"shaker":[29,17,0],"sb":[30,3,0],"sa":[30,11,0]},"arms":[0,9]},{"takes":3,"pace":"smooth","jump":0,"move":{"shaker":[29,15,0],"sb":"away","sa":[30,8,0]},"arms":[0,7]},{"takes":4,"pace":"even","jump":0,"move":{"shaker":[29,17,0],"sa":[30,3,0],"sb":[30,11,0]},"arms":[0,9]},{"takes":3,"pace":"smooth","jump":0,"move":{"shaker":[29,15,0],"sa":"away","sb":[30,8,0]},"arms":[0,7]},{"takes":4,"pace":"even","jump":0,"move":{"shaker":[29,17,0],"sb":[30,3,0],"sa":[30,11,0]},"arms":[0,9]},{"takes":3,"pace":"smooth","jump":0,"move":{"shaker":[29,15,0],"sb":"away","sa":[30,8,0]},"arms":[0,7]},{"takes":4,"pace":"even","jump":0,"move":{"shaker":[29,17,0],"sa":[30,3,0],"sb":[30,11,0]},"arms":[0,9]},{"takes":3,"pace":"smooth","jump":0,"move":{"shaker":[29,15,0],"sa":"away","sb":[30,8,0]},"arms":[0,7]},{"takes":4,"pace":"even","jump":0,"move":{"sb":[30,3,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"sb":"away"}},{"takes":6,"pace":"smooth","jump":0,"move":{"shaker":[27,8,0]},"look":"open","eyes":[3,2],"arms":[0,0],"lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{"shaker":"away"},"eyes":[1,0]},{"takes":10,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "shimmying": { word: "Shimmying", name: "Shimmies in a fringe skirt", when: "waiting", lasts: 91, still: 83.9, text: '{"name":"Shimmies in a fringe skirt","when":"waiting","colors":{"D":"#1b5f5e"},"things":{"band":{"picture":["..............qqqq......","............qqqqqqq.....","...........qqqqqqqq.....","...........qqqqqqqqq....","..........qqqqqqq.qq....","..........qqqqqqq.......","..........qqqqqq........","...........qqqq.........","............qq..........","oooooooooooooooooooooooo","oooooooooooooooooooooooo"],"comes":"above","isBehind":false,"isOnHead":true},"skirt":{"picture":["oooooooooooooooooooooooooo","oooooooooooooooooooooooooo","DDDDDDDDDDDDDDDDDDDDDDDDDD","DDDDDDDDDDDDDDDDDDDDDDDDDD","DDDDDDDDDDDDDDDDDDDDDDDDDD","DDDDDDDDDDDDDDDDDDDDDDDDDD","..........................",".........................."],"comes":"below","isBehind":false,"isOnHead":false},"fringe":{"picture":["......................","......................","qqqq..qqqq..qqqq..qqqq","qqqq..qqqq..qqqq..qqqq","qqqq..qqqq..qqqq..qqqq","qqqq..qqqq..qqqq..qqqq","qqqq..qqqq..qqqq..qqqq","qqqq..qqqq..qqqq..qqqq"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"band":[0,0,0],"skirt":[-1,2,0],"fringe":[1,2,0]},"eyes":[0,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[5,5]},{"takes":4,"pace":"smooth","jump":0,"move":{"skirt":[-3,1,0],"fringe":[1,1,0]},"look":"open","arms":[3,6],"lean":-2,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[1,0,0],"fringe":[1,0,0]},"look":"happy","arms":[6,3],"lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[-3,0,0],"fringe":[1,0,0]},"arms":[3,6],"lean":-2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[1,0,0],"fringe":[1,0,0]},"look":"happy","arms":[6,3],"lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[-3,0,0],"fringe":[1,0,0]},"arms":[3,6],"lean":-2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[1,0,0],"fringe":[1,0,0]},"look":"happy","arms":[6,3],"lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[-3,0,0],"fringe":[1,0,0]},"arms":[3,6],"lean":-2},{"takes":6,"pace":"smooth","jump":0,"move":{"skirt":[-1,2,0],"fringe":[1,2,0]},"arms":[5,5],"lean":0,"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"skirt":[-3,1,0],"fringe":[1,1,0]},"look":"open","arms":[3,6],"lean":-2,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[1,0,0],"fringe":[1,0,0]},"look":"happy","arms":[6,3],"lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[-3,0,0],"fringe":[1,0,0]},"arms":[3,6],"lean":-2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[1,0,0],"fringe":[1,0,0]},"look":"happy","arms":[6,3],"lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[-3,0,0],"fringe":[1,0,0]},"arms":[3,6],"lean":-2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[1,0,0],"fringe":[1,0,0]},"look":"happy","arms":[6,3],"lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[-3,0,0],"fringe":[1,0,0]},"arms":[3,6],"lean":-2},{"takes":6,"pace":"smooth","jump":0,"move":{"skirt":[-1,2,0],"fringe":[1,2,0]},"arms":[5,5],"lean":0,"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"skirt":[-3,1,0],"fringe":[1,1,0]},"look":"open","arms":[3,6],"lean":-2,"dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[1,0,0],"fringe":[1,0,0]},"look":"happy","arms":[6,3],"lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[-3,0,0],"fringe":[1,0,0]},"arms":[3,6],"lean":-2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[1,0,0],"fringe":[1,0,0]},"look":"happy","arms":[6,3],"lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[-3,0,0],"fringe":[1,0,0]},"arms":[3,6],"lean":-2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[1,0,0],"fringe":[1,0,0]},"look":"happy","arms":[6,3],"lean":2,"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{"skirt":[-3,0,0],"fringe":[1,0,0]},"arms":[3,6],"lean":-2},{"takes":6,"pace":"smooth","jump":0,"move":{"skirt":[-1,2,0],"fringe":[1,2,0]},"arms":[5,5],"lean":0,"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[7,7]},{"takes":7,"pace":"smooth","jump":0,"move":{"band":"away","fringe":"away","skirt":"away"},"look":"open","arms":[0,0]}]}' },
    "skedaddling": { word: "Skedaddling", name: "Zips off behind a bush", when: "waiting", lasts: 108, still: 33, text: '{"name":"Zips off behind a bush","when":"waiting","colors":{"D":"#958b7e","E":"#bfb5a6"},"things":{"back":{"picture":["..........gggggg......gggggggg......",".......gggggggggggg.ggggggggggggg...",".....ggggggggggggggggggggggggggggg..","...gggggggggggggggggggggggggggggggg.","...gggggggggggggggggggggggggggggggg.","..ggggggGGGGGGggggggggggGGGGGGGggggg","..ggggggGGGGGGggggggggggGGGGGGGggggg","..gggggggggggggggggggggggggggggggggg","..gggggggggggggggggggggggggggggggggg",".ggggggggggggggggggggggggggggggggggg",".gggggggggggggggGGGGGGgggggggggggggg",".gggggggggggggggGGGGGGgggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggGGGGGggggggggggggggggGGGGGggggg","gggggGGGGGggggggggggggggggGGGGGggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg"],"comes":"below","isBehind":true,"isOnHead":false},"bush":{"picture":["..........gggggg......gggggggg......",".......gggggggggggg.ggggggggggggg...",".....ggggggggggggggggggggggggggggg..","...gggggggggggggggggggggggggggggggg.","...gggggggggggggggggggggggggggggggg.","..ggggggGGGGGGggggggggggGGGGGGGggggg","..ggggggGGGGGGggggggggggGGGGGGGggggg","..gggggggggggggggggggggggggggggggggg","..gggggggggggggggggggggggggggggggggg",".ggggggggggggggggggggggggggggggggggg",".gggggggggggggggGGGGGGgggggggggggggg",".gggggggggggggggGGGGGGgggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggGGGGGggggggggggggggggGGGGGggggg","gggggGGGGGggggggggggggggggGGGGGggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg","gggggggggggggggggggggggggggggggggggg"],"comes":"below","isBehind":false,"isOnHead":false},"puffL":{"picture":["...........EE...........","........EEEEEEEE........",".......EEEEEEEEEE.......","......EEEEEEEEEEEE......","......EEEEEEEEEEEE......","......EEEEEEEEEEEE......","....EEEEEEEEEEEEEEEE....","..EEEEEEEEEEEEEEEEEEEE..",".EEEEEEEEEEEEEEEEEEEEEE.","EEEEEEEDDDDDDEEEEEEEEEEE","EEEEEDDDDDDDDEEEEEEEEEEE","EEEEEDDEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE",".EEEEEEEEEEEEEEEEEEEEEE.",".EEEEEEEEEEEEEEEEEDDEEE.","EEEEEEEEEEEEDDDDDDDDEEEE","EEEEEEEEEEEEDDDDDDEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE",".EEEEEEEEEEEEEEEEEEEEEE.",".EEEEEEEEEEEEEEEEEEEEEE.",".EEEEEEEEEEEEEEEEEEEEEE."],"comes":"grows","isBehind":false,"isOnHead":false},"puffR":{"picture":[".........EEEEEE.........","....EEEEEEEEEEEEEE......",".EEEEEEEEEEEEEEEEEE.....",".EEEEEEEEEEEEEEEEEE.....",".EEEEEEEEEEEEEEEEEE.....",".EEEEEEEEEEEEEEEEEE.....","EEEEEEEEEEEEEEEEEEEEEE..","EEEEEEEEEEEEEEEEEEEEEE..","EEEEEEEEEEEEEEEEEEEEEE..","EEEEEEEDDDDDDDEEEEEEEEEE","EEEEEEEDDDDDDDEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEDDDDDDDEEEE","EEEEEEEEEEEEEDDDDDDDEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE","EEEEEEEEEEEEEEEEEEEEEEEE"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":5,"pace":"even","jump":0,"move":{"back":[6,0,0]},"eyes":[2,0],"feet":[2,0,2,0],"walk":-6},{"takes":5,"pace":"even","jump":0,"move":{},"eyes":[0,0],"feet":[0,0,0,0],"walk":-12},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"lean":-1,"dip":3},{"takes":3,"pace":"smooth","jump":0,"move":{"puffL":[-22,0,0],"puffR":[-7,0,0],"bush":[6,0,0]}},{"takes":3,"pace":"even","jump":0,"move":{},"lean":0,"dip":0,"walk":12},{"takes":3,"pace":"smooth","jump":0,"move":{"back":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{"puffL":[-24,1,0],"puffR":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{"puffL":"away"}},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0],"walk":0},{"takes":8,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"walk":12},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"even","jump":0,"move":{},"feet":[2,0,2,0],"walk":0},{"takes":5,"pace":"even","jump":0,"move":{},"eyes":[0,0],"feet":[0,0,0,0],"walk":-12},{"takes":5,"pace":"smooth","jump":0,"move":{"bush":"away"}},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "sketching": { word: "Sketching", name: "Sketches a self-portrait", when: "waiting", lasts: 87, still: 44.9, text: '{"name":"Sketches a self-portrait","when":"waiting","colors":{"1":"#efe6d0","s":"#a8703c","S":"#7d4f28"},"things":{"easel":{"picture":["ssssssssssssssssssss","ssssssssssssssssssss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ss1111111111111111ss","ssssssssssssssssssss","ssssssssssssssssssss","..SS............SS..","..SS............SS..",".SS..............SS.",".SS..............SS.","SS................SS","SS................SS"],"comes":"below","isBehind":true,"isOnHead":false},"legs":{"picture":["........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","xx....xx","xx....xx"],"comes":"grows","isBehind":true,"isOnHead":false},"body":{"picture":["............","............","............","............","............","............","............","............","............","............","............","............","............","............","............","............",".xxxxxxxxxx.",".xxxxxxxxxx.",".xxxxxxxxxx.","xxxxxxxxxxxx","xxxxxxxxxxxx",".xxxxxxxxxx.",".xxxxxxxxxx."],"comes":"grows","isBehind":true,"isOnHead":false},"eyes":{"picture":["........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","........","kk....kk","kk....kk","kk....kk"],"comes":"grows","isBehind":true,"isOnHead":false},"pencil":{"picture":["CCCC","CCCC","oooo","oooo","oooo","oooo","oooo","oooo","oooo","oooo",".tt.",".KK."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"easel":[27,0,0]},"eyes":[3,0],"walk":-5},{"takes":6,"pace":"smooth","jump":0,"move":{"pencil":[20,7,0]},"eyes":[2,0],"arms":[0,2]},{"takes":6,"pace":"smooth","jump":0,"move":{"pencil":[20,14,0]},"eyes":[3,-2],"arms":[0,9],"lean":-2},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"pencil":[28,10,0]},"eyes":[3,0],"arms":[0,5],"lean":0,"walk":3},{"takes":4,"pace":"smooth","jump":0,"move":{"pencil":[30,12,0],"body":[31,11,0]},"arms":[0,7],"walk":5},{"takes":4,"pace":"smooth","jump":0,"move":{"pencil":[28,8,0],"legs":[33,9,0]},"arms":[0,3],"walk":3},{"takes":5,"pace":"smooth","jump":0,"move":{"pencil":[30,13,0],"eyes":[33,14,0]},"arms":[0,8],"walk":5},{"takes":7,"pace":"smooth","jump":0,"move":{"pencil":[21,7,0]},"eyes":[2,0],"arms":[0,2],"walk":-4},{"takes":5,"pace":"smooth","jump":0,"move":{"pencil":"away"},"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":14,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[2,2],"walk":0}]}' },
    "sock-hopping": { word: "Sock-hopping", name: "Hops in striped socks", when: "waiting", lasts: 96, still: 10.9, text: '{"name":"Hops in striped socks","when":"waiting","colors":{},"things":{"sockL":{"picture":[".uuuuuuuu",".uuuuuuuu",".YYYYYYYY",".YYYYYYYY","uuuuuuuuu","uuuuuuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"sockR":{"picture":["uuuuuuuu.","uuuuuuuu.","YYYYYYYY.","YYYYYYYY.","uuuuuuuuu","uuuuuuuuu"],"comes":"below","isBehind":false,"isOnHead":false},"shoeL":{"picture":["...vvvvvvvv","...vvvvvvvv",".vvvvvvvvvv","vvvvvvvvvvv","vvvvvvvvvvv","lllllllllll"],"comes":"below","isBehind":false,"isOnHead":false},"shoeR":{"picture":["vvvvvvvv...","vvvvvvvv...","vvvvvvvvvv.","vvvvvvvvvvv","vvvvvvvvvvv","lllllllllll"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"shoeL":[-2,0,0],"shoeR":[15,0,0],"sockL":[0,0,0],"sockR":[15,0,0]},"eyes":[0,3]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-2,2],"arms":[7,0],"lean":2,"dip":1},{"takes":5,"pace":"smooth","jump":0,"move":{"shoeL":[-21,0,3]},"eyes":[-3,1],"arms":[7,0],"lean":0,"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[2,2],"arms":[0,7],"lean":-2,"dip":1},{"takes":5,"pace":"smooth","jump":0,"move":{"shoeR":[35,0,3]},"eyes":[3,1],"arms":[0,7],"lean":0,"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,3],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"feet":[3,3,3,3],"dip":2},{"takes":4,"pace":"smooth","jump":7,"move":{"sockL":[-4,0,7],"sockR":[11,0,7]},"look":"happy","arms":[5,2],"dip":0,"walk":-4},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":4,"pace":"smooth","jump":7,"move":{"sockL":[0,0,7],"sockR":[15,0,7]},"look":"happy","arms":[2,5],"dip":0,"walk":0},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":4,"pace":"smooth","jump":7,"move":{"sockL":[4,0,7],"sockR":[19,0,7]},"look":"happy","arms":[2,5],"dip":0,"walk":4},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":4,"pace":"smooth","jump":7,"move":{"sockL":[0,0,7],"sockR":[15,0,7]},"look":"happy","arms":[5,2],"dip":0,"walk":0},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":4,"pace":"smooth","jump":7,"move":{"sockL":[-4,0,7],"sockR":[11,0,7]},"look":"happy","arms":[5,2],"dip":0,"walk":-4},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":4,"pace":"smooth","jump":7,"move":{"sockL":[0,0,7],"sockR":[15,0,7]},"look":"happy","arms":[2,5],"dip":0,"walk":0},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":4,"pace":"smooth","jump":7,"move":{"sockL":[4,0,7],"sockR":[19,0,7]},"look":"happy","arms":[2,5],"dip":0,"walk":4},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":4,"pace":"smooth","jump":7,"move":{"sockL":[0,0,7],"sockR":[15,0,7]},"look":"happy","arms":[5,2],"dip":0,"walk":0},{"takes":2,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":7,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"feet":[0,0,0,0],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"shoeL":"away","shoeR":"away","sockL":"away","sockR":"away"},"look":"open"}]}' },
    "spelunking": { word: "Spelunking", name: "Goes down a cave on a rope", when: "waiting", lasts: 104, still: 58.9, text: '{"name":"Goes down a cave on a rope","when":"waiting","colors":{"s":"#75839a","S":"#55617a"},"things":{"rope":{"picture":["tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt","tt"],"comes":"above","isBehind":true,"isOnHead":false},"beam":{"picture":["YYY........","YYYYYYY....","YYYYYYYYYYY","YYYYYYYYYYY","YYYYYYYYYYY","YYYYYYYYYYY","YYYYYYY....","YYY........"],"comes":"grows","isBehind":false,"isOnHead":true},"bat":{"picture":["vv...v.v...vv","vvvv.vvv.vvvv","vvvvvYvYvvvvv","vvvvvvvvvvvvv","v..vvvvvvv..v","....v...v...."],"comes":"above","isBehind":false,"isOnHead":false},"L1":{"picture":["GGGGGGGGGGGGGGG","GGGGGGGGGGGGGGG","GGGGssssGGGGsss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssss..","sssssssssssss..","sssSSSSssssss..","sssSSSSssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssSSSSssss","sssssssSSSSssss","sssssssssssssss","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssSSSSssssss..","sssSSSSsssssss.","ssssssssssssss.","ssssssssssssss.","ssssssssssssss.","ssssssssssssss.","ssssssssssssss.","ssssssssssssss."],"comes":"below","isBehind":false,"isOnHead":false},"R1":{"picture":["GGGGGGGGGGGGGGG","GGGGGGGGGGGGGGG","sssGGGGssssGGGG","sssssssssssssss","sssssssssssssss","sssssssssssssss","..sssssssssssss","..sssssssssssss","..ssssssSSSSsss","..ssssssSSSSsss","..sssssssssssss","..sssssssssssss","..sssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","ssssSSSSsssssss","ssssSSSSsssssss","sssssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..ssssssSSSSsss",".sssssssSSSSsss",".ssssssssssssss",".ssssssssssssss",".ssssssssssssss",".ssssssssssssss",".ssssssssssssss",".ssssssssssssss"],"comes":"below","isBehind":false,"isOnHead":false},"L2":{"picture":["ssssssssssssss.","ssssssssssssss.","ssssssssssssss.","ssssssssssssss.","ssssssssssssss.","ssssssSSSSsss..","ssssssSSSSsss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssSSSSssssssss","sssSSSSssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssssssss..","sssssssSSSSss..","sssssssSSSSss..","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss"],"comes":"below","isBehind":false,"isOnHead":false},"R2":{"picture":[".ssssssssssssss",".ssssssssssssss",".ssssssssssssss",".ssssssssssssss",".ssssssssssssss","..sssSSSSssssss","..sssSSSSssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","ssssssssSSSSsss","ssssssssSSSSsss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..sssssssssssss","..ssSSSSsssssss","..ssSSSSsssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss","sssssssssssssss"],"comes":"below","isBehind":false,"isOnHead":false},"helmet":{"picture":[".......uuuuuuuu.......",".....uuuuuuuuuuuu.....","YYKK.uuuuuuuuuuuu.....","YYKKuuuuuuuuuuuuuu....","YYKKuuuuuuuuuuuuuu....","YYKKuuuuuuuuuuuuuu....","..uuuuuuuuuuuuuuuuuu..","..uuuuuuuuuuuuuuuuuu.."],"comes":"above","isBehind":false,"isOnHead":true}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"helmet":[1,0,0]},"eyes":[0,-3]},{"takes":6,"pace":"smooth","jump":0,"move":{"rope":[26,12,0]},"eyes":[3,-2]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,3],"arms":[0,9]},{"takes":4,"pace":"smooth","jump":0,"move":{"beam":[-10,1,0]},"feet":[3,3,3,3],"dip":-3},{"takes":11,"pace":"even","jump":0,"move":{"L1":[-24,0,0],"R1":[35,0,0]},"eyes":[-2,3],"arms":[0,6]},{"takes":11,"pace":"even","jump":0,"move":{"L1":[-24,36,0],"R1":[35,36,0],"L2":[-24,0,0],"R2":[35,0,0]},"arms":[0,9]},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,7],"feet":[0,0,0,0],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"bat":[-24,24,0]},"eyes":[-3,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{"bat":[-6,26,0]},"eyes":[-1,-3],"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"bat":[12,32,0]},"eyes":[1,-3]},{"takes":5,"pace":"faster","jump":0,"move":{"bat":[18,48,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"bat":"away"},"eyes":[0,0],"dip":4},{"takes":6,"pace":"even","jump":0,"move":{"L1":[-24,0,0],"R1":[35,0,0],"L2":"away","R2":"away"},"eyes":[0,-3],"arms":[0,9],"feet":[3,3,3,3],"dip":-3},{"takes":6,"pace":"even","jump":0,"move":{"L1":"away","R1":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"feet":[0,0,0,0],"dip":1},{"takes":8,"pace":"smooth","jump":0,"move":{"rope":"away","beam":"away"},"look":"happy","arms":[0,0],"dip":0}]}' },
    "sprouting": { word: "Sprouting", name: "Grows a sprout on his head", when: "waiting", lasts: 97, still: 43.9, text: '{"name":"Grows a sprout on his head","when":"waiting","colors":{},"things":{"big":{"picture":["LLLL......LLLL","LLLLLL..LLLLLL",".LLLLLLLLLLLL.","...LLLLLLLL...","......gg......","......gg......","......gg......","......gg......","......gg......"],"comes":"grows","isBehind":false,"isOnHead":true},"nub":{"picture":[".LL.","LLLL","LLLL",".gg.",".gg."],"comes":"grows","isBehind":false,"isOnHead":true}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"shut","eyes":[0,0],"dip":2},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":1},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":-1},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":1},{"takes":2,"pace":"smooth","jump":0,"move":{},"lean":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"nub":[10,0,0]},"look":"open","eyes":[0,-3],"lean":0,"dip":-1},{"takes":8,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"shut","eyes":[0,0],"dip":3},{"takes":4,"pace":"smooth","jump":0,"move":{"big":[5,0,0],"nub":"away"},"look":"open","eyes":[0,-3],"arms":[4,4],"dip":-2},{"takes":10,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[-2,-3],"lean":-2},{"takes":7,"pace":"smooth","jump":0,"move":{},"eyes":[2,-3],"lean":2},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"lean":0},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[3,3]},{"takes":7,"pace":"smooth","jump":0,"move":{"big":"away"},"look":"open","eyes":[0,-3],"arms":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]}]}' },
    "sublimating": { word: "Sublimating", name: "Looks for a missing puddle", when: "waiting", lasts: 103, still: 15.9, text: '{"name":"Looks for a missing puddle","when":"waiting","colors":{"1":"#8fd3f7","2":"#4a9be0","3":"#9fb1c4","4":"#d6effb"},"things":{"puffA":{"picture":[".33....33.","33....33..","33....33..",".33....33.","..33....33","..33....33",".33....33.","33....33.."],"comes":"grows","isBehind":false,"isOnHead":false},"puffB":{"picture":["33....33..",".33....33.","..33....33","..33....33",".33....33.","33....33..","33....33..",".33....33."],"comes":"grows","isBehind":false,"isOnHead":false},"puffC":{"picture":[".33.","33..","33..",".33.","..33","..33",".33.","33.."],"comes":"grows","isBehind":false,"isOnHead":false},"topL":{"picture":["1111111","1111111","1111111","1111111","1111111","1111111"],"comes":"below","isBehind":false,"isOnHead":false},"topR":{"picture":["1111122","1111122","1111122","1111122","1111122","1111122"],"comes":"below","isBehind":false,"isOnHead":false},"lowL":{"picture":["1111111","1111111","1111111","1111111","2222222","2222222"],"comes":"below","isBehind":false,"isOnHead":false},"lowR":{"picture":["1111122","1111122","1111122","1111122","2222222","2222222"],"comes":"below","isBehind":false,"isOnHead":false},"shine":{"picture":["...","444","44.","4.."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"topL":[30,6,0],"topR":[37,6,0],"lowL":[30,0,0],"lowR":[37,0,0],"shine":[31,8,0]},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"even","jump":0,"move":{"puffA":[32,13,0],"topL":[30.62,5.08,0],"topR":[36.54,5.08,0],"lowL":[30.62,0,0],"lowR":[36.54,0,0],"shine":[31.62,7.08,0]},"eyes":[3,0]},{"takes":2,"pace":"even","jump":0,"move":{"puffA":[32,18,0],"topL":[30.92,4.62,0],"topR":[36.31,4.62,0],"lowL":[30.92,0,0],"lowR":[36.31,0,0],"shine":[31.92,6.62,0]}},{"takes":5,"pace":"even","jump":0,"move":{"puffA":[32,29,0],"topL":[31.69,3.46,0],"topR":[35.73,3.46,0],"lowL":[31.69,0,0],"lowR":[35.73,0,0],"shine":[32.69,5.46,0]},"eyes":[3,-2]},{"takes":4,"pace":"even","jump":0,"move":{"puffA":[32,38,0],"puffB":[32,9,0],"topL":[32.31,2.54,0],"topR":[35.27,2.54,0],"lowL":[32.31,0,0],"lowR":[35.27,0,0],"shine":[33.31,4.54,0]},"eyes":[3,0]},{"takes":2,"pace":"even","jump":0,"move":{"puffA":[32,43,0],"puffB":[32,14,0],"topL":[32.62,2.08,0],"topR":[35.04,2.08,0],"lowL":[32.62,0,0],"lowR":[35.04,0,0],"shine":[33.62,4.08,0]}},{"takes":5,"pace":"even","jump":0,"move":{"puffA":[32,48,0],"puffB":[32,25,0],"topL":[33.38,0.92,0],"topR":[34.46,0.92,0],"lowL":[33.38,0,0],"lowR":[34.46,0,0],"shine":[34.38,2.92,0]}},{"takes":4,"pace":"even","jump":0,"move":{"puffB":[32,34,0],"puffC":[35,6,0],"topL":[34,0,0],"topR":[34,0,0],"lowL":[34,0,0],"lowR":[34,0,0],"shine":[35,2,0]},"eyes":[3,1]},{"takes":2,"pace":"even","jump":0,"move":{"puffB":[32,39,0],"puffC":[35,11,0],"topL":"away","topR":"away","lowL":"away","lowR":"away","shine":"away"}},{"takes":5,"pace":"even","jump":0,"move":{"puffB":[32,48,0],"puffC":[35,22,0]},"eyes":[3,-2]},{"takes":10,"pace":"even","jump":0,"move":{"puffC":[35,48,0]},"eyes":[3,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{"puffA":"away","puffB":"away","puffC":"away"},"eyes":[3,3]},{"takes":8,"pace":"smooth","jump":0,"move":{},"walk":12},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,3],"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-2,3],"feet":[3,3,0,0],"dip":-2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[2,3],"feet":[0,0,3,3]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"feet":[0,0,0,0],"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[6,6],"dip":1},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":0},{"takes":8,"pace":"smooth","jump":0,"move":{},"walk":0}]}' },
    "swooping": { word: "Swooping", name: "Swoops like a swallow", when: "waiting", lasts: 105, still: 60.9, text: '{"name":"Swoops like a swallow","when":"waiting","colors":{"s":"#4a6fd0","D":"#3553a8","W":"#b9d3f5"},"things":{"cape":{"picture":["....ssssssssssssssssssssssssssss....","...ssssssssssssssssssssssssssssss...","...ssssssssssssssssssssssssssssss...","..ssssssssssssssssssssssssssssssss..","..ssssssssssssssssssssssssssssssss..","..ssssssssssssssssssssssssssssssss..","..ssssssssssssssssssssssssssssssss..",".ssssssssssssssssssssssssssssssssss.",".ssssssssssssssssssssssssssssssssss.",".ssssssssssssssssssssssssssssssssss.","ssssssssssssssssssssssssssssssssssss","ssssssssssssssssssssssssssssssssssss","ssssssssssssssssssssssssssssssssssss","ssssssssssssssssssssssssssssssssssss","DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD","DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD"],"comes":"below","isBehind":true,"isOnHead":false},"swallow":{"picture":["......DDDD..........",".......DDDDD........","sss.....DDDDDD......",".sssss...DDDDDsss...","...ssssssssssssssss.",".....sssssssssskkssY","...ssssWWWWWWWoosss.",".sssss...WWWWWoo....","sss................."],"comes":"above","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"swallow":[-23,37,0]},"eyes":[-3,-3]},{"takes":3,"pace":"smooth","jump":0,"move":{"swallow":[-18,33,0]},"dip":4},{"takes":3,"pace":"even","jump":0,"move":{"swallow":[-4,22,0]},"eyes":[0,-3]},{"takes":3,"pace":"even","jump":0,"move":{"swallow":[12,20,0]},"eyes":[3,-3]},{"takes":3,"pace":"even","jump":0,"move":{"swallow":[28,31,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"swallow":"away"},"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"cape":[-6,2,0]},"look":"happy"},{"takes":4,"pace":"even","jump":0,"move":{"cape":[-12,2,0]},"look":"open","eyes":[-2,0],"feet":[2,0,2,0],"walk":-6},{"takes":4,"pace":"even","jump":0,"move":{"cape":[-18,2,0]},"feet":[0,0,0,0],"walk":-12},{"takes":4,"pace":"smooth","jump":0,"move":{"cape":[-18,0,0]},"eyes":[3,-1],"dip":1},{"takes":10,"pace":"even","jump":12,"move":{"cape":[-7,4,11]},"arms":[4,9],"feet":[3,3,3,3],"dip":0,"walk":12},{"takes":3,"pace":"smooth","jump":0,"move":{"cape":[6,0,0]},"arms":[0,0],"feet":[0,0,0,0],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,-1],"dip":0},{"takes":10,"pace":"even","jump":12,"move":{"cape":[-1,4,11]},"arms":[9,4],"feet":[3,3,3,3],"dip":0,"walk":-6},{"takes":3,"pace":"smooth","jump":0,"move":{"cape":[-12,0,0]},"arms":[0,0],"feet":[0,0,0,0],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{"cape":[-12,2,0]},"eyes":[0,0],"dip":0},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[6,6]},{"takes":5,"pace":"smooth","jump":0,"move":{"cape":"away"},"arms":[0,0]}]}' },
    "symbioting": { word: "Symbioting", name: "Gives a small bird a ride", when: "waiting", lasts: 90, still: 50.9, text: '{"name":"Gives a small bird a ride","when":"waiting","colors":{},"things":{"leaf":{"picture":["LL...","GLLL.",".GGLL"],"comes":"above","isBehind":false,"isOnHead":true},"body":{"picture":["........uu","bbbbbbbuuu","bbbuuuuuu.","wbbbuuuu..","wwwwwww...","...o..o..."],"comes":"above","isBehind":false,"isOnHead":true},"head":{"picture":["..bbbb","..bkbb","oobbbb","..bbbb"],"comes":"above","isBehind":false,"isOnHead":true}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-1,-3]},{"takes":6,"pace":"even","jump":0,"move":{"leaf":[2,10,0]}},{"takes":4,"pace":"even","jump":0,"move":{"leaf":[7,0,0]},"eyes":[0,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":9,"pace":"smooth","jump":0,"move":{"body":[15,0,0],"head":[12,5,0]},"eyes":[2,-3]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"head":[12,1,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"head":[12,5,0],"leaf":[8,5,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"look":"happy","feet":[2,0,2,0],"walk":-5},{"takes":4,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[0,2,0,2],"walk":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"feet":[0,0,0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,-3]},{"takes":9,"pace":"faster","jump":0,"move":{"body":"away","head":"away","leaf":"away"},"arms":[0,6]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0]}]}' },
    "synthesizing": { word: "Synthesizing", name: "Turns a knob, notes pop out", when: "waiting", lasts: 92, still: 49.9, text: '{"name":"Turns a knob, notes pop out","when":"waiting","colors":{"1":"#6c5ac8","2":"#4d3d9c","3":"#ef5fa7","4":"#2fb58a","5":"#3f9be8","z":"#e8a91c"},"things":{"synth":{"picture":[".1111111111111111111.","111111111111111111111","111111111111111111111","111111111111mmmmmmm11","111111111111mmmmmmm11","111111111111mmmmmmm11","111111111111mmmmmmm11","111111111111111111111","222222222222222222222","2wwwKKwwwKKwwwKKwwww2","2wwwKKwwwKKwwwKKwwww2","2wwwwwwwwwwwwwwwwwww2","222222222222222222222"],"comes":"below","isBehind":true,"isOnHead":false},"knob":{"picture":[".zzzz.","zzzzzz","zzzzzz","zzzzzz","zzzzzz",".zzzz."],"comes":"below","isBehind":true,"isOnHead":false},"mark":{"picture":["dd","dd"],"comes":"below","isBehind":true,"isOnHead":false},"noteA":{"picture":["..3333","..3333","..33..","..33..","..33..","3333..","3333..","3333.."],"comes":"grows","isBehind":false,"isOnHead":false},"noteB":{"picture":["..4444","..4444","..44..","..44..","..44..","4444..","4444..","4444.."],"comes":"grows","isBehind":false,"isOnHead":false},"noteC":{"picture":["..55555555","..55555555","..55....55","..55....55","..55....55","5555..5555","5555..5555","5555..5555"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"synth":[29,0,0],"knob":[32,6,0],"mark":[33,7,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"lean":3,"walk":1},{"takes":4,"pace":"smooth","jump":0,"move":{"mark":[34,10,1]},"eyes":[3,0],"arms":[0,3]},{"takes":3,"pace":"smooth","jump":0,"move":{"noteA":[32,13,0]},"eyes":[3,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{"noteA":[31,20,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"mark":[35,7,1]},"eyes":[3,0],"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"noteB":[42,13,0]},"eyes":[3,-2]},{"takes":6,"pace":"smooth","jump":0,"move":{"noteB":[42,23,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"mark":[33,10,1]},"eyes":[3,0],"arms":[0,3]},{"takes":4,"pace":"smooth","jump":0,"move":{"mark":[35,8,2]},"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"noteC":[34,13,0]},"eyes":[3,-2]},{"takes":5,"pace":"smooth","jump":0,"move":{"noteC":[33,17,0],"noteA":[31,28,0],"noteB":[42,28,0]},"eyes":[1,-1],"lean":0,"walk":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"noteA":[31,26,0],"noteB":[42,28,0],"noteC":[33,16,0]},"look":"happy","arms":[4,1],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{"noteA":[31,28,0],"noteB":[42,26,0],"noteC":[33,18,0]},"arms":[1,4],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"noteA":[31,26,0],"noteB":[42,28,0],"noteC":[33,16,0]},"look":"happy","arms":[4,1],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{"noteA":[31,28,0],"noteB":[42,26,0],"noteC":[33,18,0]},"arms":[1,4],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"noteA":[31,26,0],"noteB":[42,28,0],"noteC":[33,16,0]},"look":"happy","arms":[4,1],"dip":2},{"takes":4,"pace":"smooth","jump":0,"move":{"noteA":[31,28,0],"noteB":[42,26,0],"noteC":[33,18,0]},"arms":[1,4],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"noteA":"away","noteB":"away","noteC":"away"},"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"synth":"away","knob":"away","mark":"away"},"look":"open"}]}' },
    "tempering": { word: "Tempering", name: "Checks the chocolate", when: "waiting", lasts: 102, still: 55.9, text: '{"name":"Checks the chocolate","when":"waiting","colors":{"1":"#9a5a34","2":"#c98652","3":"#4f9be0","4":"#8fc4f2","5":"#f4f6fa","6":"#8c98ac","7":"#e0344a","8":"#e3b04a"},"things":{"spoon":{"picture":["888......","8888.....",".8888....","..888....","...888...","...888...","....888..","....888..",".....888.",".....888.","......888","......888"],"comes":"below","isBehind":false,"isOnHead":false},"meter":{"picture":[".666666.","66555566","65555556","65555556","65555556","65555556","65555556","65555556","65555556","65555556","65555556","65577556","65777756","65777756","66577566",".666666."],"comes":"below","isBehind":false,"isOnHead":false},"red":{"picture":["77","77","77","77","77","77","77"],"comes":"grows","isBehind":false,"isOnHead":false},"bowl":{"picture":["....1111111111....",".1112222111111111.","111111111111111111","441144444444411444","441144444444444444",".3333333333333333.",".3333333333333333.",".3333333333333333.","..33333333333333..","...333333333333...","....3333333333...."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"bowl":[30,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"spoon":[27,6,0]},"arms":[0,6]},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[30,6,0]},"eyes":[3,2],"lean":3},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[27,6,0]},"eyes":[2,2],"lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[30,6,0]},"eyes":[3,2],"lean":3},{"takes":5,"pace":"smooth","jump":0,"move":{"spoon":[27,6,0]},"eyes":[2,2],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{"spoon":"away"},"eyes":[2,1],"arms":[0,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"meter":[28,6,0]},"eyes":[3,0],"arms":[0,6]},{"takes":8,"pace":"smooth","jump":0,"move":{"red":[31,11,0]}},{"takes":6,"pace":"smooth","jump":0,"move":{"meter":[28,10,0],"red":[31,15,0]},"eyes":[3,-1],"arms":[0,9]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{},"look":"happy","dip":3},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"look":"happy","dip":3},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":7,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"meter":[28,6,0],"red":[31,11,0]},"look":"open","eyes":[3,0],"arms":[0,6]},{"takes":4,"pace":"smooth","jump":0,"move":{"red":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{"meter":"away"},"eyes":[1,0],"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"bowl":"away"},"eyes":[0,0]}]}' },
    "tinkering": { word: "Tinkering", name: "Tucks a spring into a clock", when: "waiting", lasts: 90, still: 22.9, text: '{"name":"Tucks a spring into a clock","when":"waiting","colors":{"1":"#2f9e8f","2":"#1f7468","3":"#fff3cf","4":"#33414f","5":"#8a9bb0","z":"#e8b02a"},"things":{"spring":{"picture":["55555555","55555555","55......","55555555","55555555","......55","55555555","55555555","55......","55555555","55555555"],"comes":"below","isBehind":false,"isOnHead":false},"cap":{"picture":["..zzzzzz..",".zzzzzzzz.","zzzzzzzzzz"],"comes":"below","isBehind":false,"isOnHead":false},"clock":{"picture":["..111111111111..",".11111111111111.","1111333333331111","1113333443333111","1133333443333311","1133333443333311","1133333444443311","1133333444443311","1113333333333111","1111333333331111",".11111111111111.","..222222222222..",".22..........22.",".22..........22."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"clock":[32,0,0],"spring":[36,2,0],"cap":[35,14,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"arms":[0,6],"lean":2,"walk":4},{"takes":2,"pace":"smooth","jump":0,"move":{"cap":[35,15,0]},"arms":[0,7]},{"takes":2,"pace":"smooth","jump":0,"move":{"cap":[35,14,0]},"arms":[0,6]},{"takes":3,"pace":"smooth","jump":0,"move":{"cap":[35,16,0],"spring":[36,5,0]},"eyes":[3,-1],"arms":[0,8]},{"takes":3,"pace":"slower","jump":0,"move":{"spring":[36,13,0],"cap":[35,24,0]},"eyes":[3,-3],"arms":[6,6],"lean":-3,"dip":-2,"walk":-3},{"takes":3,"pace":"smooth","jump":0,"move":{"spring":[36,7,0],"cap":[35,18,0]},"dip":0},{"takes":3,"pace":"smooth","jump":0,"move":{"spring":[36,12,0],"cap":[35,23,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"spring":[36,8,0],"cap":[35,19,0]},"arms":[2,2]},{"takes":3,"pace":"smooth","jump":0,"move":{"spring":[36,11,0],"cap":[35,22,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"spring":[36,9,0],"cap":[35,20,0]},"eyes":[3,-2],"arms":[0,0],"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"spring":[36,7,0],"cap":[35,18,0]},"eyes":[3,-1],"arms":[0,9],"lean":3,"dip":-3,"walk":5},{"takes":6,"pace":"smooth","jump":0,"move":{"spring":[36,3,0],"cap":[35,14,0]},"eyes":[3,0],"arms":[0,9],"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[1,0],"arms":[0,0],"lean":0,"walk":0},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":7,"pace":"smooth","jump":0,"move":{"clock":"away","spring":"away","cap":"away"},"look":"open"}]}' },
    "transfiguring": { word: "Transfiguring", name: "Turns a teacup into a mouse", when: "waiting", lasts: 84, still: 24.9, text: '{"name":"Turns a teacup into a mouse","when":"waiting","colors":{"1":"#4aa3a8","2":"#2f7d86"},"things":{"cup":{"picture":["111111111111....","111111111111....","11111111111122..","111111111111.222","222222222222..22","222222222222.222","11111111111122..",".1111111111.....","..11111111......"],"comes":"below","isBehind":false,"isOnHead":false},"mouse":{"picture":["..11......11........",".1cc1....1cc1.......",".1cc1....1cc1.......","..111111111111......","..111111111111......","..11ii1111ii1122....","..11ii1111ii11.222..","yyy1111cc1111yyy22..","..111111111111.222..","yyy1111111111yyy....","...1111111111.......","....yy....yy........"],"comes":"grows","isBehind":false,"isOnHead":false},"wand":{"picture":["........YY..","........YY..",".....vYYYYYY","..vvvvYYYYYY","vvvvv...YY..","vvv.....YY.."],"comes":"below","isBehind":false,"isOnHead":false},"spark":{"picture":["......YY......","......YY......",".YY...YY...YY.","..YY......YY..","..............","YYY........YYY","YYY........YYY","..............","..YY......YY..",".YY...YY...YY.","......YY......","......YY......"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"cup":[31,0,0]},"eyes":[3,2],"walk":-8},{"takes":6,"pace":"smooth","jump":0,"move":{"wand":[18,9,0]},"eyes":[2,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"wand":[18,15,0]},"eyes":[3,-1],"arms":[0,6]},{"takes":3,"pace":"smooth","jump":0,"move":{"wand":[22,9,0]},"eyes":[3,1],"arms":[0,0],"walk":-4},{"takes":3,"pace":"smooth","jump":0,"move":{"spark":[30,1,0],"mouse":[29,0,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"cup":"away","wand":[22,11,0]},"arms":[0,2]},{"takes":3,"pace":"smooth","jump":0,"move":{"spark":"away","wand":"away"},"arms":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":5,"pace":"smooth","jump":0,"move":{"mouse":[29,0,9]}},{"takes":2,"pace":"smooth","jump":0,"move":{}},{"takes":5,"pace":"smooth","jump":0,"move":{"mouse":[30,0,9]}},{"takes":3,"pace":"smooth","jump":0,"move":{}},{"takes":6,"pace":"smooth","jump":0,"move":{"mouse":"away"},"eyes":[3,2]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "transmogrifying": { word: "Transmogrifying", name: "Gets striped under a box", when: "waiting", lasts: 95, still: 37.5, text: '{"name":"Gets striped under a box","when":"waiting","colors":{"1":"#b98a52","2":"#8a6234","3":"#4b3f8f"},"things":{"stripes":{"picture":["333333333333333333333333","333333333333333333333333","........................","........................","........................","........................","........................","........................","333333333333333333333333","333333333333333333333333","........................","........................","333333333333333333333333","333333333333333333333333"],"comes":"grows","isBehind":false,"isOnHead":false},"box":{"picture":["2222222222222222222222222222222222","2222222222222222222222222222222222","1111111111111111111111111111111111","1111111111111111111111111111111111","1111111111111111111111111111111111","1111111111111111111111111111111111","1111111111111111qq1111111111111111","111111111111111qqqq111111111111111","11111111111111qqqqqq11111111111111","1111111111111qqqqqqqq1111111111111","111111111111qqqqqqqqqq111111111111","111111111111111qqqq111111111111111","111111111111111qqqq111111111111111","111111111111111qqqq111111111111111","111111111111111qqqq111111111111111","111111111111111qqqq111111111111111","1111111111111111111111111111111111","1111111111111111111111111111111111","1111111111111111111111111111111111","1111111111111111111111111111111111","2222222222222222222222222222222222","2222222222222222222222222222222222"],"comes":"above","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[0,-3]},{"takes":9,"pace":"faster","jump":0,"move":{"box":[-5,0,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"stripes":[0,5,0]},"eyes":[0,0]},{"takes":2,"pace":"smooth","jump":0,"move":{"box":[-6,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"box":[-4,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"box":[-6,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"box":[-4,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"box":[-6,0,0]}},{"takes":2,"pace":"smooth","jump":0,"move":{"box":[-4,0,0]}},{"takes":3,"pace":"smooth","jump":0,"move":{"box":[-5,0,0]}},{"takes":8,"pace":"smooth","jump":0,"move":{"box":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-3,1],"arms":[4,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[3,1],"arms":[0,4]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0]},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"open","eyes":[0,-2],"arms":[0,0]},{"takes":8,"pace":"faster","jump":0,"move":{"box":[-5,0,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"stripes":"away"},"eyes":[0,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"box":"away"}},{"takes":5,"pace":"smooth","jump":0,"move":{}}]}' },
    "transmuting": { word: "Transmuting", name: "Turns a gray lump to gold", when: "waiting", lasts: 98, still: 69.9, text: '{"name":"Turns a gray lump to gold","when":"waiting","colors":{"1":"#8d97a5","2":"#b9c2cd","3":"#f2b416","4":"#ffe36b","5":"#56657a","6":"#74859c","7":"#4fd05a"},"things":{"lump":{"picture":["..1111..",".122111.","11221111","11111111","11111111",".111111."],"comes":"grows","isBehind":false,"isOnHead":false},"gold":{"picture":["..3333..",".344333.","33443333","33333333","33333333",".333333."],"comes":"grows","isBehind":false,"isOnHead":false},"bubL":{"picture":[".77.","7777","7777",".77."],"comes":"grows","isBehind":false,"isOnHead":false},"bubR":{"picture":[".77.","7777","7777",".77."],"comes":"grows","isBehind":false,"isOnHead":false},"pot":{"picture":["..77777777777777..","666666666666666666","666666666666666666",".5555555555555555.","555555555555555555","555555555555555555","555555555555555555","555555555555555555",".5555555555555555.","..55555555555555..","..555........555..","..55..........55.."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"pot":[31,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"lump":[-11,0,0]},"eyes":[-3,3]},{"takes":6,"pace":"smooth","jump":0,"move":{"lump":[-9,14,0]},"eyes":[-3,1],"arms":[2,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"lump":[-9,11,0]},"arms":[0,0],"dip":1},{"takes":3,"pace":"faster","jump":0,"move":{"lump":[-9,21,0]},"eyes":[-2,-2],"arms":[9,0],"dip":-1},{"takes":9,"pace":"even","jump":0,"move":{"lump":[36,13,14]},"eyes":[3,-1],"arms":[6,0]},{"takes":3,"pace":"faster","jump":0,"move":{"lump":[36,3,0]},"eyes":[3,1],"arms":[2,0],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"lump":"away","bubL":[33,12,0],"gold":[36,3,0]},"arms":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"bubL":"away","bubR":[42,12,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"bubL":[34,12,0],"bubR":"away"}},{"takes":4,"pace":"smooth","jump":0,"move":{"bubL":"away","bubR":[42,12,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"bubR":"away"},"arms":[0,5],"lean":2},{"takes":6,"pace":"smooth","jump":0,"move":{"gold":[36,10,0]},"eyes":[3,-1]},{"takes":6,"pace":"smooth","jump":0,"move":{"gold":[25,18,7]},"eyes":[3,-2],"arms":[0,6],"lean":0},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":12,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":7,"pace":"smooth","jump":0,"move":{"pot":"away","gold":[27,0,0]},"look":"open","eyes":[0,0],"arms":[0,0]},{"takes":3,"pace":"smooth","jump":0,"move":{"gold":"away"}}]}' },
    "undulating": { word: "Undulating", name: "Sends a wave along his feet", when: "waiting", lasts: 101, still: 16.9, text: '{"name":"Sends a wave along his feet","when":"waiting","colors":{},"things":{"one":{"picture":["qqqq","qqqq"],"comes":"below","isBehind":false,"isOnHead":false},"two":{"picture":["oooo","oooo"],"comes":"below","isBehind":false,"isOnHead":false},"three":{"picture":["qqqq","qqqq"],"comes":"below","isBehind":false,"isOnHead":false},"four":{"picture":["oooo","oooo"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"two":[5,0,0],"three":[15,0,0],"four":[19,0,0]},"eyes":[0,3]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,1]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0],"arms":[6,0],"lean":-2},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,2,0],"two":[5,1,0]},"eyes":[-3,3],"arms":[2,0],"feet":[2,1,0,0],"lean":-2},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,1,0],"two":[5,2,0],"three":[15,1,0]},"eyes":[-1,3],"arms":[0,0],"feet":[1,2,1,0],"lean":-1},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"two":[5,1,0],"three":[15,2,0],"four":[19,1,0]},"eyes":[1,3],"feet":[0,1,2,1],"lean":1},{"takes":3,"pace":"smooth","jump":0,"move":{"two":[5,0,0],"three":[15,1,0],"four":[19,2,0]},"eyes":[3,3],"arms":[0,2],"feet":[0,0,1,2],"lean":2},{"takes":4,"pace":"smooth","jump":0,"move":{"three":[15,0,0],"four":[19,0,0]},"eyes":[3,0],"arms":[0,6],"feet":[0,0,0,0],"lean":2},{"takes":2,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"three":[15,1,0],"four":[19,2,0]},"eyes":[3,3],"arms":[0,2],"feet":[0,0,1,2],"lean":2},{"takes":3,"pace":"smooth","jump":0,"move":{"two":[5,1,0],"three":[15,2,0],"four":[19,1,0]},"eyes":[1,3],"arms":[0,0],"feet":[0,1,2,1],"lean":1},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,1,0],"two":[5,2,0],"three":[15,1,0],"four":[19,0,0]},"eyes":[-1,3],"feet":[1,2,1,0],"lean":-1},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,2,0],"two":[5,1,0],"three":[15,0,0]},"eyes":[-3,3],"arms":[2,0],"feet":[2,1,0,0],"lean":-2},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"two":[5,0,0]},"eyes":[-3,0],"arms":[5,0],"feet":[0,0,0,0],"lean":-2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0],"arms":[6,0],"lean":-2},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,2,0],"two":[5,1,0]},"eyes":[-3,3],"arms":[2,0],"feet":[2,1,0,0],"lean":-2},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,1,0],"two":[5,2,0],"three":[15,1,0]},"eyes":[-1,3],"arms":[0,0],"feet":[1,2,1,0],"lean":-1},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"two":[5,1,0],"three":[15,2,0],"four":[19,1,0]},"eyes":[1,3],"feet":[0,1,2,1],"lean":1},{"takes":3,"pace":"smooth","jump":0,"move":{"two":[5,0,0],"three":[15,1,0],"four":[19,2,0]},"eyes":[3,3],"arms":[0,2],"feet":[0,0,1,2],"lean":2},{"takes":4,"pace":"smooth","jump":0,"move":{"three":[15,0,0],"four":[19,0,0]},"eyes":[3,0],"arms":[0,6],"feet":[0,0,0,0],"lean":2},{"takes":2,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"three":[15,1,0],"four":[19,2,0]},"eyes":[3,3],"arms":[0,2],"feet":[0,0,1,2],"lean":2},{"takes":3,"pace":"smooth","jump":0,"move":{"two":[5,1,0],"three":[15,2,0],"four":[19,1,0]},"eyes":[1,3],"arms":[0,0],"feet":[0,1,2,1],"lean":1},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,1,0],"two":[5,2,0],"three":[15,1,0],"four":[19,0,0]},"eyes":[-1,3],"feet":[1,2,1,0],"lean":-1},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,2,0],"two":[5,1,0],"three":[15,0,0]},"eyes":[-3,3],"arms":[2,0],"feet":[2,1,0,0],"lean":-2},{"takes":3,"pace":"smooth","jump":0,"move":{"one":[1,0,0],"two":[5,0,0]},"eyes":[-3,0],"arms":[5,0],"feet":[0,0,0,0],"lean":-2},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0],"lean":0},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":5,"pace":"smooth","jump":0,"move":{"one":"away","two":"away","three":"away","four":"away"},"look":"open"}]}' },
    "unfurling": { word: "Unfurling", name: "Stretches with a fern", when: "waiting", lasts: 87, still: 45.9, text: '{"name":"Stretches with a fern","when":"waiting","colors":{"1":"#2f8f46","2":"#5fbf4f"},"things":{"frond":{"picture":[".......1111..","......1111...","......11.....","...22211.....","...222112222.","......112222.",".2222211.....",".222221122222","......1122222","22222211.....","2222221122222","......1122222",".2222211.....",".22222112222.","......112222.","...22211.....","...22211.....","......11.....","......11.....","......11.....","......11.....","......11....."],"comes":"grows","isBehind":false,"isOnHead":false},"curl":{"picture":["..11111..",".1111111.","111...111","11.....11","11..11.11","11..11111","11...111.","11......."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"curl":[38,0,0]},"eyes":[3,1]},{"takes":7,"pace":"smooth","jump":0,"move":{},"dip":4},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":20,"pace":"smooth","jump":0,"move":{"frond":[32,0,0],"curl":[38,19,0]},"eyes":[3,-3],"arms":[7,7],"dip":-2},{"takes":6,"pace":"smooth","jump":0,"move":{"curl":"away"},"arms":[9,9],"dip":-3},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":5,"pace":"smooth","jump":0,"move":{},"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{},"lean":-2},{"takes":5,"pace":"smooth","jump":0,"move":{},"lean":2},{"takes":5,"pace":"smooth","jump":0,"move":{},"lean":-2},{"takes":6,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"lean":0,"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"frond":"away"},"look":"open"}]}' },
    "vibing": { word: "Vibing", name: "Nods along to a lava lamp", when: "waiting", lasts: 96, still: 27.9, text: '{"name":"Nods along to a lava lamp","when":"waiting","colors":{},"things":{"lamp":{"picture":["....yyyyyy....","....yyyyyy....","...yyyyyyyy...","...VVVVVVVV...","...VVVVVVVV...","...VVVVVVVV...","...VVVVVVVV...","..VVVVVVVVVV..","..VVVVVVVVVV..","..VVVVVVVVVV..","..VVVVVVVVVV..","..VVVVVVVVVV..",".VVVVVVVVVVVV.",".VVVVVVVVVVVV.",".VVVVVVVVVVVV.",".VVVVVVVVVVVV.",".VVVVVVVVVVVV.",".VVVVVVVVVVVV.",".VccccccccccV.",".cccccccccccc.",".cccccccccccc.","..yyyyyyyyyy..","...yyyyyyyy...","...yyyyyyyy...","..yyyyyyyyyy..",".yyyyyyyyyyyy."],"comes":"below","isBehind":false,"isOnHead":false},"big":{"picture":[".cccc.","cccccc","cccccc","cccccc",".cccc."],"comes":"grows","isBehind":false,"isOnHead":false},"small":{"picture":[".cc.","cccc","cccc",".cc."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"lamp":[32,0,0]},"eyes":[3,0]},{"takes":7,"pace":"smooth","jump":0,"move":{"big":[36,7,0]},"eyes":[3,1]},{"takes":7,"pace":"smooth","jump":0,"move":{"big":[36,11,0]},"eyes":[1,0]},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[36,14,0],"small":[34,5,0]},"look":"shut","eyes":[0,0],"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[36,16,0],"small":[34,8,0]},"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[36,17,0],"small":[34,10,0]},"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[37,14,0],"small":[35,13,0]},"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[38,10,0],"small":[35,16,0]},"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[38,6,0],"small":[36,18,0]},"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"big":[38,5,0],"small":[36,17,0]},"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"big":"away","small":[36,13,0]},"dip":0},{"takes":6,"pace":"smooth","jump":0,"move":{"small":[36,9,0]},"dip":3},{"takes":6,"pace":"smooth","jump":0,"move":{"small":[36,5,0]},"dip":0},{"takes":7,"pace":"smooth","jump":0,"move":{"small":"away"},"look":"happy"},{"takes":7,"pace":"smooth","jump":0,"move":{"lamp":"away"},"look":"open"}]}' },
    "waddling": { word: "Waddling", name: "Leads three ducklings", when: "waiting", lasts: 94, still: 38.9, text: '{"name":"Leads three ducklings","when":"waiting","colors":{"1":"#f6cb35"},"things":{"grass":{"picture":["..g...g...","g.gg.gg.g.","gggggggggg","gggggggggg"],"comes":"below","isBehind":true,"isOnHead":false},"first":{"picture":["....111..","....1i1..","....111aa","1..1111..","1111111..",".111111..","..a..a..."],"comes":"below","isBehind":false,"isOnHead":false},"second":{"picture":["....111..","....1i1..","....111aa","1..1111..","1111111..",".111111..","..a..a..."],"comes":"below","isBehind":false,"isOnHead":false},"third":{"picture":["....111..","....1i1..","....111aa","1..1111..","1111111..",".111111..","..a..a..."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[2,0],"arms":[3,0],"feet":[3,3,0,0],"lean":3,"walk":4},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,3],"feet":[0,0,3,3],"lean":-3,"walk":8},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[3,0],"feet":[3,3,0,0],"lean":3,"walk":12},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-2,0,0]},"arms":[0,3],"feet":[0,0,3,3],"lean":-3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-2,0,0],"second":[-12,0,0]},"arms":[3,0],"feet":[3,3,0,0],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-1,1,0],"second":[-12,0,0],"third":[-22,0,0]},"arms":[0,3],"feet":[0,0,3,3],"lean":-3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-2,0,0],"second":[-11,1,0],"third":[-22,0,0],"grass":[40,0,0]},"arms":[3,0],"feet":[3,3,0,0],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-1,1,0],"second":[-12,0,0],"third":[-21,1,0],"grass":[30,0,0]},"arms":[0,3],"feet":[0,0,3,3],"lean":-3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-2,0,0],"second":[-11,1,0],"third":[-22,0,0],"grass":[20,0,0]},"arms":[3,0],"feet":[3,3,0,0],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-1,1,0],"second":[-12,0,0],"third":[-21,1,0],"grass":[10,0,0]},"arms":[0,3],"feet":[0,0,3,3],"lean":-3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-2,0,0],"second":[-11,1,0],"third":[-22,0,0],"grass":[0,0,0]},"arms":[3,0],"feet":[3,3,0,0],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-1,1,0],"second":[-12,0,0],"third":[-21,1,0],"grass":[-10,0,0]},"arms":[0,3],"feet":[0,0,3,3],"lean":-3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-2,0,0],"second":[-11,1,0],"third":[-22,0,0],"grass":[-20,0,0]},"arms":[3,0],"feet":[3,3,0,0],"lean":3},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-2,0,0],"second":[-12,0,0],"third":[-22,0,0],"grass":"away"},"eyes":[-3,1],"arms":[0,0],"feet":[0,0,0,0],"lean":0},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{"first":[-2,0,3],"second":[-12,0,3],"third":[-22,0,3]},"eyes":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":5,"pace":"smooth","jump":0,"move":{"first":"away","second":"away","third":"away"},"look":"open","eyes":[-1,0]},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,3],"feet":[0,0,3,3],"lean":-3,"walk":8},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[3,0],"feet":[3,3,0,0],"lean":3,"walk":4},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0],"feet":[0,0,0,0],"lean":0,"walk":0}]}' },
    "wandering": { word: "Wandering", name: "Reads a map upside down", when: "waiting", lasts: 107, still: 78.9, text: '{"name":"Reads a map upside down","when":"waiting","colors":{"s":"#6f86a8","W":"#cfe0f2"},"things":{"mountain":{"picture":["............WW............","...........WWWW...........","..........WWWWWW..........",".........WWWWWWWW.........","........WWWWWWWWWW........",".......ssssssssssss.......","......ssssssssssssss......",".....ssssssssssssssss.....","....ssssssssssssssssss....","...ssssssssssssssssssss...","..ssssssssssssssssssssss..",".ssssssssssssssssssssssss.","ssssssssssssssssssssssssss","gggggggggggggggggggggggggg","gggggggggggggggggggggggggg"],"comes":"below","isBehind":true,"isOnHead":false},"tree":{"picture":["....GGGGGG....","..GGGGGGGGGG..",".GGGGGGGGGGGG.","GGGGGGGGGGGGGG","GGGGGGGGGGGGGG","GGGGGGGGGGGGGG","gggggggggggggg","gggggggggggggg",".gggggggggggg.","..gggggggggg..",".....TTTT.....",".....TTTT.....",".....TTTT.....",".....TTTT.....",".....TTTT.....",".....TTTT....."],"comes":"below","isBehind":true,"isOnHead":false},"wrong":{"picture":[".......tttttt.......",".......tttttt.......","hggggggggggggggggggh","hggggggggggggggggggh","hssssssssssrrssrrssh","hhsssssssssrrssrrshh","hhhssssrrsssssssshhh","hhhhsssrrssssssshhhh","hhhhhsssssssssshhhhh","hhhhhhWWWrrWWWhhhhhh","hhhhhhhWWrrWWhhhhhhh","hhhhhhhtWWWWthhhhhhh","hhhhhhhttWWtthhhhhhh","hhhhhhhtttttthhhhhhh","hhhhhhh......hhhhhhh","hhhhhhh......hhhhhhh"],"comes":"grows","isBehind":false,"isOnHead":false},"right":{"picture":["hhhhhhh......hhhhhhh","hhhhhhh......hhhhhhh","hhhhhhhtttttthhhhhhh","hhhhhhhttWWtthhhhhhh","hhhhhhhtWWWWthhhhhhh","hhhhhhhWWrrWWhhhhhhh","hhhhhhWWWrrWWWhhhhhh","hhhhhsssssssssshhhhh","hhhhsssssssrrssshhhh","hhhssssssssrrsssshhh","hhsrrssrrssssssssshh","hssrrssrrssssssssssh","hggggggggggggggggggh","hggggggggggggggggggh",".......tttttt.......",".......tttttt......."],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[2,1],"arms":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{"wrong":[26,9,0]},"eyes":[3,-1]},{"takes":6,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"even","jump":0,"move":{"tree":[36,0,0]},"feet":[2,0,2,0]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[21,0,0]},"feet":[0,2,0,2]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[6,0,0]},"feet":[2,0,2,0]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[-9,0,0]},"feet":[0,2,0,2]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[-24,0,0]},"feet":[2,0,2,0]},{"takes":4,"pace":"smooth","jump":0,"move":{"tree":"away"},"eyes":[-3,0],"feet":[0,0,0,0]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,-1]},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"wrong":"away"},"arms":[0,1]},{"takes":4,"pace":"smooth","jump":0,"move":{"right":[26,9,0]},"arms":[0,3]},{"takes":5,"pace":"smooth","jump":0,"move":{},"dip":-1},{"takes":4,"pace":"even","jump":0,"move":{"tree":[-24,0,0]},"eyes":[-3,0],"feet":[0,2,0,2],"dip":0},{"takes":4,"pace":"even","jump":0,"move":{"tree":[-9,0,0]},"feet":[2,0,2,0]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[6,0,0]},"feet":[0,2,0,2]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[21,0,0],"mountain":[-24,0,0]},"feet":[2,0,2,0]},{"takes":4,"pace":"even","jump":0,"move":{"tree":[36,0,0],"mountain":[-22,0,0]},"feet":[0,2,0,2]},{"takes":4,"pace":"smooth","jump":0,"move":{"tree":"away"},"feet":[0,0,0,0]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "warping": { word: "Warping", name: "Lands hard, the floor sags", when: "waiting", lasts: 97, still: 22.9, text: '{"name":"Lands hard, the floor sags","when":"waiting","colors":{},"things":{"flatL":{"picture":["vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv","vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv"],"comes":"below","isBehind":true,"isOnHead":false},"flatR":{"picture":["vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv","vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv"],"comes":"below","isBehind":true,"isOnHead":false},"ballL":{"picture":[".ffff.","ffffff","ffffff","ffffff","ffffff",".ffff."],"comes":"grows","isBehind":false,"isOnHead":false},"ballR":{"picture":[".GGGG.","GGGGGG","GGGGGG","GGGGGG","GGGGGG",".GGGG."],"comes":"grows","isBehind":false,"isOnHead":false},"sagL":{"picture":["v....................................","vvv..................................",".vvvv................................","...vvvv..............................",".....vvvv............................",".......vvvv..........................",".........vvvv........................","...........vvvv......................",".............vvvvv...................","...............vvvvvvvvvvvvvvvvvvvvvv","..................vvvvvvvvvvvvvvvvvvv"],"comes":"below","isBehind":false,"isOnHead":false},"sagR":{"picture":["....................................v","..................................vvv","................................vvvv.","..............................vvvv...","............................vvvv.....","..........................vvvv.......","........................vvvv.........","......................vvvv...........","...................vvvvv.............","vvvvvvvvvvvvvvvvvvvvvv...............","vvvvvvvvvvvvvvvvvvv.................."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":3,"pace":"smooth","jump":0,"move":{"flatL":[-24,0,0],"flatR":[13,0,0]},"eyes":[0,3]},{"takes":6,"pace":"smooth","jump":0,"move":{"ballL":[-24,2,0],"ballR":[44,2,0]},"eyes":[2,1]},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"dip":2},{"takes":6,"pace":"smooth","jump":9,"move":{},"arms":[6,6],"dip":0},{"takes":3,"pace":"faster","jump":0,"move":{"sagL":[-24,0,0],"sagR":[13,0,0],"ballL":[-24,11,0],"ballR":[44,11,0]},"arms":[2,2],"dip":4},{"takes":3,"pace":"smooth","jump":0,"move":{"flatL":"away","flatR":"away"},"arms":[6,6],"dip":2},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":4},{"takes":5,"pace":"smooth","jump":0,"move":{},"eyes":[-3,0]},{"takes":4,"pace":"faster","jump":0,"move":{"ballL":[-18,8,0]}},{"takes":3,"pace":"even","jump":0,"move":{"ballL":[-12,5,0],"ballR":[38,8,0]}},{"takes":3,"pace":"even","jump":0,"move":{"ballL":[-6,2,0],"ballR":[32,5,0]},"eyes":[3,0]},{"takes":3,"pace":"even","jump":0,"move":{"ballR":[24,2,0]}},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0]},{"takes":7,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":5,"pace":"smooth","jump":9,"move":{"sagL":"away","sagR":"away","flatL":[-24,0,0],"flatR":[13,0,0],"ballL":[-20,2,10],"ballR":[40,2,10]},"look":"open","arms":[7,7],"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,0],"dip":1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"dip":0},{"takes":8,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{"ballL":"away","ballR":"away"}},{"takes":3,"pace":"smooth","jump":0,"move":{"flatL":"away","flatR":"away"}}]}' },
    "whatchamacalliting": { word: "Whatchamacalliting", name: "Presses an odd gadget", when: "waiting", lasts: 79, still: 37.9, text: '{"name":"Presses an odd gadget","when":"waiting","colors":{"1":"#7a62c4","2":"#5a459c"},"things":{"flag":{"picture":["ll.........","llGGGG.....","llGGGGGGG..","llGGGGGGGGG","llGGGGGGGGG","llGGGGGGG..","llGGGG.....","ll.........","ll.........","ll.........","ll........."],"comes":"below","isBehind":false,"isOnHead":false},"button":{"picture":["YYYY","YYYY","YYYY","YYYY","YYYY","YYYY","YYYY","YYYY","YYYY","YYYY","YYYY"],"comes":"below","isBehind":false,"isOnHead":false},"gadget":{"picture":[".11111111111111...","1111111111111111..","111111111qqqq111..","11111111qqqqqq11ll","11ww1111qqwwqq11ll","11ww1111qqwwqq11..","11111111qqqqqq11ll","111111111qqqq111ll","1111111111111111..","2222222222222222..","2222222222222222.."],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":8,"pace":"smooth","jump":0,"move":{"gadget":[30,0,0],"button":[32,2,0],"flag":[35,0,0]},"eyes":[3,2]},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"lean":2},{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[1,1],"lean":-1},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[0,-1],"arms":[5,5],"lean":0,"dip":-1},{"takes":5,"pace":"smooth","jump":0,"move":{}},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,0],"arms":[0,0],"dip":0},{"takes":5,"pace":"smooth","jump":0,"move":{},"arms":[0,6],"walk":5},{"takes":4,"pace":"smooth","jump":0,"move":{}},{"takes":3,"pace":"smooth","jump":0,"move":{"button":[32,0,0]},"arms":[0,3]},{"takes":3,"pace":"smooth","jump":0,"move":{"button":[32,2,0],"flag":[35,10,0]},"arms":[0,6]},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[2,-2],"arms":[0,0],"walk":0,"mouth":2},{"takes":6,"pace":"smooth","jump":0,"move":{},"mouth":0},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[1,0]},{"takes":11,"pace":"smooth","jump":0,"move":{},"look":"happy"}]}' },
    "wibbling": { word: "Wibbling", name: "Wobbles along with a jelly", when: "waiting", lasts: 77, still: 29.9, text: '{"name":"Wobbles along with a jelly","when":"waiting","colors":{"1":"#35b84f","2":"#7ee06a","3":"#23913c","4":"#8fa3b8","5":"#6b7f96"},"things":{"plate":{"picture":["..................","..................","..................","..................","..................","..................","..................","..................","..................","..................","..................","..................","444444444444444444","..55555555555555.."],"comes":"below","isBehind":false,"isOnHead":false},"base":{"picture":["..............","..............","..............","..............","..............","..............","..............","..............","..............","11111111111111","11111111111111","33333333333333"],"comes":"below","isBehind":false,"isOnHead":false},"low":{"picture":["............","............","............","............","............","............","112211111111","112211111111","112211111111"],"comes":"below","isBehind":false,"isOnHead":false},"high":{"picture":["..........","..........","..........","1122111111","1122111111","1122111111"],"comes":"below","isBehind":false,"isOnHead":false},"top":{"picture":[".222222.","12211111","12211111"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"plate":[30,0,0],"base":[32,2,0],"low":[33,5,0],"high":[34,8,0],"top":[35,11,0]},"eyes":[3,1]},{"takes":3,"pace":"smooth","jump":0,"move":{"low":[34,5,0],"high":[36,8,0],"top":[38,11,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[32,5,0],"high":[32,8,0],"top":[32,11,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[34,5,0],"high":[36,8,0],"top":[38,11,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[32,5,0],"high":[32,8,0],"top":[32,11,0]},"lean":-1},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[34,5,0],"high":[36,8,0],"top":[38,11,0]},"eyes":[2,0],"arms":[2,0],"lean":2},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[32,5,0],"high":[32,8,0],"top":[32,11,0]},"eyes":[1,0],"arms":[0,3],"lean":-2},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[34,5,0],"high":[36,8,0],"top":[38,11,0]},"look":"happy","arms":[3,0],"lean":2},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[32,5,0],"high":[32,8,0],"top":[32,11,0]},"eyes":[1,0],"arms":[0,3],"lean":-2},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[34,5,0],"high":[36,8,0],"top":[38,11,0]},"look":"happy","arms":[3,0],"lean":2},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[32,5,0],"high":[32,8,0],"top":[32,11,0]},"eyes":[1,0],"arms":[0,3],"lean":-2},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[34,5,0],"high":[36,8,0],"top":[38,11,0]},"look":"happy","arms":[3,0],"lean":2},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[32,5,0],"high":[33,8,0],"top":[33,11,0]},"arms":[0,1],"lean":-2},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[33,5,0],"high":[35,8,0],"top":[36,11,0]},"arms":[1,0],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"low":[33,5,0],"high":[34,8,0],"top":[35,11,0]},"arms":[0,0],"lean":0},{"takes":8,"pace":"smooth","jump":0,"move":{}},{"takes":7,"pace":"smooth","jump":0,"move":{"plate":"away","base":"away","low":"away","high":"away","top":"away"},"look":"open","eyes":[0,0]}]}' },
    "zesting": { word: "Zesting", name: "Grates a lemon", when: "waiting", lasts: 97, still: 32.9, text: '{"name":"Grates a lemon","when":"waiting","colors":{"1":"#f7cf2b","2":"#fbe98a","s":"#a3adba","S":"#5d6675"},"things":{"pile":{"picture":["...11...",".111111.","11111111"],"comes":"grows","isBehind":false,"isOnHead":false},"grater":{"picture":["...KKKKKK...","...KK..KK...","...KK..KK...","..ssssssss..","..sSSssSSs..","..ssssssss..","..sSSssSSs..","..ssssssss..",".ssSSssSSss.",".ssssssssss.",".ssSSssSSss.",".ssssssssss.","sssSSssSSsss","ssssssssssss","sssSSssSSsss","ssssssssssss","ssssssssssss"],"comes":"below","isBehind":false,"isOnHead":false},"lemon":{"picture":["...GG.....","..11111...",".1221111..","1121111111","1111111111",".11111111.","..111111.."],"comes":"below","isBehind":false,"isOnHead":false},"fleckA":{"picture":["111","111"],"comes":"grows","isBehind":false,"isOnHead":false},"fleckB":{"picture":["111","111"],"comes":"grows","isBehind":false,"isOnHead":false},"fleckC":{"picture":["111","111"],"comes":"grows","isBehind":false,"isOnHead":false}},"steps":[{"takes":7,"pace":"smooth","jump":0,"move":{"grater":[37,0,0]},"eyes":[3,1]},{"takes":6,"pace":"smooth","jump":0,"move":{"lemon":[27,7,0]}},{"takes":4,"pace":"smooth","jump":0,"move":{"lemon":[28,12,0]},"eyes":[3,0],"arms":[0,5]},{"takes":4,"pace":"faster","jump":0,"move":{"lemon":[28,7,0],"fleckA":[35,5,0]},"eyes":[3,1],"arms":[0,0],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"lemon":[28,12,0],"fleckA":[33,0,0]},"eyes":[3,0],"arms":[0,5],"lean":0},{"takes":4,"pace":"faster","jump":0,"move":{"lemon":[28,7,0],"fleckB":[35,5,0],"fleckA":"away","pile":[31,0,0]},"eyes":[3,1],"arms":[0,0],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"lemon":[28,12,0],"fleckB":[33,2,0]},"eyes":[3,0],"arms":[0,5],"lean":0},{"takes":4,"pace":"faster","jump":0,"move":{"lemon":[28,7,0],"fleckB":"away","fleckA":[35,5,0]},"eyes":[3,1],"arms":[0,0],"lean":1},{"takes":4,"pace":"smooth","jump":0,"move":{"lemon":[28,12,0],"fleckA":[33,2,0]},"eyes":[3,0],"arms":[0,5],"lean":0},{"takes":3,"pace":"faster","jump":0,"move":{"lemon":[28,7,0],"fleckA":"away","fleckC":[34,14,0]},"eyes":[2,0],"arms":[0,0],"lean":1},{"takes":5,"pace":"smooth","jump":0,"move":{"fleckC":[18,13,8]},"eyes":[1,0],"lean":0},{"takes":4,"pace":"smooth","jump":0,"move":{"fleckC":[18,13,0]},"look":"shut","dip":1},{"takes":2,"pace":"smooth","jump":0,"move":{"fleckC":[20,13,0]},"lean":2},{"takes":2,"pace":"smooth","jump":0,"move":{"fleckC":[16,13,0]},"lean":-2},{"takes":2,"pace":"smooth","jump":0,"move":{"fleckC":[20,13,0]},"lean":2},{"takes":2,"pace":"smooth","jump":0,"move":{"fleckC":[16,13,0]},"lean":-2},{"takes":4,"pace":"faster","jump":0,"move":{"fleckC":[18,0,0]},"lean":0,"dip":0},{"takes":4,"pace":"smooth","jump":0,"move":{"fleckC":"away"},"look":"open"},{"takes":4,"pace":"smooth","jump":0,"move":{},"eyes":[3,1]},{"takes":5,"pace":"smooth","jump":0,"move":{"lemon":[28,12,0]},"eyes":[1,0],"arms":[0,5]},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy"},{"takes":4,"pace":"smooth","jump":0,"move":{"lemon":[28,7,0]},"arms":[0,0]}]}' },
    "zigzagging": { word: "Zigzagging", name: "Weaves between cones", when: "waiting", lasts: 101.5, still: 28.9, text: '{"name":"Weaves between cones","when":"waiting","colors":{"1":"#fba51f","2":"#f3efe2","3":"#7a4a1e"},"things":{"farA":{"picture":["....11....","....11....","...1111...","...1221...","..122221..","..111111..",".11111111.","3333333333","3333333333"],"comes":"below","isBehind":true,"isOnHead":false},"farB":{"picture":["....11....","....11....","...1111...","...1221...","..122221..","..111111..",".11111111.","3333333333","3333333333"],"comes":"below","isBehind":true,"isOnHead":false},"nearA":{"picture":[".....11.....",".....11.....","....1111....","....1111....","...122221...","...122221...","..11111111..","..11111111..",".1222222221.",".1111111111.","333333333333","333333333333"],"comes":"below","isBehind":false,"isOnHead":false},"nearB":{"picture":[".....11.....",".....11.....","....1111....","....1111....","...122221...","...122221...","..11111111..","..11111111..",".1222222221.",".1111111111.","333333333333","333333333333"],"comes":"below","isBehind":false,"isOnHead":false}},"steps":[{"takes":6,"pace":"smooth","jump":0,"move":{},"eyes":[3,0]},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":2},{"takes":2.5,"pace":"even","jump":0,"move":{},"arms":[5,0],"feet":[3,0,3,0],"lean":3,"dip":0,"walk":4},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[40,0,0]},"arms":[5,0],"feet":[0,3,0,3],"lean":3,"dip":0,"walk":8},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[32.5,0,0]},"eyes":[-2,0],"arms":[2,2],"feet":[3,0,3,0],"lean":0,"dip":1,"walk":8},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[25,0,0]},"arms":[0,5],"feet":[0,3,0,3],"lean":-3,"dip":0,"walk":4},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[17.5,0,0]},"arms":[0,5],"feet":[3,0,3,0],"lean":-3,"dip":0,"walk":-4},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[10,0,0],"nearA":[38,0,0]},"arms":[0,5],"feet":[0,3,0,3],"lean":-3,"dip":0,"walk":-8},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[2.5,0,0],"nearA":[30.5,0,0]},"eyes":[3,0],"arms":[2,2],"feet":[3,0,3,0],"lean":0,"dip":1,"walk":-8},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[-5,0,0],"nearA":[23,0,0]},"arms":[5,0],"feet":[0,3,0,3],"lean":3,"dip":0,"walk":-4},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[-12.5,0,0],"nearA":[15.5,0,0]},"arms":[5,0],"feet":[3,0,3,0],"lean":3,"dip":0,"walk":4},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[-20,0,0],"nearA":[8,0,0],"farB":[40,0,0]},"arms":[5,0],"feet":[0,3,0,3],"lean":3,"dip":0,"walk":8},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":"away","nearA":[0.5,0,0],"farB":[32.5,0,0]},"eyes":[-2,0],"arms":[2,2],"feet":[3,0,3,0],"lean":0,"dip":1,"walk":8},{"takes":2.5,"pace":"even","jump":0,"move":{"nearA":[-7,0,0],"farB":[25,0,0]},"arms":[0,5],"feet":[0,3,0,3],"lean":-3,"dip":0,"walk":4},{"takes":2.5,"pace":"even","jump":0,"move":{"nearA":[-14.5,0,0],"farB":[17.5,0,0]},"arms":[0,5],"feet":[3,0,3,0],"lean":-3,"dip":0,"walk":-4},{"takes":2.5,"pace":"even","jump":0,"move":{"nearA":[-22,0,0],"farB":[10,0,0],"nearB":[38,0,0]},"arms":[0,5],"feet":[0,3,0,3],"lean":-3,"dip":0,"walk":-8},{"takes":2.5,"pace":"even","jump":0,"move":{"nearA":"away","farB":[2.5,0,0],"nearB":[30.5,0,0]},"eyes":[3,0],"arms":[2,2],"feet":[3,0,3,0],"lean":0,"dip":1,"walk":-8},{"takes":2.5,"pace":"even","jump":0,"move":{"farB":[-5,0,0],"nearB":[23,0,0]},"arms":[5,0],"feet":[0,3,0,3],"lean":3,"dip":0,"walk":-4},{"takes":2.5,"pace":"even","jump":0,"move":{"farB":[-12.5,0,0],"nearB":[15.5,0,0]},"arms":[5,0],"feet":[3,0,3,0],"lean":3,"dip":0,"walk":4},{"takes":2.5,"pace":"even","jump":0,"move":{"farB":[-20,0,0],"nearB":[8,0,0],"farA":[40,0,0]},"arms":[5,0],"feet":[0,3,0,3],"lean":3,"dip":0,"walk":8},{"takes":2.5,"pace":"even","jump":0,"move":{"farB":"away","nearB":[0.5,0,0],"farA":[32.5,0,0]},"eyes":[-2,0],"arms":[2,2],"feet":[3,0,3,0],"lean":0,"dip":1,"walk":8},{"takes":2.5,"pace":"even","jump":0,"move":{"nearB":[-7,0,0],"farA":[25,0,0]},"arms":[0,5],"feet":[0,3,0,3],"lean":-3,"dip":0,"walk":4},{"takes":2.5,"pace":"even","jump":0,"move":{"nearB":[-14.5,0,0],"farA":[17.5,0,0]},"arms":[0,5],"feet":[3,0,3,0],"lean":-3,"dip":0,"walk":-4},{"takes":2.5,"pace":"even","jump":0,"move":{"nearB":[-22,0,0],"farA":[10,0,0]},"arms":[0,5],"feet":[0,3,0,3],"lean":-3,"dip":0,"walk":-8},{"takes":2.5,"pace":"even","jump":0,"move":{"nearB":"away","farA":[2.5,0,0]},"eyes":[3,0],"arms":[2,2],"feet":[3,0,3,0],"lean":0,"dip":1,"walk":-8},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[-5,0,0]},"arms":[5,0],"feet":[0,3,0,3],"lean":3,"dip":0,"walk":-4},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[-12.5,0,0]},"arms":[5,0],"feet":[3,0,3,0],"lean":3,"dip":0,"walk":4},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":[-20,0,0]},"arms":[5,0],"feet":[0,3,0,3],"lean":3,"dip":0,"walk":8},{"takes":2.5,"pace":"even","jump":0,"move":{"farA":"away"},"eyes":[-2,0],"arms":[2,2],"feet":[3,0,3,0],"lean":0,"dip":1,"walk":8},{"takes":3,"pace":"smooth","jump":0,"move":{},"eyes":[0,0],"arms":[0,0],"feet":[0,0,0,0],"lean":0,"dip":1,"walk":0},{"takes":3,"pace":"smooth","jump":0,"move":{},"dip":0},{"takes":9,"pace":"smooth","jump":0,"move":{},"look":"happy","arms":[4,4]},{"takes":4,"pace":"smooth","jump":0,"move":{},"arms":[0,0]}]}' }
  };

  // page/cli.ts
  var CLI = { "accomplishing": '{"name":"Plants a flag on a mound","when":"waiting","things":{"mound":{"picture":["..gggggg..","gggggggggg","gggggggggg"]},"flag":{"comes":"above","picture":["TTrrrr..","TTrrrrrr","TTrrrrrr","TT..rrrr","TT......","TT......"]}},"steps":[{"takes":7,"eyes":[3,1],"move":{"mound":[28,0]}},{"takes":7,"eyes":[3,-3],"move":{"flag":[32,20]}},{"takes":5,"arms":[0,8],"eyes":[3,-2]},{"takes":3,"pace":"faster","dip":2,"arms":[0,3],"eyes":[3,1],"move":{"flag":[32,8]}},{"takes":3,"dip":0},{"takes":9,"eyes":[3,-2],"arms":[0,0]},{"takes":12,"look":"happy","dip":-2,"arms":[7,7]},{"takes":4,"dip":0,"arms":[0,0]},{"takes":4,"dip":-2,"arms":[7,7]},{"takes":10,"dip":0,"arms":[0,0]},{"takes":8,"look":"open","eyes":[0,0],"move":{"flag":"away","mound":"away"}}]}', "actioning": '{"name":"Snaps a film clapper","when":"waiting","things":{"board":{"picture":["kkkkkkkkkk","kkppppppkk","kkkkkkkkkk","kkppppkkkk"]},"open":{"comes":"grows","picture":["........pp","......kkpp","....ppkk..","..kkpp....","ppkk......","pp........"]},"shut":{"comes":"grows","picture":["ppkkppkkpp","pkkppkkppk"]}},"steps":[{"takes":8,"eyes":[3,1],"move":{"board":[28,0]}},{"takes":5,"eyes":[3,-2],"move":{"open":[28,16]}},{"takes":9},{"takes":4,"arms":[0,9]},{"takes":3,"pace":"faster","arms":[0,1],"dip":2,"look":"shut","move":{"open":"away","shut":[28,16]}},{"takes":3,"dip":0},{"takes":9,"look":"open","eyes":[3,0],"arms":[0,0]},{"takes":4,"look":"happy","dip":-2,"arms":[7,0]},{"takes":10},{"takes":4,"dip":1,"arms":[1,0]},{"takes":4,"dip":-2,"arms":[7,0]},{"takes":10},{"takes":7,"look":"open","dip":0,"arms":[0,0],"eyes":[0,0],"move":{"shut":"away","board":"away"}}]}', "actualizing": '{"name":"Makes a dotted box real","when":"waiting","things":{"dots":{"picture":["yy..yy..yy","..........","yy......yy","..........","yy..yy..yy"]},"box":{"comes":"grows","picture":["bbbboobbbb","bbbboobbbb","oooooooooo","bbbboobbbb","bbbboobbbb"]},"bow":{"comes":"above","picture":["oooo..oooo","..oooooo.."]}},"steps":[{"takes":8,"eyes":[3,1],"move":{"dots":[28,0]}},{"takes":9,"eyes":[3,0]},{"takes":5,"arms":[0,6]},{"takes":14,"pace":"even","move":{"box":[28,0]}},{"takes":4,"arms":[0,0]},{"takes":6,"eyes":[3,-2],"move":{"bow":[28,20]}},{"takes":6},{"takes":16,"look":"happy","arms":[4,4]},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"box":"away","dots":"away","bow":"away"}}]}', "architecting": '{"name":"Builds an arch out of blocks","when":"waiting","things":{"pillarL":{"picture":["bb","bb","uu","uu"]},"pillarR":{"picture":["bb","bb","uu","uu"]},"curveL":{"comes":"above","picture":[".ooo","oooo","ooo."]},"curveR":{"comes":"above","picture":["ooo.","oooo",".ooo"]},"key":{"comes":"above","picture":["rr","rr"]}},"steps":[{"takes":7,"eyes":[3,1],"move":{"pillarL":[28,0],"pillarR":[44,0]}},{"takes":7,"eyes":[3,-2],"move":{"curveL":[28,16]}},{"takes":7,"move":{"curveR":[40,16]}},{"takes":6,"eyes":[3,-3],"arms":[0,8],"move":{"key":[36,32]}},{"takes":7},{"takes":4,"pace":"faster","arms":[0,2],"move":{"key":[36,20]}},{"takes":3,"dip":1,"arms":[0,0]},{"takes":3,"dip":0},{"takes":8,"eyes":[3,-1]},{"takes":16,"look":"happy","arms":[4,4]},{"takes":9,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"pillarL":"away","pillarR":"away","curveL":"away","curveR":"away","key":"away"}}]}', "baking": '{"name":"Watches a loaf rise","when":"waiting","colors":{"k":"#4b3a36","B":"#e0a050"},"things":{"oven":{"behind":true,"picture":["yyyyyyyy","qqqqqqqq","qqkkkkqq","qqkkkkqq","qqkkkkqq","qqqqqqqq"]},"low":{"comes":"grows","picture":["BBBB"]},"high":{"comes":"grows","picture":["BBBB","BBBB"]},"steam":{"comes":"grows","picture":["pp","pp"]}},"steps":[{"takes":9,"eyes":[3,0],"move":{"oven":[32,0]}},{"takes":4,"move":{"low":[36,4]}},{"takes":9,"lean":3,"dip":2,"eyes":[3,1]},{"takes":8,"pace":"even","move":{"high":[36,4]}},{"takes":7,"lean":0,"dip":0,"eyes":[3,-1]},{"takes":5,"move":{"steam":[40,24]}},{"takes":10,"pace":"even","look":"shut","move":{"steam":[40,32]}},{"takes":4,"move":{"steam":"away"}},{"takes":14,"look":"happy","arms":[0,4]},{"takes":9,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"low":"away","high":"away","oven":"away"}}]}', "beaming": '{"name":"Smiles until he shines","when":"waiting","colors":{"z":"#fffaf0"},"things":{"rayL":{"comes":"grows","behind":true,"picture":["YYYY"]},"rayR":{"comes":"grows","behind":true,"picture":["YYYY"]},"rayUp":{"comes":"grows","behind":true,"picture":[".YY.",".YY."]},"diagL":{"comes":"grows","behind":true,"picture":["YY..","..YY"]},"diagR":{"comes":"grows","behind":true,"picture":["..YY","YY.."]},"grin":{"comes":"grows","picture":["zzzz"]}},"steps":[{"takes":6,"eyes":[2,-2]},{"takes":5,"eyes":[0,0]},{"takes":5,"look":"happy","move":{"grin":[8,8]}},{"takes":7},{"takes":6,"pace":"slower","arms":[3,3],"move":{"rayL":[-20,8],"rayR":[36,8],"rayUp":[8,32],"diagL":[-16,32],"diagR":[32,32]}},{"repeat":3,"steps":[{"takes":6,"move":{"rayL":[-16,8],"rayR":[32,8],"rayUp":[8,24],"diagL":[-12,24],"diagR":[28,24]}},{"takes":6,"move":{"rayL":[-20,8],"rayR":[36,8],"rayUp":[8,32],"diagL":[-16,32],"diagR":[32,32]}}]},{"takes":6,"arms":[0,0],"move":{"rayL":"away","rayR":"away","rayUp":"away","diagL":"away","diagR":"away"}},{"takes":8},{"takes":3,"move":{"grin":"away"}},{"takes":4,"look":"open"}]}', "beboppin": '{"name":"Bobs along to a bass line","when":"waiting","things":{"beret":{"comes":"above","onHead":true,"picture":["....vvvvvv....","vvvvvvvvvvvv..","vvvvvvvvvvvvvv"]},"bass":{"picture":["...TTTT...","....TT....","....TT....","..ooTToo..","..ooTToo..","...oTTo...","ooooTToooo","oooooooooo","..oooooo.."]},"note":{"comes":"grows","picture":["..cccc","..cc..","cccc..","cccc.."]}},"steps":[{"takes":7,"eyes":[3,0],"move":{"bass":[28,0]}},{"takes":8,"eyes":[0,-3],"move":{"beret":[-4,0]}},{"takes":4,"eyes":[3,0]},{"takes":4,"dip":2,"arms":[0,5],"move":{"note":[-20,8]}},{"takes":4,"dip":0,"arms":[0,1]},{"takes":4,"dip":2,"arms":[0,5],"move":{"note":[-20,16]}},{"takes":4,"dip":0,"arms":[0,1]},{"takes":4,"dip":2,"arms":[0,5],"look":"happy","move":{"note":[-20,24]}},{"takes":4,"dip":0,"arms":[0,1],"move":{"note":"away"}},{"takes":4,"dip":2,"arms":[0,5],"move":{"note":[-20,8]}},{"takes":4,"dip":0,"arms":[0,1]},{"takes":4,"dip":2,"arms":[0,5],"move":{"note":[-20,16]}},{"takes":4,"dip":0,"arms":[0,1]},{"takes":4,"dip":2,"arms":[0,5],"move":{"note":[-20,24]}},{"takes":4,"dip":0,"arms":[0,0],"move":{"note":"away"}},{"takes":6},{"takes":8,"look":"open","eyes":[0,0],"move":{"beret":"away","bass":"away"}}]}', "blanching": '{"name":"Blanches a carrot","when":"waiting","colors":{"z":"#f39a1f","s":"#a3adb8"},"things":{"carrot":{"comes":"above","picture":["g..g","gggg","zzzz","zzzz",".zz.",".zz."]},"pot":{"picture":["KKKKKKKKKK",".NNNNNNNN.",".NNNNNNNN."]},"bowl":{"picture":["..ff..ff..","bbbbbbbbbb",".bbbbbbbb.","..bbbbbb.."]},"steam1":{"comes":"grows","picture":[".ss.","ssss"]},"steam2":{"comes":"grows","picture":[".ss.","ssss"]}},"steps":[{"takes":6,"eyes":[3,1],"move":{"pot":[28,0]}},{"takes":5,"move":{"steam1":[40,16]}},{"takes":6,"arms":[0,8],"eyes":[3,-1],"move":{"carrot":[32,16]}},{"takes":4,"pace":"faster","arms":[0,2],"eyes":[3,1],"move":{"carrot":[32,4],"steam1":[40,24]}},{"takes":4,"move":{"steam1":"away","steam2":[40,16]}},{"takes":5,"move":{"steam2":[40,28]}},{"takes":5,"arms":[0,8],"eyes":[3,-1],"move":{"carrot":[32,16],"steam2":"away"}},{"takes":5,"move":{"pot":"away"}},{"takes":5,"move":{"bowl":[28,0]}},{"takes":3,"pace":"faster","arms":[0,2],"eyes":[3,1],"move":{"carrot":[32,4]}},{"repeat":4,"steps":[{"takes":2,"look":"shut","lean":2},{"takes":2,"lean":-2}]},{"takes":5,"look":"open","lean":0,"arms":[0,8],"eyes":[3,-1],"move":{"carrot":[32,16]}},{"takes":10,"look":"happy","eyes":[1,0]},{"takes":6,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"carrot":"away","bowl":"away"}}]}', "boogieing": '{"name":"Dances under a disco ball","when":"waiting","things":{"ball":{"comes":"above","picture":["..KKppKKpp..","KKppKKppKKpp","ppKKppKKppKK","KKppKKppKKpp","ppKKppKKppKK","..ppKKppKK.."]},"spotsL":{"comes":"grows","behind":true,"picture":["cccc....","cccc....","........","........","....ffff","....ffff"]},"spotsR":{"comes":"grows","behind":true,"picture":["....LLLL","....LLLL","........","........","cccc....","cccc...."]}},"steps":[{"takes":5,"eyes":[0,-3]},{"takes":9,"move":{"ball":[0,24]}},{"takes":5,"move":{"spotsL":[-24,0],"spotsR":[32,16]}},{"takes":4,"eyes":[2,0],"dip":2},{"repeat":3,"steps":[{"takes":4,"dip":-1,"lean":2,"arms":[1,8],"eyes":[3,-1],"move":{"spotsL":[-24,16],"spotsR":[32,0]}},{"takes":5},{"takes":4,"dip":1,"lean":-2,"arms":[8,1],"eyes":[-3,-1],"move":{"spotsL":[-24,0],"spotsR":[32,16]}},{"takes":5}]},{"takes":4,"dip":0,"lean":0,"arms":[7,7],"look":"happy","eyes":[0,0]},{"takes":8},{"takes":7,"look":"open","arms":[0,0],"move":{"ball":"away","spotsL":"away","spotsR":"away"}}]}', "boondoggling": '{"name":"Plaits a very long lanyard","when":"waiting","things":{"ends":{"picture":["oo......bb","..oo..bb.."]},"p1":{"comes":"grows","picture":["oooooo","bboobb"]},"p2":{"comes":"grows","picture":["bbbbbb","oobboo"]},"p3":{"comes":"grows","picture":["oooooo","bboobb"]},"p4":{"comes":"grows","picture":["bbbbbb","oobboo"]}},"steps":[{"takes":7,"eyes":[3,1],"move":{"ends":[28,0]}},{"takes":6,"arms":[0,6],"move":{"ends":[28,8],"p1":[32,0]}},{"takes":4,"arms":[0,2]},{"takes":6,"arms":[0,6],"eyes":[3,0],"move":{"ends":[28,16],"p2":[32,8]}},{"takes":4,"arms":[0,2]},{"takes":6,"arms":[0,7],"eyes":[3,-1],"move":{"ends":[28,24],"p3":[32,16]}},{"takes":4,"arms":[0,3]},{"takes":6,"arms":[0,8],"eyes":[3,-2],"move":{"ends":[28,32],"p4":[32,24]}},{"takes":4,"arms":[0,0]},{"takes":7,"eyes":[3,-1]},{"takes":14,"look":"happy","arms":[4,4]},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"ends":"away","p1":"away","p2":"away","p3":"away","p4":"away"}}]}', "booping": '{"name":"Boops a floating button","when":"waiting","things":{"button":{"comes":"above","picture":["..bbbbbb..","bbuubbuubb","bbbbbbbbbb","bbuubbuubb","..bbbbbb.."]}},"steps":[{"takes":10,"eyes":[3,-2],"move":{"button":[28,8]}},{"takes":9,"eyes":[3,0]},{"takes":4,"lean":-2,"arms":[0,2]},{"takes":2,"pace":"faster","lean":2,"arms":[0,5]},{"takes":5,"pace":"slower","eyes":[3,-3],"move":{"button":[28,24]}},{"takes":4,"lean":0,"arms":[0,0]},{"takes":10,"eyes":[3,0],"move":{"button":[28,8]}},{"takes":4,"lean":-2,"arms":[0,2]},{"takes":2,"pace":"faster","lean":2,"arms":[0,5]},{"takes":5,"pace":"slower","eyes":[3,-3],"look":"happy","move":{"button":[28,24]}},{"takes":14,"lean":0,"arms":[4,4]},{"takes":7,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"button":"away"}}]}', "bootstrapping": '{"name":"Pulls a boot up by its strap","when":"waiting","things":{"shaft":{"picture":["oooo..","o..o..","TTTTTT","TTTTTT","TTTTTT","TTTTTT"]},"foot":{"picture":["TTTTTTTTTT","TTTTTTTTTT","oooooooooo"]}},"steps":[{"takes":8,"eyes":[3,1],"move":{"shaft":[28,0],"foot":[28,0]}},{"takes":8},{"takes":4,"dip":2,"arms":[0,5],"eyes":[3,0]},{"takes":6,"look":"shut","dip":-1,"arms":[0,7],"move":{"shaft":[28,4]}},{"takes":4,"look":"open","dip":2,"arms":[0,6]},{"takes":7,"look":"shut","dip":-3,"arms":[0,9],"move":{"shaft":[28,8]}},{"takes":4,"look":"open","dip":0,"arms":[0,0],"eyes":[3,-1]},{"takes":8},{"takes":14,"look":"happy","arms":[5,5]},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"shaft":"away","foot":"away"}}]}', "bunning": '{"name":"Becomes a burger","when":"waiting","colors":{"b":"#d9982b","l":"#62b96c"},"things":{"bottom":{"picture":["bbbbbbbbbbbbbbbb"]},"leaf":{"comes":"above","onHead":true,"picture":["llllllllllllllll"]},"top":{"comes":"above","onHead":true,"picture":["..bbbbbbbbbbbb..","bbbbbbbbbbbbbbbb"]}},"steps":[{"takes":8,"eyes":[0,2],"move":{"bottom":[-4,0]}},{"takes":6,"eyes":[0,-3],"arms":[0,0]},{"takes":10,"pace":"faster","move":{"leaf":[-4,0]}},{"takes":3,"dip":1,"look":"shut"},{"takes":4,"dip":0,"look":"open","eyes":[0,-3]},{"takes":10,"pace":"faster","move":{"top":[-4,4]}},{"takes":3,"dip":1,"look":"shut"},{"takes":4,"dip":0,"look":"happy"},{"takes":22,"look":"happy"},{"takes":8,"look":"open","eyes":[0,-2],"move":{"top":"away","leaf":"away"}},{"takes":6,"eyes":[0,0],"move":{"bottom":"away"}}]}', "burrowing": '{"name":"Digs in, pops up over there","when":"waiting","colors":{},"things":{"trail":{"behind":true,"picture":["TTTTTTTTTTTTTTTTTT"]},"mound":{"picture":["..TTTTTTTTTTTTTTTT..","TTTTTTTTTTTTTTTTTTTT"]},"clodL":{"comes":"grows","picture":["TTTT","TTTT"]},"clodR":{"comes":"grows","picture":["TTTT","TTTT"]}},"steps":[{"takes":6,"walk":-12,"feet":[2,0,2,0]},{"takes":3,"feet":[0,0,0,0],"eyes":[0,3]},{"takes":5,"dip":2,"arms":[5,5],"move":{"mound":[-20,0]}},{"takes":2,"move":{"clodL":[-12,0],"clodR":[4,0]}},{"takes":8,"arms":[0,0],"move":{"clodL":[-24,0,24],"clodR":[28,0,24]}},{"takes":3,"eyes":[0,0],"move":{"clodL":"away","clodR":"away"}},{"takes":5,"dip":4,"move":{"trail":[-20,0]}},{"takes":16,"pace":"even","walk":12,"eyes":[3,0],"move":{"mound":[4,0]}},{"takes":3,"eyes":[0,0]},{"takes":5,"dip":-2,"jump":8,"look":"happy","arms":[7,7]},{"takes":5,"dip":0,"jump":0},{"takes":12,"arms":[3,3]},{"takes":6,"look":"open","arms":[0,0],"move":{"mound":"away","trail":"away"}},{"takes":8,"walk":0,"feet":[2,0,2,0]},{"takes":3,"feet":[0,0,0,0]}]}', "calculating": '{"name":"Counts on an abacus","when":"waiting","colors":{},"things":{"frame":{"behind":true,"picture":["TTTTTTTTTTTTTTTT","TT............TT","TT............TT","TTyyyyyyyyyyyyTT","TT............TT","TTyyyyyyyyyyyyTT","TT............TT","TTTTTTTTTTTTTTTT"]},"top1":{"picture":["rrrr","rrrr"]},"top2":{"picture":["rrrr","rrrr"]},"low":{"picture":["oooo","oooo"]}},"steps":[{"takes":6,"walk":-12,"feet":[2,0,2,0],"eyes":[3,0]},{"takes":7,"feet":[0,0,0,0],"move":{"frame":[16,0],"top1":[20,16],"top2":[32,16],"low":[20,8]}},{"takes":6,"eyes":[3,1]},{"takes":4,"lean":2,"arms":[0,2]},{"takes":7,"pace":"faster","move":{"low":[36,8]}},{"takes":6,"lean":0,"arms":[0,0],"eyes":[3,-1]},{"takes":4,"lean":2,"arms":[0,5]},{"takes":4,"move":{"top2":[36,16]}},{"takes":4},{"takes":4,"move":{"top1":[24,16]}},{"takes":6,"lean":0,"arms":[0,0],"eyes":[3,0]},{"takes":16,"look":"happy","arms":[5,5]},{"takes":7,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"frame":"away","top1":"away","top2":"away","low":"away"}},{"takes":6,"walk":0,"feet":[2,0,2,0]},{"takes":3,"feet":[0,0,0,0]}]}', "caramelizing": '{"name":"Caramel runs down a pudding","when":"waiting","colors":{"u":"#f0c95a","b":"#9c4a14","s":"#8a96a8"},"things":{"pudding":{"behind":true,"picture":["....uuuuuu....","..uuuuuuuuuu..","..uuuuuuuuuu..","..uuuuuuuuuu..","ssssssssssssss"]},"top":{"comes":"grows","picture":["..bbbbbb..","bbbbbbbbbb"]},"drips":{"comes":"grows","picture":["bbuubbuubb","uuuubbuuuu"]},"drop":{"comes":"grows","picture":["..bb..","bbbbbb","bbbbbb"]}},"steps":[{"takes":8,"walk":-8,"eyes":[3,0],"move":{"pudding":[20,0]}},{"takes":6,"eyes":[3,-3]},{"takes":6,"pace":"even","move":{"drop":[28,32]}},{"takes":5},{"takes":5,"pace":"faster","eyes":[3,-1],"move":{"drop":[28,16]}},{"takes":2,"dip":1,"move":{"top":[24,12],"drop":"away"}},{"takes":7,"dip":0,"eyes":[3,0]},{"takes":3,"move":{"drips":[24,4]}},{"takes":9,"eyes":[3,1]},{"takes":5,"look":"happy","arms":[0,5]},{"takes":20},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"walk":0,"move":{"drips":"away","top":"away","pudding":"away"}}]}', "cascading": '{"name":"Watches a fountain spill over","when":"waiting","colors":{"s":"#9a958c","l":"#a9def5"},"things":{"base":{"behind":true,"picture":["..ssssssss..","..ssssssss..","....ssss....","....ssss....","ssssssssssss","ssssssssssss"]},"crown":{"comes":"grows","behind":true,"picture":["ssss","ssss",".ss.",".ss."]},"jet":{"comes":"grows","picture":[".ff.","ffff"]},"high":{"comes":"grows","picture":["ff....ff","ff....ff","ff....ff","ff....ff"]},"low":{"comes":"grows","picture":["ff........ff","ff........ff","ff........ff","ff........ff"]},"glintH":{"comes":"grows","picture":["ll....ll","ll....ll"]},"glintL":{"comes":"grows","picture":["ll........ll","ll........ll"]}},"steps":[{"takes":7,"walk":-4,"eyes":[3,0],"move":{"base":[24,0]}},{"takes":4,"eyes":[3,-2],"move":{"crown":[32,24]}},{"takes":5,"eyes":[3,-3]},{"takes":3,"move":{"jet":[32,40]}},{"takes":4,"eyes":[3,-2],"move":{"high":[28,24]}},{"takes":4,"eyes":[3,0],"move":{"low":[24,8]}},{"repeat":3,"steps":[{"takes":2,"eyes":[3,-3],"move":{"glintH":[28,32],"glintL":"away"}},{"takes":4,"pace":"even","move":{"glintH":[28,24]}},{"takes":2,"eyes":[3,0],"move":{"glintH":"away","glintL":[24,16]}},{"takes":4,"pace":"even","move":{"glintL":[24,8]}}]},{"takes":2,"move":{"glintL":"away"}},{"takes":14,"look":"happy","arms":[0,5]},{"takes":3,"look":"open","arms":[0,0],"move":{"jet":"away","high":"away","low":"away"}},{"takes":3,"eyes":[3,0],"move":{"crown":"away"}},{"takes":7,"eyes":[0,0],"walk":0,"move":{"base":"away"}}]}', "catapulting": '{"name":"Fires a catapult over his head","when":"waiting","colors":{"s":"#8f99a3"},"things":{"base":{"behind":true,"picture":["..TTTT........","..TTTT........","TTTTTTTTTTTTTT","oooo......oooo","oooo......oooo"]},"down":{"comes":"grows","picture":["rrrr..........","..rrrrrrrr....","......rrrrrrrr"]},"up":{"comes":"grows","picture":["rr..rr","rrrrrr","..rr..","..rr..","..rr..","..rr.."]},"stone":{"comes":"above","picture":["ssss","ssss"]}},"steps":[{"takes":8,"walk":-8,"eyes":[3,0],"move":{"base":[20,0],"down":[20,16]}},{"takes":5,"eyes":[3,-2]},{"takes":7,"pace":"faster","move":{"stone":[40,20]}},{"takes":7,"lean":2,"eyes":[3,-1]},{"takes":5,"lean":0,"dip":3,"arms":[0,3]},{"takes":3,"arms":[0,0],"move":{"down":"away","up":[20,20],"stone":[32,36]}},{"takes":6,"pace":"even","eyes":[0,-3],"move":{"stone":[0,36,4]}},{"takes":6,"pace":"faster","eyes":[-3,1],"move":{"stone":[-24,0]}},{"takes":3,"dip":4},{"takes":9,"dip":0},{"takes":5,"look":"happy","arms":[6,6],"jump":4},{"takes":4,"jump":0},{"takes":14},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"walk":0,"move":{"up":"away","base":"away","stone":"away"}}]}', "cerebrating": '{"name":"Thinks until his brain grows","when":"waiting","colors":{"c":"#f08fb0","D":"#b8406f"},"things":{"small":{"comes":"grows","onHead":true,"picture":[".ccDDcc.","cccDDccc","cccccccc"]},"big":{"comes":"grows","onHead":true,"picture":["...ccccDDcccc...",".cccDDcDDcDDccc.","cDDccDcDDcDccDDc","cccDDccDDccDDccc","..cccccccccccc.."]}},"steps":[{"takes":6,"eyes":[0,-3]},{"takes":6,"move":{"small":[4,0]}},{"takes":8},{"takes":6,"look":"shut","dip":2,"arms":[3,3]},{"takes":3,"dip":3},{"takes":3,"dip":2},{"takes":3,"dip":3},{"takes":4,"dip":0,"look":"open","eyes":[0,-3],"arms":[0,0],"move":{"big":[-4,0]}},{"takes":2,"move":{"small":"away"}},{"takes":10},{"takes":5,"look":"happy","arms":[6,6]},{"takes":20},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"big":"away"}}]}', "channeling": '{"name":"Flips through the channels","when":"waiting","colors":{"s":"#8a5a3c","e":"#3aa655"},"things":{"tv":{"behind":true,"picture":["..yy......yy..","....yyyyyy....","ssssssssssssss","sskkkkkkkkkkss","sskkkkkkkkkkss","sskkkkkkkkkkss","sskkkkkkkkkkss","ssssssssssssss"]},"sun":{"comes":"grows","picture":["ffffffoooo","ffffffoooo","ffffffffff","eeeeeeeeee"]},"heart":{"comes":"grows","picture":["hhrrhhrrhh","hrrrrrrrrh","hhrrrrrrhh","hhhhrrhhhh"]},"bars":{"comes":"grows","picture":["rroogguuvv","rroogguuvv","rroogguuvv","rroogguuvv"]}},"steps":[{"takes":8,"walk":-8,"eyes":[3,0],"move":{"tv":[20,0]}},{"takes":4,"arms":[0,5]},{"takes":2,"arms":[0,2],"move":{"bars":[24,4]}},{"takes":12},{"takes":4,"arms":[0,5]},{"takes":2,"arms":[0,2],"move":{"sun":[24,4],"bars":"away"}},{"takes":13,"lean":1},{"takes":4,"lean":0,"arms":[0,5]},{"takes":2,"arms":[0,2],"move":{"heart":[24,4],"sun":"away"}},{"takes":7,"arms":[0,0]},{"takes":18,"look":"happy","arms":[3,3]},{"takes":2,"move":{"heart":"away"}},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"walk":0,"move":{"tv":"away"}}]}', "clauding": '{"name":"Meets another Clawd","when":"waiting","colors":{"x":"#d97757","i":"#191918"},"things":{"twin":{"picture":["..xxxxxxxxxxxx..","..xixxxxxixxxx..","xxxxxxxxxxxxxxxx","..xxxxxxxxxxxx..","..x.x.....x.x..."]},"hand":{"comes":"grows","picture":["xx","xx"]}},"steps":[{"takes":6,"walk":-12,"feet":[2,0,2,0],"eyes":[3,0]},{"takes":2,"feet":[0,0,0,0]},{"takes":8,"move":{"twin":[18,0]}},{"takes":7,"eyes":[3,0]},{"takes":4,"arms":[0,8]},{"takes":4,"arms":[0,3]},{"takes":4,"arms":[0,8]},{"takes":4,"arms":[0,0]},{"takes":2,"move":{"hand":[18,12]}},{"takes":4},{"takes":2,"move":{"hand":"away"}},{"takes":3},{"takes":2,"move":{"hand":[18,12]}},{"takes":6,"look":"happy"},{"takes":4,"arms":[0,8]},{"takes":16},{"takes":2,"arms":[0,0],"move":{"hand":"away"}},{"takes":7,"look":"open","move":{"twin":"away"}},{"takes":6,"walk":0,"feet":[2,0,2,0],"eyes":[0,0]},{"takes":2,"feet":[0,0,0,0]}]}', "coalescing": '{"name":"Two drops become one","when":"waiting","colors":{"f":"#4aa3e6","l":"#a8d8f8"},"things":{"a":{"comes":"grows","picture":["..ff..",".ffff.","ffffff",".ffff."]},"b":{"comes":"grows","picture":["..ff..",".ffff.","ffffff",".ffff."]},"big":{"comes":"grows","picture":["....ff....","...ffff...",".ffffffff.","ffllffffff","ffllffffff",".ffffffff."]}},"steps":[{"takes":9,"walk":-4,"eyes":[3,-3],"move":{"a":[12,24],"b":[38,24]}},{"takes":7},{"takes":9,"pace":"faster","eyes":[3,-2],"move":{"a":[26,24],"b":[30,24]}},{"takes":3,"move":{"big":[24,16]}},{"takes":4,"move":{"a":"away","b":"away"}},{"takes":6},{"takes":6,"pace":"faster","eyes":[3,0],"move":{"big":[24,0]}},{"takes":3,"dip":2},{"takes":5,"dip":0,"look":"happy","arms":[0,5]},{"takes":22},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"walk":0,"move":{"big":"away"}}]}', "cogitating": '{"name":"Gears turn over his head","when":"waiting","colors":{"s":"#7f93ad"},"things":{"a1":{"comes":"grows","picture":["..oo.oo.oo..","..oooooooo..","oooo....oooo","oooo....oooo","..oooooooo..","..oo.oo.oo.."]},"a2":{"comes":"grows","picture":["...oo..oo...","oooooooooooo","..oo....oo..","..oo....oo..","oooooooooooo","...oo..oo..."]},"b1":{"comes":"grows","picture":["..ss.ss.ss..","..ssssssss..","ssss....ssss","ssss....ssss","..ssssssss..","..ss.ss.ss.."]},"b2":{"comes":"grows","picture":["...ss..ss...","ssssssssssss","..ss....ss..","..ss....ss..","ssssssssssss","...ss..ss..."]}},"steps":[{"takes":4,"eyes":[0,-3]},{"takes":8,"move":{"a1":[-12,24],"b2":[12,24]}},{"takes":6},{"repeat":3,"steps":[{"takes":3,"move":{"a1":"away","a2":[-12,24],"b2":"away","b1":[12,24]}},{"takes":4,"eyes":[-2,-3]},{"takes":3,"move":{"a2":"away","a1":[-12,24],"b1":"away","b2":[12,24]}},{"takes":4,"eyes":[2,-3]}]},{"takes":12,"look":"happy","arms":[5,5]},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"a1":"away","b2":"away"}}]}', "combobulating": '{"name":"Puzzle pieces click together","when":"waiting","colors":{"e":"#3f9f6a","j":"#eab030"},"things":{"gold":{"comes":"above","picture":["...jjjj...","jjjjjjjjjj","..jjjjjjjj","..jjjjjjjj","jjjjjjjjjj","jjj....jjj"]},"green":{"comes":"above","picture":["...eeee.....","eeeeeeeeee..","eeeeeeeeeeee","eeeeeeeeeeee","eeeeeeeeee..","eee....eee.."]}},"steps":[{"takes":4,"eyes":[-3,-3]},{"takes":7,"move":{"green":[-20,24]}},{"takes":4,"eyes":[3,-3]},{"takes":7,"move":{"gold":[24,24]}},{"takes":6,"eyes":[-3,-3]},{"takes":6,"eyes":[0,-3],"arms":[6,6],"dip":1},{"takes":7,"pace":"faster","move":{"green":[-8,24],"gold":[12,24]}},{"takes":2,"dip":2,"look":"shut"},{"takes":4,"dip":0,"look":"open","eyes":[0,-3],"arms":[3,3]},{"takes":7},{"takes":20,"look":"happy","arms":[5,5]},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"gold":"away","green":"away"}}]}', "composing": '{"name":"Hums a tune","when":"waiting","things":{"one":{"comes":"grows","picture":["..bbbb","..bbbb","..bb.b","..bb..","bbbb..","bbbb.."]},"two":{"comes":"grows","picture":["..cccccccc","..cccccccc","..cc....cc","..cc....cc","cccc..cccc","cccc..cccc"]}},"steps":[{"takes":6,"eyes":[1,-1]},{"takes":4,"mouth":3,"lean":1,"eyes":[3,-1],"move":{"one":[32,8]}},{"takes":9,"pace":"even","mouth":1,"eyes":[3,-2],"move":{"one":[32,16]}},{"takes":4,"mouth":3,"lean":-1,"eyes":[-3,-1],"move":{"two":[-24,16]}},{"takes":9,"pace":"even","mouth":1,"eyes":[-3,-2],"move":{"two":[-24,20]}},{"takes":6,"lean":1,"mouth":3,"look":"shut","move":{"one":[32,20],"two":[-24,16]}},{"takes":6,"lean":-1,"mouth":1,"move":{"one":[32,16],"two":[-24,20]}},{"takes":6,"lean":1,"mouth":3,"move":{"one":[32,20],"two":[-24,16]}},{"takes":6,"lean":0,"mouth":0,"look":"happy","eyes":[0,0],"move":{"one":[32,16]}},{"takes":14},{"takes":8,"look":"open","move":{"one":"away","two":"away"}}]}', "computing": '{"name":"Watches a computer work","when":"waiting","colors":{"s":"#26333a"},"things":{"screen":{"picture":["yyyyyyyyyyyy","yyssssssssyy","yyssssssssyy","yyssssssssyy","yyssssssssyy","yyyyyyyyyyyy","..yyyyyyyy.."]},"a":{"comes":"grows","picture":["LLLLLL"]},"b":{"comes":"grows","picture":["LLLL"]},"smile":{"comes":"grows","picture":["........","........","........",".LL..LL.","........",".L....L.","..LLLL.."]}},"steps":[{"takes":9,"walk":-8,"eyes":[3,0],"move":{"screen":[24,0]}},{"takes":6,"lean":1,"arms":[0,2]},{"takes":3,"arms":[0,0],"move":{"a":[28,20]}},{"takes":5,"arms":[0,2]},{"takes":3,"arms":[0,0],"move":{"b":[28,12]}},{"takes":7,"lean":2},{"takes":3,"look":"shut","move":{"a":"away","b":"away"}},{"takes":5,"look":"open","lean":0},{"takes":4,"move":{"smile":[28,8]}},{"takes":9,"eyes":[3,-1]},{"takes":18,"look":"happy","arms":[4,4]},{"takes":8,"walk":0,"eyes":[0,0],"move":{"smile":"away","screen":"away"}}]}', "concocting": '{"name":"Mixes red and blue","when":"waiting","colors":{"1":"#8fc3e0","2":"#e8364f","3":"#3f86f0","4":"#9a5be0"},"things":{"red":{"picture":[".22.","2222","2222"]},"blue":{"picture":[".33.","3333","3333"]},"glass":{"picture":["...111111...","....1111....","....1111....","..11111111..",".1111111111.","111111111111"]},"low":{"comes":"grows","picture":["............","............","............","............",".2222222222.","222222222222"]},"full":{"comes":"grows","picture":["............","............","....4444....","..44444444..",".4444444444.","444444444444"]},"puff":{"comes":"grows","picture":["..444444..","4444444444","4444444444","..444444.."]}},"steps":[{"takes":7,"walk":-8,"eyes":[3,0],"move":{"glass":[24,0]}},{"takes":6,"eyes":[3,-1],"arms":[0,7],"move":{"red":[16,20]}},{"takes":4,"arms":[0,4],"move":{"red":[32,28,4]}},{"takes":4,"pace":"faster","arms":[0,0],"eyes":[3,1],"move":{"red":[32,4]}},{"takes":3,"move":{"low":[24,0],"red":[32,0]}},{"takes":6,"eyes":[3,-1],"arms":[0,7],"move":{"blue":[16,20]}},{"takes":4,"arms":[0,4],"move":{"blue":[32,28,4]}},{"takes":4,"pace":"faster","arms":[0,0],"eyes":[3,1],"move":{"blue":[32,4]}},{"takes":4,"move":{"full":[24,0],"blue":[32,0]}},{"takes":7,"lean":1,"move":{"red":"away","blue":"away"}},{"takes":4,"lean":0,"jump":3,"eyes":[3,-2],"move":{"puff":[28,24]}},{"takes":8,"jump":0,"pace":"even","look":"shut","move":{"puff":[28,32]}},{"takes":3,"move":{"puff":[28,48]}},{"takes":16,"look":"happy","arms":[4,4]},{"takes":8,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"low":"away","full":"away","glass":"away"}}]}', "considering": '{"name":"Weighs an apple and a banana","when":"waiting","things":{"apple":{"picture":["....gg..",".rrrrrr.","rrrrrrrr","rrrrrrrr","..rrrr.."]},"banana":{"picture":["........TT","YY....YYYY","YYYYYYYYY.","..YYYYYY.."]}},"steps":[{"takes":9,"eyes":[0,-1],"arms":[4,4],"move":{"apple":[-16,16],"banana":[24,16]}},{"takes":4,"eyes":[-3,0]},{"takes":7,"arms":[8,0],"lean":1,"move":{"apple":[-16,24],"banana":[24,12]}},{"takes":9,"eyes":[-3,-1]},{"takes":4,"eyes":[3,1]},{"takes":7,"arms":[0,8],"lean":-1,"eyes":[3,-1],"move":{"apple":[-16,12],"banana":[24,24]}},{"takes":9},{"takes":6,"arms":[4,4],"lean":0,"eyes":[0,0],"move":{"apple":[-16,16],"banana":[24,16]}},{"takes":5,"look":"shut"},{"takes":6,"look":"happy","arms":[8,8],"move":{"apple":[-16,20],"banana":[24,20]}},{"takes":14},{"takes":8,"look":"open","arms":[0,0],"move":{"apple":"away","banana":"away"}}]}', "contemplating": '{"name":"A flower looks back at him","when":"waiting","colors":{"1":"#2b1a10"},"things":{"flower":{"picture":[".vvvv..vvvv.","vvoooooooovv","vvoooooooovv","vvvvvvvvvvvv",".vvvv..vvvv.","....gg......","ggg.ggg.....",".ggggggggggg","....gg..ggg."]},"looks":{"comes":"grows","picture":["........","........","........","........","........","........","........","1oo1oooo","oooooooo"]},"blinks":{"comes":"grows","picture":["oooooooo","oooooooo"]}},"steps":[{"takes":9,"walk":-8,"eyes":[3,0],"move":{"flower":[24,0]}},{"takes":6,"eyes":[3,-1],"lean":2},{"takes":14},{"takes":4,"move":{"looks":[28,24]}},{"takes":7},{"takes":4,"lean":0,"jump":3,"eyes":[1,0]},{"takes":4,"look":"shut","jump":0},{"takes":7,"look":"open","eyes":[3,-1],"lean":1},{"takes":2,"move":{"blinks":[28,24]}},{"takes":2,"move":{"blinks":"away"}},{"takes":7},{"takes":18,"look":"happy","lean":0,"arms":[0,4]},{"takes":9,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"looks":"away","flower":"away"}}]}', "cooking": '{"name":"Stirs the soup","when":"waiting","things":{"hat":{"comes":"above","onHead":true,"picture":["..pppppppppppp..","pppppppppppppppp","pppppppppppppppp","..yyyyyyyyyyyy.."]},"spoon":{"behind":true,"picture":["tt","tt","tt","tt"]},"pot":{"picture":["..oooooooo..","bbbbbbbbbbbb","..bbbbbbbb..","..uuuuuuuu..","..uuuuuuuu.."]},"steam":{"comes":"grows","picture":["pp....pp","pp....pp"]}},"steps":[{"takes":7,"walk":-8,"eyes":[3,1],"move":{"pot":[24,0]}},{"takes":4,"eyes":[0,-3]},{"takes":6,"pace":"faster","move":{"hat":[-4,0]}},{"takes":2,"dip":1},{"takes":5,"dip":0,"eyes":[3,0],"arms":[0,5],"move":{"spoon":[28,16]}},{"repeat":3,"steps":[{"takes":5,"lean":2,"eyes":[3,1],"move":{"spoon":[40,16]}},{"takes":5,"lean":0,"eyes":[2,1],"move":{"spoon":[28,16]}}]},{"takes":4,"arms":[0,0],"move":{"spoon":"away"}},{"takes":3,"move":{"steam":[28,24]}},{"takes":6,"pace":"even","look":"shut","move":{"steam":[28,32]}},{"takes":12,"look":"happy","arms":[3,3]},{"takes":4,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"steam":[28,48]}},{"takes":8,"walk":0,"move":{"hat":"away","pot":"away"}}]}', "crafting": '{"name":"Cuts out a paper Clawd","when":"waiting","colors":{"s":"#3f97d6","K":"#17202a","z":"#aab4b8"},"things":{"sheet":{"picture":["ssssssssss","ssssssssss","ssssssssss","ssssssssss","ssssssssss","ssssssssss"]},"paper":{"picture":[".ssssssss.",".sKssssKs.","ssssssssss",".ssssssss.",".ss....ss."]},"open":{"comes":"grows","picture":[".rrrr...zzzz","rr..rrzzzz..",".rrrrrzz....",".rrrrrzz....","rr..rrzzzz..",".rrrr...zzzz"]},"closed":{"comes":"grows","picture":[".rrrr.......","rr..rr......",".rrrrrzzzzzz",".rrrrrzzzzzz","rr..rr......",".rrrr......."]}},"steps":[{"takes":8,"walk":-12,"eyes":[3,0],"arms":[0,2],"move":{"open":[16,0]}},{"takes":5},{"takes":3,"move":{"closed":[16,0],"open":"away"}},{"takes":3,"move":{"open":[16,0],"closed":"away"}},{"takes":7,"eyes":[3,1],"move":{"sheet":[28,0]}},{"takes":4,"move":{"open":[20,0]}},{"takes":3,"move":{"closed":[20,0],"open":"away"}},{"takes":3,"move":{"open":[20,0],"closed":"away"}},{"takes":3,"move":{"closed":[20,0],"open":"away"}},{"takes":4},{"takes":5,"arms":[0,0],"move":{"closed":"away"}},{"takes":3,"look":"shut","move":{"sheet":"away","paper":[28,0]}},{"takes":6,"look":"open","walk":-6},{"takes":4,"look":"happy","arms":[6,6],"jump":4,"move":{"paper":[28,8]}},{"takes":4,"jump":0,"move":{"paper":[28,0]}},{"takes":4,"jump":4,"move":{"paper":[28,8]}},{"takes":4,"jump":0,"move":{"paper":[28,0]}},{"takes":13},{"takes":8,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"paper":"away"}}]}', "creating": '{"name":"Paints a heart","when":"waiting","things":{"easel":{"picture":["....TTTT....","TTTTTTTTTTTT","hhhhhhhhhhhh","hhhhhhhhhhhh","hhhhhhhhhhhh","hhhhhhhhhhhh","TTTTTTTTTTTT",".TT......TT."]},"left":{"comes":"grows","picture":["....","....","....","....",".rr.","rrrr",".rrr","...r"]},"right":{"comes":"grows","picture":["....","....","....","....",".rr.","rrrr","rrr.","r..."]},"brush":{"picture":["....KKrr..","ooooKKrrrr"]}},"steps":[{"takes":9,"walk":-10,"eyes":[3,0],"move":{"easel":[24,0]}},{"takes":6,"arms":[0,2],"move":{"brush":[12,8]}},{"takes":5,"walk":-8,"arms":[0,5],"move":{"brush":[16,16]}},{"takes":6,"arms":[0,2],"move":{"brush":[16,8],"left":[28,8]}},{"takes":5,"walk":-4,"arms":[0,5],"move":{"brush":[24,16]}},{"takes":6,"arms":[0,2],"move":{"brush":[24,8],"right":[36,8]}},{"takes":6,"walk":-10,"arms":[0,0],"move":{"brush":"away"}},{"takes":8,"eyes":[3,-1],"lean":-1},{"takes":20,"look":"happy","lean":0,"arms":[4,4]},{"takes":9,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"left":"away","right":"away","easel":"away"}}]}', "crystallizing": '{"name":"Watches crystals grow","when":"waiting","colors":{"0":"#e0c6ff","1":"#b07cf0","2":"#7a42c8","3":"#f2a0d0","4":"#c94f98"},"things":{"left":{"comes":"grows","picture":["3...","334.","3344","3344"]},"mid":{"comes":"grows","picture":["..00..",".1002.","110022","110022","110022","110022","110022","110022"]},"right":{"comes":"grows","picture":["...4",".344","3344","3344","3344","3344"]}},"steps":[{"takes":6,"walk":-12,"eyes":[3,2]},{"takes":10,"pace":"even","move":{"left":[20,0]}},{"takes":7,"lean":2},{"takes":16,"pace":"even","lean":0,"eyes":[3,-2],"move":{"mid":[28,0]}},{"takes":6},{"takes":12,"pace":"even","eyes":[3,0],"move":{"right":[40,0]}},{"takes":5,"look":"shut"},{"takes":20,"look":"happy","arms":[5,5]},{"takes":9,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"left":"away","mid":"away","right":"away"}}]}', "cultivating": '{"name":"Waters a flower","when":"waiting","things":{"drop":{"comes":"grows","picture":[".ff.","ffff"]},"more":{"comes":"grows","picture":[".ff.","ffff"]},"can":{"picture":[".uuuu.....",".u..u...uu","uuuuuu.uu.","uuuuuuuu..","uuuuuu....","uuuuuu...."]},"sprout":{"comes":"grows","picture":["ggg..ggg","..gggg.."]},"flower":{"comes":"grows","picture":["rr.rr.rr","rrrrrrrr","rrrrrrrr","..rrrr..","...gg...","...gg...","gg.gg.gg",".gggggg."]},"soil":{"picture":["TTTTTTTTTT","TTTTTTTTTT"]}},"steps":[{"takes":8,"walk":-8,"eyes":[3,1],"move":{"soil":[28,0]}},{"takes":7,"arms":[0,4],"eyes":[3,0],"move":{"can":[20,8]}},{"takes":4,"move":{"drop":[40,20]}},{"takes":4,"pace":"faster","eyes":[3,1],"move":{"drop":[40,0]}},{"takes":4,"eyes":[3,0],"move":{"more":[40,20]}},{"takes":4,"pace":"faster","eyes":[3,1],"move":{"more":[40,0]}},{"takes":6,"move":{"sprout":[32,8]}},{"takes":6,"eyes":[3,1]},{"takes":6,"arms":[0,0],"move":{"can":"away","drop":"away","more":"away"}},{"takes":10,"eyes":[3,-1],"move":{"flower":[32,8]}},{"takes":6,"move":{"sprout":"away"}},{"takes":20,"look":"happy","arms":[5,5]},{"takes":9,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"flower":"away","soil":"away"}}]}', "deciphering": '{"name":"Taps a code until it smiles","when":"waiting","things":{"code":{"picture":["qqqqqqqqqq","qnnqnqnnnq","qqnqnqqqnq","qnqqnnqnqq","qnnqqnqnnq","qqqqqqqqqq"]},"code2":{"comes":"grows","picture":["qqqqqqqqqq","qnqnnqqnnq","qnqqnnqnqq","qnnqqnqnnq","qqnqnnqqnq","qqqqqqqqqq"]},"smile":{"comes":"grows","picture":["oooooooooo","ooonoonooo","ooonoonooo","onoooooono","oonnnnnnoo","oooooooooo"]}},"steps":[{"takes":9,"walk":-4,"eyes":[3,0],"move":{"code":[28,0]}},{"takes":7,"eyes":[3,2]},{"takes":6,"eyes":[3,-2]},{"takes":4,"arms":[0,6],"eyes":[3,0]},{"takes":2,"pace":"faster","arms":[0,0],"lean":2},{"takes":3,"lean":0,"move":{"code2":[28,0]}},{"takes":9,"eyes":[3,1]},{"takes":4,"arms":[0,6]},{"takes":2,"pace":"faster","arms":[0,0],"lean":2},{"takes":4,"lean":0,"move":{"smile":[28,0]}},{"takes":8,"eyes":[3,0],"move":{"code":"away","code2":"away"}},{"takes":20,"look":"happy","arms":[5,5]},{"takes":8,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"smile":"away"}}]}', "deliberating": '{"name":"Weighs an apple against a pear","when":"waiting","things":{"apple":{"comes":"above","picture":["..GG..","rrrrrr","rrrrrr",".rrrrr"]},"pear":{"comes":"above","picture":["..TT..","..LL..","LLLLLL","LLLLL."]}},"steps":[{"takes":7,"arms":[4,4],"eyes":[0,-2],"move":{"apple":[-12,16],"pear":[24,16]}},{"takes":7,"eyes":[-3,0]},{"takes":7,"eyes":[3,0]},{"takes":8,"eyes":[-3,-1],"arms":[8,0],"move":{"apple":[-12,20],"pear":[24,12]}},{"takes":5},{"takes":9,"eyes":[3,-1],"arms":[0,8],"move":{"apple":[-12,12],"pear":[24,20]}},{"takes":5},{"takes":7,"eyes":[0,0],"arms":[4,4],"move":{"apple":[-12,16],"pear":[24,16]}},{"takes":6,"look":"shut"},{"takes":6,"look":"open","eyes":[-3,-1],"arms":[8,0],"move":{"apple":[-12,20],"pear":"away"}},{"takes":18,"look":"happy"},{"takes":7,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"apple":"away"}}]}', "determining": '{"name":"Lets a coin decide","when":"waiting","things":{"low":{"picture":["ooYYYYoo",".oooooo."]},"top":{"picture":[".oooooo.","ooYYYYoo"]}},"steps":[{"takes":8,"eyes":[3,0],"move":{"top":[28,16],"low":[28,8]}},{"takes":7},{"takes":3,"dip":2,"eyes":[3,1]},{"takes":3,"dip":0,"arms":[0,7],"eyes":[3,-1],"pace":"even","move":{"top":[28,20],"low":[28,20]}},{"takes":3,"eyes":[3,-2],"pace":"even","move":{"top":[28,32],"low":[28,24]}},{"takes":3,"eyes":[3,-3],"pace":"even","move":{"top":[28,32],"low":[28,32]}},{"takes":3,"pace":"even","move":{"top":[28,40],"low":[28,32]}},{"takes":3,"pace":"even","move":{"top":[28,32],"low":[28,32]}},{"takes":3,"eyes":[3,-2],"pace":"even","move":{"top":[28,32],"low":[28,24]}},{"takes":3,"eyes":[3,-1],"pace":"even","move":{"top":[28,20],"low":[28,20]}},{"takes":3,"eyes":[3,0],"arms":[0,0],"move":{"top":[28,16],"low":[28,8]}},{"takes":10,"look":"shut"},{"takes":10,"look":"open","eyes":[3,0]},{"takes":22,"look":"happy","arms":[0,7],"move":{"top":[28,24],"low":[28,16]}},{"takes":8,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"top":"away","low":"away"}}]}', "dilly-dallying": `{"name":"Picks a flower's petals","when":"waiting","things":{"stem":{"picture":["....oooo....","....oooo....",".....gg.....",".....gg.....",".....gg.gg..",".....gggg...",".....gg.....",".....gg....."]},"left":{"comes":"grows","picture":["cccc","cccc"]},"right":{"comes":"grows","picture":["cccc","cccc"]},"top":{"comes":"grows","picture":[".cc.","cccc"]},"low":{"comes":"grows","picture":["cccc",".cc."]}},"steps":[{"takes":8,"walk":-12,"eyes":[3,0],"move":{"stem":[20,0]}},{"takes":5,"eyes":[3,-2],"move":{"left":[20,24],"right":[36,24],"top":[28,32],"low":[28,16]}},{"takes":7},{"takes":4,"lean":2,"arms":[0,9]},{"takes":9,"lean":0,"arms":[0,0],"eyes":[3,2],"move":{"left":[20,0]}},{"takes":6,"eyes":[0,-3]},{"takes":4,"lean":2,"arms":[0,9],"eyes":[3,-2]},{"takes":9,"lean":0,"arms":[0,0],"eyes":[3,2],"move":{"right":[36,0]}},{"takes":6,"eyes":[0,-3]},{"takes":4,"lean":2,"arms":[0,9],"eyes":[3,-2]},{"takes":10,"lean":0,"arms":[0,0],"eyes":[3,2],"move":{"top":[40,0]}},{"takes":13,"look":"happy"},{"takes":3,"look":"open","eyes":[3,0],"move":{"low":"away"}},{"takes":9,"walk":0,"look":"open","eyes":[0,0],"move":{"stem":"away","left":"away","top":"away","right":"away"}}]}`, "doing": '{"name":"Ticks the box","when":"waiting","things":{"box":{"picture":["KKKKKKKKKK","KK......KK","KK......KK","KK......KK","KK......KK","KKKKKKKKKK"]},"done":{"comes":"grows","picture":["gggggggggg","ggggggghhg","gggggghhgg","ghhgghhggg","gghhhhgggg","ggghhggggg"]}},"steps":[{"takes":9,"walk":-4,"eyes":[3,0],"move":{"box":[28,0]}},{"takes":9,"eyes":[3,1]},{"takes":6,"eyes":[0,0]},{"takes":6,"eyes":[3,0],"arms":[0,7],"lean":-2},{"takes":2,"pace":"faster","arms":[0,1],"lean":3},{"takes":3,"move":{"done":[28,0]}},{"takes":8,"lean":0,"arms":[0,0],"eyes":[3,0]},{"takes":4,"look":"happy","dip":2},{"takes":5,"jump":8,"dip":0,"arms":[6,6]},{"takes":22},{"takes":8,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"box":"away","done":"away"}}]}', "doodling": '{"name":"Draws a friend","when":"waiting","things":{"low":{"comes":"grows","picture":["..bbbbbbbb..","..b.b..b.b.."]},"high":{"comes":"grows","picture":["..bbbbbbbb..","..bb.bb.bb..","bbbbbbbbbbbb"]},"pencil":{"picture":["CCoooooohh..","CCoooooohhKK"]}},"steps":[{"takes":8,"walk":-12,"eyes":[3,1],"arms":[0,0],"move":{"pencil":[16,8]}},{"takes":6,"eyes":[3,2],"move":{"pencil":[8,0]}},{"takes":7,"pace":"even","move":{"low":[24,0],"pencil":[24,0]}},{"takes":5,"eyes":[3,0],"arms":[0,2],"move":{"pencil":[8,8]}},{"takes":7,"pace":"even","move":{"high":[24,8],"pencil":[24,8]}},{"takes":7,"arms":[0,0],"move":{"pencil":"away"}},{"takes":6,"eyes":[3,0]},{"takes":5,"look":"happy"},{"repeat":2,"steps":[{"takes":3,"arms":[7,7],"move":{"low":[24,8],"high":[24,16]}},{"takes":4,"arms":[0,0],"move":{"low":[24,0],"high":[24,8]}}]},{"takes":14},{"takes":4,"look":"open","eyes":[3,1],"move":{"high":"away"}},{"takes":7,"walk":0,"eyes":[0,0],"move":{"low":"away"}}]}', "ebbing": '{"name":"Waits for the tide to go out","when":"waiting","things":{"star":{"behind":true,"comes":"grows","picture":["...oo...","oooooooo",".oooooo.",".oo..oo."]},"seaL":{"behind":true,"picture":["ffffffffffffffffffff","ffffffffffffffffffff","bbbbbbbbbbbbbbbbbbbb","bbbbbbbbbbbbbbbbbbbb","bbbbbbbbbbbbbbbbbbbb","bbbbbbbbbbbbbbbbbbbb"]},"seaR":{"behind":true,"picture":["ffffffffffffffff","ffffffffffffffff","bbbbbbbbbbbbbbbb","bbbbbbbbbbbbbbbb","bbbbbbbbbbbbbbbb","bbbbbbbbbbbbbbbb"]},"near":{"picture":["bbbbbbbbbbbbbbbb","bbbbbbbbbbbbbbbb"]}},"steps":[{"takes":12,"eyes":[0,1],"move":{"seaL":[-24,0],"seaR":[16,0],"near":[-4,0]}},{"takes":6,"eyes":[-3,0]},{"takes":6,"eyes":[3,0],"move":{"star":[32,0]}},{"takes":30,"pace":"even","eyes":[3,1],"move":{"seaL":"away","seaR":"away","near":"away"}},{"takes":8,"lean":2,"dip":2},{"takes":22,"lean":0,"dip":0,"look":"happy","arms":[4,4]},{"takes":9,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"star":"away"}}]}', "effecting": '{"name":"Tips a row of dominoes","when":"waiting","things":{"a":{"picture":["bb","bb","bb","bb","bb","bb"]},"b":{"picture":["bb","bb","bb","bb","bb","bb"]},"c":{"picture":["bb","bb","bb","bb","bb","bb"]},"leanA":{"comes":"grows","picture":["...bb","..bbb","..bb.",".bb..","bbb..","bb..."]},"leanB":{"comes":"grows","picture":["...bb","..bbb","..bb.",".bb..","bbb..","bb..."]},"flat":{"comes":"grows","picture":["....bbb","..bbbb.","bbbb..."]}},"steps":[{"takes":9,"walk":-12,"eyes":[3,0],"move":{"a":[20,0],"b":[28,0],"c":[36,0]}},{"takes":7,"eyes":[3,-1]},{"takes":6,"arms":[0,6],"lean":-2},{"takes":2,"pace":"faster","arms":[0,2],"lean":3},{"takes":3,"move":{"a":"away","leanA":[20,0]}},{"takes":3,"lean":0,"arms":[0,0]},{"takes":3,"move":{"b":"away","leanB":[28,0]}},{"takes":3},{"takes":3,"move":{"c":"away","flat":[36,0]}},{"takes":9,"eyes":[3,1]},{"takes":20,"look":"happy","arms":[6,6]},{"takes":8,"walk":0,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"leanA":"away","leanB":"away","flat":"away"}}]}', "elucidating": '{"name":"Sheds light on a question","when":"waiting","things":{"light":{"comes":"grows","picture":["..YYYYYY..","..YYYYYY..",".YYYYYYYY.",".YYYYYYYY.","YYYYYYYYYY","YYYYYYYYYY","YYYYYYYYYY","YYYYYYYYYY"]},"ask":{"picture":[".vvvv.","vv..vv","...vv.","..vv..","......","..vv.."]},"aha":{"comes":"grows","picture":["vv","vv","vv","vv","..","vv"]},"lamp":{"comes":"above","picture":["..qqqqqq..","qqqqqqqqqq"]}},"steps":[{"takes":8,"walk":-4,"eyes":[3,1],"move":{"ask":[32,0]}},{"takes":8},{"takes":8,"eyes":[3,-3],"move":{"lamp":[28,32]}},{"takes":5,"arms":[0,9]},{"takes":4,"arms":[0,4],"move":{"light":[28,0]}},{"takes":9,"arms":[0,0],"eyes":[3,1]},{"takes":3,"move":{"ask":"away","aha":[36,0]}},{"takes":8},{"takes":20,"look":"happy","arms":[5,5]},{"takes":4,"look":"open","arms":[0,0],"move":{"light":"away"}},{"takes":8,"walk":0,"eyes":[0,0],"move":{"lamp":"away","aha":"away"}}]}', "embellishing": '{"name":"Puts a bow on a bow","when":"waiting","things":{"box":{"picture":["qqqqqqrrqqqqqq","qqqqqqrrqqqqqq","qqqqqqrrqqqqqq","qqqqqqrrqqqqqq"]},"bow":{"comes":"above","picture":["rrrr......rrrr","rrrrrrRRrrrrrr","rrrrrrRRrrrrrr","rrrr......rrrr"]},"bow2":{"comes":"above","picture":["ooo....ooo","ooooOOoooo","ooo....ooo"]}},"steps":[{"takes":9,"walk":-12,"eyes":[3,1],"move":{"box":[20,0]}},{"takes":6},{"takes":10,"eyes":[3,-2],"arms":[0,6],"move":{"bow":[20,16]}},{"takes":6,"arms":[0,0]},{"takes":8,"eyes":[0,0]},{"takes":6,"eyes":[3,-3]},{"takes":10,"arms":[0,9],"move":{"bow2":[24,32]}},{"takes":6,"arms":[0,0]},{"takes":22,"look":"happy","arms":[4,4]},{"takes":9,"walk":0,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"box":"away","bow":"away","bow2":"away"}}]}', "enchanting": '{"name":"Makes his mug float","when":"waiting","things":{"hat":{"comes":"above","onHead":true,"picture":[".....vv.....","....vvvv....","...vvvvvv...","..vvvvvvvv..","..oooooooo..","vvvvvvvvvvvv"]},"mug":{"picture":["TTTTTTTTqq","qqqqqqqq.q","qqqqqqqqqq","qqqqqqqq.."]},"spark":{"comes":"grows","picture":["..YY..","YYYYYY","..YY.."]}},"steps":[{"takes":8,"walk":-4,"eyes":[3,1],"move":{"mug":[28,0]}},{"takes":9,"eyes":[0,-3],"move":{"hat":[0,0]}},{"takes":6,"eyes":[3,0]},{"takes":5,"arms":[0,9],"eyes":[3,1]},{"takes":12,"eyes":[3,-1],"move":{"mug":[28,16]}},{"takes":4,"move":{"spark":[32,0]}},{"takes":6,"arms":[0,6],"move":{"mug":[28,24]}},{"takes":6,"arms":[0,9],"move":{"mug":[28,16]}},{"takes":20,"look":"happy"},{"takes":3,"look":"open","move":{"spark":"away"}},{"takes":8,"arms":[0,0],"eyes":[3,1],"move":{"mug":[28,0]}},{"takes":8,"walk":0,"eyes":[0,0],"move":{"mug":"away","hat":"away"}}]}', "envisioning": '{"name":"Sees a star in a crystal ball","when":"waiting","colors":{"B":"#5d58d0","M":"#a29ef5"},"things":{"ball":{"picture":["...BBBBBB...",".BBBBBBBBBB.","BBBBBBBBBBBB","BBBBBBBBBBBB",".BBBBBBBBBB.","...BBBBBB...","..OOOOOOOO..","..OOOOOOOO.."]},"mist":{"comes":"grows","picture":["..MMMM","..MMMM","MMMM..","MMMM.."]},"star":{"comes":"grows","picture":["...YY...","YYYYYYYY","..YYYY..",".YY..YY."]}},"steps":[{"takes":3,"eyes":[3,1],"walk":-4,"feet":[2,0,2,0]},{"takes":3,"walk":-8,"feet":[0,0,0,0]},{"takes":8,"move":{"ball":[24,0]}},{"takes":5,"lean":2,"arms":[0,6],"move":{"mist":[28,12]}},{"takes":6,"arms":[0,3],"move":{"mist":[36,12]}},{"takes":6,"arms":[0,6],"move":{"mist":[28,12]}},{"takes":3,"arms":[0,3],"move":{"mist":"away"}},{"takes":5,"lean":0,"arms":[0,0],"eyes":[3,-1],"move":{"star":[28,12]}},{"takes":8},{"takes":24,"look":"happy","arms":[4,4]},{"takes":3,"look":"open","arms":[0,0],"move":{"star":"away"}},{"takes":7,"move":{"ball":"away"}},{"takes":3,"walk":-4,"feet":[0,2,0,2]},{"takes":3,"eyes":[0,0],"walk":0,"feet":[0,0,0,0]}]}', "flambeing": '{"name":"Flames whoosh from his pan","when":"waiting","colors":{"R":"#f0452e"},"things":{"pan":{"picture":["KKKKKKKKKKKK","....KKKKKKKK"]},"small":{"comes":"grows","picture":["..aa..","aaaaaa"]},"big":{"comes":"grows","picture":["....RR..","R..RRR..","RRRRRRRR","RRaaaaRR","RaaaaaaR","aaYYYYaa"]},"wild":{"comes":"grows","picture":["..RR....","..RRR..R","RRRRRRRR","RRaaaaRR","RaaaaaaR","aaYYYYaa"]}},"steps":[{"takes":3,"eyes":[3,0],"walk":-4},{"takes":7,"arms":[0,2],"move":{"pan":[24,8]}},{"takes":5,"eyes":[3,-1],"move":{"small":[34,16]}},{"takes":8},{"takes":3,"pace":"faster","look":"shut","lean":-3,"arms":[6,2],"move":{"big":[32,16]}},{"takes":6,"look":"open","eyes":[3,-3],"move":{"small":"away"}},{"takes":3,"move":{"wild":[32,16]}},{"takes":6},{"takes":3,"move":{"wild":"away"}},{"takes":6,"lean":0,"arms":[0,2]},{"takes":3,"look":"happy","move":{"wild":[32,16]}},{"takes":6},{"takes":3,"move":{"wild":"away"}},{"takes":14,"arms":[5,2]},{"takes":4,"look":"open","eyes":[3,0],"arms":[0,2],"move":{"big":"away"}},{"takes":4},{"takes":6,"arms":[0,0],"move":{"pan":"away"}},{"takes":3,"eyes":[0,0],"walk":0}]}', "flowing": '{"name":"Sails a toy boat","when":"waiting","things":{"river":{"picture":["bbbbbbbbbbbbbbbb","bbbbbbbbbbbbbbbb"]},"ripple":{"comes":"grows","picture":["ffff....ffff","............"]},"boat":{"comes":"above","picture":["....YY....","....YYYY..","....YYYY..","....YYYYYY","rrrrrrrrrr",".rrrrrrrr."]}},"steps":[{"takes":3,"eyes":[3,1],"walk":-6,"feet":[2,0,2,0]},{"takes":3,"walk":-12,"feet":[0,0,0,0]},{"takes":6,"move":{"river":[16,0]}},{"takes":8,"eyes":[3,0],"arms":[0,3],"move":{"boat":[16,8]}},{"takes":4,"arms":[0,0],"move":{"ripple":[16,0]}},{"takes":14,"pace":"even","move":{"ripple":[24,0],"boat":[22,8]}},{"takes":2,"move":{"ripple":"away"}},{"takes":2,"move":{"ripple":[16,0]}},{"takes":14,"pace":"even","look":"happy","move":{"ripple":[24,0],"boat":[28,8]}},{"takes":5,"arms":[0,8]},{"takes":5,"arms":[0,3]},{"takes":5,"arms":[0,8]},{"takes":5,"arms":[0,3]},{"takes":2,"look":"open","arms":[0,0],"move":{"ripple":"away"}},{"takes":6,"move":{"boat":"away","river":"away"}},{"takes":3,"eyes":[0,0],"walk":-6,"feet":[0,2,0,2]},{"takes":3,"walk":0,"feet":[0,0,0,0]}]}', "fluttering": '{"name":"A butterfly lands on him","when":"waiting","things":{"folded":{"comes":"above","picture":["vv..vv","vvoovv","vvoovv","vv..vv"]},"wings":{"comes":"grows","behind":true,"picture":["vvvv......vvvv","vvvvvv..vvvvvv","vvccvvoovvccvv","..vvvvoovvvv..","..vvvv..vvvv.."]}},"steps":[{"takes":6,"eyes":[3,-2],"move":{"folded":[28,16]}},{"takes":3,"move":{"wings":[20,16]}},{"takes":5},{"takes":3,"move":{"wings":"away"}},{"takes":5,"eyes":[2,-3],"move":{"folded":[20,24]}},{"takes":3,"move":{"wings":[12,24]}},{"takes":4},{"takes":3,"move":{"wings":"away"}},{"takes":5,"eyes":[0,-3],"move":{"folded":[8,20]}},{"takes":3,"look":"shut","move":{"wings":[0,20]}},{"takes":9,"look":"happy"},{"takes":3,"move":{"wings":"away"}},{"takes":3,"move":{"wings":[0,20]}},{"takes":22},{"takes":3,"look":"open","eyes":[0,-3],"move":{"wings":"away"}},{"takes":6,"move":{"folded":"away"}},{"takes":4,"eyes":[0,0]}]}', "forging": '{"name":"Hammers out a sword","when":"waiting","colors":{"s":"#7d8799","l":"#a9b4c6"},"things":{"anvil":{"picture":["ssssssssss","...ssss...","..ssssss.."]},"bar":{"comes":"grows","picture":["aaaaaaaa"]},"hammer":{"picture":[".....llll","TTTTTllll",".....llll"]},"spark":{"comes":"grows","picture":["YY......YY","..YY..YY.."]},"sword":{"comes":"grows","picture":["..ll..","..ll..","..ll..","..ll..","..ll..","..ll..","oooooo","..TT.."]}},"steps":[{"takes":7,"eyes":[3,1],"move":{"anvil":[28,0]}},{"takes":4,"move":{"bar":[30,12]}},{"takes":6,"eyes":[3,-1],"arms":[0,9],"move":{"hammer":[22,24]}},{"repeat":2,"steps":[{"takes":2,"pace":"faster","eyes":[3,1],"arms":[0,5],"dip":1,"move":{"hammer":[22,16]}},{"takes":2,"look":"shut","move":{"spark":[28,16]}},{"takes":3,"look":"open","dip":0},{"takes":5,"eyes":[3,-1],"arms":[0,9],"move":{"hammer":[22,24],"spark":"away"}}]},{"takes":5,"arms":[0,0],"eyes":[3,1],"move":{"hammer":"away"}},{"takes":4,"move":{"bar":"away","sword":[32,12]}},{"takes":6,"eyes":[3,-2],"arms":[0,5]},{"takes":20,"look":"happy"},{"takes":8,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"sword":"away","anvil":"away"}}]}', "forming": '{"name":"Throws a vase on a wheel","when":"waiting","things":{"wheel":{"picture":["KKKKKKKKKK","KKKKKKKKKK"]},"mark":{"comes":"grows","picture":["pp","pp"]},"lump":{"picture":[".qqqqqq.","qqqqqqqq"]},"tall":{"comes":"grows","picture":[".qqqqqq.",".qqqqqq.",".qqqqqq.","qqqqqqqq"]},"vase":{"comes":"grows","picture":[".qqqqqq.","..qqqq..","qqqqqqqq","GGGGGGGG","qqqqqqqq","..qqqq.."]},"flower":{"comes":"above","picture":["..cc..","ccoocc","ccoocc","..cc.."]}},"steps":[{"takes":7,"eyes":[3,2],"move":{"wheel":[28,0]}},{"takes":6,"eyes":[3,1],"move":{"lump":[30,8]}},{"takes":1,"move":{"mark":[28,0]}},{"takes":5,"pace":"even","lean":2,"arms":[0,2],"move":{"mark":[44,0]}},{"takes":1,"move":{"mark":"away"}},{"takes":1,"move":{"mark":[28,0]}},{"takes":5,"pace":"even","arms":[0,4],"eyes":[3,0],"move":{"mark":[44,0],"tall":[30,8]}},{"takes":1,"move":{"mark":"away"}},{"takes":2,"move":{"mark":[28,0],"lump":"away"}},{"takes":5,"pace":"even","arms":[0,2],"move":{"mark":[44,0]}},{"takes":1,"move":{"mark":"away"}},{"takes":1,"move":{"mark":[28,0]}},{"takes":5,"pace":"even","arms":[0,6],"eyes":[3,-1],"move":{"mark":[44,0],"vase":[30,8]}},{"takes":2,"move":{"mark":"away","tall":"away"}},{"takes":6,"lean":0,"arms":[0,0]},{"takes":7,"eyes":[3,-3],"move":{"flower":[32,32]}},{"takes":24,"look":"happy","arms":[4,4]},{"takes":7,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"flower":"away","vase":"away","wheel":"away"}}]}', "frolicking": '{"name":"Skips among the flowers","when":"waiting","things":{"pink":{"comes":"grows","behind":true,"picture":["..cc..","cccccc","ccoocc","..cc..","gggg..","..gg.."]},"violet":{"comes":"grows","behind":true,"picture":["..vv..","vvvvvv","vvoovv","..vv..","..gggg","..gg.."]}},"steps":[{"takes":7,"eyes":[3,0],"move":{"pink":[36,0]}},{"takes":7,"eyes":[-3,0],"move":{"violet":[-24,0]}},{"takes":5,"eyes":[0,0],"dip":2},{"repeat":2,"steps":[{"takes":5,"look":"happy","dip":0,"jump":8,"walk":4,"lean":2,"arms":[7,1],"feet":[0,3,0,3]},{"takes":5,"jump":8,"walk":8,"lean":-2,"arms":[1,7],"feet":[3,0,3,0]},{"takes":5,"jump":8,"walk":0,"lean":-2,"arms":[7,1],"feet":[0,3,0,3]},{"takes":5,"jump":8,"walk":-8,"lean":2,"arms":[1,7],"feet":[3,0,3,0]}]},{"takes":5,"jump":8,"walk":0,"lean":0,"arms":[0,0],"feet":[0,0,0,0]},{"takes":16,"arms":[5,5]},{"takes":7,"look":"open","arms":[0,0],"move":{"pink":"away","violet":"away"}}]}', "frosting": '{"name":"Frosts a cupcake","when":"waiting","things":{"cup":{"picture":["bbffbbffbb",".bffbbffb."]},"one":{"comes":"grows","picture":["cccccccccc","CCCCCCCCCC"]},"two":{"comes":"grows","picture":["..cccccc..",".CCCCCCCC."]},"cherry":{"comes":"above","picture":["rrrr","rrrr"]},"bag":{"comes":"above","picture":["vvvvvv","vvvvvv",".vvvv.","..vv.."]}},"steps":[{"takes":7,"eyes":[3,1],"move":{"cup":[28,0]}},{"takes":6,"eyes":[3,-1],"arms":[0,6],"move":{"bag":[32,8]}},{"takes":7,"pace":"even","move":{"one":[28,8],"bag":[32,16]}},{"takes":5},{"takes":7,"pace":"even","arms":[0,8],"move":{"two":[28,16],"bag":[32,24]}},{"takes":4},{"takes":5,"arms":[0,0],"move":{"bag":"away"}},{"takes":4,"eyes":[3,-3]},{"takes":6,"pace":"faster","move":{"cherry":[34,24]}},{"takes":3,"dip":1},{"takes":24,"dip":0,"look":"happy","arms":[5,5]},{"takes":8,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"cherry":"away","two":"away","one":"away","cup":"away"}}]}', "gallivanting": '{"name":"Strolls off to see a tower","when":"waiting","things":{"hat":{"onHead":true,"comes":"above","picture":["....oooooooo....","....rrrrrrrr....","oooooooooooooooo"]},"tree":{"behind":true,"picture":["..GGGG..","GGGGGGGG","GGGGGGGG","GGGGGGGG","..GGGG..","...TT...","...TT...","...TT..."]},"tower":{"behind":true,"picture":["....OO....","....OO....","....OO....","...OOOO...","...OOOO...","..OOOOOO..","..OO..OO..","OOO....OOO"]}},"steps":[{"takes":8,"eyes":[0,-3],"move":{"hat":[-4,0]}},{"takes":4,"eyes":[3,0]},{"takes":4,"pace":"even","feet":[2,0,2,0],"move":{"tree":[32,0]}},{"takes":4,"pace":"even","feet":[0,2,0,2],"move":{"tree":[20,0]}},{"takes":4,"pace":"even","feet":[2,0,2,0],"move":{"tree":[8,0]}},{"takes":4,"pace":"even","feet":[0,2,0,2],"move":{"tree":[-4,0]}},{"takes":4,"pace":"even","feet":[2,0,2,0],"move":{"tree":[-16,0]}},{"takes":4,"pace":"even","feet":[0,2,0,2],"move":{"tree":"away"}},{"takes":6,"feet":[0,0,0,0],"eyes":[3,-1],"move":{"tower":[28,0]}},{"takes":9,"eyes":[3,-3]},{"takes":22,"look":"happy","arms":[0,7]},{"takes":6,"look":"open","arms":[0,0],"eyes":[3,0],"move":{"tower":"away"}},{"takes":6,"eyes":[0,0],"move":{"hat":"away"}}]}', "galloping": '{"name":"Rides a stick horse","when":"waiting","things":{"bush":{"behind":true,"picture":["..gggg..","gggggggg"]},"stick":{"behind":true,"picture":["TTTTTTTTTTTTTTTTTTTT","...................."]},"horse":{"picture":["..oT.T....","ooTTTTTT..","ooTTkTTTTT","ooTTTTTTTT","ooTTTT....","ooTTTT...."]}},"steps":[{"takes":8,"eyes":[3,0],"arms":[0,2],"move":{"stick":[-12,0],"horse":[28,8]}},{"takes":4,"dip":2},{"repeat":2,"steps":[{"takes":4,"dip":0,"jump":8,"lean":2,"feet":[3,3,0,0],"move":{"stick":[-12,0,8],"horse":[28,8,8]}},{"takes":3,"lean":-1,"feet":[0,0,3,3]}]},{"takes":5,"pace":"even","eyes":[3,2],"lean":0,"feet":[0,0,0,0],"move":{"bush":[32,0]}},{"takes":8,"pace":"even","jump":12,"lean":1,"feet":[3,3,3,3],"eyes":[3,0],"move":{"stick":[-12,0,12],"horse":[28,8,12],"bush":[-24,0]}},{"takes":3,"lean":-1,"feet":[0,0,3,3],"move":{"bush":"away"}},{"repeat":2,"steps":[{"takes":4,"jump":8,"lean":2,"feet":[3,3,0,0],"move":{"stick":[-12,0,8],"horse":[28,8,8]}},{"takes":3,"lean":-1,"feet":[0,0,3,3]}]},{"takes":4,"lean":0,"feet":[0,0,0,0]},{"takes":20,"look":"happy"},{"takes":7,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"stick":"away","horse":"away"}}]}', "garnishing": '{"name":"Puts a lime slice on a drink","when":"waiting","things":{"glass":{"picture":["....rr....","....rr....","ff..rr..ff","ffoorrooff","ffooooooff","ffooooooff","ffooooooff","ffffffffff"]},"lime":{"comes":"above","picture":["..gggg..","ggLLLLgg","ggLLLLgg","..gggg.."]}},"steps":[{"takes":3,"eyes":[3,1],"walk":-4,"feet":[2,0,2,0]},{"takes":3,"walk":-8,"feet":[0,0,0,0]},{"takes":8,"eyes":[3,0],"move":{"glass":[20,0]}},{"takes":6,"eyes":[3,-1]},{"takes":4,"eyes":[3,-3],"arms":[0,9]},{"takes":8,"pace":"slower","move":{"lime":[32,32]}},{"takes":6},{"takes":6,"pace":"faster","arms":[0,4],"eyes":[3,-1],"move":{"lime":[32,16]}},{"takes":6,"arms":[0,0]},{"takes":24,"look":"happy","arms":[4,4]},{"takes":8,"look":"open","arms":[0,0],"move":{"lime":"away","glass":"away"}},{"takes":3,"walk":-4,"feet":[0,2,0,2]},{"takes":3,"eyes":[0,0],"walk":0,"feet":[0,0,0,0]}]}', "generating": '{"name":"Cranks a bulb alight","when":"waiting","colors":{"1":"#96701c","2":"#f7c62f","3":"#3f6fc4"},"things":{"lever":{"behind":true,"picture":["rr","rr","yy","yy"]},"box":{"picture":["3333333333","3333333333"]},"off":{"picture":[".yyyyyy.","yyyyyyyy","yyyyyyyy","..yyyy..","..KKKK.."]},"dim":{"comes":"grows","picture":[".111111.","11111111","11111111","..1111.."]},"full":{"comes":"grows","picture":[".222222.","22222222","22222222","..2222.."]},"rays":{"comes":"grows","picture":[".....22....",".22..22..22",".22......22"]}},"steps":[{"takes":9,"eyes":[3,0],"move":{"box":[28,0],"off":[32,8],"lever":[28,8]}},{"takes":5,"arms":[0,7]},{"takes":4,"pace":"faster","arms":[0,0],"dip":2,"eyes":[3,2],"move":{"lever":[28,0]}},{"takes":6,"arms":[0,7],"dip":0,"eyes":[3,-1],"move":{"lever":[28,8]}},{"takes":4,"pace":"faster","arms":[0,0],"dip":2,"eyes":[3,-2],"move":{"lever":[28,0],"dim":[32,12]}},{"takes":8},{"takes":6,"arms":[0,7],"dip":0,"move":{"lever":[28,8]}},{"takes":4,"pace":"faster","arms":[0,0],"dip":2,"move":{"lever":[28,0],"full":[32,12]}},{"takes":4,"dip":0,"move":{"rays":[28,32]}},{"takes":24,"look":"happy","arms":[6,0]},{"takes":3,"look":"open","arms":[0,0],"move":{"rays":"away"}},{"takes":8,"eyes":[0,0],"move":{"full":"away","dim":"away","off":"away","box":"away","lever":"away"}}]}', "germinating": '{"name":"Watches a seed sprout","when":"waiting","colors":{"1":"#f0c060","2":"#3c9a45","3":"#7cc85a","s":"#7a4a30"},"things":{"soil":{"picture":["ssssssss","ssssssss","ssssssss","ssssssss"]},"seed":{"picture":[".1111.","111111",".1111."]},"stem":{"comes":"grows","picture":["22","22"]},"leaves":{"comes":"grows","picture":["333..222","33332222",".333222.","...22..."]}},"steps":[{"takes":9,"eyes":[3,1],"move":{"soil":[32,0],"seed":[34,4]}},{"takes":9,"lean":3,"dip":2,"eyes":[3,2]},{"takes":9},{"takes":9,"pace":"even","dip":0,"eyes":[3,0],"move":{"stem":[38,16]}},{"takes":8,"lean":0,"eyes":[3,-1]},{"takes":9,"eyes":[3,-2],"arms":[4,4],"move":{"leaves":[32,20]}},{"takes":24,"look":"happy"},{"takes":10,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"leaves":"away","stem":"away","seed":"away","soil":"away"}}]}', "gesticulating": '{"name":"Explains a chart to nobody","when":"waiting","colors":{"1":"#2f6fd0","2":"#d8433b","s":"#c3cedb"},"things":{"chart":{"picture":["TTTTTTTT","ssssssss","ssssssss","ssssssss","s11sssss","s11sssss","T......T","T......T"]},"bar":{"comes":"grows","picture":["22","22","22","22"]}},"steps":[{"takes":8,"eyes":[3,0],"move":{"chart":[32,0]}},{"takes":6,"eyes":[0,0],"arms":[2,2],"mouth":1},{"repeat":2,"steps":[{"takes":4,"arms":[9,0],"mouth":3,"eyes":[-2,0],"lean":-2},{"takes":4,"arms":[0,9],"mouth":1,"eyes":[2,0],"lean":2}]},{"takes":6,"lean":0,"arms":[0,5],"eyes":[3,-1],"mouth":0},{"takes":7,"arms":[9,9],"mouth":3,"move":{"bar":[42,8]}},{"repeat":2,"steps":[{"takes":3,"arms":[4,9],"mouth":2,"eyes":[0,0]},{"takes":3,"arms":[9,4],"mouth":3}]},{"takes":6,"arms":[0,0],"mouth":0,"eyes":[-3,0]},{"takes":7,"eyes":[0,0]},{"takes":12,"look":"happy","arms":[3,3]},{"takes":9,"look":"open","arms":[0,0],"move":{"bar":"away","chart":"away"}}]}', "gitifying": '{"name":"Branches off and merges back","when":"waiting","colors":{"1":"#2f6fd0","2":"#f2b13c","3":"#e0702a","4":"#86b4ee","s":"#35b35f"},"things":{"branch":{"comes":"grows","picture":["2222......","..22......","....33333.","....333333","....33333.","..22......","2222......"]},"trunk":{"picture":["..44..","..44..","..44..","..44..","..44..",".1111.","111111",".1111."]},"merge":{"comes":"grows","picture":[".ssss.","ssssss",".ssss."]}},"steps":[{"takes":9,"eyes":[3,0],"walk":-8,"move":{"trunk":[20,0]}},{"takes":7,"eyes":[3,1]},{"takes":14,"pace":"even","eyes":[3,-1],"move":{"branch":[28,8]}},{"takes":8,"eyes":[3,-2]},{"takes":6,"arms":[4,0],"eyes":[3,-3],"move":{"merge":[20,32]}},{"takes":6},{"takes":24,"look":"happy","arms":[7,0]},{"takes":10,"look":"open","arms":[0,0],"eyes":[0,0],"walk":0,"move":{"merge":"away","branch":"away","trunk":"away"}}]}', "grooving": '{"name":"Sways in his headphones","when":"waiting","colors":{"1":"#3d6fd6","2":"#37a866","3":"#a765d8"},"things":{"phones":{"comes":"above","picture":["..ffffffffffff..","ff............ff","1111........1111","1111........1111","1111........1111"]},"noteA":{"comes":"grows","picture":[".2222222",".22...22","222..222","222..222"]},"noteB":{"comes":"grows","picture":[".3333333",".33...33","333..333","333..333"]}},"steps":[{"takes":8,"eyes":[0,-3],"arms":[4,4],"move":{"phones":[-4,8]}},{"takes":5,"eyes":[0,0],"arms":[0,0]},{"takes":6,"look":"shut","walk":4,"move":{"phones":[0,8],"noteA":[32,16]}},{"takes":5,"dip":1},{"takes":7,"walk":-4,"dip":0,"move":{"phones":[-8,8],"noteA":[32,24],"noteB":[-24,16]}},{"takes":5,"dip":1},{"takes":7,"walk":4,"dip":0,"move":{"phones":[0,8],"noteA":[32,16],"noteB":[-24,24]}},{"takes":5,"dip":1},{"takes":7,"walk":-4,"dip":0,"move":{"phones":[-8,8],"noteA":[32,24],"noteB":[-24,16]}},{"takes":5,"dip":1},{"takes":6,"walk":0,"dip":0,"move":{"phones":[-4,8],"noteA":"away","noteB":"away"}},{"takes":14,"look":"happy"},{"takes":8,"look":"open","eyes":[0,-3],"arms":[5,5],"move":{"phones":"away"}},{"takes":3,"arms":[0,0],"eyes":[0,0]}]}', "gusting": '{"name":"Loses to the wind","when":"waiting","colors":{"1":"#d8433b","2":"#f0b04a","s":"#7fb2cc"},"things":{"gustA":{"comes":"grows","behind":true,"picture":["...sssssss","..........","sssssss..."]},"gustB":{"comes":"grows","behind":true,"picture":["...sssssss","..........","sssssss..."]},"stick":{"picture":["KK","KK","KK","KK","KK"]},"top":{"comes":"grows","picture":["....112211....","..2211221122..","11221122112211"]},"flipped":{"comes":"grows","picture":["11..........11","1122......2211","..2211..1122..","....112211...."]}},"steps":[{"takes":8,"eyes":[3,-2],"arms":[0,5],"move":{"stick":[24,8],"top":[12,28]}},{"takes":8,"look":"happy"},{"takes":3,"look":"open","eyes":[3,0],"move":{"gustA":[30,8]}},{"takes":9,"pace":"even","lean":-2,"look":"shut","move":{"gustA":[-24,8],"gustB":[30,16]}},{"takes":5,"pace":"even","lean":-3,"move":{"gustA":"away","gustB":[4,16]}},{"takes":6,"pace":"even","move":{"gustB":[-24,16],"top":"away","flipped":[12,24]}},{"takes":3,"move":{"gustB":"away"}},{"takes":6,"look":"open","lean":0,"eyes":[3,-3]},{"takes":10},{"takes":6,"eyes":[0,0]},{"takes":4,"look":"shut"},{"takes":4,"look":"open"},{"takes":4,"dip":2,"move":{"flipped":"away"}},{"takes":4,"dip":0,"move":{"top":[12,28]}},{"takes":10,"look":"happy"},{"takes":7,"look":"open","arms":[0,0],"move":{"top":"away","stick":"away"}}]}', "harmonizing": '{"name":"Sings a three-note chord","when":"waiting","colors":{"1":"#3f8fe0","2":"#2fae7d","3":"#a765d8"},"things":{"low":{"comes":"grows","picture":["...1..","...111","...1.1","1111..","1111.."]},"mid":{"comes":"grows","picture":["...2..","...222","...2.2","2222..","2222.."]},"high":{"comes":"grows","picture":["...3..","...333","...3.3","3333..","3333.."]}},"steps":[{"takes":6,"eyes":[-2,0],"arms":[2,2]},{"takes":7,"look":"shut","dip":1,"mouth":3,"move":{"low":[-20,8]}},{"takes":4,"dip":0,"mouth":0},{"takes":7,"mouth":3,"move":{"mid":[32,8]}},{"takes":4,"mouth":0},{"takes":7,"dip":-2,"arms":[5,5],"mouth":3,"move":{"high":[8,24]}},{"takes":5,"dip":0,"mouth":0,"arms":[0,0],"look":"open","eyes":[0,-2]},{"repeat":3,"steps":[{"takes":6,"look":"happy","mouth":3,"arms":[6,6],"move":{"low":[-20,16],"mid":[32,16],"high":[8,28]}},{"takes":6,"mouth":1,"arms":[2,2],"move":{"low":[-20,8],"mid":[32,8],"high":[8,24]}}]},{"takes":8,"mouth":0,"arms":[0,0]},{"takes":6,"look":"open","eyes":[0,0],"move":{"low":"away","mid":"away","high":"away"}}]}', "hatching": '{"name":"An egg hatches","when":"waiting","colors":{"1":"#6fa8dc","2":"#f4c431","3":"#e8702a","4":"#3b6fb0"},"things":{"chick":{"picture":["2222222222","22k2332k22","2222222222","2222222222"]},"lid":{"picture":["...1111...",".11111111.","1144111111","1111111111"]},"cup":{"picture":["11..11..11","1111114411",".11111111."]}},"steps":[{"takes":8,"eyes":[3,1],"walk":-4,"move":{"cup":[28,0],"lid":[28,8]}},{"takes":8},{"repeat":2,"steps":[{"takes":2,"move":{"cup":[26,0],"lid":[26,8]}},{"takes":2,"move":{"cup":[30,0],"lid":[30,8]}}]},{"takes":2,"move":{"cup":[28,0],"lid":[28,8]}},{"takes":7,"dip":1},{"takes":3,"move":{"chick":[28,4]}},{"takes":5,"dip":-2,"arms":[4,4],"eyes":[3,-1],"move":{"chick":[28,8],"lid":[28,24]}},{"takes":8},{"takes":4,"dip":0,"look":"happy","arms":[0,7]},{"repeat":2,"steps":[{"takes":4,"arms":[0,3]},{"takes":4,"arms":[0,7]}]},{"takes":10,"arms":[0,0]},{"takes":8,"look":"open","walk":0,"eyes":[0,0],"move":{"chick":"away","lid":"away","cup":"away"}}]}', "herding": '{"name":"Minds a wandering sheep","when":"waiting","colors":{"1":"#b3b6c6","3":"#5c5470","4":"#b07a45"},"things":{"crook":{"picture":[".4444.","44..44","....44","....44","....44","....44","....44"]},"wool":{"picture":["..1111..","11111111","11111111","33....33"]},"face":{"picture":["33","33"]}},"steps":[{"takes":9,"eyes":[3,1],"walk":-8,"move":{"crook":[-24,0],"wool":[28,0],"face":[24,8]}},{"takes":6,"eyes":[0,0]},{"takes":6,"look":"shut","move":{"face":[40,8]}},{"takes":5,"move":{"wool":[32,0,4],"face":[46,8,4]}},{"takes":5,"look":"open","eyes":[3,1]},{"repeat":2,"steps":[{"takes":3,"arms":[5,0],"move":{"crook":[-24,8]}},{"takes":3,"pace":"faster","arms":[0,0],"move":{"crook":[-24,0]}}]},{"takes":6,"move":{"face":[32,8]}},{"takes":5,"move":{"wool":[28,0,4],"face":[24,8,4]}},{"takes":24,"look":"happy"},{"takes":9,"look":"open","eyes":[0,0],"walk":0,"move":{"crook":"away","wool":"away","face":"away"}}]}', "hyperspacing": '{"name":"Jumps to light speed","when":"waiting","colors":{"1":"#5b8ff0","2":"#a765e8","3":"#35b8d8"},"things":{"stars":{"comes":"above","behind":true,"picture":["..11............22..","....................","33......22........33","....................","....11........11...."]},"left":{"comes":"grows","behind":true,"picture":["22........","..22......","....22....","......22..","1111....22","....1111..","..........","..........","33333333.."]},"right":{"comes":"grows","behind":true,"picture":["........22","......22..","....22....","..22......","22....1111","..1111....","..........","..........","..33333333"]},"up":{"comes":"grows","behind":true,"picture":["11..33..11","11..33..11","..1133.11.","..11...11."]}},"steps":[{"takes":10,"eyes":[0,-3],"move":{"stars":[-8,24]}},{"takes":7,"eyes":[-2,-3]},{"takes":7,"eyes":[2,-3]},{"takes":7,"dip":3,"eyes":[0,-3]},{"takes":4,"pace":"faster","dip":-2,"arms":[7,7],"mouth":3,"move":{"stars":"away","left":[-20,8],"right":[24,8],"up":[2,28]}},{"repeat":3,"steps":[{"takes":5,"move":{"left":[-24,8],"right":[28,8],"up":[2,32]}},{"takes":5,"move":{"left":[-20,8],"right":[24,8],"up":[2,28]}}]},{"takes":4,"dip":2,"arms":[0,0],"mouth":0,"move":{"left":"away","right":"away","up":"away","stars":[-8,24]}},{"takes":6,"dip":0,"eyes":[0,0]},{"takes":12,"look":"happy"},{"takes":8,"look":"open","move":{"stars":"away"}}]}', "ideating": '{"name":"Has three ideas","when":"waiting","colors":{"2":"#f7c62f"},"things":{"one":{"comes":"grows","picture":[".yyyy.","yyyyyy","yyyyyy",".yyyy.",".KKKK."]},"two":{"comes":"grows","picture":[".yyyy.","yyyyyy","yyyyyy",".yyyy.",".KKKK."]},"three":{"comes":"grows","picture":[".222222.","22222222","22222222","..2222..","..KKKK.."]},"rays":{"comes":"grows","picture":["..22............22..","....................","22................22","....................","..22............22.."]}},"steps":[{"takes":6,"eyes":[-2,-2]},{"takes":6,"eyes":[-3,-3],"move":{"one":[-14,24]}},{"takes":9},{"takes":4,"look":"shut","move":{"one":"away"}},{"takes":6,"look":"open","eyes":[3,-3],"move":{"two":[26,24]}},{"takes":9},{"takes":4,"look":"shut","move":{"two":"away"}},{"takes":6,"look":"open","dip":2,"eyes":[0,0]},{"takes":4,"dip":0,"eyes":[0,-3],"arms":[7,7],"move":{"three":[4,24]}},{"takes":4,"look":"happy","move":{"rays":[-8,24]}},{"takes":8},{"takes":3,"arms":[4,4],"move":{"rays":"away"}},{"takes":4,"arms":[7,7],"move":{"rays":[-8,24]}},{"takes":14},{"takes":6,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"rays":"away","three":"away"}}]}', "imagining": '{"name":"Dreams up castles and whales","when":"waiting","colors":{"1":"#b4d2ec","3":"#7a4fc0","5":"#f0ac1f","7":"#2459b0"},"things":{"puff":{"comes":"grows","picture":["11"]},"bubble":{"comes":"grows","picture":["..111111111111..","1111111111111111","1111111111111111","1111111111111111","1111111111111111","..111111111111.."]},"castle":{"comes":"grows","picture":["33..3333..33","333333333333","333355553333","333355553333"]},"whale":{"comes":"grows","picture":[".......77.77",".77777..777.","77177777777.",".777777777.."]}},"steps":[{"takes":5,"eyes":[2,-2],"move":{"puff":[28,16]}},{"takes":6,"eyes":[3,-3],"move":{"bubble":[16,24]}},{"takes":5},{"takes":6,"move":{"castle":[20,28]}},{"takes":8,"arms":[3,3]},{"takes":10,"look":"happy"},{"takes":4,"look":"open","arms":[0,0],"move":{"castle":"away"}},{"takes":6,"arms":[5,5],"move":{"whale":[20,28]}},{"takes":6,"arms":[2,2]},{"takes":20,"look":"happy"},{"takes":4,"look":"open","arms":[0,0],"move":{"whale":"away"}},{"takes":4,"move":{"bubble":"away"}},{"takes":4,"eyes":[0,0],"move":{"puff":"away"}}]}', "improvising": '{"name":"Drums on a pot with a spoon","when":"waiting","colors":{"1":"#3d8fc4","2":"#8396a8","s":"#c98d3f"},"things":{"pot":{"picture":["..22222222..","221111111122","..11111111..","..11111111.."]},"up":{"comes":"grows","picture":["....sss","....sss","..ss...","ss....."]},"down":{"comes":"grows","picture":["......sss","sssssssss"]},"noteA":{"comes":"grows","picture":["..oooo","..o..o","..o...","ooo..."]},"noteB":{"behind":true,"comes":"grows","picture":["..vvvv","..v..v","..v...","vvv..."]}},"steps":[{"takes":8,"walk":-4,"eyes":[3,1],"move":{"pot":[24,0]}},{"takes":6,"arms":[0,8],"eyes":[3,-1],"move":{"up":[24,20]}},{"takes":5},{"takes":2,"arms":[0,7],"eyes":[3,1],"move":{"down":[24,16],"up":"away"}},{"takes":4,"move":{"noteA":[-24,16]}},{"takes":2,"arms":[5,8],"eyes":[3,-1],"move":{"up":[24,20],"down":"away"}},{"takes":4},{"takes":2,"arms":[0,7],"eyes":[3,1],"move":{"down":[24,16],"up":"away","noteA":[-24,24]}},{"takes":4,"move":{"noteB":[-12,24]}},{"repeat":3,"steps":[{"takes":2,"look":"happy","arms":[6,8],"move":{"up":[24,20],"down":"away","noteA":[-24,28]}},{"takes":3},{"takes":2,"arms":[0,7],"move":{"down":[24,16],"up":"away","noteA":[-24,24]}},{"takes":3}]},{"takes":8},{"takes":4,"look":"open","move":{"noteA":"away","noteB":"away","down":"away"}},{"takes":8,"walk":0,"arms":[0,0],"eyes":[0,0],"move":{"pot":"away"}}]}', "inferring": '{"name":"Tracks his own footprints","when":"waiting","colors":{"l":"#b5e0ee","b":"#3f78d8"},"things":{"trail":{"picture":["bb....bb....","...bb....bb."]},"glass":{"picture":["..oooooooo..","oolllllllloo","oolllllllloo","oolllllllloo","oolllllllloo","..oooooooo..","..TT........","TT.........."]},"found":{"comes":"grows","picture":["bblbblbb","llbbbbll","llbbbbll"]},"left":{"picture":["bbbb","bbbb"]},"right":{"picture":["bbbb","bbbb"]}},"steps":[{"takes":8,"walk":-4,"eyes":[3,3],"move":{"trail":[24,0]}},{"takes":6},{"takes":9,"arms":[0,1],"eyes":[3,0],"move":{"glass":[24,8]}},{"takes":5,"eyes":[3,-1],"move":{"found":[28,20]}},{"takes":14},{"takes":6,"eyes":[0,3]},{"takes":6,"move":{"left":[-4,0],"right":[12,0]}},{"takes":9},{"takes":7,"eyes":[3,-1]},{"takes":15,"look":"happy","arms":[7,1]},{"takes":3,"look":"open","move":{"found":"away"}},{"takes":8,"walk":0,"arms":[0,0],"eyes":[0,0],"move":{"glass":"away","trail":"away","left":"away","right":"away"}}]}', "ionizing": '{"name":"Rubs a balloon on his head","when":"waiting","things":{"balloon":{"comes":"above","picture":["..bbbbbbbb..","bbffbbbbbbbb","bbffbbbbbbbb","bbbbbbbbbbbb","..bbbbbbbb..",".....bb....."]},"boltA":{"comes":"grows","picture":["...ooo","..ooo.",".ooooo","...oo.","..oo..",".oo..."]},"boltB":{"comes":"grows","picture":["ooo...",".ooo..","ooooo.",".oo...","..oo..","...oo."]}},"steps":[{"takes":9,"eyes":[0,-3],"move":{"balloon":[0,20]}},{"takes":4,"look":"shut"},{"repeat":3,"steps":[{"takes":4,"lean":2,"move":{"balloon":[-4,20]}},{"takes":4,"lean":-2,"move":{"balloon":[4,20]}}]},{"takes":6,"look":"open","lean":0,"eyes":[0,-3],"move":{"balloon":[0,24]}},{"takes":3,"move":{"boltA":[-20,16]}},{"takes":3,"move":{"boltB":[32,16]}},{"takes":4},{"repeat":2,"steps":[{"takes":4,"look":"happy","arms":[5,5],"move":{"boltA":[-20,24],"boltB":[32,16]}},{"takes":4,"move":{"boltA":[-20,16],"boltB":[32,24]}}]},{"takes":6},{"takes":3,"move":{"boltA":"away","boltB":"away"}},{"takes":9,"look":"open","arms":[0,0],"eyes":[0,-3],"move":{"balloon":"away"}},{"takes":3,"eyes":[0,0]}]}', "jitterbugging": '{"name":"Dances in quick blue shoes","when":"waiting","things":{"one":{"picture":["bbbb","bbbb"]},"two":{"picture":["bbbb","bbbb"]},"box":{"picture":["..KKKKKKKK..","..K......K..","vvvvvvvvvvvv","vhhhvvvvhhhv","vhhhvvvvhhhv","vvvvvvvvvvvv"]},"note":{"comes":"grows","picture":["..oooo","..o..o","..o...","ooo..."]}},"steps":[{"takes":8,"walk":-8,"eyes":[3,1],"move":{"box":[24,0]}},{"takes":7,"eyes":[0,3],"move":{"one":[-8,0],"two":[8,0]}},{"takes":5,"eyes":[0,0],"move":{"note":[-24,24]}},{"repeat":5,"steps":[{"takes":2,"look":"happy","arms":[0,8],"move":{"one":[-16,0],"two":[8,0],"note":[-24,32]}},{"takes":3},{"takes":2,"arms":[8,0],"move":{"one":[-8,0],"two":[16,0],"note":[-24,24]}},{"takes":3}]},{"takes":3,"dip":2,"arms":[0,0],"move":{"two":[8,0]}},{"takes":14,"dip":0,"arms":[8,8]},{"takes":8,"look":"open","walk":0,"arms":[0,0],"move":{"note":"away","one":"away","two":"away","box":"away"}}]}', "julienning": '{"name":"Cuts a carrot into sticks","when":"waiting","colors":{"1":"#f39a1f"},"things":{"whole":{"picture":["....111111g.g","1111111111gg.","1111111111gg.","....111111g.g"]},"half":{"comes":"grows","picture":["....11.1.1g.g","1111.1.1.1gg.","1111.1.1.1gg.","....11.1.1g.g"]},"sticks":{"comes":"grows","picture":["..11.11.11.11",".11.11.11.11.",".11.11.11.11.","11.11.11.11.."]},"knife":{"picture":["TTTTyyyyyyyyy","....yyyyyyyy."]}},"steps":[{"takes":8,"walk":-4,"eyes":[3,1],"move":{"whole":[24,0]}},{"takes":7,"dip":-3,"arms":[0,9],"eyes":[3,-1],"move":{"knife":[24,24]}},{"takes":5},{"takes":3,"pace":"faster","dip":0,"arms":[0,4],"eyes":[3,1],"move":{"knife":[24,8]}},{"takes":2,"move":{"half":[24,0],"whole":"away"}},{"takes":4,"dip":-3,"arms":[0,9],"move":{"knife":[24,24]}},{"takes":7},{"takes":3,"pace":"faster","dip":0,"arms":[0,4],"move":{"knife":[24,8]}},{"takes":2,"move":{"sticks":[24,0],"half":"away"}},{"takes":4,"dip":-3,"arms":[0,9],"move":{"knife":[24,24]}},{"takes":7},{"takes":6,"dip":0,"arms":[0,0],"move":{"knife":"away"}},{"takes":18,"look":"happy","arms":[5,5]},{"takes":8,"walk":0,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"sticks":"away"}}]}', "kerfuffling": '{"name":"Fights a pigeon for a crumb","when":"waiting","colors":{"1":"#e0b060","2":"#c0b5a6","3":"#978b7c","P":"#6f7f9c"},"things":{"bread":{"picture":["1111","1111"]},"pigeon":{"picture":["..PPPP...","ooPhPP...","..vvPPPPP","..vvPPPPP","..PPPPPP.","....CC..."]},"mine":{"comes":"grows","picture":["1111","1111"]},"his":{"comes":"grows","picture":["1111","1111"]},"cloud":{"comes":"grows","picture":["...2222.222..",".22222222222.","2233322223332","2322222232222","2222233322222",".22223222222."]},"starA":{"comes":"grows","picture":["..oo..","oooooo",".oooo.",".o..o."]},"starB":{"comes":"grows","picture":["..oo..","oooooo",".oooo.",".o..o."]}},"steps":[{"takes":6,"walk":-4,"eyes":[3,1],"move":{"bread":[24,0]}},{"takes":7,"move":{"pigeon":[32,0]}},{"takes":8,"eyes":[3,0]},{"takes":3,"look":"shut","move":{"cloud":[24,0]}},{"repeat":3,"steps":[{"takes":2,"arms":[7,0],"move":{"cloud":[20,0],"starA":[20,24],"starB":"away","bread":"away"}},{"takes":4},{"takes":2,"arms":[0,7],"move":{"cloud":[24,0],"starB":[36,24],"starA":"away"}},{"takes":4}]},{"takes":3,"arms":[0,0],"move":{"starB":"away","mine":[-16,8],"his":[24,0]}},{"takes":5,"look":"open","eyes":[3,1],"move":{"cloud":"away"}},{"takes":6,"eyes":[3,0]},{"takes":14,"look":"happy"},{"takes":8,"walk":0,"look":"open","eyes":[0,0],"move":{"pigeon":"away","his":"away","mine":"away"}}]}', "levitating": '{"name":"Floats while a snail goes by","when":"waiting","colors":{"s":"#a8743f","b":"#d9b25a"},"things":{"snail":{"picture":["..ssss.b","bbbbbbbb"]}},"steps":[{"takes":7,"look":"shut","arms":[3,3],"move":{"snail":[-24,0]}},{"takes":5,"dip":2},{"takes":56,"pace":"even","dip":0,"jump":12,"arms":[6,6],"look":"open","eyes":[0,3],"move":{"snail":[32,0]}},{"takes":12,"look":"happy","arms":[0,0]},{"takes":7,"look":"open","eyes":[0,0],"move":{"snail":"away"}}]}', "lollygagging": '{"name":"Loafs with a lollipop","when":"waiting","colors":{"s":"#b98a5e"},"things":{"lamp":{"behind":true,"picture":["..KKKKKK..","KKKKKKKKKK","KKooooooKK","KKooooooKK","..KKKKKK..","....KK....","....KK....","....KK....","....KK...."]},"lolly":{"behind":true,"picture":["..ccrrcc..","rrcccrrrcc","rcccrrrccc","cccrrrccrr","..rrrccc..","....ss....","....ss...."]}},"steps":[{"takes":8,"eyes":[3,-1],"move":{"lamp":[28,0]}},{"takes":6,"eyes":[1,0],"lean":3},{"takes":9,"eyes":[-3,-1],"arms":[7,0],"move":{"lolly":[-12,16]}},{"takes":12},{"takes":14,"look":"happy"},{"takes":8,"look":"open","eyes":[-3,-1]},{"takes":20,"look":"shut"},{"takes":8,"look":"open","eyes":[0,0],"lean":0,"walk":0,"arms":[0,0],"move":{"lolly":"away","lamp":"away"}}]}', "manifesting": '{"name":"Wishes a gift into being","when":"waiting","colors":{"1":"#9a94b8"},"things":{"ghost":{"onHead":true,"behind":true,"comes":"grows","picture":[".111..111.","...1111...","1111111111","1111111111","1111111111"]},"gift":{"onHead":true,"behind":true,"comes":"grows","picture":[".ooo..ooo.","...oooo...","vvvvoovvvv","vvvvoovvvv","vvvvoovvvv"]},"sparkL":{"comes":"grows","picture":["..oo..","oooooo","..oo.."]},"sparkR":{"comes":"grows","picture":["..oo..","oooooo","..oo.."]}},"steps":[{"takes":6,"eyes":[0,-3]},{"takes":6,"look":"shut","arms":[6,6]},{"takes":5,"move":{"sparkL":[-16,24]}},{"takes":5,"move":{"sparkR":[28,24]}},{"takes":8,"move":{"ghost":[4,0]}},{"takes":8},{"takes":10,"pace":"even","move":{"gift":[4,0]}},{"takes":4,"move":{"ghost":"away","sparkL":"away","sparkR":"away"}},{"takes":7,"look":"open","eyes":[0,-3]},{"takes":16,"look":"happy","arms":[9,9]},{"takes":5,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"gift":"away"}}]}', "meandering": '{"name":"Wanders along a winding path","when":"waiting","colors":{"s":"#c9a063"},"things":{"low":{"comes":"grows","behind":true,"picture":["............ssss","ssssssssssssss.."]},"mid":{"comes":"grows","behind":true,"picture":["ssss............","..ssssssssssss.."]},"top":{"comes":"grows","behind":true,"picture":["..........ssss","..ssssssssss.."]},"flag":{"comes":"grows","behind":true,"picture":["rrrrr","rrrrr","TT...","TT..."]}},"steps":[{"takes":7,"walk":-12,"eyes":[3,2]},{"takes":6,"eyes":[3,3],"move":{"low":[16,0]}},{"takes":6,"eyes":[3,1],"move":{"mid":[16,8]}},{"takes":6,"eyes":[3,-1],"move":{"top":[16,16]}},{"takes":6,"eyes":[3,-3],"move":{"flag":[36,24]}},{"takes":12},{"takes":10,"look":"happy"},{"takes":5,"look":"open","eyes":[3,0],"walk":-4,"lean":2,"feet":[2,0,2,0],"move":{"top":"away","flag":"away"}},{"takes":5,"walk":-8,"lean":-2,"feet":[0,2,0,2],"eyes":[-3,0],"move":{"mid":"away"}},{"takes":5,"walk":4,"lean":2,"feet":[2,0,2,0],"eyes":[3,0],"move":{"low":"away"}},{"takes":5,"walk":0,"lean":0,"feet":[0,0,0,0],"eyes":[0,0]},{"takes":8,"look":"happy"}]}', "metamorphosing": '{"name":"Comes out with wings","when":"waiting","colors":{"1":"#8fbf4f","2":"#5f9438","s":"#9a6be0","S":"#3f97d6"},"things":{"wingL":{"behind":true,"picture":["..ssssss....","ssssssssss..","ssoossssssss","ssoossssssss","..ssssssssss","..SSSSSSSSSS","SSSSSSSSSS..","..SSSSSS...."]},"wingR":{"behind":true,"picture":["....ssssss..","..ssssssssss","ssssssssooss","ssssssssooss","ssssssssss..","SSSSSSSSSS..","..SSSSSSSSSS","....SSSSSS.."]},"halfL":{"comes":"above","picture":["......11","....1111","..222222","..222222","11......","11......","22222222","..111111"]},"halfR":{"comes":"above","picture":["11......","1111....","222222..","222222..","......11","......11","22222222","111111.."]}},"steps":[{"takes":5,"eyes":[0,-3]},{"takes":9,"eyes":[0,0],"move":{"halfL":[-4,0],"halfR":[12,0]}},{"takes":9,"look":"shut"},{"takes":3,"lean":2},{"takes":3,"lean":-2},{"takes":3,"lean":0,"look":"open"},{"takes":6,"move":{"wingL":[-24,0],"wingR":[24,0]}},{"takes":6,"pace":"faster","move":{"halfL":"away","halfR":"away"}},{"takes":5,"eyes":[-3,0]},{"takes":5,"eyes":[3,0]},{"takes":4,"look":"happy","eyes":[0,0]},{"repeat":2,"steps":[{"takes":4,"jump":8,"move":{"wingL":[-24,12],"wingR":[24,12]}},{"takes":4,"jump":0,"move":{"wingL":[-24,0],"wingR":[24,0]}}]},{"takes":9},{"takes":7,"look":"open","move":{"wingL":"away","wingR":"away"}}]}', "moseying": '{"name":"Ambles by in a cowboy hat","when":"waiting","colors":{"H":"#a86c3c","B":"#f0b429","s":"#3fa35a"},"things":{"cactus":{"behind":true,"picture":["....ss....","....ss....","....ss..ss","ss..ss..ss","ss..ssssss","ssssss....","....ss....","....ss...."]},"hat":{"onHead":true,"comes":"above","picture":["....HH....HH....","....HHHHHHHH....","HH..BBBBBBBB..HH","HHHHHHHHHHHHHHHH"]}},"steps":[{"takes":4,"eyes":[0,-3]},{"takes":8,"move":{"hat":[-4,0]}},{"takes":3,"dip":1},{"takes":5,"dip":0,"eyes":[3,0],"move":{"cactus":[28,0]}},{"takes":7,"pace":"even","lean":1,"feet":[2,0,2,0],"move":{"cactus":[20,0]}},{"takes":7,"pace":"even","lean":-1,"feet":[0,2,0,2],"move":{"cactus":[12,0]}},{"takes":7,"pace":"even","lean":1,"feet":[2,0,2,0],"eyes":[0,0],"move":{"cactus":[0,0]}},{"takes":7,"pace":"even","lean":-1,"feet":[0,2,0,2],"eyes":[-3,0],"move":{"cactus":[-12,0]}},{"takes":7,"pace":"even","lean":1,"feet":[2,0,2,0],"move":{"cactus":[-24,0]}},{"takes":4,"lean":0,"feet":[0,0,0,0]},{"takes":14,"look":"happy","eyes":[0,0],"arms":[0,8]},{"takes":7,"look":"open","arms":[0,0],"move":{"cactus":"away","hat":"away"}}]}', "mulling": '{"name":"Stirs up a thought","when":"waiting","colors":{"1":"#8db8e6","2":"#1f4fae","3":"#1f9e8f","5":"#8a5230","9":"#d9a050"},"things":{"spoon":{"picture":["99","99","99"]},"mug":{"picture":["555555553333","33333333..33","33333333..33","3333333333.."]},"puff":{"comes":"grows","picture":["11"]},"bubble":{"comes":"grows","picture":["..1111111111..","11111111111111","11221122112211","11111111111111","..1111111111.."]}},"steps":[{"takes":7,"walk":-4,"eyes":[3,1],"move":{"mug":[24,0]}},{"takes":5,"arms":[0,5],"move":{"spoon":[24,12]}},{"repeat":3,"steps":[{"takes":4,"lean":2,"move":{"spoon":[36,12]}},{"takes":4,"lean":0,"move":{"spoon":[24,12]}}]},{"takes":4,"arms":[0,0],"move":{"spoon":"away"}},{"takes":4,"eyes":[3,-2],"move":{"puff":[12,20]}},{"takes":7,"eyes":[3,-3],"move":{"bubble":[16,24]}},{"takes":8},{"takes":16,"look":"happy"},{"takes":5,"look":"open","arms":[0,0],"move":{"bubble":"away","puff":"away"}},{"takes":7,"walk":0,"eyes":[0,0],"move":{"mug":"away"}}]}', "mustering": '{"name":"Calls his soldiers into line","when":"waiting","colors":{"1":"#4f74c0","2":"#f0c090","3":"#d8403a","4":"#7c8496","5":"#3a2418"},"things":{"one":{"picture":["1111","1111","5252","2222","3333","3333"]},"two":{"picture":["1111","1111","5252","2222","3333","3333"]},"three":{"picture":["1111","1111","5252","2222","3333","3333"]}},"steps":[{"takes":6,"eyes":[3,0],"move":{"two":[40,0]}},{"takes":6,"eyes":[-3,0],"move":{"one":[-20,0]}},{"takes":6,"eyes":[3,0],"move":{"two":[28,0,12],"three":[40,0]}},{"takes":5,"eyes":[0,0],"move":{"three":[40,0,14]}},{"takes":3,"look":"shut"},{"takes":5,"look":"open","arms":[0,9],"mouth":2},{"takes":4,"mouth":0},{"takes":11,"walk":-12,"eyes":[3,0],"move":{"one":[16,0,20]}},{"takes":24,"look":"happy"},{"takes":7,"look":"open","arms":[0,0],"move":{"one":"away","two":"away","three":"away"}},{"takes":5,"walk":0,"eyes":[0,0]}]}', "nesting": '{"name":"Gets a nest on his head","when":"waiting","colors":{"1":"#c08a4a","2":"#3f97d6","3":"#f5b335","4":"#8cc8ee","5":"#17202a","s":"#8a5a32"},"things":{"nest":{"comes":"above","onHead":true,"picture":["11ss11ss11ss11ss","ss11ss11ss11ss11","....ssssssss...."]},"bird":{"comes":"above","onHead":true,"picture":["......2222..","......225533","222222222222","..22224444.."]}},"steps":[{"takes":7,"eyes":[0,-3]},{"takes":9,"pace":"faster","move":{"nest":[-4,0]}},{"takes":3,"dip":1,"look":"shut"},{"takes":8,"dip":0,"look":"open"},{"takes":10,"pace":"slower","move":{"bird":[4,12]}},{"takes":3,"dip":1},{"takes":7,"dip":0},{"takes":26,"look":"happy","eyes":[0,0]},{"takes":7,"look":"open","eyes":[0,-3],"move":{"bird":"away"}},{"takes":7,"move":{"nest":"away"}},{"takes":3,"eyes":[0,0]}]}', "newspapering": '{"name":"Reads a very big newspaper","when":"waiting","colors":{"1":"#c9ccd2","2":"#3a4150","3":"#3f7fc8","4":"#8b92a0","5":"#7d8595"},"things":{"paper":{"picture":["11111111144111111111","11222222144133333311","11111111144133333311","11555555144111111111"]}},"steps":[{"takes":4,"eyes":[0,3]},{"takes":9,"eyes":[0,-2],"dip":-3,"move":{"paper":[-8,0]}},{"takes":4,"eyes":[-3,-2]},{"takes":11,"pace":"even","eyes":[3,-2]},{"takes":4,"eyes":[-3,-2]},{"takes":11,"pace":"even","eyes":[3,-2]},{"takes":4,"eyes":[0,-2]},{"takes":20,"look":"happy"},{"takes":9,"look":"open","dip":0,"eyes":[0,0],"move":{"paper":"away"}}]}', "nucleating": '{"name":"Watches soda start to fizz","when":"waiting","colors":{"1":"#8fc4e8","2":"#8a45c5","3":"#d6b0f0","4":"#e0483e"},"things":{"straw":{"picture":["444444","44....","44....","44....","44...."]},"glass":{"picture":["11........11","11........11","112222222211","112222222211","112222222211","111111111111"]},"first":{"comes":"grows","picture":["33"]},"b":{"comes":"grows","picture":["33..33"]},"c":{"comes":"grows","picture":["33..33"]},"foam":{"comes":"grows","picture":["33333333","33333333"]},"head":{"comes":"grows","picture":["..33333333..","333333333333"]}},"steps":[{"takes":8,"walk":-4,"eyes":[3,0],"move":{"glass":[24,0],"straw":[36,16]}},{"takes":5,"lean":2,"eyes":[3,2]},{"takes":4,"move":{"first":[32,4]}},{"takes":6},{"takes":7,"pace":"even","eyes":[3,0],"move":{"first":[32,12]}},{"takes":3,"move":{"first":"away"}},{"takes":3,"eyes":[3,2],"move":{"b":[28,4]}},{"takes":5,"pace":"even","move":{"b":[28,12],"c":[32,4]}},{"takes":5,"pace":"even","lean":0,"eyes":[3,-1],"move":{"c":[32,8],"foam":[28,16]}},{"takes":6,"eyes":[3,-2],"move":{"head":[24,24]}},{"takes":20,"look":"happy"},{"takes":4,"look":"open","move":{"head":"away","b":"away","c":"away"}},{"takes":3,"move":{"foam":"away"}},{"takes":7,"walk":0,"eyes":[0,0],"move":{"glass":"away","straw":"away"}}]}', "onioning": '{"name":"Peels an onion","when":"waiting","colors":{"s":"#a2457f","c":"#dd9cc6"},"things":{"core":{"behind":true,"picture":["..GG..",".cccc.","cccccc",".cccc."]},"left":{"picture":["..",".s","ss",".s"]},"mid":{"picture":["GG","ss","ss","ss"]},"right":{"picture":["..","s.","ss","s."]},"tear":{"comes":"grows","picture":["ff"]}},"steps":[{"takes":7,"eyes":[3,1],"move":{"left":[32,0],"mid":[36,0],"right":[40,0]}},{"takes":6,"arms":[0,4],"lean":2},{"takes":2,"arms":[0,2],"move":{"core":[32,0]}},{"takes":6,"pace":"faster","arms":[0,6],"lean":0,"move":{"left":"away","mid":"away","right":"away"}},{"takes":8,"eyes":[3,1],"arms":[0,0]},{"takes":4,"look":"shut","move":{"tear":[16,4]}},{"takes":7,"pace":"faster","move":{"tear":[16,0]}},{"takes":3,"move":{"tear":"away"}},{"takes":6,"look":"open","eyes":[3,1]},{"takes":7,"look":"happy","arms":[0,5],"move":{"core":[32,8]}},{"takes":12},{"takes":7,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"core":"away"}}]}', "osmosing": '{"name":"Lets a book soak in","when":"waiting","colors":{"1":"#2f6fe0","3":"#c8ced9"},"things":{"book":{"behind":true,"comes":"above","picture":["111111111111","113333333333","111111111111"]}},"steps":[{"takes":6,"eyes":[0,-3]},{"takes":9,"move":{"book":[0,20]}},{"takes":7,"eyes":[0,0]},{"takes":8,"look":"shut"},{"takes":10,"pace":"even","move":{"book":[0,16]}},{"takes":10,"pace":"even","move":{"book":[0,12]}},{"takes":7,"pace":"even","move":{"book":[0,8]}},{"takes":5,"pace":"even","move":{"book":[0,4]}},{"takes":4,"look":"open","eyes":[-3,-1]},{"takes":5,"eyes":[3,-1],"move":{"book":"away"}},{"takes":15,"look":"happy","eyes":[0,0],"arms":[5,5]},{"takes":5,"look":"open","arms":[0,0]}]}', "perambulating": '{"name":"Pushes a pram","when":"waiting","colors":{"1":"#4f93ea","2":"#f2c090","3":"#8f96a5","4":"#2a5cae","5":"#3a2418"},"things":{"pram":{"picture":["......1111..","..2222111111","332525111111","444444444444","444444444444","333344443333","3333....3333"]}},"steps":[{"takes":7,"walk":-12},{"takes":8,"eyes":[3,0],"move":{"pram":[16,0]}},{"takes":5,"eyes":[3,1]},{"takes":8,"pace":"even","walk":-8,"lean":1,"feet":[2,0,2,0],"move":{"pram":[20,0]}},{"takes":8,"pace":"even","walk":-4,"feet":[0,2,0,2],"move":{"pram":[24,0]}},{"takes":4,"lean":0,"feet":[0,0,0,0]},{"takes":18,"look":"happy"},{"takes":7,"look":"open","eyes":[0,0],"walk":0,"move":{"pram":"away"}}]}', "perusing": '{"name":"Reads a very long scroll","when":"waiting","colors":{"s":"#e6c684","S":"#b9803c","D":"#7a4c26"},"things":{"partA":{"picture":["ssssssss","ssDDDDss"]},"partB":{"picture":["ssssssss","ssDDDDss"]},"partC":{"picture":["ssssssss","ssDDDDss"]},"rod":{"picture":["DDSSSSSSSSDD","DDSSSSSSSSDD"]},"roll":{"picture":["DDSSSSSSSSDD","DDSSSSSSSSDD"]}},"steps":[{"takes":6,"walk":-8},{"takes":7,"eyes":[3,-1],"arms":[0,7],"move":{"partA":[28,32],"partB":[28,32],"partC":[28,32],"rod":[24,32],"roll":[24,32]}},{"takes":5},{"takes":9,"pace":"faster","eyes":[3,3],"move":{"partA":[28,24],"partB":[28,16],"partC":[28,8],"roll":[24,0]}},{"takes":6},{"takes":5,"eyes":[3,-3]},{"takes":14,"pace":"even","eyes":[3,3]},{"takes":5,"eyes":[3,0]},{"takes":14,"look":"happy"},{"takes":8,"look":"open","eyes":[3,-1],"move":{"partA":[28,32],"partB":[28,32],"partC":[28,32],"roll":[24,32]}},{"takes":7,"arms":[0,0],"eyes":[0,0],"move":{"partA":"away","partB":"away","partC":"away","rod":"away","roll":"away"}},{"takes":4,"walk":0}]}', "philosophizing": '{"name":"Lectures a marble bust","when":"waiting","colors":{"1":"#c9cdd6","2":"#8a92a3","3":"#2c3240","4":"#5f687a","o":"#e8a82e"},"things":{"bust":{"picture":["....222222....","..2222222222..","..1131111311..","..1111221111..","..2222222222..","....222222....","11111111111111","..4444444444.."]},"lids":{"comes":"grows","picture":["1111111111"]},"why":{"comes":"grows","picture":["oooooo","oo..oo","..oooo","..oo..","......","..oo.."]}},"steps":[{"takes":8,"walk":-12,"eyes":[3,0],"move":{"bust":[20,0]}},{"takes":5,"arms":[0,9]},{"takes":5,"move":{"why":[-4,24]}},{"repeat":3,"steps":[{"takes":4,"lean":1,"arms":[0,5]},{"takes":4,"lean":0,"arms":[0,9]}]},{"takes":3,"move":{"lids":[24,20]}},{"takes":7,"arms":[0,4]},{"takes":18,"look":"happy","arms":[0,0]},{"takes":4,"look":"open","move":{"lids":"away"}},{"takes":5,"move":{"why":"away"}},{"takes":7,"walk":0,"eyes":[0,0],"move":{"bust":"away"}}]}', "photosynthesizing": '{"name":"Grows a leaf in the sun","when":"waiting","colors":{"1":"#fcc42e","2":"#f08a1c","3":"#45a845"},"things":{"sun":{"comes":"above","picture":["2...22...2","..111111..","2211111122","2211111122","..111111..","2...22...2"]},"bud":{"comes":"grows","onHead":true,"picture":["3333","..33"]},"leaf":{"comes":"grows","onHead":true,"picture":["333..333..","3333333333","..333333..","....33....","....33...."]}},"steps":[{"takes":6,"eyes":[3,-3]},{"takes":10,"pace":"slower","move":{"sun":[28,24]}},{"takes":9,"look":"happy","arms":[3,3]},{"takes":6,"move":{"bud":[8,0]}},{"takes":9},{"takes":8,"arms":[5,5],"move":{"leaf":[4,0]}},{"takes":1,"move":{"bud":"away"}},{"takes":8,"look":"open","eyes":[0,-3],"arms":[0,0]},{"takes":14,"look":"happy","eyes":[0,0]},{"takes":8,"look":"open","eyes":[3,-2],"move":{"sun":"away"}},{"takes":6,"eyes":[0,0],"move":{"leaf":"away"}}]}', "polishing": '{"name":"Buffs a gem to a sparkle","when":"waiting","colors":{"1":"#7fd0f5","2":"#2f95e6","3":"#1f66c0","6":"#9a948e","7":"#77716c","Z":"#8a4fb8","S":"#f5b81c"},"things":{"dullL":{"comes":"grows","picture":[".666","6666","7777",".777","..77","...."]},"dullR":{"comes":"grows","picture":["66666.","666666","777777","77777.","7777..","77...."]},"gemL":{"comes":"grows","picture":[".111","1111","2222",".222","..22","...."]},"gemR":{"comes":"grows","picture":["11111.","111111","233333","23333.","2333..","23...."]},"cloth":{"picture":["ZZZZZZ","ZZZZZZ","ZZZZZZ","ZZZZZZ"]},"sparkle":{"comes":"grows","picture":["..SS..","SSSSSS","..SS.."]}},"steps":[{"takes":7,"eyes":[3,1],"move":{"dullL":[28,0],"dullR":[36,0]}},{"takes":6},{"takes":5,"arms":[0,2],"move":{"cloth":[28,0]}},{"takes":4,"lean":2,"move":{"cloth":[28,8]}},{"takes":4,"lean":0,"move":{"cloth":[28,0]}},{"takes":5,"move":{"gemL":[28,0]}},{"takes":4,"lean":3,"move":{"cloth":[36,0]}},{"takes":4,"lean":2,"move":{"cloth":[36,8]}},{"takes":4,"lean":3,"move":{"cloth":[36,0]}},{"takes":5,"move":{"gemR":[36,0]}},{"takes":6,"lean":0,"arms":[0,0],"move":{"cloth":"away"}},{"takes":4,"move":{"sparkle":[36,24]}},{"takes":14,"look":"happy","arms":[3,3]},{"takes":3,"move":{"sparkle":"away"}},{"takes":7,"look":"open","arms":[0,0],"eyes":[0,0],"move":{"gemL":"away","gemR":"away","dullL":"away","dullR":"away"}}]}', "pollinating": '{"name":"Sees a bee open a flower","when":"waiting","colors":{"1":"#e86fa6","2":"#f5b81c","3":"#45a845","4":"#4a3424","5":"#8cc8e8"},"things":{"flower":{"comes":"grows","picture":["..1111..","11222211","11222211","..1111..","...33...",".3333..."]},"bud":{"comes":"grows","picture":["..1111..","..3333..","...33...",".3333..."]},"bloom":{"comes":"grows","picture":["..1111..","11222211","11222211","..1111.."]},"bee":{"comes":"above","picture":["..5555..","..5555..","22442244","22442244"]}},"steps":[{"takes":8,"eyes":[3,1],"move":{"flower":[32,0],"bud":[-24,0]}},{"takes":3,"eyes":[3,-3]},{"takes":9,"pace":"slower","move":{"bee":[32,24]}},{"takes":9},{"takes":7,"pace":"even","eyes":[0,-3],"move":{"bee":[4,32]}},{"takes":7,"pace":"slower","eyes":[-3,-2],"move":{"bee":[-24,16]}},{"takes":8},{"takes":7,"eyes":[-3,-3],"move":{"bee":"away"}},{"takes":6,"eyes":[-3,0],"move":{"bloom":[-24,8]}},{"takes":7},{"takes":14,"look":"happy","eyes":[0,0],"arms":[4,4]},{"takes":4,"look":"open","arms":[0,0],"move":{"bloom":"away"}},{"takes":6,"move":{"flower":"away","bud":"away"}}]}', "pondering": '{"name":"A pigeon lands on his head","when":"waiting","colors":{"1":"#98a3b3","2":"#6b7789","3":"#2c9a86","4":"#f0a020","5":"#22252b","6":"#d8457f"},"things":{"body":{"onHead":true,"comes":"above","picture":["2222111111","..22221111","..66..66.."]},"head":{"onHead":true,"comes":"above","picture":["1111..","115144","3333.."]}},"steps":[{"takes":6,"eyes":[2,-3]},{"takes":11},{"takes":10,"pace":"slower","move":{"body":[0,0],"head":[12,8]}},{"takes":9},{"takes":2,"move":{"head":[16,8]}},{"takes":3},{"takes":2,"move":{"head":[12,8]}},{"takes":4},{"takes":2,"move":{"head":[16,8]}},{"takes":3},{"takes":2,"move":{"head":[12,8]}},{"takes":4,"eyes":[0,-3]},{"takes":8},{"takes":12,"look":"happy","eyes":[0,0]},{"takes":8,"look":"open","eyes":[0,-3],"move":{"body":"away","head":"away"}},{"takes":6,"eyes":[0,0]}]}', "pouncing": '{"name":"Pounces on a red dot","when":"waiting","colors":{"s":"#e5152b"},"things":{"dot":{"comes":"grows","behind":true,"picture":[".ssss.","ssssss",".ssss."]}},"steps":[{"takes":5,"eyes":[3,2],"move":{"dot":[32,0]}},{"takes":4},{"takes":2,"move":{"dot":[36,0]}},{"takes":3},{"takes":2,"move":{"dot":[32,0]}},{"takes":5,"dip":4,"lean":-2},{"repeat":2,"steps":[{"takes":2,"lean":0,"feet":[0,0,2,0]},{"takes":2,"lean":-2,"feet":[2,0,0,0]}]},{"takes":6,"dip":1,"lean":2,"walk":12,"feet":[0,0,0,0],"jump":8},{"takes":4,"lean":0,"eyes":[0,3],"dip":4,"move":{"dot":"away"}},{"takes":7,"look":"happy"},{"takes":4,"look":"open","dip":0,"eyes":[-3,2],"move":{"dot":[-12,0]}},{"takes":12},{"takes":4,"move":{"dot":"away"}},{"takes":5,"eyes":[0,0]},{"takes":3,"walk":8,"feet":[2,0,2,0]},{"takes":3,"walk":4,"feet":[0,2,0,2]},{"takes":3,"walk":0,"feet":[0,0,0,0]},{"takes":9,"look":"happy"}]}', "processing": '{"name":"Stamps boxes on a belt","when":"waiting","colors":{"1":"#d9a866","2":"#8f6532","5":"#7d8a9a","6":"#4f5b6a","7":"#1fa35a"},"things":{"box":{"picture":["22222222","11111111","11111111","11111111"]},"mark":{"picture":["7777","7777"]},"belt":{"picture":["5555555555555555","6655665566556655"]},"stamp":{"comes":"above","picture":["..2222..","..2222..","77777777","77777777"]}},"steps":[{"takes":7,"eyes":[3,1],"walk":-12,"move":{"belt":[16,0],"stamp":[32,32]}},{"repeat":2,"steps":[{"takes":6,"eyes":[3,1],"move":{"box":[16,8]}},{"takes":7,"pace":"even","move":{"box":[32,8]}},{"takes":4,"pace":"faster","dip":2,"move":{"stamp":[32,12]}},{"takes":3,"move":{"mark":[36,12]}},{"takes":4,"dip":0,"move":{"stamp":[32,32]}},{"takes":6},{"takes":5,"move":{"box":"away","mark":"away"}}]},{"takes":11,"look":"happy","eyes":[0,0],"arms":[4,4]},{"takes":7,"look":"open","arms":[0,0],"walk":0,"move":{"stamp":"away","belt":"away"}}]}', "propagating": '{"name":"Makes two plants out of one","when":"waiting","colors":{"1":"#3d9b41","2":"#8ad04a","3":"#3f7fd0"},"things":{"potL":{"picture":["33333333",".333333."]},"potR":{"picture":["33333333",".333333."]},"plant":{"comes":"grows","picture":["11.11.11","11111111",".111111.","...11..."]},"young":{"comes":"grows","picture":["11.11.11","11111111",".111111.","...11..."]},"sprig":{"comes":"grows","picture":["22..22","222222","..22..","..22.."]},"again":{"comes":"grows","picture":["22..22","222222","..22..","..22.."]}},"steps":[{"takes":8,"eyes":[3,1],"move":{"potR":[32,0],"plant":[32,8]}},{"takes":6,"eyes":[3,-2],"move":{"sprig":[32,24]}},{"takes":7,"eyes":[-3,2],"move":{"potL":[-24,0]}},{"takes":5,"eyes":[3,-2],"arms":[0,7]},{"takes":5},{"takes":10,"eyes":[-3,-2],"arms":[6,0],"move":{"sprig":[-24,24,8]}},{"takes":6,"eyes":[-3,1],"arms":[0,0],"move":{"sprig":[-24,8]}},{"takes":7},{"takes":8,"eyes":[-3,0],"move":{"young":[-24,8],"sprig":[-24,24],"again":[32,24]}},{"takes":6,"eyes":[3,0]},{"takes":14,"look":"happy","eyes":[0,0],"arms":[4,4]},{"takes":4,"look":"open","arms":[0,0],"move":{"sprig":"away","again":"away"}},{"takes":8,"move":{"plant":"away","young":"away","potL":"away","potR":"away"}}]}', "puttering": '{"name":"Putts a golf ball","when":"waiting","colors":{"1":"#4fae4a","2":"#2b2b30","3":"#f2bd24","4":"#8b96a5","5":"#4a6fc4","6":"#e03a35"},"things":{"green":{"picture":["1111111111222211","1111111111111111"]},"flag":{"picture":["666644","666644","666644","....44","....44","....44"]},"ball":{"picture":["3333","3333"]},"club":{"picture":["55..","44..","44..","4444"]}},"steps":[{"takes":6,"walk":-12,"eyes":[3,1],"move":{"green":[16,0],"flag":[36,8]}},{"takes":6,"arms":[0,1],"move":{"ball":[24,8],"club":[16,8]}},{"takes":6,"eyes":[3,-1]},{"takes":5,"eyes":[2,2]},{"takes":6,"lean":-2,"move":{"club":[12,8]}},{"takes":2,"pace":"faster","lean":3,"move":{"club":[16,8]}},{"takes":12,"pace":"slower","eyes":[3,1],"move":{"ball":[36,8]}},{"takes":4,"pace":"faster","move":{"ball":"away"}},{"takes":6,"lean":0},{"takes":14,"look":"happy","eyes":[0,0],"arms":[6,1]},{"takes":7,"look":"open","arms":[0,0],"move":{"club":"away","flag":"away","green":"away"}},{"takes":4,"walk":-6,"feet":[0,2,0,2]},{"takes":4,"walk":0,"feet":[0,0,0,0]}]}', "quantumizing": '{"name":"Finds one cat in two boxes","when":"waiting","colors":{"1":"#857bb0","2":"#c9954f","3":"#8a6234","4":"#f7d53c"},"things":{"catL":{"picture":["11....11","11111111","14111141","111cc111"]},"catR":{"picture":["11....11","11111111","14111141","111cc111"]},"boxL":{"picture":["33333333","22222222","22222222","22222222"]},"boxR":{"picture":["33333333","22222222","22222222","22222222"]}},"steps":[{"takes":8,"eyes":[3,1],"move":{"boxL":[-24,0],"boxR":[32,0]}},{"takes":4,"move":{"catL":[-24,0],"catR":[32,0]}},{"takes":4,"eyes":[3,-1],"move":{"catR":[32,16]}},{"takes":8},{"takes":4,"move":{"catR":[32,0]}},{"takes":4,"eyes":[-3,-1],"move":{"catL":[-24,16]}},{"takes":8},{"takes":4,"move":{"catL":[-24,0]}},{"takes":6,"eyes":[0,0]},{"takes":4,"move":{"catL":[-24,16],"catR":[32,16]}},{"takes":5,"eyes":[-3,-1]},{"takes":5,"eyes":[3,-1],"mouth":2},{"takes":4,"eyes":[0,0],"mouth":3,"arms":[4,4]},{"takes":13,"look":"happy","mouth":0,"arms":[0,0]},{"takes":4,"look":"open","move":{"catL":[-24,0],"catR":[32,0]}},{"takes":8,"move":{"catL":"away","catR":"away","boxL":"away","boxR":"away"}}]}', "recombobulating": '{"name":"Loses his hat to a gust","when":"waiting","colors":{"1":"#7fb4d4","2":"#8a5fd0","3":"#f5c02c"},"things":{"windA":{"comes":"grows","behind":true,"picture":["1111111111","1111111111"]},"windB":{"comes":"grows","behind":true,"picture":["11111111","11111111"]},"hat":{"comes":"above","picture":["..222222..","..222222..","..333333..","2222222222"]}},"steps":[{"takes":8,"eyes":[0,-3],"move":{"hat":[4,20]}},{"takes":9,"look":"happy","eyes":[0,0]},{"takes":4,"look":"shut","move":{"windA":[-24,32],"windB":[-24,8]}},{"takes":9,"pace":"even","lean":3,"move":{"windA":[28,32],"windB":[32,16],"hat":[28,0,8]}},{"takes":3,"move":{"windA":"away","windB":"away"}},{"takes":5,"look":"open","lean":0,"eyes":[0,-3]},{"takes":7},{"takes":8,"eyes":[3,1]},{"takes":4,"arms":[0,3],"lean":2},{"takes":9,"lean":0,"arms":[0,8],"eyes":[1,-3],"move":{"hat":[4,20,10]}},{"takes":16,"look":"happy","arms":[0,0],"eyes":[0,0]},{"takes":8,"look":"open","eyes":[0,-3],"move":{"hat":"away"}},{"takes":4,"eyes":[0,0]}]}', "roosting": '{"name":"Naps on a branch with a bird","when":"waiting","colors":{"l":"#4f9f45","B":"#9a6a3c","s":"#3f97c9"},"things":{"tree":{"behind":true,"picture":["..llll..............","llllllll............","llllllll............","llllllll............","..BBBB..............","..BBBB..............","..BBBBBBBBBBBBBBBBBB","..BBBBBBBBBBBBBBBBBB"]},"branch":{"behind":true,"picture":["BBBBBBBBBBBBBBBBBB","BBBBBBBBBBBBBBBB.."]},"bird":{"comes":"above","picture":["..ssss..","..ssskoo","ssssee..","ssssee.."]}},"steps":[{"takes":7,"eyes":[0,3],"dip":-3,"feet":[3,3,3,3],"move":{"tree":[-24,0],"branch":[12,0]}},{"takes":8,"eyes":[3,-3]},{"takes":9,"eyes":[3,0],"move":{"bird":[32,8]}},{"takes":7,"eyes":[3,0]},{"takes":7,"look":"happy"},{"takes":30,"look":"shut"},{"takes":7,"look":"open","eyes":[3,-1],"move":{"bird":"away"}},{"takes":7,"dip":0,"feet":[0,0,0,0],"eyes":[0,0],"move":{"tree":"away","branch":"away"}}]}', "ruminating": '{"name":"Chews the cud like a cow","when":"waiting","colors":{"n":"#f0a8b0","x":"#a85560","B":"#7a4a30","H":"#c9a86a","l":"#4fae3a"},"things":{"horns":{"comes":"above","onHead":true,"picture":["HH................HH","HHHH............HHHH","..HHHH........HHHH..","..HHHH........HHHH.."]},"ears":{"behind":true,"picture":["BBBB............BBBB","..BB............BB.."]},"snout":{"picture":["nnxxnnnnxxnn","nnnnnnnnnnnn"]},"grass":{"comes":"grows","picture":["..ll..ll","ll..ll..","llllllll",".llllll."]},"stalk":{"picture":["....llll","llllll.."]}},"steps":[{"takes":8,"dip":4,"eyes":[0,0],"move":{"horns":[-8,0],"ears":[-8,8],"snout":[0,0]}},{"takes":6,"eyes":[3,1],"move":{"grass":[32,0]}},{"takes":6,"eyes":[3,1]},{"takes":4,"eyes":[1,0],"move":{"grass":"away","stalk":[24,0]}},{"repeat":4,"steps":[{"takes":5,"look":"shut","move":{"snout":[-4,0],"stalk":[20,0]}},{"takes":5,"look":"shut","move":{"snout":[4,0],"stalk":[28,0]}}]},{"takes":4,"look":"open","move":{"snout":[0,0],"stalk":"away"}},{"takes":10,"look":"happy"},{"takes":6,"look":"open","dip":0,"move":{"horns":"away","ears":"away","snout":"away"}}]}', "sauteing": '{"name":"Tosses vegetables in a pan","when":"waiting","colors":{"1":"#f08a24","2":"#4fae4a","3":"#dc3d3d","s":"#7d8899"},"things":{"fire":{"comes":"grows","picture":["..oo..oo","rroorroo"]},"pan":{"picture":["TTssssssssss","...ssssssss."]},"carrot":{"picture":["1111"]},"pea":{"picture":["22","22"]},"pepper":{"picture":["3333"]}},"steps":[{"takes":8,"eyes":[3,1],"arms":[0,4],"walk":-4,"move":{"pan":[24,8],"carrot":[28,16],"pea":[36,16],"pepper":[40,16]}},{"takes":5,"move":{"fire":[32,0]}},{"takes":9,"eyes":[3,1]},{"repeat":2,"steps":[{"takes":3,"dip":2},{"takes":6,"pace":"slower","dip":0,"eyes":[3,-3],"move":{"carrot":[28,24],"pea":[36,36],"pepper":[40,28]}},{"takes":3,"eyes":[3,-3]},{"takes":5,"pace":"faster","eyes":[3,0],"move":{"carrot":[28,16],"pea":[36,16],"pepper":[40,16]}},{"takes":6,"eyes":[3,1]}]},{"takes":5,"move":{"fire":"away"}},{"takes":14,"look":"happy"},{"takes":8,"look":"open","eyes":[0,0],"arms":[0,0],"walk":0,"move":{"pan":"away","carrot":"away","pea":"away","pepper":"away"}}]}', "scampering": '{"name":"Dashes off with an acorn","when":"waiting","colors":{"B":"#7d4f2b","n":"#d09a45"},"things":{"puffR":{"comes":"grows","picture":["..yyyy..","yyyyyyyy"]},"puffL":{"comes":"grows","picture":["..yyyy..","yyyyyyyy"]},"acorn":{"onHead":true,"comes":"above","picture":[".....BB.....","..BBBBBBBB..","BBBBBBBBBBBB",".nnnnnnnnnn.",".nnnnnnnnnn.","..nnnnnnnn.."]}},"steps":[{"takes":5,"eyes":[0,-3]},{"takes":7,"arms":[9,9],"move":{"acorn":[0,0]}},{"takes":5,"eyes":[3,0]},{"takes":2,"pace":"even","walk":4,"feet":[3,0,3,0],"move":{"puffR":[-16,0]}},{"takes":2,"pace":"even","walk":8,"feet":[0,3,0,3]},{"takes":2,"pace":"even","walk":12,"feet":[0,0,0,0]},{"takes":8,"eyes":[3,0],"move":{"puffR":"away"}},{"takes":8,"eyes":[-3,0]},{"takes":2,"pace":"even","walk":6,"feet":[0,3,0,3],"move":{"puffL":[32,0]}},{"takes":2,"pace":"even","walk":0,"feet":[3,0,3,0]},{"takes":2,"pace":"even","walk":-6,"feet":[0,3,0,3]},{"takes":2,"pace":"even","walk":-12,"feet":[0,0,0,0]},{"takes":8,"eyes":[-3,0],"move":{"puffL":"away"}},{"takes":7,"eyes":[3,0]},{"takes":2,"pace":"even","walk":-6,"feet":[3,0,3,0]},{"takes":2,"pace":"even","walk":0,"feet":[0,0,0,0],"eyes":[0,0]},{"takes":16,"look":"happy"},{"takes":7,"look":"open","arms":[0,0],"move":{"acorn":"away"}}]}', "schlepping": '{"name":"Drags a heavy suitcase","when":"waiting","colors":{"B":"#8a5a34"},"things":{"case":{"picture":["..BBBBBB..","..BB..BB..","qqooqqooqq","qqqqqqqqqq","qqqqqqqqqq","qqqqqqqqqq"]},"sweat":{"comes":"grows","picture":["ff","ff"]}},"steps":[{"takes":8,"eyes":[-3,0],"move":{"case":[-24,0]}},{"takes":5,"eyes":[3,0],"arms":[2,0]},{"takes":5,"lean":3,"feet":[0,0,2,0]},{"takes":4,"walk":4,"lean":0,"dip":1,"feet":[0,0,0,0],"move":{"case":[-20,0]}},{"takes":6,"look":"shut","lean":3,"dip":0,"feet":[0,0,2,0]},{"takes":4,"walk":8,"lean":0,"dip":1,"feet":[0,0,0,0],"move":{"case":[-16,0]}},{"takes":6,"lean":3,"dip":0,"feet":[0,0,2,0]},{"takes":4,"walk":12,"lean":0,"dip":1,"feet":[0,0,0,0],"move":{"case":[-12,0]}},{"takes":4,"look":"open","dip":3,"arms":[0,0],"eyes":[0,1],"move":{"sweat":[40,12]}},{"takes":10,"pace":"even","move":{"sweat":[40,4]}},{"takes":3,"move":{"sweat":"away"}},{"takes":5,"dip":0,"eyes":[-3,0]},{"takes":14,"look":"happy"},{"takes":7,"look":"open","walk":0,"eyes":[0,0],"move":{"case":"away"}}]}', "scurrying": '{"name":"Scurries after a mouse","when":"waiting","colors":{"M":"#8a8f9c","n":"#e79aa8","x":"#26262b"},"things":{"left":{"behind":true,"picture":["..MMMM......","..MnnMMMMM..",".MxMMMMMMM..","MMMMMMMMMMnn"]},"right":{"behind":true,"picture":["......MMMM..","..MMMMMnnM..","..MMMMMMMxM.","nnMMMMMMMMMM"]}},"steps":[{"takes":7,"eyes":[3,0],"move":{"left":[24,0]}},{"takes":8,"eyes":[3,1]},{"takes":6,"pace":"even","eyes":[-3,1],"move":{"left":[-24,0]}},{"takes":2,"pace":"even","lean":-2,"walk":-2,"feet":[3,0,3,0]},{"takes":2,"pace":"even","walk":-4,"feet":[0,3,0,3],"move":{"left":"away"}},{"takes":2,"pace":"even","walk":-6,"feet":[3,0,3,0]},{"takes":2,"pace":"even","walk":-8,"feet":[0,3,0,3]},{"takes":3,"lean":0,"walk":-8,"feet":[0,0,0,0]},{"takes":7,"eyes":[3,1],"move":{"right":[16,0]}},{"takes":4},{"takes":2,"pace":"even","lean":2,"walk":-5,"feet":[3,0,3,0],"move":{"right":[18,0]}},{"takes":2,"pace":"even","walk":-2,"feet":[0,3,0,3],"move":{"right":[20,0]}},{"takes":2,"pace":"even","walk":1,"feet":[3,0,3,0],"move":{"right":[22,0]}},{"takes":2,"pace":"even","walk":4,"feet":[0,3,0,3],"move":{"right":[24,0]}},{"takes":3,"lean":0,"walk":0,"feet":[0,0,0,0]},{"takes":18,"look":"happy"},{"takes":7,"look":"open","eyes":[0,0],"move":{"right":"away"}}]}', "seasoning": '{"name":"Salts a drumstick","when":"waiting","colors":{"4":"#8fabd0","m":"#a04f28","f":"#dcc08a","s":"#5b9bd8","S":"#76839a","z":"#d3dbe6"},"things":{"meat":{"picture":[".mmmmmm...ff","mmmmmmmmffff","mmmmmmmmffff",".mmmmmm...ff"]},"crust":{"comes":"grows","picture":["z.z.",".z.z"]},"shaker":{"comes":"above","picture":["ssssss","ssssss","SSSSSS",".SSSS."]},"sa":{"comes":"grows","picture":["44..44","..44.."]},"sb":{"comes":"grows","picture":["..44..","44..44"]}},"steps":[{"takes":8,"walk":-4,"eyes":[3,1],"move":{"meat":[24,0]}},{"takes":8,"eyes":[3,-2],"arms":[0,9],"move":{"shaker":[24,24]}},{"takes":5,"eyes":[3,-1]},{"repeat":2,"steps":[{"takes":3,"arms":[0,7],"move":{"shaker":[24,20],"sa":[24,16],"sb":"away"}},{"takes":4,"arms":[0,9],"move":{"shaker":[24,24]}},{"takes":3,"arms":[0,7],"move":{"shaker":[24,20],"sb":[24,16],"sa":"away"}},{"takes":4,"arms":[0,9],"move":{"shaker":[24,24]}}]},{"takes":3,"arms":[0,7],"move":{"shaker":[24,20],"sa":[24,16],"sb":"away","crust":[28,4]}},{"takes":4,"arms":[0,9],"move":{"shaker":[24,24]}},{"takes":7,"arms":[0,0],"eyes":[3,1],"move":{"shaker":"away","sa":"away"}},{"takes":5},{"takes":16,"look":"happy"},{"takes":7,"look":"open","walk":0,"eyes":[0,0],"move":{"meat":"away","crust":"away"}}]}', "shimmying": '{"name":"Shimmies in a grass skirt","when":"waiting","colors":{"l":"#8fcf4e","L":"#3f9440"},"things":{"skirt":{"picture":["..cccccccccccc..","..llLLllLLllLL..","llLLllLLllLLllLL","ll..ll..ll..ll.."]},"flower":{"onHead":true,"comes":"above","picture":["..cc..","ccoocc","ccoocc","..cc.."]}},"steps":[{"takes":8,"eyes":[0,2],"dip":-3,"feet":[3,3,3,3],"move":{"skirt":[-4,0]}},{"takes":7,"eyes":[0,-3],"move":{"flower":[12,0]}},{"takes":4,"eyes":[0,0],"arms":[5,5]},{"repeat":5,"steps":[{"takes":3,"look":"happy","lean":-2,"arms":[8,2],"move":{"skirt":[-8,0]}},{"takes":2},{"takes":3,"lean":2,"arms":[2,8],"move":{"skirt":[0,0]}},{"takes":2}]},{"takes":3,"lean":0,"arms":[8,8],"move":{"skirt":[-4,0]}},{"takes":9},{"takes":7,"look":"open","dip":0,"feet":[0,0,0,0],"arms":[0,0],"move":{"flower":"away","skirt":"away"}}]}', "skedaddling": '{"name":"Runs from a ghost","when":"waiting","colors":{"l":"#4f9f45","G":"#a99be0","E":"#a39a8c"},"things":{"bush":{"picture":["..ll..............","llllll............","llllllllllllllllll","llllllllllllllllll"]},"ghost":{"behind":true,"picture":["..GGGG..","GGGGGGGG","GkkGGkkG","GGGGGGGG","GGGkkGGG","GGGkkGGG","GGGGGGGG","GG.GG.GG"]},"dust":{"comes":"grows","picture":["...EEEE...",".EEEEEEEE.","EEEEEEEEEE","EEEEEEEEEE"]}},"steps":[{"takes":7,"walk":4,"eyes":[0,0],"move":{"bush":[-24,0]}},{"takes":6,"move":{"ghost":[32,0]}},{"takes":5,"eyes":[3,0]},{"takes":3,"jump":4,"arms":[9,9]},{"takes":2,"jump":0,"arms":[0,0],"eyes":[-3,0]},{"takes":3,"pace":"even","walk":-4,"feet":[3,0,3,0],"move":{"dust":[16,0]}},{"takes":3,"pace":"even","walk":-12,"feet":[0,0,0,0]},{"takes":3,"dip":4},{"takes":5,"move":{"dust":"away"}},{"takes":14,"eyes":[2,0]},{"takes":7,"move":{"ghost":"away"}},{"takes":7,"eyes":[3,0]},{"takes":12,"look":"happy"},{"takes":8,"look":"open","dip":0,"walk":0,"eyes":[0,0],"move":{"bush":"away"}}]}', "sketching": '{"name":"Sketches a self-portrait","when":"waiting","colors":{"1":"#efe2c0","B":"#8f5c30","x":"#d97757","z":"#2b2522"},"things":{"easel":{"behind":true,"picture":["BBBBBBBBBBBB","B1111111111B","B1111111111B","B1111111111B","B1111111111B","B1111111111B","BBBBBBBBBBBB","BB........BB"]},"body":{"behind":true,"comes":"grows","picture":["xxxxxxxx","xxxxxxxx","xxxxxxxx","1x1xx1x1"]},"eyes":{"behind":true,"comes":"grows","picture":["xxxxxxxx","xxzxxzxx","xxxxxxxx","1x1xx1x1"]},"pencil":{"picture":["cc","oo","oo",".k"]}},"steps":[{"takes":8,"eyes":[3,0],"walk":-12,"move":{"easel":[24,0]}},{"takes":6,"arms":[0,4],"move":{"pencil":[16,8]}},{"takes":7,"eyes":[3,-1]},{"takes":4,"walk":-8,"arms":[0,7],"move":{"pencil":[20,16]}},{"takes":4,"arms":[0,4],"move":{"pencil":[20,8]}},{"takes":6,"arms":[0,7],"move":{"pencil":[20,16],"body":[28,8]}},{"takes":4,"arms":[0,4],"move":{"pencil":[20,8]}},{"takes":4,"arms":[0,7],"move":{"pencil":[20,16],"eyes":[28,8]}},{"takes":6,"walk":-12,"arms":[0,0],"move":{"pencil":"away"}},{"takes":10,"eyes":[3,0]},{"takes":20,"look":"happy","arms":[3,3]},{"takes":8,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"easel":"away","body":"away","eyes":"away"}}]}', "sock-hopping": '{"name":"Hops in striped socks","when":"waiting","colors":{},"things":{"big":{"picture":["YYYY....","bbbb....","YYYY....","bbbb....","bbbbbbYY","bbbbbbYY"]},"sockL":{"picture":["..YYYY","bbbbbb"]},"sockR":{"picture":["YYYY..","bbbbbb"]}},"steps":[{"takes":8,"eyes":[3,1],"move":{"big":[32,0]}},{"takes":6},{"takes":7,"eyes":[0,3],"move":{"sockL":[-4,0],"sockR":[16,0]}},{"takes":7},{"takes":3,"eyes":[3,0]},{"repeat":4,"steps":[{"takes":5,"pace":"even","look":"happy","jump":8,"arms":[5,5],"move":{"sockL":[-4,0,8],"sockR":[16,0,8]}},{"takes":2,"arms":[2,2]},{"takes":5,"move":{"big":[32,0,8]}}]},{"takes":7,"arms":[0,0]},{"takes":8,"look":"open","eyes":[0,0],"move":{"big":"away","sockL":"away","sockR":"away"}}]}', "spelunking": '{"name":"Shines his lamp into a cave","when":"waiting","colors":{"s":"#75839a","D":"#39404f","l":"#f0d878"},"things":{"helmet":{"onHead":true,"comes":"above","picture":["..bbYYYYbb..","bbbbYYYYbbbb","bbbbbbbbbbbb"]},"cave":{"behind":true,"picture":["....ssssss..","..ssssssssss","ssssDDDDssss","ssDDDDDDDDss","ssDDDDDDDDss","ssDDDDDDDDss"]},"light":{"comes":"grows","behind":true,"picture":["..llll..","llllllll","llllllll","llllllll"]},"bat":{"comes":"grows","picture":["....v..v....","vvvvvvvvvvvv","vvvvYvvYvvvv","vv..vvvv..vv"]}},"steps":[{"takes":7,"eyes":[0,-3],"move":{"helmet":[0,0]}},{"takes":8,"walk":-8,"eyes":[3,0],"move":{"cave":[24,0]}},{"takes":7},{"takes":5,"eyes":[3,1]},{"takes":2,"move":{"light":[28,0]}},{"takes":10},{"takes":5,"eyes":[3,-2],"move":{"bat":[24,24]}},{"takes":8},{"takes":8,"eyes":[0,-3],"pace":"even","move":{"bat":[-12,32]}},{"takes":5,"eyes":[-3,-3],"move":{"bat":"away"}},{"takes":12,"look":"happy","eyes":[0,0],"arms":[4,4]},{"takes":3,"look":"open","arms":[0,0],"move":{"light":"away"}},{"takes":8,"walk":0,"move":{"cave":"away","helmet":"away"}}]}', "sprouting": '{"name":"Grows a sprout on his head","when":"waiting","colors":{},"things":{"nub":{"comes":"grows","onHead":true,"picture":[".GG.","GGGG","gggg"]},"big":{"comes":"grows","onHead":true,"picture":["GGGG........GGGG","GGGGGG....GGGGGG","..GGGGGGGGGGGG..","......gggg......","......gggg......"]}},"steps":[{"takes":6,"eyes":[0,-3]},{"takes":4,"dip":3,"look":"shut","eyes":[0,0]},{"takes":4,"dip":0,"look":"open","eyes":[0,-3],"move":{"nub":[8,0]}},{"takes":14},{"takes":5,"dip":4,"look":"shut","eyes":[0,0]},{"takes":5,"dip":0,"look":"open","eyes":[0,-3],"arms":[4,4],"move":{"big":[-4,0],"nub":"away"}},{"takes":12},{"takes":20,"look":"happy","eyes":[0,0]},{"takes":7,"look":"open","arms":[0,0],"eyes":[0,-3],"move":{"big":"away"}},{"takes":4,"eyes":[0,0]}]}', "sublimating": '{"name":"Ice turns into thin air","when":"waiting","colors":{"i":"#a9dcf5","j":"#6fc0ee","x":"#3a86c8","s":"#a3b3c6"},"things":{"ice":{"picture":["iiiiiiii","jjijjjxx","jijjjjxx","jjjjjjxx"]},"small":{"picture":["iiii","jjxx"]},"puffA":{"comes":"grows","picture":["....ssss..","..ssssssss","ssssssssss","..ssssss.."]},"puffB":{"comes":"grows","picture":["....ssss..","..ssssssss","ssssssssss","..ssssss.."]}},"steps":[{"takes":8,"eyes":[3,1],"move":{"ice":[32,0]}},{"takes":8},{"takes":4,"eyes":[3,0],"move":{"puffA":[28,16]}},{"takes":7},{"takes":3,"eyes":[3,1],"move":{"small":[36,0],"ice":"away"}},{"takes":6,"pace":"even","eyes":[3,-3],"move":{"puffA":[28,40]}},{"takes":4,"eyes":[3,0],"move":{"puffA":"away","puffB":[28,8]}},{"takes":7},{"takes":3,"move":{"small":"away"}},{"takes":8,"pace":"even","eyes":[3,-3],"move":{"puffB":[28,32]}},{"takes":4,"move":{"puffB":"away"}},{"takes":8,"eyes":[3,3],"lean":2},{"takes":6,"eyes":[0,0],"lean":0,"arms":[6,6]},{"takes":9,"look":"happy"},{"takes":4,"look":"open","arms":[0,0]}]}', "swooping": '{"name":"Swoops like the bird","when":"waiting","colors":{"s":"#4a7fe0","D":"#86aef5"},"things":{"bird":{"comes":"above","picture":["....DD........","....DDDD......","ss..DDDDssss..","ssssDDDDssksoo","..ssssssssss..","....hhhhhh...."]}},"steps":[{"takes":7,"eyes":[-3,-3],"move":{"bird":[-24,24]}},{"takes":7},{"takes":5,"pace":"faster","eyes":[0,-3],"dip":4,"move":{"bird":[0,16]}},{"takes":4,"pace":"even"},{"takes":6,"pace":"slower","eyes":[3,-3],"move":{"bird":[20,24]}},{"takes":6,"dip":0},{"takes":6,"move":{"bird":"away"}},{"takes":6,"eyes":[0,0],"walk":-12,"feet":[2,0,2,0]},{"takes":3,"feet":[0,0,0,0],"dip":2},{"takes":11,"pace":"even","look":"happy","dip":0,"walk":12,"jump":12,"arms":[7,7],"feet":[3,3,3,3]},{"takes":3,"dip":2,"feet":[0,0,0,0]},{"takes":9,"dip":0,"arms":[5,5]},{"takes":7,"look":"open","walk":0,"arms":[0,0],"feet":[0,2,0,2]},{"takes":3,"feet":[0,0,0,0]}]}', "symbioting": '{"name":"Gives a small bird a ride","when":"waiting","colors":{},"things":{"bird":{"comes":"above","onHead":true,"picture":["..bbbb....","oobkbb..bb","..bbbbbbbb","..bbuuuubb","..bbbbbb.."]}},"steps":[{"takes":6,"eyes":[0,-3]},{"takes":10,"move":{"bird":[0,0]}},{"takes":3,"dip":1,"look":"shut"},{"takes":9,"dip":0,"look":"open","eyes":[0,-3]},{"takes":4,"look":"happy","eyes":[0,0]},{"takes":9,"pace":"even","walk":-12,"feet":[2,0,2,0]},{"takes":7,"feet":[0,0,0,0]},{"takes":12,"pace":"even","walk":8,"feet":[0,2,0,2]},{"takes":7,"feet":[0,0,0,0]},{"takes":7,"pace":"even","walk":0,"feet":[2,0,2,0]},{"takes":4,"look":"open","feet":[0,0,0,0],"eyes":[0,-3]},{"takes":8,"arms":[0,6],"move":{"bird":"away"}},{"takes":4,"arms":[0,0],"eyes":[0,0]}]}', "synthesizing": '{"name":"Plays notes on a synth","when":"waiting","colors":{"S":"#6c5ac8"},"things":{"synth":{"behind":true,"picture":["SSSSSSSSSSSS","SSYYSSqqqqSS","SShkhkhkhkSS","SShhhhhhhhSS"]},"noteA":{"comes":"grows","picture":["..CCCC","..CC..","CCCC..","CCCC.."]},"noteB":{"comes":"grows","picture":["..gggg","..gg..","gggg..","gggg.."]}},"steps":[{"takes":8,"walk":-8,"eyes":[3,1],"move":{"synth":[24,0]}},{"takes":5,"arms":[0,5]},{"takes":2,"arms":[0,0]},{"takes":4,"eyes":[3,-1],"move":{"noteA":[24,16]}},{"takes":6,"move":{"noteA":[24,24]}},{"takes":4,"arms":[0,5],"eyes":[3,1]},{"takes":2,"arms":[0,0]},{"takes":4,"eyes":[3,-1],"move":{"noteB":[36,16]}},{"takes":6,"move":{"noteB":[36,24]}},{"repeat":3,"steps":[{"takes":5,"look":"happy","lean":-2,"arms":[5,0],"move":{"noteA":[24,32],"noteB":[36,24]}},{"takes":5,"lean":2,"arms":[0,5],"move":{"noteA":[24,24],"noteB":[36,32]}}]},{"takes":5,"lean":0,"arms":[0,0],"move":{"noteA":"away","noteB":"away"}},{"takes":8,"look":"open","walk":0,"eyes":[0,0],"move":{"synth":"away"}}]}', "tempering": '{"name":"Warms chocolate just right","when":"waiting","colors":{"c":"#8f5230","b":"#4f9be0","l":"#c98652"},"things":{"bowl":{"picture":["cccccccccccc","ccbbccccbbcc","bbbbbbbbbbbb","..bbbbbbbb.."]},"bar":{"behind":true,"picture":["lclclclc","cccccccc","lclclclc","cccccccc"]},"meter":{"comes":"above","behind":true,"picture":["pppp","pkkp","pkkp","pkkp","pkkp","prrp"]},"red":{"comes":"grows","behind":true,"picture":["pppp","pkkp","prrp","prrp","prrp","prrp"]}},"steps":[{"takes":8,"walk":-8,"eyes":[3,1],"move":{"bowl":[24,0],"bar":[28,16]}},{"takes":6,"eyes":[3,-1]},{"takes":7},{"takes":10,"pace":"even","eyes":[3,0],"move":{"bar":[28,0]}},{"takes":7,"eyes":[3,-1],"move":{"meter":[36,16]}},{"takes":7},{"takes":8,"pace":"even","move":{"red":[36,16]}},{"takes":6},{"takes":14,"look":"happy","arms":[0,5]},{"takes":6,"look":"open","arms":[0,0],"move":{"meter":"away","red":"away"}},{"takes":8,"walk":0,"eyes":[0,0],"move":{"bowl":"away","bar":"away"}}]}', "tinkering": '{"name":"Fixes a little robot","when":"waiting","colors":{"s":"#8fa0b4"},"things":{"off":{"behind":true,"picture":["ssssssss","skksskks","ssssssss","..qqqq..","qqqqqqqq","qq....qq"]},"on":{"comes":"grows","behind":true,"picture":["..rrrr..","..rrrr..","ssssssss","sYYssYYs","ssssssss","..qqqq..","qqqqqqqq","qq....qq"]},"wrench":{"picture":["oo..oo","oooooo","..oo..","..oo..","oooooo","oo..oo"]}},"steps":[{"takes":8,"walk":-8,"eyes":[3,1],"move":{"off":[32,0]}},{"takes":6},{"takes":5,"arms":[0,4],"move":{"wrench":[20,0]}},{"repeat":2,"steps":[{"takes":4,"arms":[0,7],"move":{"wrench":[20,8]}},{"takes":4,"arms":[0,4],"move":{"wrench":[20,0]}}]},{"takes":4},{"takes":4,"arms":[0,0],"move":{"wrench":"away"}},{"takes":4,"eyes":[3,0],"move":{"on":[32,0]}},{"takes":7,"move":{"off":"away"}},{"repeat":2,"steps":[{"takes":5,"look":"happy","arms":[4,4],"move":{"on":[32,0,8]}},{"takes":3}]},{"takes":7},{"takes":8,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"on":"away"}}]}', "transfiguring": '{"name":"Turns a teacup into a mouse","when":"waiting","colors":{"E":"#12282c","z":"#c9803f"},"things":{"cup":{"picture":["zzzzzzzz....","qqqqqqqqqqqq","qqqqqqqq..qq","..qqqqqqqq.."]},"star":{"comes":"grows","picture":["....YY....","YYYYYYYYYY","..YYYYYY..","YYYY..YYYY"]},"mouse":{"comes":"grows","picture":["qqqq....qqqq","qccq....qccq","qqqqqqqqqqqq","..qEqqqqEq..","..qqqccqqq..","..qqqqqqqq.."]},"wand":{"picture":[".YY.","YYYY",".vv.",".vv."]}},"steps":[{"takes":8,"walk":-12,"eyes":[3,1],"move":{"cup":[24,0]}},{"takes":7},{"takes":6,"arms":[0,5],"move":{"wand":[16,8]}},{"takes":5,"arms":[0,8],"eyes":[3,-1],"move":{"wand":[16,16]}},{"takes":3,"pace":"faster","arms":[0,4],"eyes":[3,1],"move":{"wand":[16,8]}},{"takes":3,"move":{"star":[28,0],"cup":"away"}},{"takes":5},{"takes":3,"move":{"mouse":[24,0],"star":"away","wand":"away"},"arms":[0,0]},{"takes":11,"eyes":[3,0]},{"repeat":2,"steps":[{"takes":5,"look":"happy","move":{"mouse":[24,0,8]}},{"takes":4}]},{"takes":7},{"takes":8,"look":"open","walk":0,"eyes":[0,0],"move":{"mouse":"away"}}]}', "transmogrifying": '{"name":"Duck in the box, dinosaur out","when":"waiting","colors":{"b":"#b98a52","B":"#8a6234"},"things":{"duck":{"picture":["..YYYY..","ooYkYY..","..YYYYYY","..YYYYYY"]},"dino":{"comes":"grows","picture":["GGGG......","GkGG......","..GG......","..GG......","..GGGGGG..","..GGGGGGGG","..GGGGGG..","..GG..GG.."]},"box":{"comes":"above","picture":["BBBBBBBBBB","bbvvvvvvbb","bbbbbbvvbb","bbbbvvvvbb","bbbbbbbbbb","bbbbvvbbbb"]}},"steps":[{"takes":8,"walk":-8,"eyes":[3,1],"move":{"duck":[32,0]}},{"takes":8},{"takes":7,"pace":"faster","eyes":[3,0],"move":{"box":[28,0]}},{"takes":4,"move":{"duck":"away"}},{"repeat":3,"steps":[{"takes":2,"move":{"box":[30,0]}},{"takes":2,"move":{"box":[28,0]}}]},{"takes":4},{"takes":7,"eyes":[3,-2],"move":{"box":"away","dino":[28,0]}},{"takes":11},{"takes":16,"look":"happy","arms":[4,4]},{"takes":8,"look":"open","walk":0,"arms":[0,0],"eyes":[0,0],"move":{"dino":"away"}}]}', "transmuting": '{"name":"Turns a gray bar to gold","when":"waiting","colors":{"P":"#5d6f92","B":"#a3acb5","F":"#f0b21e"},"things":{"lead":{"behind":true,"comes":"above","picture":[".BBBB.","BBBBBB"]},"gold":{"behind":true,"comes":"grows","picture":[".FFFF.","FFFFFF"]},"glowL":{"behind":true,"comes":"grows","picture":["LLLL","LLLL"]},"glowR":{"behind":true,"comes":"grows","picture":["LLLL","LLLL"]},"pot":{"picture":["..LLLLLL..","PPPPPPPPPP","PPPPPPPPPP","..PP..PP.."]}},"steps":[{"takes":7,"eyes":[3,0],"walk":-4,"move":{"pot":[28,0]}},{"takes":7,"eyes":[3,-3],"move":{"lead":[32,24]}},{"takes":7},{"takes":5,"pace":"faster","eyes":[3,0],"move":{"lead":[32,4]}},{"takes":5,"lean":2,"move":{"lead":"away","glowL":[32,16]}},{"takes":4,"move":{"glowL":"away","glowR":[36,16]}},{"takes":4,"move":{"glowR":"away","glowL":[32,16]}},{"takes":4,"move":{"glowL":"away","gold":[32,4]}},{"takes":8,"lean":0,"eyes":[3,-3],"arms":[0,5],"move":{"gold":[32,24]}},{"takes":7},{"takes":7,"eyes":[0,-3],"arms":[5,5],"move":{"gold":[4,20,8]}},{"takes":20,"look":"happy"},{"takes":8,"look":"open","eyes":[0,0],"arms":[0,0],"walk":0,"move":{"gold":"away","pot":"away"}}]}', "undulating": '{"name":"Bobs over the waves","when":"waiting","colors":{"W":"#2f86c9"},"things":{"seaL":{"picture":["WWWWWWWWWWWWWWWWWWW"]},"seaR":{"picture":["WWWWWWWWWWWWWWWWWW"]},"one":{"comes":"grows","picture":["...WWWWWW...",".WWWWWWWWWW."]},"two":{"comes":"grows","picture":["...WWWWWW...",".WWWWWWWWWW."]}},"steps":[{"takes":7,"eyes":[0,2],"move":{"seaL":[-24,0],"seaR":[14,0]}},{"takes":6,"eyes":[-3,0],"move":{"one":[-24,4]}},{"takes":4},{"takes":13,"pace":"even","jump":12,"eyes":[3,0],"move":{"one":[26,4]}},{"takes":5,"eyes":[-3,0],"move":{"one":"away","two":[-24,4]}},{"takes":13,"pace":"even","jump":12,"eyes":[3,0],"move":{"two":[26,4]}},{"takes":5,"eyes":[-3,0],"move":{"two":"away","one":[-24,4]}},{"takes":13,"pace":"even","jump":12,"look":"happy","move":{"one":[26,4]}},{"takes":4,"move":{"one":"away"}},{"takes":12},{"takes":7,"look":"open","eyes":[0,0],"move":{"seaL":"away","seaR":"away"}}]}', "unfurling": '{"name":"Unfurls a flag","when":"waiting","colors":{"P":"#a9793f","F":"#3f9be0","D":"#2468a8"},"things":{"pole":{"picture":["PP","PP","PP","PP","PP","PP","PP","PP"]},"roll":{"picture":["FF","FF","FF","FF"]},"half":{"comes":"grows","picture":["FFFF","FFFF","FFFF","FF.."]},"up":{"comes":"grows","picture":["FFFF....","FFFFFFFF","FFFFFFFF","....FFFF"]},"down":{"comes":"grows","picture":["....FFFF","FFFFFFFF","FFFFFFFF","FFFF...."]}},"steps":[{"takes":8,"eyes":[3,1],"arms":[0,3],"move":{"pole":[28,0],"roll":[32,16]}},{"takes":8,"eyes":[3,3]},{"takes":4,"lean":-2},{"takes":2,"lean":1,"move":{"half":[32,16]}},{"takes":4,"lean":2,"move":{"roll":"away"}},{"takes":2,"lean":0,"move":{"up":[32,16],"half":"away"}},{"takes":7},{"takes":2,"look":"happy","move":{"down":[32,16],"up":"away"}},{"takes":7},{"takes":2,"move":{"up":[32,16],"down":"away"}},{"takes":7},{"takes":2,"move":{"down":[32,16],"up":"away"}},{"takes":7},{"takes":2,"move":{"up":[32,16],"down":"away"}},{"takes":7},{"takes":8,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"up":"away","pole":"away"}}]}', "vibing": '{"name":"Nods along to a lava lamp","when":"waiting","colors":{"P":"#7448bd","L":"#ff8fc4"},"things":{"lamp":{"picture":["..yyyy..","..PPPP..",".PPPPPP.",".PPPPPP.","PPPPPPPP","PPPPPPPP","LLLLLLLL","yyyyyyyy"]},"big":{"comes":"grows","picture":["LLL","LLL"]},"small":{"comes":"grows","picture":["LL","LL"]}},"steps":[{"takes":8,"eyes":[3,0],"move":{"lamp":[32,0]}},{"takes":7,"eyes":[3,1],"move":{"big":[34,8]}},{"takes":8,"eyes":[3,0],"move":{"big":[34,16]}},{"takes":7,"look":"shut","dip":2,"lean":-3,"move":{"small":[42,8]}},{"takes":7,"dip":0,"lean":0,"move":{"big":[34,12],"small":[42,12]}},{"takes":7,"dip":2,"lean":3,"move":{"big":[34,8],"small":[42,16]}},{"takes":7,"dip":0,"lean":0},{"takes":7,"dip":2,"lean":-3,"move":{"big":[34,12],"small":[42,12]}},{"takes":7,"dip":0,"lean":0,"move":{"big":[34,16],"small":[42,8]}},{"takes":7,"dip":2,"lean":3},{"takes":12,"dip":0,"lean":0,"look":"happy","move":{"big":[34,12],"small":[42,16]}},{"takes":4,"move":{"small":"away","big":"away"}},{"takes":8,"look":"open","eyes":[0,0],"move":{"lamp":"away"}}]}', "waddling": '{"name":"Leads a duck","when":"waiting","colors":{"D":"#f2b72c","B":"#e8622a"},"things":{"duck":{"picture":["....DDDD..","....DiDDBB","....DDDD..","D.DDDDDD..","DDDDDDDD..","..BB..BB.."]}},"steps":[{"takes":5,"lean":3,"feet":[3,3,0,0],"arms":[3,0],"eyes":[2,0],"walk":6},{"takes":5,"lean":-3,"feet":[0,0,3,3],"arms":[0,3],"walk":12},{"takes":6,"lean":3,"feet":[3,3,0,0],"arms":[3,0],"move":{"duck":[-16,0]}},{"repeat":3,"steps":[{"takes":5,"lean":-3,"feet":[0,0,3,3],"arms":[0,3],"move":{"duck":[-20,0]}},{"takes":5,"lean":3,"feet":[3,3,0,0],"arms":[3,0],"move":{"duck":[-16,0]}}]},{"takes":5,"lean":0,"feet":[0,0,0,0],"arms":[0,0],"eyes":[-3,0]},{"takes":6},{"takes":6,"move":{"duck":[-16,0,8]}},{"takes":12,"look":"happy"},{"takes":6,"look":"open","move":{"duck":"away"}},{"takes":5,"lean":-3,"feet":[0,0,3,3],"arms":[0,3],"walk":6},{"takes":5,"lean":0,"feet":[0,0,0,0],"arms":[0,0],"walk":0,"eyes":[0,0]}]}', "wandering": '{"name":"Strolls past trees and hills","when":"waiting","colors":{"S":"#7288a8"},"things":{"tree":{"behind":true,"picture":["..GGGG..","GGGGGGGG","GGGGGGGG","GGGGGGGG","...TT...","...TT..."]},"hill":{"behind":true,"picture":["....pp....","...pppp...","..SSSSSS..",".SSSSSSSS.","SSSSSSSSSS","SSSSSSSSSS"]}},"steps":[{"takes":7,"eyes":[3,0],"move":{"tree":[32,0]}},{"takes":4,"pace":"even","feet":[2,0,2,0],"move":{"tree":[16,0]}},{"takes":4,"pace":"even","feet":[0,2,0,2],"move":{"tree":[0,0]}},{"takes":4,"pace":"even","feet":[2,0,2,0],"move":{"tree":[-12,0],"hill":[28,0]}},{"takes":4,"pace":"even","feet":[0,0,0,0],"move":{"tree":[-24,0]}},{"takes":7,"eyes":[3,-2],"move":{"tree":"away"}},{"takes":4,"pace":"even","feet":[0,2,0,2],"eyes":[3,0],"move":{"hill":[16,0]}},{"takes":4,"pace":"even","feet":[2,0,2,0],"move":{"hill":[0,0]}},{"takes":4,"pace":"even","feet":[0,2,0,2],"move":{"hill":[-12,0],"tree":[32,0]}},{"takes":4,"pace":"even","feet":[0,0,0,0],"move":{"hill":[-24,0]}},{"takes":6,"eyes":[-3,0]},{"takes":7,"eyes":[3,0]},{"takes":14,"look":"happy"},{"takes":7,"look":"open","eyes":[0,0],"move":{"hill":"away","tree":"away"}}]}', "warping": '{"name":"Sends a ball through a warp","when":"waiting","colors":{"R":"#a06be8","I":"#3c2a78","B":"#f0b52a"},"things":{"right":{"behind":true,"comes":"grows","picture":["..RRRR..","RRIIIIRR","RRIIIIRR","RRIIIIRR","RRIIIIRR","..RRRR.."]},"left":{"behind":true,"comes":"grows","picture":["..RRRR..","RRIIIIRR","RRIIIIRR","RRIIIIRR","RRIIIIRR","..RRRR.."]},"ball":{"comes":"grows","picture":[".BBBB.","BBBBBB",".BBBB."]},"in":{"comes":"grows","picture":["BBBB","BBBB"]}},"steps":[{"takes":7,"eyes":[3,0],"move":{"right":[32,0]}},{"takes":7,"eyes":[-3,0],"move":{"left":[-24,0]}},{"takes":5,"eyes":[0,-3],"arms":[5,5],"move":{"ball":[6,20]}},{"takes":7,"eyes":[2,-3]},{"takes":7,"eyes":[3,0],"arms":[0,7],"move":{"ball":[34,8,12]}},{"takes":2,"arms":[0,0],"move":{"ball":"away","in":[36,8]}},{"takes":4,"move":{"in":"away"}},{"takes":7},{"takes":5,"eyes":[-3,0]},{"takes":5,"move":{"ball":[-22,8]}},{"takes":7,"eyes":[0,-3],"arms":[5,5],"move":{"ball":[6,20,12]}},{"takes":18,"look":"happy"},{"takes":7,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"ball":"away","left":"away","right":"away"}}]}', "whatchamacalliting": '{"name":"Presses an odd gadget","when":"waiting","colors":{"V":"#8468cf","B":"#f0b52a"},"things":{"what":{"onHead":true,"comes":"grows","picture":[".BBBB.","BB..BB","...BB.","..BB..","......","..BB.."]},"flag":{"behind":true,"picture":["ppGGGG","ppGGGG","ppGGGG","pp....","pp....","pp...."]},"button":{"behind":true,"picture":["rrrr","rrrr","rrrr"]},"gadget":{"picture":["VVVVVVVVVV","VVqqqqVVVV","VVqqqqVVYY","VVVVVVVVYY","VVVVVVVVVV","VV......VV"]}},"steps":[{"takes":8,"eyes":[3,0],"walk":-4,"move":{"gadget":[28,0],"button":[28,20]}},{"takes":6,"lean":3},{"takes":4,"lean":0,"move":{"what":[2,4]}},{"takes":14},{"takes":3,"move":{"what":"away"}},{"takes":5,"walk":4,"arms":[0,9]},{"takes":3,"arms":[0,7],"move":{"button":[28,16]}},{"takes":6,"pace":"faster","walk":-4,"arms":[0,0],"eyes":[3,-3],"mouth":2,"move":{"flag":[36,16]}},{"takes":8},{"takes":16,"look":"happy","mouth":0},{"takes":8,"look":"open","eyes":[0,0],"walk":0,"move":{"flag":"away","gadget":"away","button":"away"}}]}', "wibbling": '{"name":"Wobbles along with a jelly","when":"waiting","colors":{"J":"#e2589c","U":"#f5b83d","P":"#8fa3b8","Z":"#c01f34"},"things":{"plate":{"picture":["PPPPPPPPPPPP","..PPPPPPPP.."]},"low":{"picture":["JJJJJJJJJJ","JJJJJJJJJJ"]},"high":{"picture":[".UUUUUU.","UUUUUUUU"]},"cherry":{"picture":["ZZ"]}},"steps":[{"takes":8,"eyes":[3,0],"walk":-8,"move":{"plate":[24,0],"low":[26,8],"high":[28,16],"cherry":[34,24]}},{"takes":5},{"takes":4,"move":{"low":[28,8],"high":[32,16],"cherry":[40,24]}},{"takes":5,"move":{"low":[24,8],"high":[24,16],"cherry":[28,24]}},{"repeat":4,"steps":[{"takes":5,"lean":3,"arms":[3,0],"move":{"low":[28,8],"high":[32,16],"cherry":[40,24]}},{"takes":5,"lean":-3,"arms":[0,3],"move":{"low":[24,8],"high":[24,16],"cherry":[28,24]}}]},{"takes":5,"lean":0,"arms":[0,0],"look":"happy","move":{"low":[26,8],"high":[28,16],"cherry":[34,24]}},{"takes":14},{"takes":8,"look":"open","eyes":[0,0],"walk":0,"move":{"plate":"away","low":"away","high":"away","cherry":"away"}}]}', "zesting": '{"name":"Grates a lemon","when":"waiting","colors":{"S":"#9aa7b6","H":"#4a5566","L":"#f6d01c"},"things":{"grater":{"picture":["..HHHH..","..H..H..",".SSSSSS.","SSSSSSSS","SHSHSHSH","SSSSSSSS","SHSHSHSH","SSSSSSSS"]},"lemon":{"picture":["..LLLLLL..","LLLLLLLLLL","..LLLLLL.."]},"zest":{"comes":"grows","picture":["LL"]},"pile":{"comes":"grows","picture":["..LL..","LLLLLL"]}},"steps":[{"takes":7,"eyes":[3,0],"walk":-12,"move":{"grater":[32,0]}},{"takes":7,"arms":[0,2],"move":{"lemon":[12,8]}},{"takes":5,"arms":[0,6],"move":{"lemon":[12,16]}},{"takes":4,"pace":"faster","arms":[0,2],"lean":1,"move":{"lemon":[12,8],"zest":[28,4]}},{"takes":5,"arms":[0,6],"lean":0,"move":{"lemon":[12,16],"zest":[28,0]}},{"takes":4,"pace":"faster","arms":[0,2],"lean":1,"move":{"lemon":[12,8],"zest":"away","pile":[20,0]}},{"takes":5,"arms":[0,6],"lean":0,"move":{"lemon":[12,16]}},{"takes":4,"pace":"faster","arms":[0,2],"lean":1,"move":{"lemon":[12,8]}},{"takes":6,"arms":[0,6],"lean":0,"move":{"lemon":[12,16]}},{"takes":7,"eyes":[3,3]},{"takes":16,"look":"happy"},{"takes":8,"look":"open","eyes":[0,0],"arms":[0,0],"walk":0,"move":{"lemon":"away","pile":"away","grater":"away"}}]}', "zigzagging": '{"name":"Watches a spark zigzag","when":"waiting","colors":{"Z":"#3aa0e6","S":"#f5a81c"},"things":{"a":{"behind":true,"comes":"grows","picture":["....ZZ","..ZZZZ","ZZZZ..","ZZ...."]},"b":{"behind":true,"comes":"grows","picture":["ZZ....","ZZZZ..","..ZZZZ","....ZZ"]},"c":{"behind":true,"comes":"grows","picture":["....ZZ","..ZZZZ","ZZZZ..","ZZ...."]},"d":{"behind":true,"comes":"grows","picture":["ZZ....","ZZZZ..","..ZZZZ","....ZZ"]},"e":{"behind":true,"comes":"grows","picture":["....ZZ","..ZZZZ","ZZZZ..","ZZ...."]},"spark":{"comes":"grows","picture":["SSSS","SSSS"]}},"steps":[{"takes":5,"eyes":[-3,-2],"move":{"spark":[-24,24]}},{"takes":5},{"takes":6,"pace":"even","lean":-2,"eyes":[-2,-3],"move":{"spark":[-8,36],"a":[-20,24]}},{"takes":6,"pace":"even","lean":-1,"eyes":[-1,-3],"move":{"spark":[4,24],"b":[-8,28]}},{"takes":6,"pace":"even","lean":0,"eyes":[1,-3],"move":{"spark":[16,36],"c":[4,24]}},{"takes":6,"pace":"even","lean":1,"eyes":[2,-3],"move":{"spark":[28,24],"d":[16,28]}},{"takes":6,"pace":"even","lean":2,"eyes":[3,-3],"move":{"spark":[40,36],"e":[28,24]}},{"takes":8,"lean":0},{"takes":20,"look":"happy","arms":[4,4]},{"takes":8,"look":"open","eyes":[0,0],"arms":[0,0],"move":{"a":"away","b":"away","c":"away","d":"away","e":"away","spark":"away"}}]}' };

  // page/entry.ts
  var cli = Object.fromEntries(Object.entries(CLI).flatMap(([name, text]) => {
    const made2 = actFrom(text, "cli");
    return "is" in made2 ? [[name, made2.is]] : [];
  }));
  teach(Object.fromEntries([...Object.entries(OURS).map(([name, one]) => ["own:" + name, JSON.parse(one.text)]), ...Object.entries(cli).map(([name, act]) => ["own:cli/" + name, act])]));
  var at2 = (id) => IDLES.findIndex((one) => one.id === id);
  var all = Object.entries(OURS).map(([name, one]) => ({ word: one.word, does: one.name, lasts: one.lasts, still: one.still, which: at2("own:" + name), term: cli[name] && { does: cli[name].name, which: at2("own:cli/" + name), lasts: IDLES[at2("own:cli/" + name)].lasts, still: IDLES[at2("own:cli/" + name)].still } }));
  var draw = (which, t, style) => {
    paint.isCoarse = style !== void 0;
    paint.isCoarsest = style === "quarters";
    const parts = frame("idle", 0, 0, void 0, void 0, 0, { which, t });
    const seen = style === void 0 ? parts : boxesOf(cells(parts, 0, style), 0);
    paint.isCoarse = false;
    paint.isCoarsest = false;
    return seen;
  };
  return __toCommonJS(entry_exports);
})();
