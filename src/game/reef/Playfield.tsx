import { CSSProperties, useLayoutEffect, useMemo, useRef } from "react";
import { Piece, shore } from "./Art";
import { levelMask } from "./Shapes";
import { animals, equal, Point } from "./Board";
import { Dive } from "./useDive";
import { gesture } from "./gesture";

const pos = (p: Point) => ({ "--col": p.j, "--row": p.i }) as CSSProperties;

// Animate one representative piece per unfinished target, even for large combos.
function Collect({ kind }: { kind: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    const target = el.closest(".game-area")?.querySelector('[data-goal="' + kind + '"] .piece');
    if (!target || !el.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = el.getBoundingClientRect();
    const end = target.getBoundingClientRect();
    const dx = end.left - start.left + (end.width - start.width) / 2;
    const dy = end.top - start.top + (end.height - start.height) / 2;
    const flight = el.animate(
      [
        { transform: "translate(0,0) scale(.86)", opacity: 1 },
        {
          transform: "translate(" + dx * 0.45 + "px," + (dy * 0.45 - 36) + "px) scale(.8)",
          opacity: 0.95,
          offset: 0.42,
        },
        { transform: "translate(" + dx + "px," + dy + "px) scale(.45)", opacity: 0 },
      ],
      { duration: 235, easing: "ease-in-out" },
    );
    return () => flight.cancel();
  }, [kind]);
  return (
    <span ref={ref} className="collection">
      <Piece kind={kind} />
    </span>
  );
}

export function Playfield({ dive, tallBoard }: { dive: Dive; tallBoard: boolean }) {
  const { board } = dive.round;
  const mask = useMemo(() => levelMask(board.level), [board.level]);
  const outline = useMemo(() => shore(mask), [mask]);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const hint = dive.hint;
  return (
    <div
      className={"puzzle" + (dive.tool ? " smashing" : "")}
      style={
        {
          "--cols": board.cols,
          "--rows": board.rows,
        } as CSSProperties
      }
      role="group"
      aria-label="Reef puzzle"
      aria-busy={dive.busy}
    >
      <svg
        className="shore"
        aria-hidden="true"
        viewBox={`0 0 ${100 * board.cols} ${100 * board.rows}`}
        strokeLinejoin="round"
      >
        <defs>
          <linearGradient id="water-glass" x2="0" y2="1">
            <stop stopColor="var(--glass-top)" />
            <stop offset="1" stopColor="var(--glass-bottom)" />
          </linearGradient>
        </defs>
        <path d={outline} stroke="#053354" strokeWidth="28" transform="translate(0 6)" />
        <path d={outline} stroke="#056c9a" strokeWidth="28" />
        <path d={outline} stroke="#b9ffff" strokeWidth="24" />
        <path d={outline} stroke="var(--rim)" strokeWidth="19" />
        <path d={outline} stroke="#074d79" strokeWidth="6" />
        <path d={outline} fill="url(#water-glass)" />
      </svg>
      {mask.map((row, i) =>
        row.map(
          (v, j) =>
            v === 0 && (
              <span
                className={"slot " + ((i + j) % 2 ? "light" : "")}
                style={pos({ i, j })}
                key={i + "-" + j}
              />
            ),
        ),
      )}
      {board.tiles.map((tile) => {
        const { i, j, kind, id } = tile;
        const selected = !!dive.selected && equal(tile, dive.selected);
        const highlighted = hint && (hint.to.id === id || hint.from.id === id);
        const state = [
          selected && "picked",
          highlighted && "hinted",
          dive.clearing.some((p) => equal(tile, p)) && "popping",
          dive.invalid.some((p) => equal(tile, p)) && "wrong",
        ]
          .filter(Boolean)
          .join(" ");
        return (
          <button
            className={"token " + state}
            key={id}
            style={pos(tile)}
            aria-label={animals[kind] + ", row " + (i + 1) + ", column " + (j + 1)}
            aria-pressed={selected}
            onPointerDown={(e) => {
              if (e.button !== 0 || !e.isPrimary || dive.busy) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onPointerUp={(e) => {
              const start = drag.current;
              if (!start || start.id !== e.pointerId) return;
              drag.current = null;
              const dx = e.clientX - start.x,
                dy = e.clientY - start.y;
              const denseTouch = e.pointerType === "touch" && tallBoard;
              const intent = gesture(dx, dy, e.currentTarget.clientWidth, denseTouch);
              if (intent === "cancel") return;
              if (intent === "tap" || (dive.tool && !denseTouch)) {
                dive.tap(tile);
              } else if (!dive.tool) {
                void dive.takeTurn(tile, { i: i + intent.i, j: j + intent.j });
              }
            }}
            onClick={(e) => {
              if (e.detail === 0) dive.tap(tile);
            }}
            onKeyDown={(e) => {
              const direction = ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].indexOf(e.key);
              if (direction < 0) return;
              e.preventDefault();
              const next = { i: i + [0, -1, 0, 1][direction], j: j + [-1, 0, 1, 0][direction] };
              if (mask[next.i]?.[next.j] !== 0) return;
              if (e.shiftKey) void dive.takeTurn(tile, next);
              else {
                const index = board.tiles.findIndex((t) => equal(t, next));
                e.currentTarget.parentElement
                  ?.querySelectorAll<HTMLButtonElement>(".token")
                  [index]?.focus();
              }
            }}
          >
            <Piece kind={kind} />
            {state.includes("popping") && <span className="burst" />}
          </button>
        );
      })}
      {hint && (
        <div
          className={"swap-tip" + (hint.from.i === hint.to.i ? "" : " vertical")}
          style={pos({
            i: (hint.from.i + hint.to.i) / 2,
            j: (hint.from.j + hint.to.j) / 2,
          })}
        >
          ↔
        </div>
      )}
      {dive.flying.map(({ id, kind, i, j }) => (
        <div className="flight" style={pos({ i, j })} key={id}>
          <Collect kind={kind} />
        </div>
      ))}
      {dive.notice && (
        <div
          role="status"
          key={dive.notice.id}
          className={"splash " + (dive.notice.points ? "points" : "message")}
          style={dive.notice.focus ? pos(dive.notice.focus) : undefined}
        >
          {dive.notice.title}
          {dive.notice.points && <strong>+{dive.notice.points}</strong>}
        </div>
      )}
    </div>
  );
}
