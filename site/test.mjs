// Asks the built site what its page asks it, without a browser: `node site/test.mjs [folder]`.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const dist = resolve(process.argv[2] ?? fileURLToPath(new URL("../dist", import.meta.url)));
const read = (file) => readFileSync(join(dist, file), "utf8");

// Every file a page or a script names is there, and none is named from the top of the host:
// the site is in a folder of it.
for (const file of readdirSync(dist).filter((f) => /\.(html|js)$/.test(f))) {
  for (const [, to] of read(file).matchAll(/(?:href|src)="([^"#]+)"|from "([^"]+)"|import\("([^"]+)"\)/g).map((m) => [m[0], m[1] ?? m[2] ?? m[3]])) {
    if (to.startsWith("https://github.com/")) continue;
    assert.ok(!to.startsWith("/") && !to.includes("//"), `${file} names ${to}`);
    assert.ok(existsSync(join(dist, to === "./" ? "index.html" : to)), `${file} names ${to}, which isn't there`);
  }
}
for (const page of ["index.html", "quiet.html"]) {
  assert.match(read(page), /http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'wasm-unsafe-eval'/);
}

globalThis.fetch = async (file) => new Response(read(file));
const { ask, json } = await import(pathToFileURL(join(dist, "talk.js")).href);
const titles = (films) => films.map((f) => f.title);

const shelf = await json("shelf");
assert.equal(shelf.length, 4803);
assert.deepEqual(Object.keys(shelf[0]), ["id", "title", "year", "average", "director", "genres", "cast"]);

const found = await json("films?like=inception");
assert.equal(found.film.title, "Inception");
assert.equal(found.others.length, 5);
assert.deepEqual(await json(`films?id=${found.film.id}`), found);
const missing = await json("films?like=Incepton");
assert.equal(missing.film ?? null, null);
assert.ok(titles(missing.others).includes("Inception"));

assert.deepEqual(await json("liked"), []);
await json("liked", { film: 77, liked: true });
assert.deepEqual(titles(await json("liked", { film: found.film.id, liked: true })), ["Inception", "Memento"]);
assert.equal((await json("films?id=77")).film.liked, true);
assert.deepEqual(titles(await json("liked", { film: 77, liked: false })), ["Inception"]);

const told = { text: "", films: [], cost: "" };
await ask("a western from the 60s", { text: (d) => { told.text += d; }, film: (d) => told.films.push(JSON.parse(d)), cost: (d) => { told.cost = d; } });
assert.equal(told.text, "I heard: western, the 1960s. These fit, best first.");
assert.equal(told.films.length, 5);
assert.ok(told.cost.length > 0);
await assert.rejects(ask("a western", {}, AbortSignal.abort()));

console.log("the site answers as it should");
