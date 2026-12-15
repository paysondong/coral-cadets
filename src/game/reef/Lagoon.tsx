import { CSSProperties, memo, useState } from "react";
import { Icon, Piece } from "./Art";
import { asset } from "./assets";
import { emptyHabitat, growth, Habitat, life, reefPercent, sprite } from "./Habitat";
import { stars } from "./Board";
import type { Dive } from "./useDive";

// Ordered by distance from the viewer. Each colony is anchored to a rock shelf.
// [species index, x at base, y at base, mature width, reflected]
const beds = [
  [0, 38, 77, 6],
  [0, 62, 78, 7, 1],
  [1, 32, 79, 9],
  [1, 71, 79, 8, 1],
  [3, 65, 81, 10],
  [4, 34, 83, 5],
  [5, 26, 79, 10],
  [0, 77, 80, 8],
  [1, 78, 80, 11],
  [0, 11, 74, 12],
  [0, 92, 70, 12, 1],
  [3, 1, 69, 14],
  [1, 98, 69, 18],
  [4, 87, 75, 9],
  [5, 7, 85, 21],
  [3, 18, 85, 16, 1],
  [6, 26, 87, 9],
  [5, 97, 83, 21, 1],
  [1, 83, 88, 18, 1],
  [3, 75, 87, 12],
  [6, 94, 90, 12, 1],
  [0, 20, 97, 14, 1],
  [0, 78, 99, 15],
  [0, 3, 102, 19],
  [0, 98, 104, 17],
  [4, 7, 98, 12],
  [1, 13, 106, 20],
  [4, 90, 100, 14],
  [3, 100, 107, 23],
  [6, 23, 102, 10, 1],
  [6, 83, 102, 10],
  [1, 0, 95, 17],
  [5, 100, 106, 13],
];
const visitors = [
  // level, x, y, width, duration, direction
  [2, 23, 41, 6, 15, 1],
  [2, 16, 47, 4.5, 18, 1],
  [2, 29, 49, 3, 17, 1],
  [2, 82, 50, 5, 19, 0],
  [2, 88, 46, 4, 16, 0],
  [2, 76, 54, 3.4, 21, 0],
  [7, 67, 37, 17, 28, 0],
  [8, 41, 26, 19, 35, 1],
];
const bubbles = Array.from({ length: 12 }, (_, n) => (
  <i
    key={n}
    style={{
      left: ((n * 37) % 98) + "%",
      width: 4 + ((n * 23) % 10) + "px",
      animationDuration: 11 + (n % 8) + "s",
      animationDelay: -((n * 6.28) % 18) + "s",
    }}
  />
));

export const Water = memo(function Water({
  habitat: h,
  visit = false,
}: {
  habitat: Habitat;
  visit?: boolean;
}) {
  const fraction = growth(h) / 100;
  const lush = Math.min(1, Math.max(0, (h.completed + fraction - 3) / 6));
  const size = (index: number) =>
    index < h.completed ? 1 : index === h.completed && fraction > 0 ? 0.24 + 0.76 * fraction : 0;
  return (
    <div className={"water" + (visit ? " panorama" : "")} aria-hidden="true">
      <div className="paint" style={{ backgroundImage: "url(" + asset("reef/seabed.webp") + ")" }} />
      {lush > 0 && (
        <div
          className="paint restored"
          style={{ opacity: lush, backgroundImage: "url(" + asset("reef/reserve.webp") + ")" }}
        />
      )}
      <div className="biome">
        {beds.map(([index, x, y, w, flip], i) => {
          const scale = size(index);
          if (!scale || (!visit && x > 27 && x < 73)) return null;
          return (
            <div
              key={i}
              className="plant"
              style={
                {
                  "--x": x + "%",
                  "--y": y + "%",
                  "--w": w + "%",
                  "--size": scale,
                  "--flip": flip ? -1 : 1,
                } as CSSProperties
              }
            >
              <img decoding="async" alt="" src={asset(sprite(index))} />
            </div>
          );
        })}
        {visitors.map(([index, x, y, w, seconds, flip], i) => {
          const scale = size(index);
          if (!scale || (!visit && [1, 2, 5].includes(i))) return null;
          return (
            <div
              className={"visitor swim-" + i}
              key={"v" + i}
              style={
                {
                  left: x + "%",
                  top: y + "%",
                  "--width": w + "%",
                  animationDuration: seconds + "s",
                  animationDelay: -((i * 4.4) % seconds) + "s",
                  "--flip": flip ? -1 : 1,
                  "--size": scale,
                } as CSSProperties
              }
            >
              <img decoding="async" alt="" src={asset(sprite(index))} />
            </div>
          );
        })}
      </div>
      <div className="water-shade" />
      {bubbles}
    </div>
  );
});

function Portrait({ index }: { index: number }) {
  return <img alt="" decoding="async" src={asset(sprite(index))} />;
}

export function HabitatButton({ dive }: { dive: Dive }) {
  const h = dive.habitat;
  const done = h.completed >= life.length;
  return (
    <button
      className="habitat-button"
      disabled={dive.busy}
      onClick={() => dive.open("lagoon")}
      aria-label="My reef"
      title="See your reef"
    >
      <span className="habitat-medal">
        <Piece kind={7} />
      </span>
      <span className="habitat-text">
        <strong>My reef</strong>
        <span className="habitat-line">
          <span style={{ width: reefPercent(h) + "%" }} />
        </span>
      </span>
      <b>{done ? <Icon name="check" /> : reefPercent(h) + "%"}</b>
    </button>
  );
}

