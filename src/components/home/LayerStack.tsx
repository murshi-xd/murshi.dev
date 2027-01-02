import type { ReactNode } from 'react';
import styles from './home.module.css';

/** The hero picture: four plates of an AI system, with a request passing down through them. */

const SIZE = 150; // one plate's side before it is tilted
const KX = 0.866; // how far a tilted side runs across
const KY = 0.4; // and how far down
const CENTRE = 140;
const FIRST = 14;
const GAP = 100;
const THICKNESS = 12;
const WIDTH = 300;
const HEIGHT = FIRST + GAP * 3 + SIZE * KY * 2 + THICKNESS + 14;

const line = {
  fill: 'none',
  stroke: 'rgb(255 255 255 / 72%)',
  strokeWidth: 1.5,
  vectorEffect: 'non-scaling-stroke' as const,
};
const solid = { fill: 'rgb(255 255 255 / 80%)' };

const layers: { title: string; detail: string; art: ReactNode }[] = [
  {
    title: 'Orchestration & intelligence',
    detail: 'Models · Agents · Tool calling · Workflow control',
    art: (
      <>
        <path d="M75 75 42 44M75 75l33-31M75 75 42 106M75 75l33 31" {...line} />
        <circle cx="75" cy="75" r="11" {...solid} />
        {[
          [42, 44],
          [108, 44],
          [42, 106],
          [108, 106],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6.5" {...line} fill="rgb(20 27 46)" />
        ))}
      </>
    ),
  },
  {
    title: 'Knowledge & context',
    detail: 'Retrieval · Structured data · Memory · APIs',
    art: (
      <>
        {[0, 1, 2].flatMap((col) =>
          [0, 1, 2].map((row) => (
            <rect
              key={`${col}-${row}`}
              x={34 + col * 30}
              y={34 + row * 30}
              width="22"
              height="22"
              rx="5"
              {...line}
              fill={(col + row * 2) % 4 === 1 ? 'rgb(255 255 255 / 72%)' : 'none'}
            />
          )),
        )}
      </>
    ),
  },
  {
    title: 'Execution & integration',
    detail: 'Services · Tools · Events · Product workflows',
    art: (
      <>
        <path d="M48 46h54M48 75h54M48 104h54" {...line} strokeDasharray="5 5" />
        {[46, 75, 104].map((cy) => (
          <g key={cy}>
            <rect x="32" y={cy - 8} width="16" height="16" rx="4" {...solid} />
            <rect x="102" y={cy - 8} width="16" height="16" rx="4" {...line} />
          </g>
        ))}
      </>
    ),
  },
  {
    title: 'Trust & oversight',
    detail: 'Permissions · Evaluation · Human review · Audit',
    art: (
      <>
        <rect x="30" y="30" width="90" height="90" rx="18" {...line} strokeDasharray="6 6" />
        <rect x="52" y="52" width="46" height="46" rx="11" {...line} />
        <circle cx="75" cy="75" r="8" {...solid} />
      </>
    ),
  },
];

const top = (index: number) => FIRST + index * GAP;
const middle = (index: number) => top(index) + SIZE * KY;
const tilt = (offset: number) => `matrix(${KX} ${KY} ${-KX} ${KY} ${CENTRE} ${offset})`;

export function LayerStack() {
  return (
    <div className={styles.stack} role="group" aria-label="Four layers of a dependable AI system">
      <p className={styles.stackLabel}>A dependable AI system</p>
      <div className={styles.stackBody}>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.stackArt} aria-hidden="true">
          <defs>
            <linearGradient id="plate-top" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2C3858" />
              <stop offset="1" stopColor="#151B2C" />
            </linearGradient>
            <linearGradient id="plate-lit" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6E9BFF" />
              <stop offset="1" stopColor="#2B56E8" />
            </linearGradient>
            <linearGradient id="plate-side" x1="0" y1="1" x2="1" y2="0">
              <stop offset=".5" stopColor="#1A2340" />
              <stop offset=".5" stopColor="#0E1424" />
            </linearGradient>
            <radialGradient id="plate-glow">
              <stop offset="0" stopColor="rgb(56 110 255 / 45%)" />
              <stop offset="1" stopColor="rgb(56 110 255 / 0%)" />
            </radialGradient>
          </defs>

          <ellipse cx={CENTRE} cy={middle(3) + 44} rx="150" ry="62" fill="url(#plate-glow)" />

          {layers
            .map((layer, index) => (
              <g key={layer.title}>
                <path
                  d={`M${CENTRE + KX * SIZE} ${middle(index)}H${WIDTH}`}
                  stroke="rgb(255 255 255 / 26%)"
                />
                {Array.from({ length: THICKNESS }, (_, depth) => (
                  <rect
                    key={depth}
                    width={SIZE}
                    height={SIZE}
                    rx="20"
                    fill="url(#plate-side)"
                    transform={tilt(top(index) + THICKNESS - depth)}
                  />
                ))}
                <g transform={tilt(top(index))}>
                  <rect width={SIZE} height={SIZE} rx="20" fill="url(#plate-top)" />
                  <rect
                    width={SIZE}
                    height={SIZE}
                    rx="20"
                    fill="url(#plate-lit)"
                    className={styles.lit}
                    data-layer={index}
                    style={{ animationDelay: `${index * 2}s` }}
                  />
                  <rect
                    width={SIZE}
                    height={SIZE}
                    rx="20"
                    fill="none"
                    stroke="rgb(255 255 255 / 30%)"
                    strokeWidth="1.2"
                    vectorEffect="non-scaling-stroke"
                  />
                  {layer.art}
                </g>
              </g>
            ))
            .reverse()}

          <path
            d={`M${CENTRE} ${middle(0)}V${middle(3)}`}
            stroke="rgb(150 185 255 / 55%)"
            strokeWidth="1.5"
            strokeDasharray="3 6"
          />
          <circle cx={CENTRE} cy={middle(0)} r="5" fill="#fff" className={styles.pulse} />
        </svg>

        <ol className={styles.layers}>
          {layers.map((layer, index) => (
            <li
              key={layer.title}
              className={styles.layer}
              data-layer={index}
              style={{ top: `${(middle(index) / HEIGHT) * 100}%` }}
            >
              <p className={styles.layerTitle} style={{ animationDelay: `${index * 2}s` }}>
                {layer.title}
              </p>
              <p className={styles.layerDetail}>{layer.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
