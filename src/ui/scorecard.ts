/** A local keepsake. Only the public result and the original scenery are drawn. */
export async function saveScorecard({
  art,
  quest,
  result,
  mode,
  metrics,
  filename,
}: {
  art: string;
  quest: string;
  result: string;
  mode: string;
  metrics: [string, number][];
  filename: string;
}) {
  const painting = new Image();
  painting.src = `/art/${art}.webp`;
  await Promise.all([painting.decode(), document.fonts.ready]);
  const canvas = document.createElement("canvas");
  canvas.width = 1680;
  canvas.height = 1040;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  const gold = "#efd091",
    ivory = "#fff4dc",
    muted = "#c5d5cd";
  ctx.fillStyle = "#0b1c1d";
  ctx.fillRect(0, 0, 1680, 1040);
  ctx.drawImage(painting, 0, 0, 1680, 720);
  const shade = ctx.createLinearGradient(0, 300, 0, 720);
  shade.addColorStop(0, "#0b1c1d00");
  shade.addColorStop(0.63, "#0b1c1ddb");
  shade.addColorStop(1, "#0b1c1d");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 300, 1680, 420);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#e9c58c9c";
  ctx.strokeRect(28, 28, 1624, 984);
  ctx.strokeStyle = "#e9c58c50";
  ctx.strokeRect(36, 36, 1608, 968);
  ctx.textAlign = "center";
  const text = (
    s: string,
    x: number,
    y: number,
    size: number,
    color: string,
    display = false,
    width = 1460,
  ) => {
    ctx.fillStyle = color;
    ctx.font = display
      ? `600 ${size}px Cinzel, Georgia, serif`
      : `500 ${size}px "Inter Variable", sans-serif`;
    ctx.fillText(s, x, y, width);
  };
  text(result.toUpperCase(), 840, 524, 38, gold, true);
  text(quest, 840, 618, 76, ivory, true);
  text(mode, 840, 686, 31, muted);
  ctx.fillStyle = "#e9c58c62";
  ctx.fillRect(132, 736, 1416, 2);
  ctx.fillRect(132, 920, 1416, 2);
  metrics.forEach(([label, value], i) => {
    const x = 309 + i * 354;
    if (i) {
      ctx.fillStyle = "#e9c58c62";
      ctx.fillRect(x - 177, 784, 2, 90);
    }
    text(String(value), x, 839, 75, gold, true, 318);
    text(label, x, 882, 28, ivory, false, 318);
  });
  text("There and Back Again", 840, 976, 27, gold, true);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw Error("Image export unavailable");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}-round-${metrics[0][1]}.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
