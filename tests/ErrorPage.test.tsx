import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ErrorPage from '@/app/error';

describe('ErrorPage', () => {
  it('offers a retry and a way home without exposing error details', () => {
    const retry = vi.fn();
    render(<ErrorPage error={new Error('database password')} retry={retry} />);

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/');
    expect(screen.queryByText(/database password/)).not.toBeInTheDocument();
  });
});
