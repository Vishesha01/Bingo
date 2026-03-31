import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { checkWin } from '../winDetector.js';

/**
 * Build a 5×5 card from a flat array of 25 booleans.
 * Index i → row Math.floor(i/5), col i%5
 * Each cell: { value: i+1, marked: booleans[i], winning: false }
 */
function buildCard(booleans) {
  const card = [];
  for (let row = 0; row < 5; row++) {
    card[row] = [];
    for (let col = 0; col < 5; col++) {
      const i = row * 5 + col;
      card[row][col] = { value: i + 1, marked: booleans[i], winning: false };
    }
  }
  return card;
}

/**
 * Reference implementation: check if a card has any fully-marked line.
 * Returns true if at least one row, column, or main diagonal is fully marked.
 */
function hasWinningLine(booleans) {
  // Rows
  for (let row = 0; row < 5; row++) {
    if ([0, 1, 2, 3, 4].every(col => booleans[row * 5 + col])) return true;
  }
  // Columns
  for (let col = 0; col < 5; col++) {
    if ([0, 1, 2, 3, 4].every(row => booleans[row * 5 + col])) return true;
  }
  // Main diagonal (top-left → bottom-right)
  if ([0, 1, 2, 3, 4].every(i => booleans[i * 5 + i])) return true;
  // Anti-diagonal (top-right → bottom-left)
  if ([0, 1, 2, 3, 4].every(i => booleans[i * 5 + (4 - i)])) return true;

  return false;
}

// Feature: bingo-game, Property 7: Win detection correctness
describe('winDetector — Property 7: Win detection correctness', () => {
  it('returns win iff a complete line exists, and winning cells are exactly 5 marked entries', () => {
    // Validates: Requirements 4.2, 4.3, 4.5
    fc.assert(
      fc.property(
        fc.array(fc.boolean(), { minLength: 25, maxLength: 25 }),
        (booleans) => {
          const card = buildCard(booleans);
          const result = checkWin(card);
          const expectedWin = hasWinningLine(booleans);

          if (expectedWin) {
            // 1. checkWin must return non-null when a winning line exists
            expect(result).not.toBeNull();

            // 2. The returned cells must contain exactly 5 entries
            expect(result.cells).toHaveLength(5);

            // 3. Every cell in the result must be marked on the card
            for (const [row, col] of result.cells) {
              expect(card[row][col].marked).toBe(true);
            }
          } else {
            // 4. checkWin must return null when no winning line exists
            expect(result).toBeNull();
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Unit tests for winDetector
describe('winDetector — unit tests', () => {
  it('detects a full row 0 win', () => {
    const booleans = Array(25).fill(false);
    [0, 1, 2, 3, 4].forEach(col => { booleans[0 * 5 + col] = true; });
    const card = buildCard(booleans);
    const result = checkWin(card);
    expect(result).not.toBeNull();
    expect(result.cells).toHaveLength(5);
    expect(result.cells).toEqual([[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]]);
  });

  it('detects a full column 4 win', () => {
    const booleans = Array(25).fill(false);
    [0, 1, 2, 3, 4].forEach(row => { booleans[row * 5 + 4] = true; });
    const card = buildCard(booleans);
    const result = checkWin(card);
    expect(result).not.toBeNull();
    expect(result.cells).toHaveLength(5);
    expect(result.cells).toEqual([[0, 4], [1, 4], [2, 4], [3, 4], [4, 4]]);
  });

  it('detects a main diagonal win', () => {
    const booleans = Array(25).fill(false);
    [0, 1, 2, 3, 4].forEach(i => { booleans[i * 5 + i] = true; });
    const card = buildCard(booleans);
    const result = checkWin(card);
    expect(result).not.toBeNull();
    expect(result.cells).toHaveLength(5);
    expect(result.cells).toEqual([[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]]);
  });

  it('detects an anti-diagonal win', () => {
    const booleans = Array(25).fill(false);
    [0, 1, 2, 3, 4].forEach(i => { booleans[i * 5 + (4 - i)] = true; });
    const card = buildCard(booleans);
    const result = checkWin(card);
    expect(result).not.toBeNull();
    expect(result.cells).toHaveLength(5);
    expect(result.cells).toEqual([[0, 4], [1, 3], [2, 2], [3, 1], [4, 0]]);
  });

  it('returns null for a board with no win', () => {
    // Only 4 cells in row 0 marked — not a win
    const booleans = Array(25).fill(false);
    [0, 1, 2, 3].forEach(col => { booleans[col] = true; });
    const card = buildCard(booleans);
    expect(checkWin(card)).toBeNull();
  });
});
