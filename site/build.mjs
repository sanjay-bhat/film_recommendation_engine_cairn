// Builds the shop as a site of files alone, which any host of files can serve: the page as it
// is, and the parts of the program that need nothing, compiled for the browser.
//
//   node site/build.mjs [folder] [--cairn <path to cairn>]
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const cairnAt = args.indexOf("--cairn");
const cairn = cairnAt < 0 ? join(root, "node_modules/.bin/cairn") : resolve(args.splice(cairnAt, 2)[1]);
const out = args[0] ?? join(root, "dist");

// The program the page runs, which holds the films. What it says is in `src/found.crn`, and it
// reaches no network, no file and no model: it has no `uses`.
const PROGRAM = `using Std.Json;

var films: List<Film> = [];

/// Takes the films in, from the text of their file, and gives the shelf.
public string Open(string text) {
    films = Read(text);
    return Json.Write(films.Select(AsSpine));
}

public string Find(int? id, string title, List<int> liked) => Json.Write(Look(films, liked.ToSet(), id, title));
public string Kept(List<int> liked) => Json.Write(KeptOf(films, liked));
public string Ask(string words, List<int> liked) => Json.Write(Unread(films, words, liked));
`;
// What the page says or does otherwise where there is no server. Each has to be there, once.
const POLICY = "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'";
const REPO = "https://github.com/sanjay-bhat/film_recommendation_engine_cairn";
const head = ['<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${POLICY}">\n<meta name="referrer" content="no-referrer">`];
const CHANGES = {
  "index.html": [
    head,
    ["Finding a tape is free. A whole sentence goes to a model, on your key.", "It all runs in your browser, in Cairn. Nothing you type leaves it."],
    ['<a id="quiet" href="quiet">The quiet version</a>', `<p id="quiet"><a href="quiet.html">The quiet version</a> <a href="${REPO}">The code</a></p>`],
  ],
  "quiet.html": [
    head,
    ["Back to the shop</a>", `Back to the shop</a>, or <a href="${REPO}">see the code</a>`],
    ["A title is looked up here and costs nothing. A sentence, like", "It all runs in your browser, in Cairn, and nothing you type leaves it. A sentence, like"],
    ["goes to a model, on your key.", "is answered by the words in it. Run the shop yourself and a model reads the whole of it."],
  ],
  "shop.js": [['"quiet"; }, 1800', '"quiet.html"; }, 1800'], ['"quiet"; }, 2500', '"quiet.html"; }, 2500']],
  "quiet.js": [["Ask the model instead", "Go by its words instead"], ["The model had nothing", "The clerk had nothing"]],
};

if (existsSync(out) && readdirSync(out).length > 0 && !existsSync(join(out, "films.txt"))) throw new Error(`${out} holds something else: name an empty folder`);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, "page"), out, { recursive: true });
cpSync(join(root, "site/talk.js"), join(out, "talk.js"));
// Named so that a host sends it compressed: few do that for a .tsv.
cpSync(join(root, "data/films.tsv"), join(out, "films.txt"));
for (const [file, changes] of Object.entries(CHANGES)) {
  let text = readFileSync(join(out, file), "utf8");
  for (const [from, to] of changes) {
    if (text.split(from).length !== 2) throw new Error(`page/${file} no longer has, once: ${from}`);
    text = text.replace(from, () => to);
  }
  writeFileSync(join(out, file), text);
}

const project = mkdtempSync(join(tmpdir(), "shop-"));
try {
  mkdirSync(join(project, "src"));
  for (const file of ["catalog", "similar", "recommend", "titles", "search", "found", "glean"]) {
    cpSync(join(root, `src/${file}.crn`), join(project, `src/${file}.crn`));
  }
  writeFileSync(join(project, "src/main.crn"), PROGRAM);
  writeFileSync(join(project, "cairn.toml"), '[package]\nname = "program"\nversion = "0.1.0"\n');
  // Nothing is granted, and it's an error for this program to need anything.
  execFileSync(cairn, ["check"], { cwd: project, stdio: "inherit" });
  // From inside the project, so that the paths its errors name are the project's own.
  execFileSync(cairn, ["build"], { cwd: project, stdio: ["ignore", "ignore", "inherit"] });
  for (const file of ["program.wasm", "program.mjs"]) cpSync(join(project, file), join(out, file));
} finally {
  rmSync(project, { recursive: true, force: true });
}
console.log(`The site is in ${out}`);
