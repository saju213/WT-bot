// canvas er upor horror style effect (dark kinara + lal border)
export function horrorCanvas(canvas) {
  const ctx = canvas.getContext("2d");
  const { width: w, height: h } = canvas;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const shade = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(30,0,0,0.6)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);

  const line = Math.max(3, Math.round(Math.min(w, h) * 0.008));
  ctx.strokeStyle = "#b00020";
  ctx.lineWidth = line;
  ctx.strokeRect(line / 2, line / 2, w - line, h - line);
  ctx.restore();

  return canvas;
}
