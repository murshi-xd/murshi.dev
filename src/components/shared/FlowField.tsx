'use client';

import { useEffect, useRef } from 'react';
import { type Ribbon, sheetHeight } from './flow';
import styles from './page.module.css';

/** Strokes laid side by side to make one sheet; wide and faint, so they melt into each other. */
const STRANDS = 40;
/** Distance between the points a strand is drawn through, in CSS pixels. */
const STEP = 12;
/** How far a sheet rises and falls as it moves, as a share of the height. */
const DRIFT = 0.07;
/** How fast the whole picture moves; 1 is the pace the waves were first tuned at. */
const PACE = 1.7;

/** The two blues of the logo: the sheets run from one to the other across the screen. */
const BLUE = '37 99 235';
const CYAN = '34 211 238';

/**
 * Six broad sheets, from under the heading to the foot of the section. Each is wider than
 * the space to the next, so their light overlaps and no dark band is left between them, and
 * each follows its own wave. Neighbours lean opposite ways, so their streaks cross, and the
 * crossings move as the sheets rise and fall.
 */
const ribbons: (Ribbon & { strength: number })[] = [
  { centre: 0.36, swing: 0.055, fan: 0.24, waves: 0.8, phase: 0.4, tilt: 0.2, strength: 0.55 },
  { centre: 0.48, swing: 0.07, fan: 0.28, waves: 0.6, phase: 2.1, tilt: -0.17, strength: 0.8 },
  { centre: 0.6, swing: 0.065, fan: 0.3, waves: 0.95, phase: 4, tilt: 0.14, strength: 1 },
  { centre: 0.72, swing: 0.075, fan: 0.3, waves: 0.7, phase: 5.3, tilt: -0.22, strength: 1 },
  { centre: 0.84, swing: 0.06, fan: 0.28, waves: 0.85, phase: 1.2, tilt: 0.18, strength: 0.95 },
  { centre: 0.95, swing: 0.05, fan: 0.26, waves: 0.55, phase: 3.1, tilt: -0.13, strength: 0.8 },
];

/**
 * The moving background behind the first and last sections: a few broad sheets of light in
 * the logo's blues, like silk lying almost flat, that drift slowly. Each has one soft bright
 * streak along its middle, with the light fading above and below it; nothing in it is a sharp line and the sheets do not cross themselves.
 * It stops when it is off screen, and draws a single still frame for visitors who prefer
 * less motion.
 */
