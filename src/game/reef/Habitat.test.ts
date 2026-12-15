import { newRound } from "./Board";
import { emptyHabitat, feed, growth, life, reefPercent, restoreHabitat, restoreSite } from "./Habitat";

test("the first ordinary match sprouts the meadow, even without a target", () => {
  const r = newRound(1);
  const first = feed(emptyHabitat(), r, { ...r, bloom: 15 });
  expect(growth(first)).toBeGreaterThan(0);
  expect(reefPercent(first)).toBeGreaterThan(0);
  expect(first.completed).toBe(0);
});

test("chain energy rolls past 100 and best growth survives retries and reloads", () => {
  const r = { ...newRound(2), bloom: 94 };
  const h = feed(emptyHabitat(1), r, { ...r, blooms: 1, bloom: 17, counts: [3, 4] });
  expect(h).toEqual({ completed: 1, energy: 23, best: 7 });
  const retry = feed(h, newRound(2), { ...newRound(2), bloom: 15, counts: [1, 0] });
  expect(retry.best).toBe(7);
  expect(growth(retry)).toBeGreaterThanOrEqual(growth(h));
  expect(restoreHabitat(1, JSON.stringify(retry), newRound(2))).toEqual(retry);
});

test("older boards and damaged partial saves use the existing unlock count", () => {
  const round = { ...newRound(4), blooms: 2, bloom: 39, counts: [3, 7] };
  expect(restoreHabitat(3, null, round)).toEqual({ completed: 3, energy: 239, best: 10 });
  expect(restoreHabitat(3, "{broken", round).completed).toBe(3);
  expect(restoreHabitat(3, JSON.stringify(emptyHabitat(8)), round).completed).toBe(3);
});

test("replaying a completed level adds energy but cannot unlock the next habitat", () => {
  const r = newRound(1);
  const h = feed(emptyHabitat(3), r, { ...r, bloom: 60, counts: [4, 4] });
  expect(h).toEqual({ completed: 3, energy: 60, best: 0 });
  expect(restoreSite(h, 1)).toBe(h);
  expect(restoreSite(h, 5)).toBe(h);
});

test("only the ninth completed site fills the reef, replays preserve it", () => {
  let h = emptyHabitat();
  for (let level = 1; level <= life.length; level++) {
    const partial = { ...h, energy: 100000, best: level * 8 - 1 };
    expect(reefPercent(partial)).toBeLessThan(100);
    h = restoreSite(partial, level);
    expect(reefPercent(h)).toBeGreaterThanOrEqual(reefPercent(partial));
  }
  expect(reefPercent(h)).toBe(100);
  expect(restoreSite(h, 9)).toBe(h);
  expect(feed(h, newRound(1), newRound(1))).toBe(h);
});
