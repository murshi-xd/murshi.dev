'use client';

import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { LessonBlock } from '@/content/lessons';
import { VisualIcon } from './visual-icons';

type ProcessFlowBlock = Extract<LessonBlock, { type: 'process_flow' }>;

export function ProcessFlow({ block }: { block: ProcessFlowBlock }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [activeStep, setActiveStep] = useState(0);
  const reduceMotion = useReducedMotion();
  const step = block.steps[activeStep];

  return (
    <figure className="lesson-process-flow" aria-labelledby={`process-flow-title-${id}`}>
      <figcaption className="lesson-visual-caption">
        <h3 id={`process-flow-title-${id}`}>{block.title}</h3>
        <p>{block.description}</p>
      </figcaption>

      {/* The picture: the steps in a row, joined up, over the step being read. */}
      <div className="lesson-picture">
        <ol className="lesson-process-track" aria-label="Process steps">
          {block.steps.map((item, index) => (
            <li key={item.title}>
              <button
                type="button"
                className={`lesson-process-step${index === activeStep ? ' is-active' : ''}`}
                aria-current={index === activeStep ? 'step' : undefined}
                onClick={() => setActiveStep(index)}
              >
                <span>{index < activeStep ? <CheckCircle2 size={16} /> : index + 1}</span>
                <small>{item.title}</small>
              </button>
            </li>
          ))}
        </ol>

        <div className="lesson-process-stage" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeStep}
              className="lesson-process-stage-inner"
              initial={reduceMotion ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -12 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
            >
              <span className="lesson-process-stage-icon">
                <VisualIcon name={step.icon} size={24} />
              </span>
              <h4>{step.title}</h4>
              <p>{step.description}</p>
              {step.detail ? <div className="lesson-process-detail">{step.detail}</div> : null}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="lesson-process-controls">
        <button
          type="button"
          onClick={() => setActiveStep((value) => Math.max(0, value - 1))}
          disabled={activeStep === 0}
        >
          <ArrowLeft size={15} /> Previous
        </button>
        <span>
          Step {activeStep + 1} of {block.steps.length}
        </span>
        <button
          type="button"
          onClick={() => setActiveStep((value) => Math.min(block.steps.length - 1, value + 1))}
          disabled={activeStep === block.steps.length - 1}
        >
          Next <ArrowRight size={15} />
        </button>
      </div>
    </figure>
  );
}
