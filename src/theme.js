const deviceTheme = window.matchMedia("(prefers-color-scheme: dark)");
let savedTheme;
try {
  savedTheme = localStorage.getItem("flagcade.theme");
} catch {}
function applyTheme() {
  const dark =
    savedTheme === "dark" || (savedTheme !== "light" && deviceTheme.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]').content = dark
    ? "#141620"
    : "#fcf8ee";
  const toggle = document.getElementById("theme");
  if (toggle) {
    toggle.setAttribute("aria-pressed", String(dark));
    toggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }
}
applyTheme();
deviceTheme.addEventListener("change", applyTheme);
