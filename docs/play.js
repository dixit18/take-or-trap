"use strict";
const $ = (id) => document.getElementById(id),
  files = "abcdefgh",
  names = {
    p: "pawn",
    r: "rook",
    b: "bishop",
    n: "knight",
    k: "king",
    q: "queen",
  };
const db = [...core, ...extra, ...bonus],
  modes = {
    classic: "Classic 10",
    daily: "Daily 10",
    survival: "Survival",
    blitz: "Blitz",
    review: "Mistakes",
    duel: "Challenge",
  };
const today = () => new Date().toLocaleDateString("sv-SE");
let seed = Number(location.hash.split("-")[1]) >>> 0;
let data = { mode: "classic", runs: {}, miss: [], sound: true, high: {} };
try {
  Object.assign(data, JSON.parse(localStorage.takeTrap2 || "{}"));
} catch {}
function save() {
  try {
    localStorage.takeTrap2 = JSON.stringify(data);
  } catch {}
}
let active = 0,
  remaining = 0,
  tick = 0;
function pause() {
  if (active) {
    remaining = Math.max(0, remaining - (performance.now() - active));
    run.time = remaining;
    active = 0;
    cancelAnimationFrame(tick);
    save();
  }
}
function clock() {
  if (!active) return;
  let ms = Math.max(0, remaining - (performance.now() - active));
  $("clock").firstChild.style.transform = "scaleX(" + ms / 45000 + ")";
  $("count").textContent = Math.ceil(ms / 1000) + "s · " + score() + " pts";
  if (!ms) {
    pause();
    finish();
    return;
  }
  tick = requestAnimationFrame(clock);
}
function resume() {
  if (
    !active &&
    phase === "choose" &&
    data.mode === "blitz" &&
    !document.hidden &&
    !$("modal").open
  ) {
    remaining = run.time;
    active = performance.now();
    clock();
  }
}
document.addEventListener("visibilitychange", () =>
  document.hidden ? pause() : resume(),
);
window.addEventListener("pagehide", pause);
window.addEventListener("pageshow", resume);
let audio,
  run,
  puzzle,
  men,
  phase,
  epoch = 0;
function tone(hz, len = 0.1, delay = 0) {
  if (!data.sound) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    let o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime + delay;
    o.type = "sine";
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.085, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g);
    g.connect(audio.destination);
    o.start(t);
    o.stop(t + len);
  } catch {}
}
function shuffle(arr, seed) {
  let rand =
    seed === undefined
      ? Math.random
      : () =>
          (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = arr.length - 1; i > 0; i--) {
    let n = Math.floor(rand() * (i + 1));
    [arr[i], arr[n]] = [arr[n], arr[i]];
  }
  return arr;
}
function enter(mode, reset = false, sharedDate = null, single = false) {
  const date = sharedDate || today();
  // A dated link must never replace the recipient's own Daily 10.
  const slot = single ? "position" : sharedDate && date !== today() ? "archive" : mode;
  pause();
  epoch++;
  data.mode = mode;
  run = data.runs[slot];
  if (
    reset ||
    !run ||
    (mode === "duel" && (run.seed !== seed || run.ids.length !== (single ? 1 : 10))) ||
    (mode === "daily" && run.date !== date) ||
    (mode === "review" && run.done && data.miss.length)
  ) {
    let ids = extra.concat(bonus).map((_, i) => 10 + i);
    if (mode === "classic") ids = core.map((_, i) => i);
    if (mode === "review") ids = shuffle([...data.miss]);
    if (mode === "daily") {
      const key = Number(date.replaceAll("-", ""));
      ids = shuffle(
        [
          ...shuffle(ids.slice(120, 168), key).slice(0, 5),
          ...shuffle(ids.slice(0, 120), key + 429).slice(0, 5),
        ],
        key + 731,
      );
    }
    if (mode === "duel") ids = single ? [seed] : shuffle(ids.slice(0, 168), seed).slice(0, 10);
    if (mode === "blitz" || mode === "survival") ids = shuffle(ids);
    run = data.runs[slot] = {
      ids,
      at: 0,
      hits: [],
      date,
      time: 45000,
      seed,
    };
  }
  const hash = sharedDate
    ? "daily-" + date
    : mode === "duel"
      ? (run.ids.length === 1 ? "p-" : "duel-") + run.seed
      : mode;
  if (location.hash !== "#" + hash)
    try {
      history.replaceState(null, "", "#" + hash);
    } catch {}
  save();
  render();
}
const point = (s) => [files.indexOf(s[0]), 8 - Number(s[1])],
  sq = (x, y) => files[x] + (8 - y);
