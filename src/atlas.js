$("region").innerHTML = [
  "All regions",
  ...new Set(countries.map((c) => c.region)),
]
  .map((r) => "<option>" + r + "</option>")
  .join("");
function atlas() {
  const query = norm($("search").value),
    list = countries
      .filter(
        (c) =>
          ($("region").selectedIndex === 0 || c.region === $("region").value) &&
          c.keys.some((s) => s.includes(query)),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  $("count").textContent = list.length + " flags";
  $("grid").innerHTML =
    list
      .map(
        (c) =>
          '<button class="entry" data-detail="' +
          c.id +
          '">' +
          art(c, "") +
          c.name +
          "</button>",
      )
      .join("") || "<p>No matching countries.</p>";
}
$("search").oninput = atlas;
$("region").onchange = atlas;
$("grid").onclick = (e) => {
  let b = e.target.closest("[data-detail]");
  if (!b) return;
  let c = byId[b.dataset.detail];
  $("detailbody").innerHTML =
    art(c, "Flag of " + c.name) +
    '<p class="eyebrow">' +
    c.region +
    "</p><h2>" +
    c.name +
    "</h2><p>" +
    c.fact +
    "</p>";
  $("detail").showModal();
};
