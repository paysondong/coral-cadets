import { analyzePattern, findPossibleMove } from "../PatternEngine";
import { adjacent, collapse, grid, newRound, resolveWave, stars, suggest, swap } from "./Board";

describe("Reef boards", () => {
  beforeEach(() => {
    let seed = 6543;
    jest.spyOn(Math, "random").mockImplementation(() => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    });
  });
  afterEach(() => jest.restoreAllMocks());

  test.each([1, 2, 3, 4, 5, 6, 7, 8, 9])(
    "level %i has a legal opening and keeps its shape after gravity",
    (level) => {
      const round = newRound(level);
      const { board } = round;
      const original = grid(board);
      expect(analyzePattern(original)).toBeNull();
      expect(findPossibleMove(original)).not.toBeNull();
      const hint = suggest(round)!;
      expect(adjacent(hint.from, hint.to)).toBe(true);
      const moved = swap(board, hint.from, hint.to);
      const match = analyzePattern(grid(moved))!;
      expect(match).not.toBeNull();
      const next = collapse(moved, match.clearPoints);
      expect(new Set(next.tiles.map((t) => t.id)).size).toBe(board.tiles.length);
      const mask = (cells: number[][]) => cells.map((row) => row.map((k) => k > 0));
      expect(mask(grid(next))).toEqual(mask(original));
      expect(grid(board)).toEqual(original);
    },
  );

  test("gravity preserves order and piece identity through a partial column clear", () => {
    const { board } = newRound(1);
    const column = board.tiles.filter((t) => t.j === 3);
    const next = collapse(board, [column[2], column[4]]);
    const survivors = next.tiles.filter((t) => t.j === 3 && t.id < board.nextId).sort((a, b) => a.i - b.i);
    expect(survivors.map((t) => t.id)).toEqual([column[0].id, column[1].id, column[3].id, column[5].id]);
    expect(survivors.map((t) => t.i)).toEqual([3, 4, 5, 6]);
  });

  test("a bloom earns the optional star and goals cannot overfill", () => {
    const round = newRound(1);
    const tile = round.board.tiles.find((t) => t.kind === round.goals[0])!;
    const match = {
      clearPoints: [tile],
      naturalPoints: [tile],
      maxLineLength: 1,
      focus: tile,
      pattern: "match" as const,
      cross: null,
      lines: [],
    };
    const scored = resolveWave({ ...round, counts: [3, 4], bloom: 98 }, match, 1);
    expect(scored.counts).toEqual([4, 4]);
    expect(scored.blooms).toBe(1);
    expect(scored.score).toBe(318);
    expect(stars(scored)).toBe(3);
    expect(stars({ ...scored, bonus: false, moves: 0 })).toBe(1);
    expect(stars(round)).toBe(0);
  });
});
