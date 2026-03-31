import React from 'react';

/**
 * BingoCell — a single cell on the Bingo card.
 *
 * Props:
 *   cell    { value: number|'FREE', marked: boolean, winning: boolean }
 *   onClick function called when the button is clicked
 */
function BingoCell({ cell, onClick }) {
  const { value, marked, winning } = cell;

  let className = 'bingo-cell';
  if (marked) className += ' marked';
  if (winning) className += ' winning';

  return (
    <button
      className={className}
      onClick={onClick}
      aria-pressed={marked}
      aria-label={`${value}${marked ? ', marked' : ''}`}
      style={{ minWidth: '44px', minHeight: '44px' }}
    >
      {value}
    </button>
  );
}

export default BingoCell;
