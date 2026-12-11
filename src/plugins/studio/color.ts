// Small color helpers for the picker. Everything is hex in, hex out.
export type HSV = [number, number, number]; // h 0-360, s 0-1, v 0-1
export const rgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
export function toHsv(hex: string): HSV {
  const [r, g, b] = rgb(hex).map((x) => x / 255) as [number, number, number];
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, max === 0 ? 0 : d / max, max];
}
export function fromHsv([h, s, v]: HSV): string {
  const f = (n: number) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return `#${[f(5), f(3), f(1)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}
/** Lighter steps toward white, the way the brand sheet shows each color. */
export const tints = (hex: string, steps = [0.15, 0.3, 0.5, 0.7, 0.85]) =>
  steps.map((t) => `#${rgb(hex).map((c) => Math.round(c + (255 - c) * t).toString(16).padStart(2, '0')).join('')}`.toUpperCase());
/** Related colors by turning the hue, keeping the same softness. */
export const turn = (hex: string, degrees: number): string => { const [h, s, v] = toHsv(hex); return fromHsv([(h + degrees + 360) % 360, s, v]); };
export const HARMONIES: Record<string, number[]> = { Analogous: [30, -30, 60], Complementary: [180, 150, 210], Triad: [120, 240, 60] };
