// Fits the real-world size (metres) inside a max canvas box.
// pxPerM = how many pixels represent 1 metre.
export function getCanvasLayout(lengthM, widthM, maxW = 800, maxH = 560) {
  const pxPerM = Math.min(maxW / lengthM, maxH / widthM);
  return {
    pxPerM,
    widthPx: Math.round(lengthM * pxPerM),
    heightPx: Math.round(widthM * pxPerM),
  };
}