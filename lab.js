const $ = (s) => document.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
let timer;
function clearRun() {
  clearInterval(timer);
  $("#log").textContent = "Ready for simulation";
  $("#result").textContent = "";
}
$("#policy").onchange = $("#status").onchange = clearRun;
$("#run").onclick = () => {
  clearRun();
  const verified = +$("#status").value,
    safe = $("#policy").value === "safe";
  let credits = 0;
  const trace = [
    "Opening balance · UGX 150,000",
    verified ? "Provider verified TX01" : "Provider unreachable",
  ];
  for (let n = 1; n <= 2; n++) {
    let action = "Credited UGX 50,000";
    if (safe && !verified) action = "Held for verification";
    else if (safe && credits) action = "Duplicate ignored";
    else credits++;
    trace.push("TX01 / " + n + " → " + action);
  }
  $("#log").textContent = "";
  function step() {
    $("#log").textContent += trace.shift() + "\n";
    if (!trace.length) {
      clearInterval(timer);
      const out = $("#result");
      out.style.color = credits === verified ? "#76f6d9" : "#ffa7b8";
      out.textContent =
        (credits === verified ? "Pass" : "Fail") +
        " · Balance UGX " +
        (150000 - credits * 50000).toLocaleString("en-US") +
        " · Expected UGX " +
        (150000 - verified * 50000).toLocaleString("en-US");
    }
  }
  timer = setInterval(step, reduced ? 1 : 300);
  step();
};
function simulate() {
  const mode = $("#mode").value,
    speed = +$("#net").value,
    ram = +$("#ram").value;
  $("#speed").textContent = speed ? speed + " Mbps" : "Offline";
  $("#memory").textContent = ram + " MB";
  const local = mode !== "Cloud" && ram >= 512,
    remote = !local && mode !== "Edge" && speed > 0;
  $("#route span").classList.toggle("active", local);
  $("#route hr").classList.toggle("active", remote);
  $("#route span:last-child").classList.toggle("active", remote);
  $("#estimate").textContent = local
    ? "On device · 1.2 s"
    : remote
      ? "Cloud · " + (0.4 + 8 / speed).toFixed(1) + " s"
      : mode === "Edge"
        ? "Blocked · needs 512 MB free"
        : "Queued · waiting for network";
}
$("#net").oninput = $("#ram").oninput = $("#mode").onchange = simulate;
simulate();

const canvas = $("canvas"),
  ctx = canvas.getContext("2d"),
  pin = $("#pin");
const rad = Math.PI / 180,
  points = [],
  mask = new Image();
let lon = 20,
  lat = 7,
  zoom = 1,
  paused = reduced,
  drag,
  last = 0;
