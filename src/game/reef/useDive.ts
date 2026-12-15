import { useEffect, useRef, useState } from "react";
import { asset } from "./assets";
import { feed, habitatKey, restoreHabitat, restoreSite } from "./Habitat";
import { analyzePattern, findPossibleMove, PatternGeometry } from "../PatternEngine";
import {
  adjacent,
  at,
  collapse,
  equal,
  finished,
  grid,
  newRound,
  Point,
  populate,
  resolveWave,
  Round,
  stars,
  suggest,
  swap,
  Tile,
} from "./Board";

export type Panel =
  | "map"
  | "help"
  | "settings"
  | "cards"
  | "about"
  | "restart"
  | "result"
  | "lagoon"
  | "arrival";
type Notice = { id: number; title: string; points?: number; focus?: Point };
const samples: Record<string, HTMLAudioElement> = {};
function sound(name: string, speed = 1) {
  const audio = samples[name] || (samples[name] = new Audio(asset("audio/" + name + ".mp3")));
  audio.volume = name === "drop" ? 0.16 : 0.38;
  audio.playbackRate = speed;
  audio.currentTime = 0;
  void audio.play().catch(() => {});
}

export function progress() {
  return Math.min(9, Math.max(0, parseInt(localStorage.getItem("unlock_count") || "0", 10) || 0));
}
export function record(level: number) {
  return Number(localStorage.getItem("reefStars" + level)) || 0;
}
function saveWin(r: Round) {
  const level = r.board.level;
  localStorage.setItem("unlock_count", String(Math.max(progress(), level)));
  localStorage.setItem("reefStars" + level, String(Math.max(record(level), stars(r))));
  localStorage.setItem("ecoScore", String(Number(localStorage.getItem("ecoScore")) + r.score));
}
function load() {
  const saved = localStorage.getItem("reefDive1");
  if (saved) {
    try {
      const r: Round = JSON.parse(saved);
      if (r.moves > 0 && !finished(r) && r.board.level <= progress() + 1 && findPossibleMove(grid(r.board)))
        return r;
    } catch {
      /* A corrupt local save should never block a new game. */
    }
  }
  const completed = progress();
  return newRound(completed === 9 ? 1 : completed + 1);
}
const delay = (ms: number) =>
  new Promise((resolve) =>
    setTimeout(resolve, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 12 : ms),
  );

