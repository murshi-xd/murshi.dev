'use client';

import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { LessonBlock } from '@/content/lessons';
import { VisualIcon } from './visual-icons';

type InfographicBlock = Extract<LessonBlock, { type: 'infographic' }>;

export function LessonInfographic({ block }: { block: InfographicBlock }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const reduceMotion = useReducedMotion();
  return (
    <figure className="lesson-infographic" aria-labelledby={`lesson-infographic-title-${id}`}>
      <figcaption className="lesson-visual-caption">
        <span className="lesson-visual-kicker">Concept overview</span>
        <h3 id={`lesson-infographic-title-${id}`}>{block.title}</h3>
        {block.subtitle ? <p>{block.subtitle}</p> : null}
      </figcaption>
      <div className="lesson-infographic-grid">
        {block.items.map((item, index) => (
          <motion.section
            key={item.title}
            className="lesson-infographic-card"
            data-accent={item.accent}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reduceMotion ? 0 : 0.28, delay: reduceMotion ? 0 : Math.min(index * 0.045, 0.18) }}
          >
            <div className="lesson-infographic-card-top">
              {item.number ? <span>{item.number}</span> : null}
              <VisualIcon name={item.icon} size={23}/>
            </div>
            <h4>{item.title}</h4>
            <p>{item.description}</p>
          </motion.section>
        ))}
      </div>
      {block.takeaway ? <p className="lesson-infographic-takeaway">{block.takeaway}</p> : null}
    </figure>
  );
}
