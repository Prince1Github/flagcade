const facts = [byId.np, ...shuffle(countries.filter((c) => c.id !== "np"))];
let f = 0,
  paused = false,
  timer;
function fact(step = 0) {
  f = (f + step + facts.length) % facts.length;
  $("factTitle").textContent = facts[f].name;
  $("fact").textContent = facts[f].fact;
  $("factCount").textContent =
    "Fact " + String(f + 1).padStart(3, "0") + " / " + facts.length;
  clearTimeout(timer);
  if (!paused) timer = setTimeout(() => fact(1), 14000);
}
$("prev").onclick = () => fact(-1);
$("forward").onclick = () => fact(1);
$("pause").onclick = () => {
  paused = !paused;
  $("pause").textContent = paused ? "▶" : "Ⅱ";
  $("pause").setAttribute(
    "aria-label",
    paused ? "Resume trivia" : "Pause trivia",
  );
  fact();
};
