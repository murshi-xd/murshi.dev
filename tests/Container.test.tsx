import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Container } from '@/components/ui/Container';
describe('Container', () => {
  it('renders content and forwards HTML attributes', () => {
    render(<Container data-testid="container">Engineering first</Container>);
    expect(screen.getByTestId('container')).toHaveTextContent('Engineering first');
  });
});
