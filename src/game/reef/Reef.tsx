import { CSSProperties, useEffect, useRef, useState } from "react";
import { getSavedThemeId, saveTheme } from "../theme/Theme";
import { Icon, Piece, Power } from "./Art";
import { GrowthMeter, HabitatButton, Lagoon, Water } from "./Lagoon";
import { life } from "./Habitat";
import { Playfield } from "./Playfield";
import { animals, challenge, finished, names, reserve, stars } from "./Board";
import { Dive, progress, record, useDive } from "./useDive";
import { asset } from "./assets";
import "./Reef.css";
import "./Lagoon.css";
import "./TallBoard.css";

const cards = [
  "Coral reefs shelter an extraordinary amount of ocean life.",
  "A reef is architecture made by living organisms.",
  "Tiny changes in temperature can stress coral communities.",
  "Healthy reefs soften waves before they reach the coast.",
  "Many reef relationships are partnerships.",
  "Plastic can travel enormous distances before reaching a reef.",
  "Fish movement helps connect different parts of a reef ecosystem.",
  "Coral growth often creates branching, repeating geometry.",
  "No two reefs grow into exactly the same shape.",
  "A diverse reef can respond to change in more than one way.",
  "The most interesting natural patterns mix order with variation.",
  "A reef is a living conversation between its inhabitants.",
];

