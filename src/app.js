function showTab(nextTab) {
  tab = nextTab;
  for (const t of ["play", "atlas", "mapGame"]) $(t).hidden = t !== tab;
  document.querySelectorAll("[data-tab]").forEach((button) => {
    const active = button.dataset.tab === tab;
    button.classList.toggle("on", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (tab === "atlas") atlas();
  if (tab === "mapGame") openCountryLocator();
}
document
  .querySelectorAll("[data-tab]")
  .forEach((button) => (button.onclick = () => showTab(button.dataset.tab)));
new ResizeObserver(sky).observe($("sky"));
modeUI();
start();
fact();
