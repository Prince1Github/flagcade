function sky() {
  let can = $("sky"),
    w = Math.ceil(can.clientWidth / 2),
    h = Math.ceil(can.clientHeight / 2);
  can.width = w;
  can.height = h;
  const g = can.getContext("2d");
  function rect(x, y, a, b, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), a, b);
  }
  let seed = 150;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < w / 3; i++) {
    let x = rand() * w,
      y = rand() * h;
    rect(x, y, 1, 1, "#696782");
  }
  const star = (x, y, n) => {
    rect(x - n, y, 2 * n + 1, 1, "#ffd772");
    rect(x, y - n, 1, 2 * n + 1, "#ffd772");
    rect(x - 1, y - 1, 3, 3, "#ffdc85");
  };
  const cloud = (x, y, s) => {
    for (let [a, b, c, d] of [
      [0, 5, 25, 4],
      [4, 2, 17, 6],
      [8, 0, 8, 4],
    ])
      rect(x + a * s, y + b * s, c * s, d * s, "#8c90b3");
  };
  let x = w * (w < 290 ? 0.84 : 0.76),
    y = h * 0.55,
    r = Math.floor(h * (w < 290 ? 0.27 : 0.35));
  cloud(w * 0.49, h * 0.73, 0.7);
  cloud(w * 0.91, h * 0.59, 0.85);
  star(w * 0.55, h * 0.29, 3);
  star(w * 0.9, h * 0.23, 4);
  star(w * 0.68, h * 0.81, 2);
  g.strokeStyle = "#9293b1";
  g.setLineDash([2, 3]);
  g.beginPath();
  g.ellipse(x, y, r * 1.75, r * 0.53, -0.34, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  const lands = [
    [
      [-0.88, -0.5],
      [-0.48, -0.81],
      [-0.25, -0.72],
      [-0.23, -0.52],
      [-0.41, -0.48],
      [-0.35, -0.28],
      [-0.57, -0.14],
      [-0.58, 0.04],
      [-0.76, -0.02],
    ],
    [
      [-0.6, 0.05],
      [-0.37, 0.09],
      [-0.19, 0.22],
      [-0.26, 0.42],
      [-0.49, 0.67],
      [-0.55, 0.81],
      [-0.64, 0.57],
      [-0.58, 0.35],
    ],
    [
      [-0.03, -0.42],
      [0.17, -0.64],
      [0.27, -0.52],
      [0.4, -0.69],
      [0.75, -0.5],
      [0.95, -0.2],
      [0.67, -0.08],
      [0.57, 0.08],
      [0.37, -0.02],
      [0.24, 0.15],
      [0.06, -0.06],
    ],
    [
      [0.02, -0.18],
      [0.32, -0.1],
      [0.45, 0.15],
      [0.17, 0.53],
      [0.05, 0.47],
      [-0.08, 0.11],
    ],
    [
      [0.57, 0.41],
      [0.8, 0.35],
      [0.89, 0.55],
      [0.61, 0.63],
    ],
  ];
  function inside(a, b, p) {
    let yes = false;
    for (let j = 0, k = p.length - 1; j < p.length; k = j++) {
      let [u, v] = p[j],
        [s, t] = p[k];
      if (v > b !== t > b && a < ((s - u) * (b - v)) / (t - v) + u) yes = !yes;
    }
    return yes;
  }
  for (let j = -r - 2; j <= r + 2; j += 2)
    for (let i = -r - 2; i <= r + 2; i += 2) {
      let a = i / r,
        b = j / r,
        d = a * a + b * b;
      if (d > 1.07) continue;
      let land = lands.some((p) => inside(a, b, p));
      let shade = a * 0.72 + b * 0.6;
      rect(
        x + i,
        y + j,
        2,
        2,
        d > 0.93
          ? "#17192c"
          : land
            ? shade > 0.39
              ? "#4fa978"
              : "#9bda87"
            : shade > 0.49
              ? "#347eae"
              : shade < -0.43
                ? "#8ddae0"
                : "#59b6d5",
      );
    }
  for (const dx of [-0.22, 0.2]) {
    rect(x + r * dx, y + r * 0.02, 3, 5, "#262b42");
    rect(x + r * dx, y + r * 0.02, 1, 1, "#fff8e0");
  }
  rect(x - r * 0.04, y + r * 0.2, 4, 2, "#26344b");
  rect(x - r * 0.09, y + r * 0.15, 2, 2, "#26344b");
  rect(x + r * 0.07, y + r * 0.15, 2, 2, "#26344b");
  rect(x + r * 0.27, y - r - 9, 2, 14, "#eedbc3");
  rect(x + r * 0.27 + 2, y - r - 9, 12, 6, "#ff6959");
  rect(x + r * 0.27 + 2, y - r - 3, 7, 2, "#d54b4d");
  star(w * 0.96, h * 0.78, 2);
}