function Stats({ dive }: { dive: Dive }) {
  const r = dive.round;
  return (
    <aside className="stats glass" aria-label="Level progress">
      <button className="level-name" disabled={dive.busy} onClick={() => dive.open("map")}>
        Level {r.board.level}
        <Icon name="arrow" />
      </button>
      <div className="moves">
        <span>Moves</span>
        <strong key={r.moves} className={r.moves <= 4 ? "low" : ""}>
          {r.moves}
        </strong>
      </div>
      <div className="goals">
        <span>Collect</span>
        <div>
          {r.goals.map((kind, n) => (
            <div key={kind} data-goal={kind} aria-label={animals[kind] + " collected"}>
              <Piece kind={kind} />
              {r.counts[n] < r.target ? (
                <b key={r.counts[n]}>
                  {r.counts[n]}
                  <small>/{r.target}</small>
                </b>
              ) : (
                <b className="done" aria-label="Complete">
                  <Icon name="check" />
                </b>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="tally">
        <span>Score</span>
        <strong key={r.score}>{r.score.toLocaleString("en-US")}</strong>
      </div>
    </aside>
  );
}

function Tools({ dive }: { dive: Dive }) {
  return (
    <aside className="boosters" aria-label="Boosters">
      <button onClick={dive.showHint} disabled={dive.busy} title="Highlight a useful swap">
        <span>
          <Power name="hint" />
        </span>
        Hint
      </button>
      <button
        onClick={dive.hammer}
        className={dive.round.hammers ? "" : "spent"}
        disabled={dive.busy || !dive.round.hammers}
        aria-pressed={!!dive.tool}
        title="Remove a single piece without using a move"
      >
        <span>
          <Power name="break" />
          <b>{dive.round.hammers}</b>
        </span>
        Hammer
      </button>
      <button
        onClick={dive.shuffle}
        className={dive.round.shuffles ? "" : "spent"}
        disabled={dive.busy || !dive.round.shuffles}
        title="Get a fresh board without using a move"
      >
        <span>
          <Power name="shuffle" />
          <b>{dive.round.shuffles}</b>
        </span>
        Shuffle
      </button>
    </aside>
  );
}

function Stars({ count }: { count: number }) {
  return (
    <span className="stars" aria-label={count + " stars"}>
      {[1, 2, 3].map((n) => (
        <i key={n} className={count >= n ? "lit" : ""}>
          <Icon name="star" />
        </i>
      ))}
    </span>
  );
}

function Panels({
  dive,
  theme,
  change,
}: {
  dive: Dive;
  theme: ReturnType<typeof getSavedThemeId>;
  change: typeof saveTheme;
}) {
  const { panel, open, start, round: r } = dive;
  const [card, setCard] = useState(Math.min(progress(), 9));
  const dialog = useRef<HTMLDialogElement>(null);
  const level = r.board.level;
  const won = finished(r);
  const complete = level === 9 && won;
  const close = () => {
    if (panel !== "result") open(null);
  };
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="reef-dialog glass"
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === dialog.current) {
          const box = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            close();
        }
      }}
    >
      {panel !== "result" && (
        <button className="orb close" onClick={close} aria-label="Close">
          <Icon name="close" />
        </button>
      )}
      {panel === "map" && (
        <>
          <h2 id="dialog-title">Reef map</h2>
          <p>
            {progress()} / 9 stages restored ·{" "}
            {Number(localStorage.getItem("ecoScore") || 0).toLocaleString()} total points
          </p>
          <div className="dive-map">
            {names.map((name, i) => (
              <button
                key={name}
                disabled={i > progress()}
                aria-current={level === i + 1 ? "step" : undefined}
                onClick={() => (level === i + 1 && !finished(r) && r.moves ? close() : start(i + 1))}
              >
                {i > progress() ? <Icon name="lock" /> : <b>{i + 1}</b>}
                <span>{name}</span>
                <small>{life[i].name}</small>
                <Stars count={record(i + 1) || (i < progress() ? 1 : 0)} />
              </button>
            ))}
          </div>
          <button className="text-button" onClick={() => open("lagoon")}>
            Visit my reef
          </button>
          <button className="aqua-button" onClick={() => open("cards")}>
            Ocean cards
          </button>
        </>
      )}
      {panel === "cards" && (
        <>
          <h2 id="dialog-title">Ocean cards</h2>
          <div className="postcard">
            <Piece kind={(card % 9) + 1} />
            <p>{cards[card]}</p>
          </div>
          <div className="pages">
            {cards.map((_, n) => (
              <button
                key={n}
                disabled={n > progress() && progress() < 9}
                aria-pressed={n === card}
                onClick={() => setCard(n)}
              >
                {n > progress() && progress() < 9 ? <Icon name="lock" /> : n + 1}
              </button>
            ))}
          </div>
          <button className="text-button" onClick={() => open("map")}>
            Reef map
          </button>
        </>
      )}
      {panel === "help" && (
        <>
          <h2 id="dialog-title">How to play</h2>
          <div className="demo">
            <Piece kind={1} />
            <Piece kind={1} />
            <Piece kind={1} />
          </div>
          <p>
            Swipe or tap two neighbors to line up three of a kind. Collect both targets before you run out
            of moves. Misses are free.
          </p>
          <p>
            Matches grow your habitat. Chains and special patterns speed it up. Complete both targets to
            settle each new species. In My reef, select a species to revisit the day it arrived.
          </p>
          <p>
            Earn a star for finishing, one for saving {reserve(level)} moves, and one for this challenge.
          </p>
          <strong className="mission">★ {challenge(level)}</strong>
          <div className="guide">
            <p>
              <b>4 in a row</b> Pulse clears nearby tiles.
            </p>
            <p>
              <b>5 or more</b> φ Bloom clears a wider area.
            </p>
            <p>
              <b>T or cross</b> Symmetry clears diagonals.
            </p>
            <p>
              <b>3, 5 or 8 cascades</b> Earn a Flow bonus.
            </p>
            <p>
              <b>Reef Bloom</b> Fill the meter for 300 bonus points. Habitat growth carries over between
              attempts.
            </p>
          </div>
          <p>Hint suggests a move. Hammer removes a piece. Shuffle deals a new board.</p>
          <button className="aqua-button" onClick={close}>
            Got it
          </button>
        </>
      )}
      {panel === "settings" && (
        <>
          <h2 id="dialog-title">Settings</h2>
          <p>Reef skin</p>
          <div className="skins">
            {(["classic", "sunset", "moon"] as const).map((id) => (
              <button key={id} aria-pressed={theme === id} onClick={() => change(id)}>
                <i style={{ backgroundImage: "url(" + asset("reef/seabed.webp") + ")" }} />
                {id}
              </button>
            ))}
          </div>
          <button className="setting" onClick={dive.toggleMute} aria-pressed={!dive.muted}>
            Sound<b>{dive.muted ? "Off" : "On"}</b>
          </button>
          <button className="setting" onClick={dive.toggleMusic} aria-pressed={dive.music}>
            Music<b>{dive.music ? "On" : "Off"}</b>
          </button>
          <button className="setting" onClick={() => open("restart")}>
            Restart level
            <Icon name="restart" />
          </button>
          <button className="text-button" onClick={() => open("about")}>
            About CoralCadets
          </button>
        </>
      )}
      {panel === "about" && (
        <>
          <h2 id="dialog-title">CoralCadets</h2>
          <div className="demo">
            <Piece kind={7} />
          </div>
          <p>
            In seventh grade, Payson planted an adopted coral in the Maldives. Updates on that little coral
            inspired a game about growing a reef, one pattern at a time.
          </p>
          <p>
            Explore real coral restoration with{" "}
            <a href="https://reefscapers.com" target="_blank" rel="noreferrer">
              Reefscapers ↗
            </a>
          </p>
          {window.location.protocol !== "file:" && (
            <p>
              <a href="/?classic">Play the classic version</a>
            </p>
          )}
          <button className="aqua-button" onClick={() => open("cards")}>
            Ocean cards
          </button>
        </>
      )}
      {panel === "restart" && (
        <>
          <h2 id="dialog-title">Restart level {level}?</h2>
          <p>You’ll lose this board and its score. Your reef will keep growing from where you left off.</p>
          <button className="aqua-button" onClick={() => start(level)}>
            Restart
          </button>
          <button className="text-button" onClick={close}>
            Keep playing
          </button>
        </>
      )}
      {panel === "result" && (
        <>
          <p>
            Level {level} · {names[level - 1]}
          </p>
          <h2 id="dialog-title">
            {won ? (complete ? "Reef restored!" : "Level complete!") : "Out of moves"}
          </h2>
          {won && <Stars count={stars(r)} />}
          <h3>{r.score.toLocaleString()} points</h3>
          {won && (
            <div className="achievements">
              <span>✓ Collect both targets</span>
              <span>
                {r.moves >= reserve(level) ? "✓" : "○"} Save {reserve(level)} moves
              </span>
              <span>
                {r.bonus ? "✓" : "○"} {challenge(level)}
              </span>
            </div>
          )}
          <p>
            {won
              ? cards[level]
              : "Your reef kept its growth. Match four to clear extra pieces near your targets."}
          </p>
          <button
            className="aqua-button"
            onClick={() => (complete ? open("map") : start(won ? level + 1 : level))}
          >
            {complete ? "Reef map" : won ? "Next level" : "Try again"}
          </button>
          <button className="text-button" onClick={() => open("lagoon")}>
            Visit my reef
          </button>
          {!complete && (
            <button className="text-button" onClick={() => open("map")}>
              Reef map
            </button>
          )}
          {complete && (
            <button className="text-button" onClick={() => start(1)}>
              Play again
            </button>
          )}
        </>
      )}
    </dialog>
  );
}

export default function Reef() {
  const dive = useDive();
  const { busy, open, round: r } = dive;
  const [theme, setTheme] = useState(getSavedThemeId);
  const level = r.board.level;
  const tallBoard = r.board.rows > 10;
  const helper = dive.tool ? (
    "Tap a piece to remove it"
  ) : dive.hint ? (
    "Swap the two glowing pieces"
  ) : dive.selected ? (
    "Choose a neighboring piece"
  ) : !r.score && level === 1 ? (
    "Swap neighbors to match 3"
  ) : (
    <span className={r.bonus ? "mission" : ""}>
      {r.bonus ? "★ " : "☆ "}
      {challenge(level)}
      {r.bonus ? " ✓" : ""}
    </span>
  );
  const result = finished(r) || r.moves === 0;
  const reviewing = dive.panel === "lagoon";
  const arrival = dive.panel === "arrival";
  return (
    <main
      className={"reef " + theme + (tallBoard ? " tall-board" : "")}
      style={{ "--rows": r.board.rows, "--cols": r.board.cols } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !dive.panel && !busy) dive.resetSelection();
      }}
    >
      <audio
        ref={dive.audio}
        loop
        preload="none"
        src={dive.music ? asset("audio/background.mp3") : undefined}
      />
      {reviewing || arrival ? (
        <Lagoon
          victory={arrival}
          dive={{
            ...dive,
            open: (p) => {
              open(p || (result ? "result" : null));
            },
          }}
        />
      ) : (
        <>
          <Water habitat={dive.habitat} />
          <header className="deck">
            <h1>
              <Piece kind={7} />
              <span>
                Coral<em>Cadets</em>
              </span>
            </h1>
            <nav aria-label="Game controls">
              <HabitatButton dive={dive} />
              <button className="orb map" aria-label="Reef map" onClick={() => open("map")} disabled={busy}>
                <Icon name="map" />
                <span>Reef map</span>
              </button>
              <button className="orb" aria-label="How to play" onClick={() => open("help")} disabled={busy}>
                <Icon name="help" />
              </button>
              <button
                className="orb sound"
                aria-label={dive.muted ? "Enable sound" : "Mute sound"}
                onClick={dive.toggleMute}
              >
                <Icon name={dive.muted ? "silent" : "volume"} />
              </button>
              <button
                className="orb"
                aria-label="Settings"
                onClick={() => open("settings")}
                disabled={busy}
              >
                <Icon name="settings" />
              </button>
            </nav>
          </header>
          <div className="game-area">
            <Stats dive={dive} />
            <Playfield dive={dive} tallBoard={tallBoard} key={level} />
            <Tools dive={dive} />
            <GrowthMeter dive={dive} />
            <div className="meter">
              <div className="guidance" role="status">
                {helper}
              </div>
              <div className="bloom-line">
                <span>Reef Bloom</span>
                <b>{r.bloom}%</b>
              </div>
              <div
                className="track"
                role="progressbar"
                aria-label="Reef Bloom"
                aria-valuenow={r.bloom}
                aria-valuemax={100}
              >
                <div style={{ width: r.bloom + "%" }} />
                <Piece kind={7} />
              </div>
            </div>
          </div>
          {dive.panel && (
            <Panels
              dive={result ? { ...dive, open: (p) => open(p || "result") } : dive}
              theme={theme}
              change={(id) => {
                saveTheme(id);
                setTheme(id);
              }}
            />
          )}
        </>
      )}
    </main>
  );
}
