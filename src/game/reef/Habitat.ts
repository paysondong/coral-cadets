import type { Round } from "./Board";

// The order follows this lagoon's story. Sprite ids refer to the art atlas.
export const life = [
  {
    id: 1,
    name: "Seagrass",
    action: "Grow seagrass",
    headline: "The first green shoots",
    note: "Your matches planted a meadow on the bare sand. Its swaying blades give tiny fish a place to hide.",
  },
  {
    id: 2,
    name: "Staghorn coral",
    action: "Grow staghorn coral",
    headline: "A nursery takes shape",
    note: "Your first coral colony has branched out. Small fish can dart between the forks for shelter.",
  },
  {
    id: 7,
    name: "Butterflyfish",
    action: "Welcome butterflyfish",
    headline: "A flash of yellow",
    note: "Butterflyfish have found the new coral. Watch them weave above the branches in pairs.",
  },
  {
    id: 3,
    name: "Table coral",
    action: "Grow table coral",
    headline: "A canopy of coral",
    note: "Wide coral shelves catch the light. Beneath them, the first shaded corners appear.",
  },
  {
    id: 4,
    name: "Tube sponges",
    action: "Grow tube sponges",
    headline: "Living filters",
    note: "Golden sponges draw water through their bodies and feed on tiny particles in the current.",
  },
  {
    id: 5,
    name: "Sea fans",
    action: "Grow sea fans",
    headline: "A garden in the current",
    note: "Delicate sea fans spread across the rocky ledges. Their small polyps catch food as water flows past.",
  },
  {
    id: 6,
    name: "Clownfish & anemone",
    action: "Grow anemones",
    headline: "A home for two",
    note: "A clownfish settles among the tentacles of your anemone. The two share a close partnership.",
  },
  {
    id: 8,
    name: "Green turtle",
    action: "Welcome a turtle",
    headline: "A visitor from the blue",
    note: "A green turtle has found the seagrass you planted on your very first dive.",
  },
  {
    id: 9,
    name: "Manta ray",
    action: "Welcome a manta",
    headline: "A reef full of life",
    note: "A manta glides through the open channel. Look back at the bare sand and see what your nine dives have grown.",
  },
] as const;
export const sprite = (index: number) => "reef/life-" + life[index].id + ".webp";
export type Habitat = { completed: number; energy: number; best: number };
export const habitatKey = "coralHabitat1";
export const emptyHabitat = (completed = 0): Habitat => ({ completed, energy: 0, best: 0 });

export function restoreHabitat(completed: number, saved: string | null, round: Round): Habitat {
  try {
    const h = JSON.parse(saved || "null");
    if (
      h &&
      h.completed === completed &&
      Number.isSafeInteger(h.energy) &&
      h.energy >= 0 &&
      Number.isInteger(h.best) &&
      h.best >= 0 &&
      h.best <= completed * 8 + 8
    )
      return h;
  } catch {
    /* Keep the unlocked sites if the partial save is damaged. */
  }
  // Import any in-progress round from the first preview.
  if (completed + 1 === round.board.level)
    return { completed, energy: round.blooms * 100 + round.bloom, best: round.counts[0] + round.counts[1] };
  return emptyHabitat(completed);
}

// A wave's entire Bloom charge feeds the next habitat, including overflow.
// Carry forward the best collection progress so a failed dive never erases growth.
export function feed(h: Habitat, before: Round, after: Round): Habitat {
  if (h.completed >= life.length || after.board.level > h.completed + 1) return h;
  const gained = (after.blooms - before.blooms) * 100 + after.bloom - before.bloom;
  if (after.board.level <= h.completed) return { ...h, energy: h.energy + gained };
  return {
    completed: h.completed,
    energy: h.energy + gained,
    best: Math.max(h.best, after.counts[0] + after.counts[1]),
  };
}
export function growth(h: Habitat) {
  if (h.completed >= life.length) return 100;
  const level = h.completed + 1;
  const plants = h.energy / (h.energy + 45 * level);
  return Math.min(99, Math.round(40 * plants + (60 * h.best) / (8 * level)));
}
export function restoreSite(h: Habitat, level: number) {
  return level === h.completed + 1 && level <= life.length ? emptyHabitat(level) : h;
}
export function reefPercent(h: Habitat) {
  return h.completed === life.length
    ? 100
    : Math.min(99, Math.round((100 * h.completed + growth(h)) / life.length));
}
