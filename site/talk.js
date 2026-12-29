// What the page asks the program, on a site with no server: `page/talk.js` sends a request, and
// this calls the Cairn program in the page itself (`src/found.crn`, built by `build.mjs`). Nothing leaves the browser.

const KEPT = "films-kept";
let unkept = []; // where the browser won't keep anything
const kept = () => {
  try {
    const ids = JSON.parse(localStorage.getItem(KEPT) ?? "[]");
    return Array.isArray(ids) ? ids.filter((id) => Number.isInteger(id) && Math.abs(id) < 2 ** 31) : [];
  } catch { return unkept; }
};
const keep = (ids) => { unkept = ids; try { localStorage.setItem(KEPT, JSON.stringify(ids)); } catch { /* until the page is closed, then */ } };

let shelf;
const open = async () => {
  const got = await fetch("films.txt");
  if (!got.ok) throw new Error(`the films didn’t come (${got.status})`);
  const text = await got.text();
  let program;
  try {
    const { instantiate } = await import("./program.mjs");
    program = await instantiate();
    await program.call("main");
  } catch (e) {
    console.error(e);
    throw new Error("this browser can’t run the shop, which needs one from 2025 or later");
  }
  shelf = program.functions.Open(text);
  return program.functions;
};
let opened;
const program = () => (opened ??= open());

/** What `src/web.crn` would answer. */
export const json = async (address, body) => {
  const f = await program();
  const { pathname, searchParams } = new URL(address, "http://shop/");
  switch (pathname) {
    case "/shelf": return JSON.parse(shelf);
    case "/films": {
      const id = searchParams.get("id");
      return JSON.parse(f.Find(id === null ? undefined : Number(id), searchParams.get("like") ?? "", kept()));
    }
    case "/liked":
      if (body) {
        const others = kept().filter((id) => id !== body.film);
        keep(body.liked ? [body.film, ...others] : others);
      }
      return JSON.parse(f.Kept(kept()));
    default: throw new Error(`there is no ${pathname}`);
  }
};

/** Puts a sentence to the clerk, who has no model here and goes by the words it knows. */
export const ask = async (words, on, signal) => {
  const f = await program();
  signal?.throwIfAborted();
  const { said, films } = JSON.parse(f.Ask(words, kept()));
  on.text?.(said);
  for (const film of films) on.film?.(JSON.stringify(film));
  on.cost?.("Worked out in your browser, by its words. Run the shop yourself and a model reads the whole sentence.");
};