export function GrowthMeter({ dive }: { dive: Dive }) {
  const h = dive.habitat;
  const index = h.completed;
  const done = index >= life.length;
  const percent = growth(h);
  const replay = dive.round.board.level <= index;
  const shortLabel = done ? "Reef" : ({ 7: "Turtle", 8: "Manta" }[index] ?? life[index].name);
  return (
    <button
      className="nursery"
      onClick={() => dive.open("lagoon")}
      disabled={dive.busy}
      aria-label={
        done ? "Visit restored reef" : life[index].action + " " + percent + "% · View habitat progress"
      }
    >
      <span
        className="nursery-icon"
        title={"Reef Bloom " + dive.round.bloom + "%"}
        style={{ "--bloom": dive.round.bloom + "%" } as CSSProperties}
      >
        {done ? <Piece kind={7} /> : <Portrait index={index} />}
      </span>
      <span className="nursery-copy">
        <span>
          <span className="full-label">{done ? "Reef restored" : life[index].action}</span>
          <span className="short-label">{shortLabel}</span>
          <b key={percent}>{percent}%</b>
        </span>
        <span className="habitat-line">
          <span style={{ width: percent + "%" }} />
        </span>
        <small>
          {done
            ? "Visit your lagoon"
            : replay
              ? "Continue level " + (index + 1)
              : !percent
                ? "Match to restore your reef"
                : "Complete level " + (index + 1) + " to restore"}
        </small>
      </span>
      <Icon name="arrow" />
    </button>
  );
}

export function Lagoon({ dive, victory = false }: { dive: Dive; victory?: boolean }) {
  const h = dive.habitat;
  const r = dive.round;
  const complete = h.completed === life.length;
  const [index, choose] = useState(victory || complete ? h.completed - 1 : h.completed);
  const [before, compare] = useState(false);
  const [history, rewind] = useState(false);
  const [quiet, hide] = useState(false);
  const current = index === h.completed;
  const entry = life[index];
  const shown = before ? emptyHabitat() : history ? emptyHabitat(index + 1) : h;
  const percent = growth(h);
  const leave = () => dive.open(victory ? "result" : null);
  const next = () => (victory ? (complete ? dive.open("map") : dive.start(h.completed + 1)) : leave());
  return (
    <section
      className={"lagoon" + (quiet ? " quiet" : "")}
      aria-label="My reef"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          if (quiet) hide(false);
          else leave();
        }
      }}
    >
      <Water habitat={shown} visit />
      <div className="view-tools">
        <div className="lagoon-title">
          <h2>
            <Piece kind={7} />
            My reef
          </h2>
          <span>
            {shown.completed} / 9 restored · {reefPercent(shown)}%
          </span>
        </div>
        <div className="compare">
          <button aria-pressed={before} onClick={() => compare(true)}>
            Before
          </button>
          <button
            aria-pressed={!before && !history}
            onClick={() => {
              compare(false);
              rewind(false);
              choose(victory || complete ? h.completed - 1 : h.completed);
            }}
          >
            Now
          </button>
        </div>
        <div className="view-nav">
          <button
            className="orb"
            onClick={() => hide(!quiet)}
            aria-label={quiet ? "Show controls" : "Hide controls"}
            title={quiet ? "Show controls" : "Hide controls"}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {quiet && <path d="M3 3l18 18" />}
            </svg>
          </button>
          <button
            autoFocus
            className="orb return"
            onClick={leave}
            aria-label={victory ? "Show score" : "Return to game"}
          >
            <Icon name={victory ? "star" : "close"} />
          </button>
        </div>
      </div>
      <div className="lagoon-info">
        <div className="reef-log">
          {before ? (
            <>
              <div className="kicker">Day one</div>
              <h3>A quiet seabed</h3>
              <p>Just sand, bare rock and sunlight. Switch to Now to see what your matches have changed.</p>
            </>
          ) : (
            <>
              <div className="kicker">
                {current ? (
                  "Level " + (index + 1) + " · " + percent + "% grown"
                ) : victory && index === h.completed - 1 ? (
                  <>
                    <span className="win-stars" aria-label={stars(r) + " stars"}>
                      {"★".repeat(stars(r))}
                    </span>{" "}
                    Level {r.board.level} · {r.score.toLocaleString()} pts
                  </>
                ) : (
                  "Level " + (index + 1) + " · " + entry.name
                )}
              </div>
              <h3 aria-live="polite">{current ? entry.action : entry.headline}</h3>
              <p>
                {current
                  ? percent
                    ? "Each match adds growth. Collect both targets in level " +
                      (index + 1) +
                      " to make this a permanent part of your reef."
                    : index === 0
                      ? "The seabed is bare. Match three pieces to plant your first shoots, then collect both targets to grow a meadow."
                      : "Make matches in level " +
                        (index + 1) +
                        " to bring new life here. Complete both targets to finish this stage."
                  : entry.note}
              </p>
            </>
          )}
        </div>
        <div className="species-strip" aria-label="Reef journal">
          {life.map((kind, i) => (
            <button
              key={kind.id}
              title={kind.name}
              disabled={i > h.completed}
              aria-label={kind.name}
              aria-pressed={!before && index === i}
              onClick={() => {
                choose(i);
                rewind(i < h.completed && (i + 1 < h.completed || (percent > 0 && !complete)));
                compare(false);
              }}
            >
              {i > h.completed ? <Icon name="lock" /> : <Portrait index={i} />}
              {i < h.completed && (
                <b>
                  <Icon name="check" />
                </b>
              )}
            </button>
          ))}
        </div>
        <div className="lagoon-actions">
          <button className="aqua-button" onClick={next}>
            {victory ? (complete ? "Reef map" : "Next level") : "Back to game"}
            <Icon name="arrow" />
          </button>
          {victory && (
            <button className="details" onClick={leave}>
              View score
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
