export const PHI = (1 + Math.sqrt(5)) / 2;

/** При 0° — непрозрачно, при 200° — полностью прозрачно */
const FADE_ROTATION_DEG = 200;
/** Масштаб в центре / на конце дуги по спирали */
const MIN_SCALE = 0.32;

export interface SpiralTransform {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  opacity: number;
}

export function opacityFromRotation(rotateDeg: number): number {
  const abs = Math.abs(rotateDeg);
  return 1 - Math.min(abs / FADE_ROTATION_DEG, 1);
}

/** progress 0..1 — позиция по спирали; 0 = полный размер, 1 = MIN_SCALE */
export function scaleFromSpiralProgress(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return 1 - p * (1 - MIN_SCALE);
}

/** t=0 — центр экрана, t=1 — конец дуги по невидимой спирали φ */
export function goldenSpiralTransform(
  t: number,
  index: number,
  viewportMin: number,
): SpiralTransform {
  const clamped = Math.min(1, Math.max(0, t));
  const theta = index * (Math.PI / PHI) + clamped * Math.PI * 1.618;
  const radius =
    clamped * viewportMin * 0.35 * Math.pow(PHI, (theta / (Math.PI * 2)) * 0.8);
  const rotate = clamped * theta * (180 / Math.PI) * 0.08;
  const fade = Math.min(Math.abs(rotate) / FADE_ROTATION_DEG, 1);
  const scaleByPath = scaleFromSpiralProgress(clamped);
  const scaleByRotation = scaleFromSpiralProgress(fade);

  return {
    x: Math.cos(theta) * radius,
    y: Math.sin(theta) * radius,
    scale: Math.min(scaleByPath, scaleByRotation),
    rotate,
    opacity: opacityFromRotation(rotate),
  };
}

export const CENTERED: SpiralTransform = {
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
  opacity: 1,
};
