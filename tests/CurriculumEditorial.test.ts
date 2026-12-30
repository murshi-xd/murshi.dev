import { describe, expect, it } from 'vitest';
import { editorialSummary, editorialTitle } from '@/content/curriculum-editorial';

describe('curriculum editorial metadata', () => {
  it('uses a learner-facing display title without changing the source title', () => {
    const sourceTitle = 'AI governance and risk managementLesson';
    const displayed = editorialTitle(sourceTitle, {
      display_title: 'AI Governance and Risk Management',
    });

    expect(displayed).toBe('AI Governance and Risk Management');
    expect(sourceTitle).toBe('AI governance and risk managementLesson');
  });

  it('falls back to the original title when no valid override exists', () => {
    expect(editorialTitle('System Design Foundations')).toBe('System Design Foundations');
    expect(editorialTitle('System Design Foundations', { display_title: '  ' })).toBe(
      'System Design Foundations',
    );
  });

  it('uses a concise display summary when supplied and otherwise retains the original', () => {
    expect(
      editorialSummary('Original course summary', {
        display_summary: 'A clearer learner-facing course summary.',
      }),
    ).toBe('A clearer learner-facing course summary.');
    expect(editorialSummary('Original course summary')).toBe('Original course summary');
  });
});
