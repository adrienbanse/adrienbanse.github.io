/*
 * Home page drawing: noisy Van der Pol trajectories in text characters.
 * "+" marks the cells of a partition of the state space; each visited spot
 * fades with time, like a finite memory of the past.
 */
(() => {
  const canvas = document.getElementById("trajectories");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const RAMP = ".:;i1tfG08@", CW = 6, CH = 9, X = 3.6, Y = 3.4, DT = 0.018, COUNT = 34;
  let cols, rows, heat, visible = true, last = 0, timer;

  const spawn = () => ({
    x: (Math.random() * 2 - 1) * X,
    y: (Math.random() * 2 - 1) * Y,
    life: 150 + Math.random() * 450,
  });
  const points = Array.from({ length: COUNT }, spawn);

  function step() {
    for (let i = 0; i < heat.length; i++) heat[i] *= 0.975;
    points.forEach((p, i) => {
      for (let k = 0; k < 2; k++) {
        const dx = p.y, dy = (1 - p.x * p.x) * p.y - p.x;
        p.x += dx * DT + (Math.random() - 0.5) * 0.02;
        p.y += dy * DT + (Math.random() - 0.5) * 0.02;
        const c = Math.floor(((p.x / X + 1) / 2) * cols), r = Math.floor(((1 - p.y / Y) / 2) * rows);
        if (c >= 0 && c < cols && r >= 0 && r < rows) heat[r * cols + c] = 1;
      }
      if (--p.life < 0) points[i] = spawn();
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = getComputedStyle(canvas).color;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const h = heat[r * cols + c];
        if (h > 0.06) {
          ctx.globalAlpha = 0.25 + 0.75 * h;
          ctx.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(h * RAMP.length))], c * CW, r * CH);
        } else if (c % 9 === 4 && r % 6 === 3) {
          ctx.globalAlpha = 0.28;
          ctx.fillText("+", c * CW, r * CH);
        }
      }
    }
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.font = "bold 9px Menlo, Consolas, monospace";
    ctx.textBaseline = "top";
    cols = Math.floor(w / CW);
    rows = Math.floor(h / CH);
    heat = new Float32Array(cols * rows);
    for (let i = 0; i < 300; i++) step(); // start with a full picture
    draw();
  }

  function frame(t) {
    timer = 0;
    if (!visible || still.matches) return;
    if (t - last > 45) {
      last = t;
      step();
      draw();
    }
    play();
  }
  function play() {
    if (!timer) timer = requestAnimationFrame(frame);
  }

  let width = 0;
  new ResizeObserver(() => {
    if (canvas.clientWidth !== width) {
      width = canvas.clientWidth;
      resize();
    }
  }).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) play();
  }).observe(canvas);
  still.addEventListener("change", play);
  // Redraw in the new colour when the theme is switched
  new MutationObserver(() => heat && draw()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
