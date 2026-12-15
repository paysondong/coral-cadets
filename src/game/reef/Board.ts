import {
  analyzePattern,
  findPossibleMove,
  PatternGeometry,
  PatternPoint,
  scorePattern,
} from "../PatternEngine";
import { levelMask } from "./Shapes";

export const animals = [
  "",
  "Starfish",
  "Shell",
  "Turtle",
  "Nautilus",
  "Butterflyfish",
  "Drop",
  "Coral",
  "Pearl",
  "Pufferfish",
];
export const names = [
  "Sunlit Lagoon",
  "Shell Cove",
  "Turtle Bay",
  "Blue Channel",
  "Coral Garden",
  "Tideline",
  "Starfish Point",
  "Pearl Atoll",
  "Heart of the Reef",
];
const palettes = [
  [1, 2, 3, 4, 6],
  [5, 3, 6, 2, 4],
  [3, 1, 4, 8, 2],
  [9, 4, 1, 2, 3],
  [7, 5, 3, 4, 6],
  [6, 2, 1, 3, 9],
  [1, 9, 7, 8, 3],
  [8, 4, 3, 5, 7],
  [7, 8, 6, 3, 4],
];
export const limits = [22, 24, 25, 27, 29, 31, 32, 34, 36];
// One optional technique per reef. Targets alone always unlock the next reef.
const challenges = [
  { name: "Grow a Reef Bloom", test: (m: PatternGeometry, chain: number, blooms: number) => blooms > 0 },
  { name: "Match 4 in a line", test: (m: PatternGeometry) => m.maxLineLength >= 4 },
  { name: "Reach a 3-chain", test: (m: PatternGeometry, chain: number) => chain >= 3 },
  { name: "Make a T or cross", test: (m: PatternGeometry) => !!m.cross },
  { name: "Match 5 in a line", test: (m: PatternGeometry) => m.maxLineLength >= 5 },
  { name: "Reach a 4-chain", test: (m: PatternGeometry, chain: number) => chain >= 4 },
  { name: "Clear 10 in one wave", test: (m: PatternGeometry) => m.clearPoints.length >= 10 },
  { name: "Reach a 5-chain", test: (m: PatternGeometry, chain: number) => chain >= 5 },
  { name: "Clear 12 in one wave", test: (m: PatternGeometry) => m.clearPoints.length >= 12 },
];
export const challenge = (level: number) => challenges[level - 1].name;
export const reserve = (level: number) => Math.ceil(limits[level - 1] * 0.35);
export type Point = PatternPoint;
export type Tile = Point & { kind: number; id: number };
export type Board = { tiles: Tile[]; nextId: number; rows: number; cols: number; level: number };
export type Round = {
  board: Board;
  moves: number;
  goals: number[];
  counts: number[];
  target: number;
  score: number;
  bloom: number;
  blooms: number;
  shuffles: number;
  hammers: number;
  bonus: boolean;
};

export const equal = (a: Point, b: Point) => a.i === b.i && a.j === b.j;
export const adjacent = (a: Point, b: Point) => Math.abs(a.i - b.i) + Math.abs(a.j - b.j) === 1;
export const at = (board: Board, p: Point) => board.tiles.find((t) => equal(t, p));
export function grid(board: Board) {
  const types = levelMask(board.level);
  board.tiles.forEach((t) => {
    types[t.i][t.j] = t.kind;
  });
  return types;
}
const pick = (items: number[]) => items[Math.floor(Math.random() * items.length)];

export function populate(level: number, startId = 0): Board {
  const palette = palettes[level - 1];
  // Reject triples as we fill. Check for a legal swap before showing the result.
  for (;;) {
    let nextId = startId;
    const mask = levelMask(level);
    const tiles: Tile[] = [];
    mask.forEach((row, i) =>
      row.forEach((slot, j) => {
        if (slot < 0) return;
        const kind = pick(
          palette.filter(
            (k) =>
              !(row[j - 1] === k && row[j - 2] === k) &&
              !(mask[i - 1]?.[j] === k && mask[i - 2]?.[j] === k),
          ),
        );
        row[j] = kind;
        tiles.push({ kind, i, j, id: nextId++ });
      }),
    );
    if (findPossibleMove(mask)) return { tiles, nextId, level, rows: mask.length, cols: mask[0].length };
  }
}

