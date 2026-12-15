import { memo } from "react";
import { asset } from "./assets";

export const Piece = memo(function Piece({ kind }: { kind: number }) {
  return (
    <span
      aria-hidden="true"
      className={"piece p" + kind}
      style={{
        backgroundImage: "url(" + asset("reef/tiles.webp") + ")",
        backgroundPosition: ((kind - 1) % 3) * 50 + "% " + Math.floor((kind - 1) / 3) * 50 + "%",
      }}
    />
  );
});

const symbols = {
  map: (
    <>
      <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
      <path d="M9 3v15m6-12v15" />
    </>
  ),
  volume: (
    <>
      <path fill="currentColor" d="M3 9h4l5-5v16l-5-5H3Z" />
      <path d="M16 8q4 4 0 8m3-11q7 7 0 14" />
    </>
  ),
  silent: (
    <>
      <path fill="currentColor" d="M3 9h4l5-5v16l-5-5H3Z" />
      <path d="m16 9 6 6m-6 0 6-6" />
    </>
  ),
  close: <path d="M6 6l12 12M6 18 18 6" />,
  arrow: <path d="m9 5 7 7-7 7" />,
  check: <path d="m4 12 5 5L20 6" />,
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="3" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
    </>
  ),
  help: (
    <>
      <path d="M7.5 8a4.5 4.5 0 1 1 7.3 3.5Q12 13 12 15" />
      <circle cx="12" cy="19.5" r=".6" />
    </>
  ),
  restart: (
    <>
      <path d="M4 10a8 8 0 1 1 1 7M4 4v6h6" />
    </>
  ),
  settings: (
    <>
      <path
        fill="currentColor"
        strokeWidth="1.2"
        fillRule="evenodd"
        d="M10 2h4l.6 2.5 2.2 1.1 2.6-.7 2 3.5-1.9 2V13l1.9 2.3-2 3.6-2.6-.7-2.2 1.2L14 22h-4l-.6-2.6-2.2-1.2-2.6.7-2-3.6L4.5 13v-2.6l-1.9-2 2-3.5 2.6.7 2.2-1.1ZM16 12a4 4 0 1 0-8 0 4 4 0 1 0 8 0Z"
      />
    </>
  ),
  star: (
    <path
      fill="currentColor"
      d="m12 2 3.2 6.6 7.2 1-5.2 5.1 1.2 7.1L12 18.4l-6.4 3.4 1.2-7.1-5.2-5.1 7.2-1Z"
    />
  ),
};
export function Icon({ name }: { name: keyof typeof symbols }) {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {symbols[name]}
    </svg>
  );
}

export function Power({ name }: { name: "hint" | "break" | "shuffle" }) {
  return (
    <svg
      viewBox="0 0 60 60"
      className="power-art"
      aria-hidden="true"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={name} x2=".25" y2="1">
          <stop stopColor="#fffde4" />
          <stop
            offset=".4"
            stopColor={name === "hint" ? "#ffe74b" : name === "shuffle" ? "#62fffa" : "#ffabd5"}
          />
          <stop
            offset="1"
            stopColor={name === "hint" ? "#ffa311" : name === "shuffle" ? "#10b8ed" : "#ff4582"}
          />
        </linearGradient>
      </defs>
      {name === "hint" ? (
        <g transform="rotate(12 30 30)">
          <path d="M30 2v4M7 12l5 4m36 0 5-4M5 32h5m40 0h5" stroke="#fff294" strokeWidth="4" />
          <path
            fill="url(#hint)"
            stroke="#fffbb9"
            strokeWidth="2"
            d="M23 42Q23 39 18 34A16 16 0 1 1 42 34Q37 39 37 42Z"
          />
          <path d="M21 24q1-5 6-6" stroke="white" strokeWidth="4" fill="none" />
          <path d="M30 42v-9l-5-4m5 4 5-4" stroke="#ef9200" strokeWidth="3" fill="none" />
          <path d="M24 45h12l-2 8-4 3-4-3Z" fill="#9cc6e6" />
          <path d="M24 45h12m-11 5h10" stroke="#f2ffff" strokeWidth="3" />
        </g>
      ) : name === "break" ? (
        <g transform="rotate(40 30 30)">
          <rect
            x="25"
            y="22"
            width="10"
            height="36"
            fill="#ec8433"
            stroke="#ffb848"
            strokeWidth="2"
            rx="4"
          />
          <path d="M28 33v19" stroke="#ffcf58" strokeWidth="3" />
          <rect
            x="8"
            y="8"
            width="44"
            height="23"
            rx="7"
            stroke="#ffe3dd"
            strokeWidth="2"
            fill="url(#break)"
          />
          <path d="M18 9v21m24-21v21" stroke="#bc3965" strokeWidth="3" />
          <path d="M23 13h11" stroke="#fff" strokeWidth="3" />
          <path fill="#ffdd59" d="m30 14 2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" />
        </g>
      ) : (
        <g fill="url(#shuffle)" stroke="#ddfffe" strokeWidth="1.4">
          <path d="M7 20V11c23 0 24 29 36 29v-7l13 12-13 11v-7C22 49 22 20 7 20Z" />
          <path d="M7 41v9q12 0 20-13l-6-7Q15 41 7 41ZM32 21Q36 12 43 12V5l13 11-13 12v-7q-2 0-6 7Z" />
        </g>
      )}
    </svg>
  );
}

// Exposed edges of adjacent tiles form a continuous curved silhouette.
export function shore(mask: number[][]) {
  const on = (i: number, j: number) => mask[i]?.[j] === 0;
  return mask
    .map((row, i) =>
      row
        .map((v, j) => {
          if (v < 0) return "";
          const x = j * 100,
            y = i * 100;
          const top = !on(i - 1, j),
            bot = !on(i + 1, j),
            left = !on(i, j - 1),
            right = !on(i, j + 1);
          const a = top && left ? 21 : 0,
            b = top && right ? 21 : 0;
          const c = bot && right ? 21 : 0,
            d = bot && left ? 21 : 0;
          return `M${x + a} ${y}H${x + 100 - b}q${b} 0 ${b} ${b}V${y + 100 - c}q0 ${c} ${-c} ${c}H${x + d}q${-d} 0 ${-d} ${-d}V${y + a}q0 ${-a} ${a} ${-a}Z`;
        })
        .join(""),
    )
    .join("");
}
