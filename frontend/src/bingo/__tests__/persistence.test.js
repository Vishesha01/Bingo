// Feature: bingo-game, Property 11: Session storage round-trip
import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { saveState, loadState } from '../persistence';

beforeEach(() => {
  sessionStorage.clear();
});

// Feature: bingo-game, Property 11: Session storage round-trip
describe('Property 11: Session storage round-trip', () => {
  it('serializing to sessionStorage and deserializing produces a structurally equivalent state', () => {
    // Validates: Requirements 5.4
    const cellArb = fc.record({
      value: fc.integer({ min: 1, max: 75 }),
      marked: fc.boolean(),
      winning: fc.boolean(),
    });

    const cardArb = fc.array(
      fc.array(cellArb, { minLength: 5, maxLength: 5 }),
      { minLength: 5, maxLength: 5 }
    );

    const gameStateArb = fc.record({
      card: cardArb,
      calledNumbers: fc.array(fc.integer({ min: 1, max: 75 }), { maxLength: 75 }),
      numberPool: fc.array(fc.integer({ min: 1, max: 75 }), { maxLength: 75 }),
      status: fc.constantFrom('playing', 'won', 'no_winner'),
      winningCells: fc.constant(null),
    });

    fc.assert(
      fc.property(gameStateArb, (generatedState) => {
        saveState({ game: generatedState });
        const loaded = loadState();

        expect(loaded).not.toBeNull();
        expect(loaded.card).toEqual(generatedState.card);
        expect(loaded.calledNumbers).toEqual(generatedState.calledNumbers);
        expect(loaded.status).toEqual(generatedState.status);
      }),
      { numRuns: 100 }
    );
  });
});

describe('corrupt sessionStorage fallback', () => {
  it('returns null when sessionStorage contains corrupt JSON', () => {
    // Requirements: 5.4
    sessionStorage.setItem('bingo-game', 'not-valid-json');
    expect(loadState()).toBeNull();
  });
});