function coords(s) {
  let [x, y] = point(s);
  return puzzle[0].includes(" w ") ? [x, y] : [7 - x, 7 - y];
}
function place(s) {
  let [x, y] = coords(s);
  return "translate(" + 100 * x + "%," + 100 * y + "%)";
}
function draw() {
  let [pos, [m]] = puzzle,
    src = m.slice(0, 2),
    dst = m.slice(2),
    html = "",
    pieces = {};
  pos
    .split(" ")[0]
    .split("/")
    .forEach((rank, y) => {
      let x = 0;
      for (let c of rank) {
        if (+c) x += +c;
        else pieces[sq(x++, y)] = c;
      }
    });
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      let s = sq(x, y),
        [a, b] = coords(s);
      html +=
        '<div id="s' +
        s +
        '" class="tile ' +
        ((x + y) % 2 ? "dark " : "") +
        (s === src ? "from" : s === dst ? "to" : "") +
        '" style="transform:' +
        place(s) +
        '">' +
        (a ? "" : "<b>" + s[1] + "</b>") +
        (b === 7 ? "<i>" + s[0] + "</i>" : "") +
        "</div>";
    }
  let board = $("board");
  board.innerHTML = html;
  men = {};
  for (let s in pieces) {
    let el = document.createElement("div");
    el.className = "man";
    el.style.transform = place(s);
    el.innerHTML = piece(pieces[s]);
    board.append(el);
    men[s] = el;
  }
  let [x, y] = coords(src),
    [a, b] = coords(dst),
    len = Math.hypot(a - x, b - y) * 100,
    angle = (Math.atan2(b - y, a - x) * 180) / Math.PI;
  board.insertAdjacentHTML(
    "beforeend",
    `<svg class="arrow" viewBox="0 0 800 800"><g transform="translate(${50 + x * 100} ${50 + y * 100}) rotate(${angle})" fill="#ea5019" stroke="#fff6d8" stroke-width="3" stroke-linejoin="round"><path d="M30 -6 H${len - 56} V-19 L${len - 26} 0 L${len - 56} 19 V6 H30Z"/></g></svg>`,
  );
  let target = names[pieces[dst].toLowerCase()],
    from = names[pieces[src].toLowerCase()];
  board.ariaLabel = from + " on " + src + " captures " + target + " on " + dst;
  return [target, pieces[src], src, dst];
}
function advance(m) {
  let from = m.slice(0, 2),
    to = m.slice(2),
    man = men[from];
  document.querySelector(".arrow")?.remove();
  document
    .querySelectorAll(".from,.to,.last")
    .forEach((el) => el.classList.remove("from", "to", "last"));
  $("s" + from).classList.add("last");
  $("s" + to).classList.add("last");
  if (men[to]) men[to].style.opacity = 0;
  for (let s in men) men[s].style.zIndex = 1;
  man.style.zIndex = 3;
  man.style.transform = place(to);
  men[to] = man;
  delete men[from];
}
function btn(id, label, cls = "big") {
  return '<button id="' + id + '" class="' + cls + '">' + label + "</button>";
}
function score() {
  return run.hits.filter(Boolean).length;
}
function streak() {
  return run.hits.length - run.hits.lastIndexOf(false) - 1;
}
function end() {
  return (
    run.at === run.ids.length - 1 ||
    (data.mode === "survival" && run.hits.length - score() >= 3)
  );
}
function meter() {
  const survival = data.mode === "survival",
    fast = data.mode === "blitz";
  $("clock").hidden = !fast;
  if (fast)
    $("clock").firstChild.style.transform = "scaleX(" + run.time / 45000 + ")";
  $("pack").innerHTML =
    (run === data.runs.archive ? "Daily · " + run.date : modes[data.mode]) +
    " " +
    icon("down");
  $("count").textContent = fast
    ? Math.ceil(run.time / 1000) + "s · " + score() + " pts"
    : survival
      ? 3 - run.hits.length + score() + " lives"
      : String(run.at + 1).padStart(2, "0") + " / " + run.ids.length;
  $("track").innerHTML = (fast ? [] : survival ? Array(3).fill(0) : run.ids)
    .map(
      (_, i) =>
        '<i class="' +
        (survival
          ? i < run.hits.length - score()
            ? "loss"
            : "win"
          : run.hits[i] === undefined
            ? i === run.at
              ? "current"
              : ""
            : run.hits[i]
              ? "win"
              : "loss") +
        '"></i>',
    )
    .join("");
  $("stats").innerHTML =
    "<span>" +
    icon("score") +
    "Score <b>" +
    score() +
    "</b></span><span>" +
    icon("flame") +
    "Streak <b>" +
    streak() +
    "</b></span>";
}
function render() {
  epoch++;
  if (!run.ids.length) {
    enter("classic");
    menu();
    return;
  }
  puzzle = db[run.ids[run.at]];
  const [target, man, src, dst] = draw();
  meter();
  if (run.done) {
    finish();
    return;
  }
  if (run.hits.length > run.at) {
    puzzle[1].forEach(advance);
    result();
    return;
  }
  phase = "choose";
  $("body").innerHTML =
    '<div class="appear"><div class="turn"><span class="dot" style="background:' +
    (man === man.toUpperCase() ? "white" : "#192521") +
    '"></span>' +
    (man === man.toUpperCase() ? "White" : "Black") +
    " to move</div><h1>Take the <br><em>" +
    target +
    '?</em></h1><div class="move">' +
    piece(man) +
    src +
    " " +
    icon("next") +
    " " +
    dst +
    '</div><p class="note">' +
    (data.mode === "blitz"
      ? "45 seconds total. The clock pauses for replays."
      : "Is the highlighted capture worth it?") +
    '</p><div class="actions">' +
    btn("take", icon("take") + "Take") +
    btn("trap", icon("trap") + "Trap", "big orange") +
    "</div></div>";
  $("take").onclick = () => choose(true);
  $("trap").onclick = () => choose(false);
  resume();
}
function choose(take) {
  if (phase !== "choose") return;
  pause();
  if (data.mode === "blitz" && run.time <= 0) {
    finish();
    return;
  }
  let good = take === puzzle[3],
    id = run.ids[run.at];
  run.hits.push(good);
  data.miss = data.miss.filter((x) => x !== id);
  if (!good) data.miss.push(id);
  if (data.mode !== "review") delete data.runs.review;
  save();
  meter();
  tone(good ? 550 : 210, 0.24);
  tone(good ? 830 : 155, 0.26, 0.11);
  animate();
}
async function animate() {
  let code = ++epoch;
  phase = "playing";
  draw();
  result(true);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  await wait(340);
  for (let i = 0; i < puzzle[1].length; i++) {
    if (code !== epoch) return;
    advance(puzzle[1][i]);
    tone(260 + i * 14, 0.07);
    document
      .querySelectorAll(".line button")
      .forEach((el, n) => el.classList.toggle("on", i === n));
    await wait(680);
  }
  if (code === epoch) result();
}
function result(playing = false) {
  const good = run.hits[run.at];
  if (!playing) phase = "result";
  $("send")?.remove();
  $("body").innerHTML =
    '<div class="result"><div class="label ' +
    (good ? "yes" : "no") +
    '">' +
    (good ? "Correct" : "Missed") +
    " · " +
    (puzzle[3] ? "Take" : "Trap") +
    "</div><h2>" +
    (puzzle[3] ? "Take it." : "It’s a trap.") +
    "</h2><p>" +
    puzzle[4] +
    '</p><div class="line">' +
    puzzle[2]
      .split(" ")
      .map((s) => "<button>" + s + "</button>")
      .join("") +
    '</div><div class="actions">' +
    btn("replay", playing ? "Skip" : icon("replay") + " Replay", "minor") +
    btn("next", (end() ? "Results" : "Next") + icon("next")) +
    "</div></div>";
  $("stats").insertAdjacentElement(
    "beforeend",
    Object.assign(document.createElement("button"), {
      id: "send",
      textContent: "Share puzzle",
      onclick: () => sendPuzzle(run.ids[run.at]),
    }),
  );

  document.querySelectorAll(".line button").forEach(
    (el, i) =>
      (el.onclick = () => {
        epoch++;
        draw();
        puzzle[1].slice(0, i + 1).forEach(advance);
        result();
        document.querySelectorAll(".line button")[i].classList.add("on");
      }),
  );
  if (playing) {
    const n = $("next");
    n.disabled = true;
    setTimeout(() => (n.disabled = false), 390);
  }
  $("replay").onclick = playing
    ? () => {
        epoch++;
        draw();
        puzzle[1].forEach(advance);
        result();
      }
    : animate;
  $("next").onclick = () => {
    epoch++;
    if (end()) {
      run.done = true;
      finish();
    } else {
      run.at++;
      render();
    }
    save();
  };
}
function finish() {
  pause();
  epoch++;
  $("clock").hidden = true;
  $("send")?.remove();
  phase = "done";
  run.done = true;
  const m = data.mode,
    total = run.hits.length,
    points = score();
  if (m === "blitz") $("count").textContent = "Finished";
  if (!run.recorded) {
    run.newBest = points > 0 && points > (data.high[m] || 0);
    run.recorded = true;
  }
  data.high[m] = Math.max(points, data.high[m] || 0);
  save();
  $("body").innerHTML =
    '<div class="result appear"><div class="label">' +
    (run.newBest ? "Personal best · " + modes[m] : "Round complete") +
    "</div><h1>" +
    points +
    " <em>/ " +
    total +
    "</em></h1><p>" +
    (!total
      ? "Try another sprint."
      : points === total
        ? "Flawless. Every decision was right."
        : points >= total * 0.7
          ? "Sharp eye. Keep that momentum."
          : "Try the missed positions again.") +
    '</p><div class="actions">' +
    btn("share", "Share", "minor") +
    btn(
      "restart",
      (m === "duel" && total === 1) || (m === "review" && !data.miss.length)
        ? "Play classic"
        : "Play again",
    ) +
    "</div>" +
    btn(
      "other",
      data.miss.length
        ? "Review mistakes (" + data.miss.length + ")"
        : "More modes",
      "again",
    ) +
    "</div>";
  const recap = document.createElement("div");
  recap.className = "recap";
  run.hits.forEach((hit, i) => {
    let el = document.createElement("button");
    el.textContent = i + 1;
    el.className = hit ? "" : "miss";
    el.ariaLabel = "Review " + (i + 1) + (hit ? " correct" : " missed");
    el.onclick = () => inspect(run.ids[i]);
    recap.append(el);
  });
  $("body").querySelector("p").after(recap);
  if (total)
    recap.before(
      Object.assign(document.createElement("small"), {
        textContent: "Pick a position to replay",
      }),
    );
  $("other").onclick = () =>
    data.miss.length ? enter("review", true) : menu();
  $("restart").onclick = () =>
    enter(
      (m === "review" && !data.miss.length) || (m === "duel" && total === 1)
        ? "classic"
        : m,
      true,
      m === "daily" && location.hash.startsWith("#daily-") ? run.date : null,
    );
  $("share").onclick = () =>
    share(
      "Take or Trap · " +
        modes[m] +
        " · " +
        run.date +
        "\n" +
        run.hits
          .slice(0, 20)
          .map((x) => (x ? "🟩" : "🟧"))
          .join("") +
        "\n" +
        points +
        "/" +
        total +
        " · " +
        (m === "survival" || m === "blitz" ? "Try a run" : "Play a round"),
      m === "daily"
        ? "daily-" + run.date
        : m === "duel"
          ? (run.ids.length === 1 ? "p-" : "duel-") + run.seed
          : m === "review"
            ? "classic"
            : m,
    );
}
let installEvent;
const install = $("install");
if (
  location.protocol === "https:" &&
  !matchMedia("(display-mode: standalone)").matches
)
  install.hidden = false;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvent = e;
  install.hidden = false;
});
window.addEventListener("appinstalled", () => {
  install.hidden = true;
});
install.onclick = async () => {
  if (installEvent) {
    const ev = installEvent;
    installEvent = null;
    await ev.prompt();
    return;
  }
  show(
    "<h2>Play offline</h2><p>Open this game in your browser. On iPhone or iPad, use Share and choose Add to Home Screen. On Android, open the browser menu and look for Install app or Add to Home screen.</p><p>On desktop, look for an install icon in the address bar. Installation depends on browser support.</p>",
  );
};
const base = "https://dixit18.github.io/take-or-trap/";
async function share(message, link) {
  let text = message + "\n" + base + "#" + link;
  try {
    if (navigator.share) await navigator.share({ text });
    else {
      await navigator.clipboard.writeText(text);
      show('<h2>Link copied</h2><p id="copy"></p>');
      $("copy").textContent = text;
    }
  } catch (e) {
    if (e.name !== "AbortError") {
      show(
        '<h2>Copy to share</h2><p id="copy" style="white-space:pre-wrap"></p>',
      );
      $("copy").textContent = text;
    }
  }
}
function sendPuzzle(id) {
  share("Is this capture worth it? Take or Trap", "p-" + id);
}
function inspect(id) {
  epoch++;
  puzzle = db[id];
  draw();
  phase = "result";
  $("body").innerHTML =
    '<div class="result"><h2>' +
    (puzzle[3] ? "Take it." : "It’s a trap.") +
    "</h2><p>" +
    puzzle[4] +
    '</p><div class="actions">' +
    btn("back", "Results", "minor") +
    btn("watch", "Replay") +
    "</div></div>";
  $("back").onclick = render;
  $("watch").onclick = () => inspect(id);
  const seq = epoch;
  puzzle[1].forEach((m, i) =>
    setTimeout(
      () => {
        if (seq === epoch) advance(m);
      },
      480 + i * 690,
    ),
  );
}
function show(html) {
  pause();
  $("sheet").innerHTML = html;
  $("modal").showModal();
}
function menu() {
  const descriptions = {
    blitz: "45 seconds of decisions · Replays pause the clock",
    duel: "Send a friend the same ten positions",
    classic: "Ten hand-picked opening tactics",
    daily: "A fresh selection every day",
    survival: "Keep going until you miss three",
    review: data.miss.length + " saved for another try",
  };
  show(
    "<h2>Play mode</h2>" +
      Object.keys(modes)
        .map((m) =>
          btn(
            "m" + m,
            modes[m] +
              "<small>" +
              descriptions[m] +
              (data.high[m] !== undefined && m !== "review"
                ? " · Best " + data.high[m]
                : "") +
              "</small>",
            "row",
          ),
        )
        .join(""),
  );
  for (let m in modes) {
    let b = $("m" + m);
    b.disabled = m === "review" && !data.miss.length;
    b.onclick = () => {
      $("modal").close();
      if (m === "duel") seed = Math.floor(Math.random() * 4294967295);
      enter(
        m,
        m === "review" ||
          m === "duel" ||
          (m === "blitz" && data.runs.blitz?.done),
      );
      if (m === "duel")
        share("Play these same ten chess positions with me", "duel-" + seed);
    };
  }
}
$("logo").innerHTML = piece("n");
$("mode").innerHTML = icon("grid") + "Modes" + icon("down");
$("mode").ariaLabel = "Modes";
$("mode").onclick = $("pack").onclick = menu;
$("sound").innerHTML = icon(data.sound ? "sound" : "mute");
$("sound").onclick = () => {
  data.sound = !data.sound;
  save();
  $("sound").innerHTML = icon(data.sound ? "sound" : "mute");
  tone(640);
};
$("close").onclick = () => $("modal").close();
$("help").innerHTML = icon("help");
$("help").onclick = () =>
  show(
    "<h2>How to play</h2><p>You play from the bottom. The arrow shows a possible capture. Decide before you move.</p><p><b>Take</b> if the capture works in your favor. <b>Trap</b> if your opponent can punish it.</p><p>Watch one example line, then replay or move on. Some lines show what happens if a player makes another mistake.</p><p>Each right call scores one point. A miss resets your streak. Progress stays on this device.</p><p>Keyboard · ← Take · → Trap · Enter Next</p>",
  );
