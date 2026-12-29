const $ = (id) => document.getElementById(id);
const names = new Intl.DisplayNames(["en"], { type: "region" });
const overrides = {
  cg: "Republic of the Congo",
  cd: "Democratic Republic of the Congo",
  va: "Vatican City",
  ps: "Palestine",
  tr: "Türkiye",
  xk: "Kosovo",
  ci: "Côte d’Ivoire",
};
const aliases = {
  us: ["USA", "United States of America", "America"],
  gb: ["UK", "Great Britain", "Britain"],
  ae: ["UAE"],
  cd: ["DRC", "DR Congo", "Congo Kinshasa"],
  cg: ["Congo Brazzaville"],
  ci: ["Ivory Coast"],
  cz: ["Czech Republic"],
  tr: ["Turkey"],
  sz: ["Swaziland"],
  mm: ["Burma"],
  tl: ["East Timor"],
  kr: ["Republic of Korea"],
  kp: ["DPRK"],
  va: ["Holy See"],
  cv: ["Cape Verde"],
  fm: ["Micronesia", "Federated States of Micronesia"],
  st: ["Sao Tome and Principe"],
};
const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
for (const c of countries) {
  c.name = overrides[c.id] || names.of(c.id.toUpperCase());
  c.keys = [c.name, ...(aliases[c.id] || [])].map(norm);
}
const byId = Object.fromEntries(countries.map((c) => [c.id, c]));
function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("flagcade." + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, v) {
  try {
    localStorage.setItem("flagcade." + key, JSON.stringify(v));
  } catch {}
}
function art(c, alt, cls = "") {
  return '<img class="' + cls + '" src="' + c.img + '" alt="' + alt + '">';
}
