const openCountryLocator = (() => {
  const svg = $("worldMap");
  const surface = d3.select(svg);
  const land = d3.select("#mapLand");
  const bounds = new Map();
  const names = new Map();
  let deck = [],
    target,
    tries = 0,
    summary = false,
    found = 0,
    completed = false,
    built = false;
  const world = [
    [0, 0],
    [360, 180],
  ];
  const zoom = d3
    .zoom()
    .extent(world)
    .translateExtent(world)
    .scaleExtent([1, 8192])
    .clickDistance(5)
    .on("zoom", (event) => {
      land.attr("transform", event.transform);
      $("zoomOut").disabled = event.transform.k <= 1;
      $("zoomIn").disabled = event.transform.k >= 8192;
    });
  function animate() {
    surface.interrupt();
    return matchMedia("(prefers-reduced-motion: reduce)").matches
      ? surface
      : surface.transition().duration(210);
  }
  function build() {
    for (const [code, name, box, geometry] of worldFeatures) {
      const id = code === "-99" ? name : code;
      land.append("path").attr("data-country", id).attr("d", geometry);
      names.set(id, byId[id]?.name || name);
      bounds.set(id, box);
    }
    surface.call(zoom).on("dblclick.zoom", null);
    built = true;
  }
  function updateCounter() {
    $("mapProgress").textContent =
      `Round ${5 - deck.length}/5 · Tries ${tries}/3 · Score ${found}/5`;
  }
  function startMatch() {
    deck = shuffle(countries.map((country) => country.id)).slice(-5);
    found = 0;
    summary = false;
    for (const id of ["mapBoard", "mapHint", "mapKeys"]) $(id).hidden = false;
    next();
  }
  function next() {
    tries = 0;
    target = deck.pop();
    completed = false;
    land
      .selectAll(".found,.miss")
      .classed("found", false)
      .classed("miss", false);
    $("mapTitle").textContent = "Find " + names.get(target);
    $("mapStatus").textContent = "";
    updateCounter();
    $("mapNext").hidden = true;
    $("mapReveal").hidden = false;
    surface.interrupt().call(zoom.transform, d3.zoomIdentity);
  }
  function finish(reveal) {
    completed = true;
    land.selectAll("path").classed("found", function () {
      return this.dataset.country === target;
    });
    if (reveal) {
      const [x0, y0, x1, y1] = bounds.get(target);
      const k = Math.min(
        d3.zoomTransform(svg).k,
        Math.max(
          1,
          Math.min(
            250 / Math.max(0.001, x1 - x0),
            125 / Math.max(0.001, y1 - y0),
          ),
        ),
      );
      const transform = d3.zoomIdentity
        .translate(180, 90)
        .scale(k)
        .translate(-(x0 + x1) / 2, -(y0 + y1) / 2);
      animate().call(zoom.transform, zoom.constrain()(transform, world, world));
      $("mapStatus").textContent = "Highlighted: " + names.get(target) + ".";
    } else {
      found++;
      updateCounter();
      $("mapStatus").textContent = "✓ You found " + names.get(target) + "!";
      mapChime(true);
    }
    $("mapReveal").hidden = true;
    $("mapNext").textContent = deck.length
      ? "Next country →"
      : "Match results →";
    $("mapNext").hidden = false;
  }
  function pick(path) {
    if (completed || !path?.matches("#mapLand path")) return;
    tries++;
    updateCounter();
    if (path.dataset.country === target) return finish(false);
    land.selectAll(".miss").classed("miss", false);
    path.classList.add("miss");
    $("mapStatus").textContent =
      "That’s " + names.get(path.dataset.country) + ". Keep exploring.";
    mapChime(false);
    if (tries === 3) finish(true);
  }
  // Only a stationary single pointer selects land. Pinching or dragging explores it.
  const pointers = new Set();
  let tap;
  svg.addEventListener("pointerdown", (e) => {
    pointers.add(e.pointerId);
    tap = pointers.size === 1 && e.button === 0 ? [e.clientX, e.clientY] : null;
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    if (tap && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) > 5)
      tap = null;
  });
  svg.addEventListener("pointerup", (e) => {
    if (
      tap &&
      pointers.size === 1 &&
      Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) <= 5
    )
      pick(document.elementFromPoint(e.clientX, e.clientY));
    pointers.delete(e.pointerId);
    tap = null;
  });
  svg.addEventListener("pointercancel", (e) => {
    pointers.delete(e.pointerId);
    tap = null;
  });
  $("zoomIn").onclick = () => animate().call(zoom.scaleBy, 2);
  $("zoomOut").onclick = () => animate().call(zoom.scaleBy, 0.5);
  $("resetMap").onclick = () => animate().call(zoom.transform, d3.zoomIdentity);
  svg.addEventListener("keydown", (e) => {
    const rect = svg.getBoundingClientRect();
    const delta = 36 / d3.zoomTransform(svg).k;
    const arrows = {
      ArrowLeft: [delta, 0],
      ArrowRight: [-delta, 0],
      ArrowUp: [0, delta],
      ArrowDown: [0, -delta],
    };
    if (arrows[e.key])
      surface.interrupt().call(zoom.translateBy, ...arrows[e.key]);
    else if (e.key === "+" || e.key === "=") $("zoomIn").click();
    else if (e.key === "-") $("zoomOut").click();
    else if (e.key === "Enter" || e.key === " ")
      pick(
        document.elementFromPoint(
          rect.x + rect.width / 2,
          rect.y + rect.height / 2,
        ),
      );
    else return;
    e.preventDefault();
  });
  $("mapReveal").onclick = () => finish(true);
  $("mapNext").onclick = () => {
    if (summary) startMatch();
    else if (deck.length) next();
    else {
      summary = true;
      for (const id of ["mapBoard", "mapHint", "mapKeys"]) $(id).hidden = true;
      $("mapTitle").textContent = `You found ${found} of 5 countries!`;
      $("mapProgress").textContent = "Match complete";
      $("mapStatus").textContent = "";
      $("mapNext").textContent = "New match →";
      return;
    }
    svg.focus({ preventScroll: true });
  };
  $("openMap").onclick = () => showTab("mapGame");
  $("backArcade").onclick = () => {
    showTab("play");
    $("openMap").focus();
  };
  return function open() {
    if (!built) {
      build();
      startMatch();
    }
    $("mapTitle").focus();
  };
})();
