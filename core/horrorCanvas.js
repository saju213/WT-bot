// AUTHOR: 𝐒𝐈𝐘𝐀𝐌-𝐇𝐀𝐒𝐀𝐍

export function horrorCanvas(canvas) {
  if (!canvas || typeof canvas.toBuffer !== "function") {
    throw new TypeError(
      "horrorCanvas: valid canvas instance required"
    );
  }

  return canvas;
}
