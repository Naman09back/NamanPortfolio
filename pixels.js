const sky = document.querySelector("#sky");
const c = sky.getContext("2d");
function city() {
  let seed = 42;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const w = (sky.width = sky.clientWidth),
    h = (sky.height = sky.clientHeight);
  function rect(x, y, width, height, color) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), width, height);
  }
  for (let j = 0; j < (w * h) / 3500; j++) {
    let x = rand() * w,
      y = rand() * h;
    const s = rand() > 0.84 ? 2 : 1;
    rect(x, y, s, s, "rgba(200,175,255," + (rand() * 0.6 + 0.15) + ")");
  }
  for (let [x, y, s] of [
    [0.037, 0.29, 2],
    [0.44, 0.19, 2],
    [0.58, 0.32, 3],
    [0.88, 0.21, 2],
    [0.935, 0.56, 3],
    [0.55, 0.72, 2],
    [0.32, 0.8, 2],
    [0.96, 0.76, 2],
    [0.62, 0.49, 1],
  ]) {
    if (w < 760 && y < 0.5) continue;
    x *= w;
    y *= h;
    let color = s === 3 ? "#c6aaff" : "#9575da";
    rect(x - s * 2, y, s * 5, s, color);
    rect(x, y - s * 3, s, s * 7, color);
    rect(x - s, y - s, s * 3, s * 3, color);
  }
  const scale = Math.min(1.3, w / 1100 + 0.1, h / 800);
  for (let l = 0; l < 3; l++) {
    let x = 0;
    while (x < w) {
      let width = 12 + Math.floor(rand() * 12) * 3;
      let height =
        (20 + rand() * 75 + Math.abs(x / w - 0.5) ** 3 * 570) *
        (1 - l * 0.27) *
        scale;
      let color = ["#261d46", "#19152f", "#0a0912"][l];
      let y = h - Math.floor(height);
      rect(x, y, width, h, color);
      if (rand() < 0.45) {
        rect(x + 4, y - 7, width - 9, 8, color);
        rect(x + 8, y - 18, 2, 16, color);
        if (rand() < 0.4) rect(x + 8, y - 20, 2, 3, "#ce86da");
      }
      for (let j = x + 4; j < x + width - 4; j += 6)
        for (let k = y + 6; k < h; k += 8)
          if (rand() < 0.28)
            rect(
              j,
              k,
              3,
              4,
              rand() < 0.06
                ? "#bb92e599"
                : ["#513a79", "#483467", "#241b40"][l],
            );
      x += width + Math.floor(rand() * 4);
    }
  }
}
new ResizeObserver(city).observe(sky);
const dialog = document.querySelector("dialog"),
  game = document.querySelector("#game"),
  ctx = game.getContext("2d"),
  start = document.querySelector("#start");
let x, score, bugs, shots, last, fire, spawn, running, frame;
const keys = new Set();
function sprite(shape, x, y, color) {
  ctx.fillStyle = color;
  shape.forEach((row, j) =>
    [...row].forEach((b, i) => {
      if (b === "1")
        ctx.fillRect(Math.round(x) + 3 * i - 12, Math.round(y) + j * 3, 3, 3);
    }),
  );
}
function draw() {
  ctx.fillStyle = "#0a0912";
  ctx.fillRect(0, 0, 360, 340);
  ctx.fillStyle = "#796799";
  for (let i = 1; i < 97; i++)
    ctx.fillRect((i * 109) % 360, (i * i) % 340, 2, 2);
  ctx.fillStyle = "#fff";
  ctx.font = "15px monospace";
  ctx.fillText("SCORE " + score, 12, 23);
  for (let b of bugs)
    sprite(
      ["01000010", "00111100", "11111111", "11011011", "01111110", "01000010"],
      b.x,
      b.y,
      "#bf95ff",
    );
  sprite(
    ["00011000", "00111100", "10111101", "11111111", "11000011"],
    x,
    309,
    "#7af5c1",
  );
  for (let s of shots) ctx.fillRect(s.x - 2, s.y, 4, 9);
  if (!running) {
    ctx.fillStyle = "#0a0912cc";
    ctx.fillRect(0, 121, 360, 94);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.fillText(last ? "Game over • " + score : "Stop the bugs!", 180, 177);
    ctx.textAlign = "left";
  }
}
function reset() {
  x = 180;
  score = 0;
  last = fire = spawn = 0;
  bugs = [{ x: 180, y: 55 }];
  shots = [];
  keys.clear();
}
function loop(now) {
  if (!running) return;
  let dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
  last = now;
  x = Math.min(
    348,
    Math.max(
      12,
      x + dt * 280 * (keys.has("ArrowRight") - keys.has("ArrowLeft")),
    ),
  );
  if ((fire -= dt) <= 0) {
    shots.push({ x, y: 300 });
    fire = 0.19;
  }
  if ((spawn -= dt) <= 0) {
    bugs.push({ x: 14 + Math.random() * 332, y: -20 });
    spawn = Math.max(0.39, 1.3 - score * 0.028);
  }
  for (let s of shots) s.y -= dt * 390;
  bugs = bugs.filter((b) => {
    b.y += dt * (54 + score * 2);
    let hit = shots.find(
      (s) => Math.abs(s.x - b.x) < 14 && s.y < b.y + 18 && s.y + 9 > b.y,
    );
    if (hit) {
      hit.y = -100;
      score++;
      return false;
    }
    if (b.y > 293) {
      running = false;
      start.textContent = "Play again";
    }
    return true;
  });
  shots = shots.filter((s) => s.y > 0);
  draw();
  if (running) frame = requestAnimationFrame(loop);
}
document.querySelector("#arcade").onclick = () => {
  reset();
  running = false;
  start.textContent = "Start game";
  draw();
  dialog.showModal();
  start.focus();
};
document.querySelector("#close").onclick = () => dialog.close();
dialog.onclose = () => {
  running = false;
  cancelAnimationFrame(frame);
};
start.onclick = () => {
  reset();
  running = true;
  start.textContent = "Restart";
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(loop);
};
addEventListener("keydown", (e) => {
  if (dialog.open && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
    e.preventDefault();
    keys.add(e.key);
  }
});
addEventListener("keyup", (e) => keys.delete(e.key));
addEventListener("blur", () => keys.clear());
game.onpointerdown = (e) => {
  game.setPointerCapture(e.pointerId);
  move(e);
};
game.onpointermove = move;
function move(e) {
  if (running) {
    let r = game.getBoundingClientRect();
    x = Math.min(348, Math.max(12, ((e.clientX - r.left) * 360) / r.width));
  }
}
