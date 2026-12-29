applyTheme();
document.getElementById("theme").onclick = () => {
  savedTheme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("flagcade.theme", savedTheme);
  } catch {}
  applyTheme();
};
let soundOn = read("sound", false);
function beep(ok) {
  if (!soundOn) return;
  try {
    const ctx = beep.ctx || (beep.ctx = new AudioContext());
    ctx.resume();
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(ok ? 520 : 200, ctx.currentTime);
    osc.frequency.setValueAtTime(ok ? 780 : 150, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.21);
  } catch {}
}
function soundUI() {
  const label = soundOn ? "Mute sound" : "Enable sound";
  $("sound").title = label;
  $("sound").setAttribute("aria-label", label);
  $("sound").setAttribute("aria-pressed", soundOn);
  $("sound").style.background = soundOn ? "#ffdb78" : "transparent";
}
$("sound").onclick = () => {
  soundOn = !soundOn;
  save("sound", soundOn);
  soundUI();
  beep(true);
};
soundUI();

function mapChime(correct) {
  if (!soundOn) return;
  try {
    const ctx = beep.ctx || (beep.ctx = new AudioContext());
    ctx.resume();
    const notes = correct ? [523.25, 659.25, 783.99] : [349.23, 293.66];
    notes.forEach((frequency, index) => {
      const start = ctx.currentTime + index * 0.078;
      const tone = ctx.createOscillator(),
        envelope = ctx.createGain();
      tone.frequency.value = frequency;
      envelope.gain.setValueAtTime(0.0001, start);
      envelope.gain.exponentialRampToValueAtTime(0.035, start + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
      tone.connect(envelope).connect(ctx.destination);
      tone.start(start);
      tone.stop(start + 0.2);
    });
  } catch {}
}
