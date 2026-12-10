import { useEffect, useRef } from "react";
import { getCanvasLayout } from "@/lib/scale";
import { OBJECT_TYPES } from "@/lib/objectTypes";

export default function SpaceCanvas({
  lengthM,
  widthM,
  objects = [],
  selectedId = null,
  canvasRef,
  ...handlers
}) {
  const innerRef = useRef(null);
  const ref = canvasRef || innerRef;
  const { pxPerM, widthPx, heightPx } = getCanvasLayout(lengthM, widthM);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, widthPx, heightPx);

    // floor
    ctx.fillStyle = "#f8fbff";
    ctx.fillRect(0, 0, widthPx, heightPx);

    // grid (1 m, 5 m or 10 m spacing depending on zoom)
    const stepM = pxPerM >= 12 ? 1 : pxPerM >= 4 ? 5 : 10;
    ctx.lineWidth = 1;
    for (let m = 0; m <= lengthM; m += stepM) {
      const x = Math.round(m * pxPerM) + 0.5;
      ctx.strokeStyle = m % (stepM * 5) === 0 ? "#cbd5e1" : "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, heightPx);
      ctx.stroke();
    }
    for (let m = 0; m <= widthM; m += stepM) {
      const y = Math.round(m * pxPerM) + 0.5;
      ctx.strokeStyle = m % (stepM * 5) === 0 ? "#cbd5e1" : "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(widthPx, y);
      ctx.stroke();
    }

    // objects
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const o of objects) {
      const cfg = OBJECT_TYPES[o.kind];
      if (!cfg) continue;
      const x = o.x * pxPerM;
      const y = o.y * pxPerM;
      const w = o.w * pxPerM;
      const h = o.h * pxPerM;

      ctx.fillStyle = cfg.fill;
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = cfg.stroke;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);

      if (cfg.short && h >= 14 && w >= ctx.measureText(cfg.short).width + 6) {
        ctx.fillStyle = "#0f172a";
        ctx.fillText(cfg.short, x + w / 2, y + h / 2);
      }

      if (o.id === selectedId) {
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
        ctx.setLineDash([]);
        ctx.fillStyle = "#2563eb";
        ctx.fillRect(x + w - 5, y + h - 5, 10, 10);
      }
    }
    ctx.textBaseline = "alphabetic";

    // venue walls
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, widthPx - 4, heightPx - 4);

    // dimension labels
    ctx.fillStyle = "#334155";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${lengthM} m`, widthPx / 2, 22);
    ctx.save();
    ctx.translate(20, heightPx / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(`${widthM} m`, 0, 0);
    ctx.restore();

    // scale bar (bottom-left)
    const candidates = [50, 20, 10, 5, 2, 1];
    const barM = candidates.find((m) => m * pxPerM <= widthPx / 3) ?? 1;
    const barPx = barM * pxPerM;
    const by = heightPx - 18;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, by);
    ctx.lineTo(16 + barPx, by);
    ctx.moveTo(16, by - 5);
    ctx.lineTo(16, by + 5);
    ctx.moveTo(16 + barPx, by - 5);
    ctx.lineTo(16 + barPx, by + 5);
    ctx.stroke();
    ctx.fillStyle = "#0f172a";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${barM} m`, 16 + barPx + 8, by + 4);
  }, [lengthM, widthM, objects, selectedId, pxPerM, widthPx, heightPx, ref]);

  return (
    <canvas
      ref={ref}
      width={widthPx}
      height={heightPx}
      className="h-auto max-w-full touch-none rounded-lg border bg-white"
      {...handlers}
    />
  );
}