export function newRound(level: number): Round {
  return {
    board: populate(level),
    goals: palettes[level - 1].slice(0, 2),
    target: 4 * level,
    counts: [0, 0],
    moves: limits[level - 1],
    score: 0,
    bloom: 0,
    blooms: 0,
    shuffles: 2,
    hammers: 1,
    bonus: false,
  };
}
export const finished = (r: Round) => r.counts.every((n) => n >= r.target);
export const stars = (r: Round) =>
  !finished(r) ? 0 : 1 + Number(r.moves >= reserve(r.board.level)) + Number(!!r.bonus);

export function swap(board: Board, a: Point, b: Point): Board {
  return {
    ...board,
    tiles: board.tiles.map((t) => {
      const p = equal(t, a) ? b : equal(t, b) ? a : null;
      return p ? { ...t, i: p.i, j: p.j } : t;
    }),
  };
}

// Preserve survivor IDs so each column falls in a single animation.
export function collapse(board: Board, removed: Point[]): Board {
  const survivors = board.tiles.filter((t) => !removed.some((p) => equal(p, t)));
  let nextId = board.nextId;
  const tiles: Tile[] = [];
  for (let j = 0; j < board.cols; j++) {
    const column = survivors.filter((t) => t.j === j).sort((a, b) => a.i - b.i);
    const slots = board.tiles
      .filter((t) => t.j === j)
      .map((t) => t.i)
      .sort((a, b) => b - a);
    for (const i of slots) {
      const t = column.pop();
      tiles.push(t ? { ...t, i } : { i, j, id: nextId++, kind: pick(palettes[board.level - 1]) });
    }
  }
  return { ...board, tiles, nextId };
}

export function resolveWave(round: Round, match: PatternGeometry, chain: number) {
  const cleared = match.clearPoints.map((p) => at(round.board, p)!.kind);
  const counts = round.goals.map((goal, index) =>
    Math.min(round.target, round.counts[index] + cleared.filter((k) => k === goal).length),
  );
  const flow = [3, 5, 8].includes(chain);
  const charge =
    round.bloom +
    cleared.length * 4 +
    (cleared.length - match.naturalPoints.length) * 3 +
    chain * 3 +
    (match.maxLineLength >= 5 ? 15 : 0) +
    (match.cross ? 12 : 0) +
    (flow ? 10 + chain * 2 : 0);
  const blooms = Math.floor(charge / 100);
  const points = scorePattern(match, chain) + (flow ? 90 * chain : 0) + 300 * blooms;
  const bonus = round.bonus || challenges[round.board.level - 1].test(match, chain, blooms);
  return {
    ...round,
    counts,
    score: round.score + points,
    bloom: charge % 100,
    blooms: round.blooms + blooms,
    bonus,
  };
}

// Favour moves that advance unfinished goals, then special patterns.
export function suggest(round: Round) {
  const tiles = round.board.tiles;
  let best: { from: Tile; to: Tile } | null = null;
  let value = 0;
  for (const from of tiles) {
    for (const to of tiles) {
      if (from.id >= to.id || from.kind === to.kind || !adjacent(from, to)) continue;
      const candidate = grid(swap(round.board, from, to));
      const match = analyzePattern(candidate);
      if (!match) continue;
      let quality = scorePattern(match, 1);
      for (const { i, j } of match.clearPoints) {
        const goal = round.goals.indexOf(candidate[i][j]);
        if (goal >= 0 && round.counts[goal] < round.target) quality += 120;
      }
      if (quality > value) {
        best = { from, to };
        value = quality;
      }
    }
  }
  return best;
}
