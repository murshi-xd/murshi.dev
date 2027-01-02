/**
 * Flowing light: a sheet that follows one slow wave and grows wider and narrower as it goes,
 * like silk lying almost flat. Every background pattern on the site is made of these.
 */

export type Ribbon = {
  /** Height of the ribbon's middle, as a share of the drawing's height. */
  centre: number;
  /** How far the whole ribbon swings up and down, as a share of the height. */
  swing: number;
  /** How far apart its outer strands fan, as a share of the height. */
  fan: number;
  /** Waves across the drawing's width. */
  waves: number;
  /** Where along its wave the ribbon starts, in radians. */
  phase: number;
  /** How far it climbs or falls from left to right, as a share of the height; level if left out. */
  tilt?: number;
};

/**
 * Height of one strand of a sheet: like a ribbon, but its strands never cross. The sheet
 * only grows wider and narrower as it goes, so it reads as soft cloth and not as a knot.
 */
export function sheetHeight(ribbon: Ribbon, strand: number, along: number, time = 0): number {
  const turn = along * Math.PI * 2;
  // A long wave with a shorter one riding on it, as a voice is drawn: never one plain curve.
  const long = Math.sin(turn * ribbon.waves + ribbon.phase + time * 0.16);
  const short = Math.sin(turn * ribbon.waves * 2.3 + ribbon.phase * 1.3 - time * 0.21);
  const wave = (long + 0.32 * short) / 1.32;
  const breath = 0.5 + 0.5 * Math.sin(turn * ribbon.waves * 0.7 + ribbon.phase * 1.7 - time * 0.11);
  const lean = (ribbon.tilt ?? 0) * (along - 0.5);
  return ribbon.centre + lean + ribbon.swing * wave + ribbon.fan * strand * (0.65 + 0.35 * breath);
}

/**
 * A still sheet as SVG path data: closed shapes, widest first, that are laid over each other
 * so the sheet is brightest through its middle, and the line along that middle.
 */
export function sheetPaths(ribbon: Ribbon, width: number, height: number) {
  const steps = Math.ceil(width / 8);
  const edge = (strand: number) =>
    Array.from({ length: steps + 1 }, (_, step) => {
      const along = step / steps;
      return `${(along * width).toFixed(1)} ${(sheetHeight(ribbon, strand, along) * height).toFixed(1)}`;
    });
  return {
    layers: [0.5, 0.32, 0.16].map(
      (reach) => `M${edge(-reach).join('L')}L${edge(reach).reverse().join('L')}Z`,
    ),
    streak: `M${edge(0).join('L')}`,
  };
}
