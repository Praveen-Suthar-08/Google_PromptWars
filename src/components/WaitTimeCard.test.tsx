import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { WaitTimeCard } from './WaitTimeCard';

describe('WaitTimeCard', () => {
  it('should render the name and wait time', () => {
    render(<WaitTimeCard name="Gate A" waitTime={15} />);
    expect(screen.getByText('Gate A')).toBeInTheDocument();
    expect(screen.getByText('15 min')).toBeInTheDocument();
  });

  it('should have correct accessibility attributes', () => {
    render(<WaitTimeCard name="Gate B" waitTime={10} maxWaitTime={60} />);
    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuenow', '10');
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '60');
  });
});