export function useDive() {
  const [round, setRound] = useState(load);
  const [habitat, setHabitat] = useState(() =>
    restoreHabitat(progress(), localStorage.getItem(habitatKey), round),
  );
  const [panel, setPanel] = useState<Panel | null>(null);
  const [selected, select] = useState<Point | null>(null);
  const [tool, setTool] = useState<"hammer" | null>(null);
  const [hint, setHint] = useState<{ from: Tile; to: Tile } | null>(null);
  const [busy, setBusy] = useState(false);
  const [clearing, clear] = useState<Point[]>([]);
  const [flying, setFlying] = useState<Tile[]>([]);
  const [invalid, setInvalid] = useState<Point[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [muted, setMuted] = useState(() => localStorage.getItem("reefMute") === "yes");
  const [music, setMusic] = useState(() => localStorage.getItem("reefMusic") === "yes");
  const [started, setStarted] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);
  const locked = useRef(false);
  const mounted = useRef(true);
  const { board } = round;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    // Persist imported growth even if the first action is a restart.
    if (!busy) localStorage.setItem(habitatKey, JSON.stringify(habitat));
  }, [busy, habitat]);
  useEffect(() => {
    if (!busy && !finished(round) && round.moves > 0) {
      localStorage.setItem("reefDive1", JSON.stringify(round));
    }
  }, [busy, round]);
  useEffect(() => {
    const track = audio.current;
    if (!track || !music || !started || muted) return;
    track.volume = 0.2;
    const sync = () => (document.hidden ? track.pause() : void track.play().catch(() => {}));
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      track.pause();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [music, started, muted]);
  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 1150);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function play(name: string, speed = 1) {
    if (!muted) sound(name, speed);
    setStarted(true);
  }
  function announce(title: string, points?: number, focus?: Point) {
    setNotice({ title, points, focus, id: performance.now() });
  }
  function resetSelection() {
    select(null);
    setHint(null);
    setTool(null);
    setNotice(null);
  }
  function open(next: Panel | null) {
    if (locked.current) return;
    play("button");
    resetSelection();
    setPanel(next);
  }
  function start(level: number) {
    if (locked.current || level > progress() + 1 || level > 9 || level < 1) return;
    open(null);
    setRound(newRound(level));
  }
  function toggleMute() {
    if (muted) sound("button");
    setStarted(true);
    localStorage.setItem("reefMute", muted ? "no" : "yes");
    setMuted(!muted);
  }
  function toggleMusic() {
    setStarted(true);
    localStorage.setItem("reefMusic", music ? "no" : "yes");
    setMusic(!music);
    if (!music && muted) toggleMute();
  }
  function showHint() {
    if (locked.current || panel) return;
    const next = suggest(round);
    resetSelection();
    setHint(next);
    play("button");
  }
  function shuffle() {
    if (locked.current || panel || !round.shuffles) return;
    resetSelection();
    play("drop");
    setRound({ ...round, board: populate(board.level, board.nextId), shuffles: round.shuffles - 1 });
    announce("Current Shift!");
  }
  function hammer() {
    if (locked.current || panel || !round.hammers) return;
    resetSelection();
    if (!tool) setTool("hammer");
    play("button");
  }
  async function takeTurn(a: Point, b?: Point) {
    if (locked.current || panel || !at(board, a)) return;
    if (b ? !adjacent(a, b) || !at(board, b) : !tool || !round.hammers) return;
    locked.current = true;
    setBusy(true);
    resetSelection();
    try {
      let next = { ...round };
      let reef = habitat;
      let match: PatternGeometry | null;
      if (b) {
        play("swap");
        next.board = swap(board, a, b);
        setRound(next);
        await delay(118);
        match = analyzePattern(grid(next.board));
        if (!match) {
          setRound(round);
          setInvalid([a, b]);
          announce("No match · Move kept");
          await delay(140);
          setInvalid([]);
          return;
        }
        next = { ...next, moves: next.moves - 1 };
      } else {
        next.hammers--;
        match = {
          lines: [],
          focus: a,
          clearPoints: [a],
          naturalPoints: [a],
          pattern: "match",
          maxLineLength: 1,
          cross: null,
        };
      }
      let chain = 0;
      while (match && mounted.current) {
        chain++;
        const scored = resolveWave(next, match, chain);
        reef = feed(reef, next, scored);
        setHabitat(reef);
        const special = { pulse: "Pulse!", golden: "φ Bloom!", symmetry: "Symmetry!", match: "" }[
          match.pattern
        ];
        const title =
          scored.blooms > next.blooms
            ? "Reef Bloom!"
            : [3, 5, 8].includes(chain)
              ? "Flow ×" + chain
              : special || (chain > 1 ? "Chain ×" + chain : "");
        announce(title, scored.score - next.score, match.focus);
        play("eliminate", Math.min(1.5, 1 + (chain - 1) * 0.11));
        clear(match.clearPoints);
        const { board: currentBoard, goals, counts } = next;
        const removed = match.clearPoints.map((p) => at(currentBoard, p)!);
        setFlying(
          goals.flatMap((kind, n) => {
            const target = removed.find((t) => t.kind === kind);
            return target && scored.counts[n] > counts[n] ? [target] : [];
          }),
        );
        setRound(scored);
        await delay(chain === 1 ? 138 : 108);
        clear([]);
        next = { ...scored, board: collapse(next.board, match.clearPoints) };
        setRound(next);
        play("drop");
        await delay(chain === 1 ? 175 : 144);
        setFlying([]);
        match = analyzePattern(grid(next.board));
      }
      if (!mounted.current) return;
      if (finished(next)) {
        saveWin(next);
        const advanced = restoreSite(reef, board.level);
        reef = advanced;
        setHabitat(reef);
      }
      if (finished(next) || next.moves === 0) {
        localStorage.removeItem("reefDive1");
        await delay(165);
        setNotice(null);
        setPanel(reef.completed > habitat.completed ? "arrival" : "result");
      } else if (!findPossibleMove(grid(next.board))) {
        setRound({ ...next, board: populate(board.level, next.board.nextId) });
        announce("Current Shift!");
      }
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  function tap(p: Point) {
    if (locked.current || panel) return;
    if (tool) return void takeTurn(p);
    if (selected && adjacent(selected, p)) return void takeTurn(selected, p);
    setHint(null);
    select(selected && equal(selected, p) ? null : p);
  }
  return {
    round,
    habitat,
    panel,
    open,
    start,
    audio,
    music,
    muted,
    toggleMusic,
    toggleMute,
    tap,
    takeTurn,
    shuffle,
    showHint,
    hammer,
    hint,
    tool,
    busy,
    selected,
    clearing,
    flying,
    invalid,
    notice,
    resetSelection,
  };
}
export type Dive = ReturnType<typeof useDive>;