export function FlowField({ className = '' }: { className?: string }) {
  const glowRef = useRef<HTMLCanvasElement>(null);
  const streakRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Two layers: the glow, which the stylesheet blurs heavily, and the streaks over it,
    // which stay nearly sharp.
    const canvas = glowRef.current;
    const streakCanvas = streakRef.current;
    if (!canvas || !streakCanvas || typeof ResizeObserver === 'undefined') return;
    const context = canvas.getContext('2d');
    const streaks = streakCanvas.getContext('2d');
    if (!context || !streaks) return;
    let sharpness = 1;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let onScreen = true;
    // A narrow screen squeezes each wave, so the same swing would look steep on a phone.
    let sheets = ribbons.map((ribbon) => ({ ...ribbon, drift: DRIFT }));

    function trace(layer: CanvasRenderingContext2D, ribbon: Ribbon, strand: number, time: number) {
      layer.beginPath();
      for (let x = -STEP; x <= width + STEP; x += STEP) {
        const y = sheetHeight(ribbon, strand, x / width, time) * height;
        if (x === -STEP) layer.moveTo(x, y);
        else layer.lineTo(x, y);
      }
      layer.stroke();
    }

    function draw(time: number) {
      if (!context || !streaks || width === 0) return;
      context.clearRect(0, 0, width, height);
      streaks.clearRect(0, 0, width, height);
      streaks.lineCap = 'round';
      streaks.lineJoin = 'round';
      streaks.lineWidth = 2.5;
      streaks.shadowColor = `rgb(${CYAN} / 80%)`;
      streaks.shadowBlur = 12 * sharpness;
      // Light adds up where sheets overlap, as it does on real cloth.
      context.globalCompositeOperation = 'lighter';
      context.lineCap = 'round';
      context.lineJoin = 'round';

      const tint = (alpha: number) => {
        const gradient = context.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, `rgb(${BLUE} / ${alpha})`);
        gradient.addColorStop(1, `rgb(${CYAN} / ${alpha * 0.8})`);
        return gradient;
      };

      sheets.forEach((sheet, index) => {
        // Each sheet also rises and falls a little, at its own pace, so no two move together.
        const pace = 0.21 + 0.07 * ((index * 3) % 5);
        const ribbon = {
          ...sheet,
          centre: sheet.centre + sheet.drift * Math.sin(time * pace + sheet.phase * 2),
        };
        // The sheet: wide faint strokes, densest in the middle, each overlapping its neighbours.
        context.shadowBlur = 0;
        context.lineWidth = Math.max(8, (ribbon.fan * height) / STRANDS) * 6;
        for (let index = 0; index < STRANDS; index += 1) {
          const strand = index / (STRANDS - 1) - 0.5;
          context.strokeStyle = tint(0.034 * ribbon.strength * (1 - (strand * 2) ** 2));
          trace(context, ribbon, strand, time);
        }
        // A wide soft line through its middle, so the light falls away on both sides of it.
        context.lineWidth = 5;
        context.strokeStyle = `rgb(170 222 255 / ${0.22 * ribbon.strength})`;
        trace(context, ribbon, 0, time);
        // And the streak itself, fine and bright, on the sharper layer.
        streaks.strokeStyle = `rgb(196 230 255 / ${0.34 * ribbon.strength})`;
        trace(streaks, ribbon, 0, time);
      });
      context.globalCompositeOperation = 'source-over';
    }

    function resize() {
      if (!canvas || !streakCanvas || !context || !streaks) return;
      const bounds = canvas.getBoundingClientRect();
      // The stylesheet blurs the picture, so one pixel for each CSS pixel is detail enough.
      const scale = 1;
      width = bounds.width;
      height = bounds.height;
      if (width === 0 || height === 0) return;
      const flatter = Math.min(1, Math.max(0.4, width / height / 1.5));
      sheets = ribbons.map((ribbon) => ({
        ...ribbon,
        swing: ribbon.swing * flatter,
        tilt: (ribbon.tilt ?? 0) * flatter,
        drift: DRIFT * flatter,
      }));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      // The streaks are drawn at the screen's own sharpness.
      sharpness = Math.min(window.devicePixelRatio || 1, 2);
      streakCanvas.width = Math.round(width * sharpness);
      streakCanvas.height = Math.round(height * sharpness);
      streaks.setTransform(sharpness, 0, 0, sharpness, 0, 0);
      draw((performance.now() / 1000) * PACE);
    }

    function tick(now: number) {
      draw((now / 1000) * PACE);
      frame = window.requestAnimationFrame(tick);
    }

    function setRunning() {
      window.cancelAnimationFrame(frame);
      if (still || !onScreen || document.hidden) return;
      frame = window.requestAnimationFrame(tick);
    }

    const sizeWatcher = new ResizeObserver(resize);
    sizeWatcher.observe(canvas);
    const viewWatcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      setRunning();
    });
    viewWatcher.observe(canvas);
    document.addEventListener('visibilitychange', setRunning);

    return () => {
      window.cancelAnimationFrame(frame);
      sizeWatcher.disconnect();
      viewWatcher.disconnect();
      document.removeEventListener('visibilitychange', setRunning);
    };
  }, []);

  return (
    <div className={`${styles.field} ${className}`} aria-hidden="true">
      <canvas ref={glowRef} className={styles.fieldGlow} />
      <canvas ref={streakRef} className={styles.fieldStreaks} />
    </div>
  );
}
