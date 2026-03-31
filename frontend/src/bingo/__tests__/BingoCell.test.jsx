import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import BingoCell from '../BingoCell';

// Requirements: 6.3

describe('BingoCell', () => {
  it('renders FREE for center cell', () => {
    render(<BingoCell cell={{ value: 'FREE', marked: true, winning: false }} onClick={() => {}} />);
    expect(screen.getByText('FREE')).toBeInTheDocument();
  });

  it('applies marked CSS class when cell.marked is true', () => {
    render(<BingoCell cell={{ value: 42, marked: true, winning: false }} onClick={() => {}} />);
    expect(screen.getByRole('button', { name: /42/ })).toHaveClass('marked');
  });
});
