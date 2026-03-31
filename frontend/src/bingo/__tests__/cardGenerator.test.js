import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { generateCard } from '../cardGenerator.js';

// Column range rules (0-indexed)
const COLUMN_RANGES = [
  { min: 1,  max: 15 },  // col 0 (B)
  { min: 16, max: 30 },  // col 1 (I)
  { min: 31, max: 45 },  // col 2 (N)
  { min: 46, max: 60 },  // col 3 (G)
  { min: 61, max: 75 },  // col 4 (O)
];

// Feature: bingo-game, Property 1: Column range invariant
describe('cardGenerator — Property 1: Column range invariant', () => {
  it('every cell value falls within its column range (or is FREE for center)', () => {
    // Validates: Requirements 1.1
    fc.assert(
      fc.property(fc.integer(), () => {
        const card = generateCard();

        for (let col = 0; col < 5; col++) {
          const { min, max } = COLUMN_RANGES[col];
          for (let row = 0; row < 5; row++) {
            // Skip the FREE center cell
            if (row === 2 && col === 2) continue;

            const cell = card[row][col];
            expect(cell.value).toBeGreaterThanOrEqual(min);
            expect(cell.value).toBeLessThanOrEqual(max);
          }
        }
      }),
      { numRuns: 100 }
    );
  });
});

// Feature: bingo-game, Property 2: Card uniqueness and FREE center
describe('cardGenerator — Property 2: Card uniqueness and FREE center', () => {
  it('all numeric values are unique and center cell is FREE and starts marked', () => {
    // Validates: Requirements 1.2, 1.3, 1.4
    fc.assert(
      fc.property(fc.integer(), () => {
        const card = generateCard();

        // Collect all non-FREE values
        const numericValues = [];
        for (let row = 0; row < 5; row++) {
          for (let col = 0; col < 5; col++) {
            const cell = card[row][col];
            if (cell.value !== 'FREE') {
              numericValues.push(cell.value);
            }
          }
        }

        // Check uniqueness: no duplicate numeric values
        const uniqueValues = new Set(numericValues);
        expect(uniqueValues.size).toBe(numericValues.length);

        // Check center cell is FREE and starts marked
        const center = card[2][2];
        expect(center.value).toBe('FREE');
        expect(center.marked).toBe(true);
      }),
      { numRuns: 100 }
    );
  });
});
