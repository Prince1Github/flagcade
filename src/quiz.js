const savedBag = read("bag", null);
let firstVisit = savedBag === null && !read("stats", null)?.total;
let bag = Array.isArray(savedBag)
    ? [
        ...new Set(
          savedBag.filter(
            (id) => typeof id === "string" && Object.hasOwn(byId, id),
          ),
        ),
      ]
    : [],
  mode = read("mode", "mixed"),
  round,
  tab = "play";
const modes = [
  ["mixed", "⤨", "Mixed bag", "#dac8fa"],
  ["name", "☷", "Name the country", "#bce8f3"],
  ["type", "Aa", "Type it in", "#ffcbb5"],
  ["flag", "⚑", "Pick the flag", "#c4e9c5"],
];
if (!modes.some((m) => m[0] === mode)) mode = "mixed";
function start(deck) {
  round = {
    deck: deck || [],
    index: 0,
    points: 0,
    history: [],
    review: !!deck,
  };
  question();
}
function question() {
  let i = round.index;
  if (!round.deck[i]) {
    if (!bag.length) {
      bag = shuffle(countries.map((c) => c.id));
      if (firstVisit && i === 0) {
        bag = bag.filter((x) => x !== "br");
        bag.push("br");
        firstVisit = false;
      }
    }
    let pos = bag.findLastIndex((id) => !round.deck.includes(id));
    if (pos < 0) pos = bag.length - 1;
    round.deck.push(bag.splice(pos, 1)[0]);
    save("bag", bag);
  }
  let c = byId[round.deck[i]];
  round.kind = mode === "mixed" ? ["name", "flag", "type"][i % 3] : mode;
  round.choices = shuffle([
    c,
    ...shuffle(countries.filter((x) => x !== c)).slice(0, 3),
  ]);
  round.answered = false;
  renderQuiz();
}
function renderQuiz() {
  const c = byId[round.deck[round.index]],
    k = round.kind,
    n = round.review ? round.deck.length : 10;
  $("quiz").innerHTML =
    '<div class="spread"><span class="tag eyebrow">' +
    (round.review ? "Review round" : "⚑ &nbsp; Practice round") +
    '</span><span class="score">★ &nbsp;' +
    round.points +
    " / " +
    n +
    '</span></div><div class="spread" style="margin-top:14px"><span class="mono">Question ' +
    String(round.index + 1).padStart(2, "0") +
    " / " +
    String(n).padStart(2, "0") +
    '</span><span class="mono">' +
    modes.find((m) => m[0] === k)[2] +
    '</span></div><div class="bar">' +
    Array.from(
      { length: n },
      (_, j) =>
        '<i class="' +
        (j < round.index ? "done" : j === round.index ? "here" : "") +
        '"></i>',
    ).join("") +
    '</div><div class="stage">' +
    (k === "flag"
      ? "<h2>" + c.name + "</h2>"
      : art(c, "Mystery country flag", "bigflag")) +
    "</div><h2>" +
    (k === "flag"
      ? "Which flag belongs to this country?"
      : k === "type"
        ? "Can you name this country?"
        : "Which country flies this flag?") +
    "</h2>" +
    (k === "type"
      ? '<form id="typeForm" class="row"><input required autocomplete="off" class="field" id="typed" aria-label="Country name" placeholder="Type a country name…"><button class="action">Check</button></form><p class="hint">A unique part of the name works too (3+ letters).</p>'
      : '<div class="answers">' +
        round.choices
          .map(
            (v, j) =>
              '<button class="answer" data-choice="' +
              v.id +
              '"><span class="key">' +
              String.fromCharCode(65 + j) +
              "</span>" +
              (k === "flag"
                ? art(v, "Flag option " + String.fromCharCode(65 + j))
                : v.name) +
              "</button>",
          )
          .join("") +
        "</div>") +
    '<div class="feedback" id="feedback" role="status"></div>';
  document
    .querySelectorAll("[data-choice]")
    .forEach((el) => (el.onclick = () => answer(el.dataset.choice)));
  if (k === "type") {
    $("typeForm").onsubmit = (e) => {
      e.preventDefault();
      const q = norm($("typed").value);
      if (!q) return;
      let matches = countries.filter((x) => x.keys.includes(q));
      if (!matches.length && q.length >= 3)
        matches = countries.filter((x) => x.keys.some((s) => s.includes(q)));
      if (matches.length > 1) {
        $("feedback").textContent =
          "That matches several countries. Add a few more letters.";
        return;
      }
      answer(matches[0]?.id || "");
    };
    if (tab === "play") $("typed").focus({ preventScroll: true });
  }
}
function answer(id) {
  if (round.answered) return;
  round.answered = true;
  let c = byId[round.deck[round.index]],
    ok = id === c.id;
  round.history.push({ id: c.id, ok });
  round.points += Number(ok);
  beep(ok);
  document.querySelectorAll("[data-choice]").forEach((b) => {
    b.disabled = true;
    if (b.dataset.choice === c.id) b.classList.add("good");
    else if (b.dataset.choice === id) b.classList.add("bad");
  });
  if ($("typed")) {
    $("typed").disabled = true;
    $("typeForm").querySelector("button").disabled = true;
  }
  let last = round.index + 1 === (round.review ? round.deck.length : 10);
  $("feedback").innerHTML =
    "<strong>" +
    (ok ? "✓ Correct! " : "✦ The answer is ") +
    c.name +
    '.</strong><button class="action" id="next">' +
    (last ? "See results" : "Next flag") +
    " →</button>";
  $("next").onclick = () => {
    if (last) finish();
    else {
      round.index++;
      question();
    }
  };
  $("next").focus({ preventScroll: true });
  document.querySelector(".score").textContent =
    "★  " + round.points + " / " + (round.review ? round.deck.length : 10);
}
function finish() {
  let missed = round.history.filter((v) => !v.ok).map((v) => v.id);
  $("quiz").innerHTML =
    '<span class="tag eyebrow">Round complete</span><h2>' +
    round.points +
    " / " +
    round.history.length +
    " correct!</h2><p>" +
    (missed.length
      ? "Flags to revisit: " +
        missed.map((id) => byId[id].name).join(", ") +
        "."
      : "A perfect round. You knew every flag!") +
    '</p><div class="row"><button class="action" id="again">New round →</button>' +
    (missed.length
      ? '<button class="small" id="retry">Practice misses</button>'
      : "") +
    "</div>";
  $("again").onclick = () => start();
  if ($("retry")) $("retry").onclick = () => start(missed);
}
function modeUI() {
  $("modeList").innerHTML = modes
    .map(
      ([id, icon, label, color]) =>
        '<button class="mode ' +
        (id === mode ? "active" : "") +
        '" aria-pressed="' +
        (id === mode) +
        '" data-mode="' +
        id +
        '"><span class="token" style="--t:' +
        color +
        '">' +
        icon +
        "</span>" +
        label +
        (id === mode ? '<span class="check">✓</span>' : "") +
        "</button>",
    )
    .join("");
  document.querySelectorAll("[data-mode]").forEach(
    (b) =>
      (b.onclick = () => {
        mode = b.dataset.mode;
        save("mode", mode);
        modeUI();
        if (!round.answered) {
          round.kind =
            mode === "mixed" ? ["name", "flag", "type"][round.index % 3] : mode;
          renderQuiz();
        }
      }),
  );
}
document.addEventListener("keydown", (e) => {
  if (
    tab !== "play" ||
    e.repeat ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.matches("input,select") ||
    round.answered
  )
    return;
  let i = "abcd".indexOf(e.key.toLowerCase());
  if (i < 0) i = "1234".indexOf(e.key);
  if (i >= 0 && round.kind !== "type")
    document.querySelectorAll("[data-choice]")[i]?.click();
});
