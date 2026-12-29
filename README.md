<p align="center">
  <a href="https://sanjay-bhat.github.io/film_recommendation_engine_cairn/"><img src="docs/shop.webp" width="100%" alt="A round video shop. It spins, its 4,803 tapes fly to new shelves, The Matrix comes off the wall with five films like it, and then somebody presses the red button."></a>
</p>

<h1 align="center">Round the Clock Video</h1>

<p align="center">
  <b>A round room, 4,803 films, a television that works the counter, and one button you were asked not to press.</b><br>
  Take down a film you loved. Leave with five more.
</p>

<p align="center">
  <a href="https://sanjay-bhat.github.io/film_recommendation_engine_cairn/"><img src="https://img.shields.io/badge/WALK_IN-the_shop_is_open-cc3a24?style=for-the-badge&labelColor=ffc72c" alt="Walk in: the shop is open"></a>
  <a href="https://sanjay-bhat.github.io/film_recommendation_engine_cairn/quiet.html"><img src="https://img.shields.io/badge/TOO_LOUD%3F-the_quiet_version-123f46?style=for-the-badge" alt="Too loud? The quiet version"></a>
</p>

<p align="center">
  <a href="https://github.com/sanjay-bhat/film_recommendation_engine_cairn/actions/workflows/site.yml"><img src="https://github.com/sanjay-bhat/film_recommendation_engine_cairn/actions/workflows/site.yml/badge.svg" alt="Tests and site"></a>
  <a href="https://cairnlang.ing"><img src="https://img.shields.io/badge/written_in-Cairn_0.1.8-ffc72c" alt="Written in Cairn 0.1.8"></a>
  <img src="https://img.shields.io/badge/the_whole_program-69_KB_of_Wasm-123f46" alt="The whole program: 69 KB of WebAssembly">
  <img src="https://img.shields.io/badge/JavaScript_libraries-0-123f46" alt="JavaScript libraries: 0">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-6b5a45" alt="Licence: MIT"></a>
</p>

Every recommendation page on earth is a grid of rectangles that thinks it knows you. This one is a place. You stand in the middle of a video shop somebody bent into a circle, the wall goes all the way round, and every tape on it can be picked up, turned over, kept, or thrown.

