/*
 * Draws the profile picture in text characters coloured from the photo.
 * portrait_ascii.png holds one pixel per character: colour (and which cells
 * to draw) in the top half, brightness in the bottom half.
 * The photo is shown by default; hover, tap or Enter shows the characters.
 */
(() => {
  const button = document.getElementById("portrait");
  if (!button) return;
  const canvas = button.querySelector("canvas"), ctx = canvas.getContext("2d");
  const RAMP = ".:;i1tfLCG08@", CW = 6, CH = 10; // drawn large, scaled down by CSS
  const grid = new Image();
  let data, cols, rows;

  function draw() {
    const dark = document.documentElement.dataset.theme === "dark";
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "bold " + CH + "px Menlo, Consolas, monospace";
    ctx.textBaseline = "top";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4;
        if (!data[i + 3]) continue;
        const light = data[i + rows * cols * 4] / 255;
        const ink = dark ? 0.3 + 0.7 * light : 0.42 + 0.58 * (1 - light);
        const px = [data[i], data[i + 1], data[i + 2]];
        const mean = (px[0] + px[1] + px[2]) / 3;
        const rich = px.map((v) => Math.max(0, mean + (v - mean) * (dark ? 1.15 : 1.35)));
        // Brighten on dark, deepen on light, without shifting the hue
        const gain = dark ? Math.min(1.35, 250 / Math.max(...rich)) : 0.62;
        const rgb = rich.map((v) => Math.round(v * gain));
        ctx.fillStyle = `rgb(${rgb})`;
        ctx.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(ink * RAMP.length))], c * CW, r * CH);
      }
    }
  }

  grid.onload = () => {
    cols = grid.naturalWidth;
    rows = grid.naturalHeight / 2;
    const tmp = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    tmp.canvas.width = cols;
    tmp.canvas.height = rows * 2;
    tmp.drawImage(grid, 0, 0);
    data = tmp.getImageData(0, 0, cols, rows * 2).data;
    canvas.width = cols * CW;
    canvas.height = rows * CH;
    draw();
    button.classList.add("ready");
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  };
  grid.src = "/assets/img/portrait_ascii.png";

  button.addEventListener("click", () => {
    button.setAttribute("aria-pressed", String(button.classList.toggle("ascii")));
  });
})();
