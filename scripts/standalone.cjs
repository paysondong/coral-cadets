// Build a portable copy of the Reef game from the CRA production bundle.
const fs = require("node:fs");
const path = require("node:path");
const build = path.join(__dirname, "../build");
const read = (key, format = "utf8") => fs.readFileSync(path.join(build, key), format);
const { files } = JSON.parse(read("asset-manifest.json"));
const types = { mp3: "audio/mpeg", png: "image/png", webp: "image/webp" };
const media = [
  "reef/seabed.webp",
  "reef/reserve.webp",
  "reef/tiles.webp",
  ...Array.from({ length: 9 }, (_, i) => "reef/life-" + (i + 1) + ".webp"),
  ...["button", "eliminate", "background", "drop", "swap"].map((name) => "audio/" + name + ".mp3"),
];
const embedded = media.map((key) => [key, types[key.split(".").pop()], read(key, "base64")]);
const initialize =
  "window.reefFiles = {};\nfor (const [path,type,encoded] of " +
  JSON.stringify(embedded) +
  ") {\n" +
  "let url; Object.defineProperty(window.reefFiles,path,{get(){return url ||= URL.createObjectURL(new Blob([Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))],{type}));}});\n}";
const fonts = ["Lilita", "Nunito"];
const credits = [
  ...fonts.map((font) => read("reef/" + font.toLowerCase() + "-OFL.txt")),
  read(files["main.js"] + ".LICENSE.txt"),
]
  .join("\n")
  .replace(/-->/g, "-- >");
const css = fonts
  .map(
    (font) =>
      "@font-face{font-family:" +
      font +
      ";src:url(data:font/" +
      (font === "Nunito" ? "woff2" : "ttf") +
      ";base64," +
      read("reef/" + font.toLowerCase() + (font === "Nunito" ? ".woff2" : ".ttf"), "base64") +
      ")}",
  )
  .join("\n");
const html = [
  '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1">',
  "<title>CoralCadets — My Living Reef</title>",
  "<!--\n" + credits + "\n-->",
  "<style>",
  css,
  read(files["main.css"]).replace(/\/\*# sourceMappingURL=.*?\*\//g, ""),
  "</style></head>",
  '<body><div id="root"></div><script>',
  initialize,
  read(files["main.js"])
    .replace(/\/\/# sourceMappingURL=.*/g, "")
    .replace(/<\/script/gi, "<\\/script"),
  "</script></body></html>",
].join("\n");
const output = path.join(build, "CoralCadets-Reef.html");
fs.writeFileSync(output, html);
console.log("Wrote " + output);