document.addEventListener("keydown", (e) => {
  if ($("modal").open || e.repeat) return;
  if (phase === "choose" && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    choose(e.key === "ArrowLeft");
  }
  if (
    phase === "result" &&
    e.key === "Enter" &&
    document.activeElement === document.body
  )
    $("next")?.click();
});
function route() {
  const date = /^#daily-(\d{4}-\d{2}-\d{2})$/.exec(location.hash)?.[1];
  if (
    date &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().startsWith(date)
  ) {
    enter("daily", false, date);
    return;
  }
  const h = location.hash.slice(1).split("-")[0];
  seed = Number(location.hash.split("-")[1]) >>> 0;
  if (h === "p" && db[seed]) {
    // Opening one position should leave the player's challenge intact.
    enter("duel", true, null, true);
  } else
    enter(
      ["classic", "daily", "survival", "blitz", "duel"].includes(h)
        ? h
        : data.mode,
    );
}
window.addEventListener("hashchange", route);
$("modal").onclose = resume;
function theme() {
  document.body.classList.toggle("darkmode", !!data.dark);
  $("theme").setAttribute("aria-pressed", !!data.dark);
}
$("theme").onclick = () => {
  data.dark = !data.dark;
  theme();
  save();
};
$("privacy").onclick = () =>
  show(
    '<h2>Take or Trap</h2><p>Made by dixit18 for Rally Arcade. The classic set features ten opening tactics. Practice positions were checked with Stockfish. Replays show one possible line.</p><p>Scores and preferences live on this device. No accounts, ads or analytics. GitHub Pages serves the website and may process access logs.</p><a href="https://github.com/dixit18/take-or-trap/issues">Report a puzzle issue</a>',
  );
theme();
route();
if (location.protocol !== "file:" && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