It is the [Rust film recommender](https://github.com/sanjay-bhat/film_recommendation_engine) written again in [Cairn](https://cairnlang.ing), a language with C#-style syntax and Rust-style types that compiles to WebAssembly. Then things got out of hand.

## Have a look round

<table>
  <tr>
    <td width="50%"><img src="docs/tape.webp" alt="The Matrix in your hand: an orange box with a starburst, and a card with who made it"></td>
    <td width="50%"><img src="docs/colours.webp" alt="The whole wall shelved by the colour of the box, from red through orange to white"></td>
  </tr>
  <tr>
    <td><b>Pick one up.</b> Nobody has given us the posters, so every box is drawn from what is known of its film: horror gets claws and a moon, a western gets a mesa. The back has the small print. The barcode is real.</td>
    <td><b>Reorganise the entire shop on a whim.</b> By kind, year, rating, director, or the colour of the box, for those who shelve books that way and have stopped apologising. All 4,803 tapes get up and move.</td>
  </tr>
  <tr>
    <td><img src="docs/clerk.webp" alt="The clerk's slip for a scary film from the eighties: The Shining, Aliens, The Thing, Evil Dead II, The Evil Dead"></td>
    <td><img src="docs/avalanche.webp" alt="Thousands of tapes in the air at once, and the clerk's face in shock"></td>
  </tr>
  <tr>
    <td><b>Ask the clerk.</b> The clerk is a television. They take a title, a name or a mood, print a slip, and pull the tapes off the wall while you read it. Leave them alone too long and they nod off.</td>
    <td><b>Do not press the red button.</b> It says "Don't". It is not a complicated sign. It also keeps count of the days since you last did.</td>
  </tr>
</table>

There is a dial that winds the shop back to 1916, a light switch, sounds made from scratch (off until you ask), and a pile by the counter that is still there tomorrow. Drag to spin, scroll to step nearer.

<details>
<summary>No mouse? No patience for things that fly?</summary>

The arrows turn you, `+` and `-` step nearer and back, Enter takes the tape in front of you, Escape puts it back. If your system is set to reduce motion, the shop keeps still: one press is one step, and what falls is simply on the floor. And [the quiet version](https://sanjay-bhat.github.io/film_recommendation_engine_cairn/quiet.html) is a box to type in and a list of films, which is all this ever needed to be.
</details>

## One program, two front doors

<p align="center"><img src="docs/how.svg" width="100%" alt="On the site, the page asks the program inside your browser, which reads a file of films. On your machine, the page asks cairn run, which keeps films in SQLite and hands sentences to an agent that asks Claude and can only read."></p>

A web page can't keep a secret, and a key to a model is a secret. So on the site the clerk has no model behind the glass: they catch the words they know (a kind, a decade, a name, a film to be like) and tell you which ones they caught. Run the shop yourself and the clerk goes to college:

<p align="center"><img src="docs/agent.webp" width="88%" alt="Asked for that one with the man who can't make new memories and tattoos himself, the clerk answers Memento, with Eternal Sunshine of the Spotless Mind and The I Inside"></p>

| | On the site | On your machine |
|---|---|---|
| The room, the tapes, the red button | yes | regrettably, yes |
| A title, a name, five films like it | yes | yes |
| "that one with the man who tattoos himself" | the clerk squints | an agent looks through the films and answers as it writes |
| The tapes you keep | in your browser | in a database |

### The agent can't touch anything

It has four tools, and this is one of them, whole:

```csharp
/// The films this person has said they like, the newest first.
[Tool]
async Result<List<Seen>, DbError> LikedFilms(Db db, Person me) uses Db.Read
    => (await Liked(db, me)).Map(films => films.Select(AsSeen));
```

`uses Db.Read` isn't a comment or a polite request in a prompt. Try to save something in there and it doesn't compile. `me` isn't the model's to fill in either: the program hands it over, so no amount of sweet talk gets it somebody else's list. [`tests/asked.crn`](tests/asked.crn) puts a model that has been taken over in the clerk's chair and checks.

## Open your own branch

You need Node.js 24.20 or newer, and a key for Anthropic's API in `ANTHROPIC_API_KEY`. In this folder:

```bash
npm ci
```

```bash
npx cairn db migrate --apply
```

```bash
npx cairn run
```

The shop is at <http://127.0.0.1:8080>, on your machine and nowhere else. The first start puts the films in the database.

- **Titles ask no model and cost nothing.** `cairn run` still wants the variable set, since the program could ask one: any text will do if you only use titles.
- **A sentence costs a small part of a cent,** and the slip says what each one did. `cairn.toml` has the price it goes by, and the most the page may ask in all.
- **`npx cairn run -- Heat "Toy Story"`** answers in the terminal, for people who don't care for shops. It answers as the Rust version does, [which is a matter of taste](#about-those-recommendations).
- **`npx cairn run --trace trace.jsonl`** writes a line for each thing the agent did: what it called, how long it took, what it cost. No question and no answer is in it.

## About those recommendations

They used to be stranger. The shop opened with the Rust version's way of comparing films, copied faithfully, and that way feels that anyone who enjoyed *How to Train Your Dragon 2* is ready for *Straight Outta Compton*. For *Toy Story* it suggested *Django Unchained*. Both do have friends and a rivalry in them.

The button has a way of its own now: what the two films share, how rare that is, how well people liked it, and whether they are the same kind of film at all. *Toy Story* gets you *Toy Story 2*, *Toy Story 3*, *Cars*, *Pinocchio* and *Monsters, Inc.*, and nobody is unchained.

The old way still works the terminal. `npx cairn run -- "How to Train Your Dragon 2"` gives the Rust version's five, *Compton* included, and [`tests/answers.crn`](tests/answers.crn) holds it to about 600 of that version's answers. A copy you can check is worth keeping, even of opinions like these.

The clerk had a phase as well. Ask for something like *Jurassic Park* and they brought *The Curse of the Were-Rabbit*, which is by Nick Park. They heard a stranger in 471 of the 4,803 titles: *King Kong* was Regina King, and *Speed 2: Cruise Control* was, fair enough, Tom Cruise. It is none of them now.

The clerk's agent is marked too, on [forty questions](evals/questions.csv), by the database and not by another model: every film an answer names is looked up, and has to be what was asked for. It can't judge what an answer says of a film in passing: that *Toy Story* is a western still gets by.

## Behind the counter

<details>
<summary><b>What is where</b></summary>

| File | What it does |
|---|---|
| `src/catalog.crn`, `src/similar.crn`, `src/recommend.crn`, `src/titles.crn` | Films, and how they are compared: the [Rust version](https://github.com/sanjay-bhat/film_recommendation_engine)'s way (`Recommend`), and the shop's own (`Alike` for the agent, and `LikeIt`, which puts films of a kind first) |
| `src/found.crn`, `src/glean.crn` | What a title comes to, and what can be made of a sentence with no model |
| `src/search.crn` | Finding films by genre, by person or by what they are about |
| `src/store.crn`, `db/` | The database |
| `src/finder.crn` | The agent: its instructions, and its four tools, none of which can change anything |
| `src/answer.crn` | Its answer, turned into what the page is told while it is written |
| `src/web.crn` | What the page can ask, and the files it is made of |
| `page/index.html`, `page/shop.css`, `page/shop.js` | The shop: what is pressed, and what is in your hand |
| `page/room.js`, `page/tape.js`, `page/clerk.js`, `page/sound.js`, `page/talk.js` | The room, the boxes, the clerk's face, every sound, and how an answer is read as it is written |
| `page/quiet.html`, `page/quiet.css`, `page/quiet.js` | The plain page |
| `site/build.mjs`, `site/talk.js`, `site/test.mjs` | The site: the same page, with the program in it instead of behind it |
| `evals/questions.csv`, `tests/questions.crn` | Forty questions, and what makes an answer to each a good one |
</details>

<details>
<summary><b>Test it</b></summary>

```bash
npx cairn test
```

The scoring of the forty questions has tests of its own, with false answers that once passed. Change the agent's instructions and ask them again:

```bash
npx cairn eval --live --most 0.10
```

That asks a real model, about a hundred times, for two or three cents, and stops at ten. The answers go into `recordings/`, and `cairn eval` alone scores those again for nothing, which is what CI does.
</details>

<details>
<summary><b>Build the site</b></summary>

```bash
npm run site
```

That puts it in `dist/`, for any host of files. A push to `main` tests everything, builds it again and publishes it.
</details>

## The films, and whose they are

`data/films.tsv` was made by `tools/export.rs` from the two CSV files of the Rust version, a set that ends in 2016. Some films you would expect aren't in it. *Heat* (1995) is one, and the agent says so.

They come from [TMDB](https://www.themoviedb.org) by way of its Kaggle export, "TMDB 5000 Movie Dataset". This product uses TMDB's data and is not endorsed or certified by TMDB.

The code is [MIT](LICENSE), as the Rust version's is. The films' details are TMDB's.

<p align="center"><img src="docs/floor.webp" width="70%" alt="Every tape in the shop in a heap on the floor"><br><i>You pressed it, didn't you.</i></p>
