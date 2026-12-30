'use client';

import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowRight, ShieldCheck } from 'lucide-react';
import type { LessonBlock } from '@/content/lessons';
import { VisualIcon } from './visual-icons';

type ArchitectureBlock = Extract<LessonBlock, { type: 'architecture' }>;

export function ArchitectureInfographic({ block }: { block: ArchitectureBlock }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const reduceMotion = useReducedMotion();

  return (
    <figure className="lesson-architecture" aria-labelledby={`architecture-title-${id}`}>
      <figcaption className="lesson-architecture-heading">
        <span className="lesson-visual-kicker">Architecture blueprint</span>
        <h3 id={`architecture-title-${id}`}>{block.title}</h3>
        {block.subtitle ? <p className="lesson-architecture-subtitle">{block.subtitle}</p> : null}
        <p className="lesson-architecture-description">{block.description}</p>
      </figcaption>

      <div className={`lesson-architecture-layout${block.sidePanels?.length ? ' has-side-panels' : ''}`}>
        <div className="lesson-architecture-main">
          {block.layers.map((layer, index) => (
            <div key={layer.id} className="lesson-architecture-layer-wrap">
              <motion.section
                className="lesson-architecture-layer"
                data-accent={layer.accent}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: reduceMotion ? 0 : 0.35, delay: reduceMotion ? 0 : Math.min(index * 0.055, 0.22) }}
                aria-labelledby={`architecture-layer-${id}-${layer.id}`}
              >
                <header className="lesson-architecture-layer-heading">
                  {layer.number ? <span className="lesson-architecture-number">{String(layer.number).padStart(2, '0')}</span> : null}
                  <div className="lesson-architecture-layer-title">
                    <h4 id={`architecture-layer-${id}-${layer.id}`}>{layer.title}</h4>
                    <p>{layer.description}</p>
                  </div>
                </header>
                <div className="lesson-architecture-components">
                  {layer.components.map((component, componentIndex) => (
                    <div className="lesson-architecture-component" key={component.id}>
                      <span className="lesson-architecture-component-icon">
                        <VisualIcon name={component.icon} size={22} />
                      </span>
                      <h5>{component.title}</h5>
                      <p>{component.description}</p>
                      {componentIndex < layer.components.length - 1 ? (
                        <span className="lesson-architecture-component-divider" aria-hidden="true"/>
                      ) : null}
                    </div>
                  ))}
                </div>
              </motion.section>
              {index < block.layers.length - 1 ? (
                <div className="lesson-architecture-connector" aria-hidden="true">
                  <ArrowDown size={18}/>
                  <span>{block.variant === 'pipeline' ? 'continues' : 'communicates with'}</span>
                </div>
              ) : null}
            </div>
          ))}
        </div>

        {block.sidePanels?.length ? (
          <aside className="lesson-architecture-rails" aria-label="Cross-cutting architecture concerns">
            {block.sidePanels.map((panel) => (
              <section className="lesson-architecture-rail" data-accent={panel.accent} key={panel.title}>
                <h4><ShieldCheck size={17} aria-hidden="true"/>{panel.title}</h4>
                <div className="lesson-architecture-rail-items">
                  {panel.items.map((item) => (
                    <div className="lesson-architecture-rail-item" key={item.title}>
                      <VisualIcon name={item.icon} size={19}/>
                      <div><strong>{item.title}</strong><p>{item.description}</p></div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </aside>
        ) : null}
      </div>

      <footer className="lesson-architecture-footer">
        <div className="lesson-architecture-legend">
          {block.legend.map((item) => (
            <span key={item.label}>
              {item.style === 'boundary'
                ? <i className="lesson-legend-boundary" aria-hidden="true"/>
                : <i className={`lesson-legend-line ${item.style}`} aria-hidden="true"/>}
              {item.label}
            </span>
          ))}
        </div>
        <span className="lesson-architecture-footer-note"><ArrowRight size={13}/> Follow the system responsibilities, not just the boxes.</span>
      </footer>
    </figure>
  );
}