function project(x, y, r = 1) {
  const a = (x - lon) * rad,
    b = y * rad,
    c = lat * rad;
  const z = Math.cos(a) * Math.cos(b),
    k = 510 * zoom * r;
  return [
    650 + k * Math.sin(a) * Math.cos(b),
    650 - k * (Math.sin(b) * Math.cos(c) - z * Math.sin(c)),
    z * Math.cos(c) + Math.sin(b) * Math.sin(c),
  ];
}
function dot(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
}
function draw(time = 0) {
  const R = 510 * zoom;
  ctx.clearRect(0, 0, 1300, 1300);
  const g = ctx.createRadialGradient(650, 650, 0, 650, 650, R * 1.25);
  for (const [i, c] of [
    [0, "#151434"],
    [0.81, "#211957"],
    [0.96, "#49369a"],
    [1, "#aa9cff"],
    [1.01, "#694aff52"],
    [1.25, "#614aff00"],
  ])
    g.addColorStop(i / 1.25, c);
  dot(650, 650, R * 1.25, g);
  for (const [x, y, land] of points) {
    const [a, b, z] = project(x, y);
    if (z > 0)
      dot(
        a,
        b,
        (land ? 3.25 : 1.45) * zoom,
        land ? (z > 0.65 ? "#c2b3ff" : "#9784fa") : "#6658aa",
      );
  }
  const origin = project(32.58, 0.35);
  for (const [x, y] of [
    [-1, 6],
    [3, 49],
    [73, 19],
    [28, -26],
    [39, 10],
    [55, 25],
    [-46, -23],
  ]) {
    const end = project(x, y);
    if (end[2] < 0 || origin[2] < 0) continue;
    const [a, b] = origin,
      [u, v] = end,
      m = (a + u) / 2,
      n = Math.min(b, v) - Math.hypot(a - u, b - v) * 0.26;
    ctx.beginPath();
    ctx.moveTo(a, b);
    ctx.quadraticCurveTo(m, n, u, v);
    ctx.strokeStyle = "#b5aaffac";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    dot(u, v, 12, "#ae9fff55");
    dot(u, v, 5, "white");
    const t = (time / 3400 + Math.abs(x) / 80) % 1,
      f = 1 - t;
    dot(
      f * f * a + 2 * f * t * m + t * t * u,
      f * f * b + 2 * f * t * n + t * t * v,
      4,
      "#92fff6",
    );
  }
  const [a, b, z] = origin;
  if (z > 0) {
    dot(a, b, 30, "#60ffdf44");
    dot(a, b, 14, "#7affe3");
    dot(a, b, 6, "white");
  }
  pin.hidden = z <= 0;
  pin.style.left =
    Math.min(a / 13, 100 - (125 / canvas.clientWidth) * 100) + "%";
  pin.style.top = b / 13 + "%";
}
function frame(t) {
  if (
    !paused &&
    !drag &&
    t - last > 48 &&
    canvas.getBoundingClientRect().bottom > 0
  ) {
    last = t;
    draw(t);
  }
  requestAnimationFrame(frame);
}
mask.onload = () => {
  const tmp = document.createElement("canvas");
  tmp.width = 1440;
  tmp.height = 720;
  const c = tmp.getContext("2d");
  c.drawImage(mask, 0, 0);
  const data = c.getImageData(0, 0, 1440, 720).data;
  for (let y = -89; y < 90; y += 1.15)
    for (let x = -180; x < 180; x += 1.15 / Math.cos(y * rad))
      points.push([
        x,
        y,
        data[4 * (Math.floor((90 - y) * 4) * 1440 + Math.floor((x + 180) * 4))],
      ]);
  draw();
  requestAnimationFrame(frame);
};
mask.src = "land.png";
function refresh() {
  $("#info").hidden = true;
  pin.setAttribute("aria-expanded", "false");
  lat = Math.min(85, Math.max(-85, lat));
  zoom = Math.min(1.18, Math.max(0.65, zoom));
  draw(last);
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = [e.clientX, e.clientY, lon, lat];
};
canvas.onpointermove = (e) => {
  if (drag) {
    lon = drag[2] + (drag[0] - e.clientX) * 0.35;
    lat = drag[3] + (e.clientY - drag[1]) * 0.35;
    refresh();
  }
};
canvas.onlostpointercapture = () => (drag = null);
canvas.onkeydown = (e) => {
  if (!e.key.startsWith("Arrow")) return;
  e.preventDefault();
  lon += e.key === "ArrowLeft" ? -10 : e.key === "ArrowRight" ? 10 : 0;
  lat += e.key === "ArrowUp" ? 10 : e.key === "ArrowDown" ? -10 : 0;
  refresh();
};
$("#reset").onclick = () => {
  lon = 32.58;
  lat = 0.35;
  zoom = 1;
  refresh();
};
$("#plus").onclick = () => {
  zoom += 0.1;
  refresh();
};
$("#minus").onclick = () => {
  zoom -= 0.1;
  refresh();
};
pin.onclick = () => {
  const panel = $("#info");
  panel.hidden = !panel.hidden;
  pin.setAttribute("aria-expanded", String(!panel.hidden));
};
function motion() {
  $("#pause").textContent = paused ? "Play" : "Pause";
}
$("#pause").onclick = () => {
  paused = !paused;
  motion();
};
motion();
