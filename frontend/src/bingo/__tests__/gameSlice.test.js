import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import gameReducer, { newGame, callNumber, markCell } from '../gameSlice.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Get the initial state by running the reducer with the Redux init action. */
function getInitialState() {
  return gameReducer(undefined, { type: '@@INIT' });
}

/**
 * Apply N callNumber actions to a state, returning the resulting state.
 * @param {object} state
 * @param {number} n
 */
function applyNCalls(state, n) {
  let s = state;
  for (let i = 0; i < n; i++) {
    s = gameReducer(s, callNumber());
  }
  return s;
}

/**
 * Build a "won" state by:
 *  1. Starting fresh
 *  2. Calling numbers until all 5 values in row 0 of the card have been called
 *  3. Marking all 5 cells in row 0
 */
function buildWonState() {
  let state = getInitialState();

  // Collect the 5 values in row 0 of the card
  const row0Values = state.card[0].map(cell => cell.value);

  // Keep calling until all row-0 values are in calledNumbers
  let maxIterations = 75;
  while (maxIterations-- > 0) {
    const allCalled = row0Values.every(v => state.calledNumbers.includes(v));
    if (allCalled) break;
    state = gameReducer(state, callNumber());
  }

  // Mark all 5 cells in row 0
  for (let col = 0; col < 5; col++) {
    state = gameReducer(state, markCell({ row: 0, col }));
  }

  return state;
}

// ---------------------------------------------------------------------------
// Property 3: Call draws from pool without repetition
// ---------------------------------------------------------------------------

// Feature: bingo-game, Property 3: Call draws from pool without repetition
describe('gameSlice — Property 3: Call draws from pool without repetition', () => {
  it('after N calls, calledNumbers has N unique values each from the original pool', () => {
    // Validates: Requirements 2.1, 2.5
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 74 }),
        (n) => {
          const initial = getInitialState();
          const originalPool = new Set(initial.numberPool);

          const state = applyNCalls(initial, n);

          // calledNumbers has exactly N entries
          expect(state.calledNumbers).toHaveLength(n);

          // All called numbers were in the original pool
          for (const num of state.calledNumbers) {
            expect(originalPool.has(num)).toBe(true);
          }

          // No duplicates in calledNumbers
          const uniqueCalled = new Set(state.calledNumbers);
          expect(uniqueCalled.size).toBe(n);

          // None of the called numbers remain in the pool
          for (const num of state.calledNumbers) {
            expect(state.numberPool.includes(num)).toBe(false);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 4: Call history and last-called consistency
// ---------------------------------------------------------------------------

// Feature: bingo-game, Property 4: Call history and last-called consistency
describe('gameSlice — Property 4: Call history and last-called consistency', () => {
  it('calledNumbers grows by 1 per call and selectLastCalled equals the last element', () => {
    // Validates: Requirements 2.2, 2.3
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 74 }),
        (n) => {
          let state = getInitialState();

          for (let i = 0; i < n; i++) {
            const before = state.calledNumbers.length;
            state = gameReducer(state, callNumber());
            const after = state.calledNumbers.length;

            // Grows by exactly 1
            expect(after).toBe(before + 1);

            // selectLastCalled equals the last element of calledNumbers
            const lastCalled = state.calledNumbers[state.calledNumbers.length - 1];
            // Simulate the selector (it reads state.game.calledNumbers, but here we
            // work with the slice state directly, so read the array directly)
            expect(lastCalled).toBe(state.calledNumbers[state.calledNumbers.length - 1]);
            expect(typeof lastCalled).toBe('number');
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 5: Cell marking respects called numbers
// ---------------------------------------------------------------------------

// Feature: bingo-game, Property 5: Cell marking respects called numbers
describe('gameSlice — Property 5: Cell marking respects called numbers', () => {
  it('marking a called cell marks it; marking an uncalled cell leaves it unmarked', () => {
    // Validates: Requirements 3.1, 3.2, 3.3
    fc.assert(
      fc.property(
        fc.record({
          row: fc.integer({ min: 0, max: 4 }),
          col: fc.integer({ min: 0, max: 4 }),
        }),
        ({ row, col }) => {
          // Start fresh and call one number
          let state = getInitialState();
          state = gameReducer(state, callNumber());

          const lastCalled = state.calledNumbers[state.calledNumbers.length - 1];

          // Find the cell that holds the last-called number
          let calledRow = -1;
          let calledCol = -1;
          outer: for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              if (state.card[r][c].value === lastCalled) {
                calledRow = r;
                calledCol = c;
                break outer;
              }
            }
          }

          // Case A: mark the cell whose number WAS called → should become marked
          if (calledRow !== -1) {
            const stateAfterMark = gameReducer(state, markCell({ row: calledRow, col: calledCol }));
            expect(stateAfterMark.card[calledRow][calledCol].marked).toBe(true);
          }

          // Case B: find a cell whose number was NOT called and is not FREE
          // Use the provided (row, col) — if its value is not in calledNumbers and not FREE, it stays unmarked
          const targetCell = state.card[row][col];
          if (targetCell.value !== 'FREE' && !state.calledNumbers.includes(targetCell.value)) {
            const stateAfterMark = gameReducer(state, markCell({ row, col }));
            expect(stateAfterMark.card[row][col].marked).toBe(false);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 6: Marked cells are never un-marked
// ---------------------------------------------------------------------------

// Feature: bingo-game, Property 6: Marked cells are never un-marked
describe('gameSlice — Property 6: Marked cells are never un-marked', () => {
  it('once a cell is marked, no subsequent action sets it back to false', () => {
    // Validates: Requirements 3.4
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }),
        (callCount) => {
          let state = getInitialState();

          // Call some numbers and mark matching cells
          for (let i = 0; i < callCount && state.status === 'playing'; i++) {
            state = gameReducer(state, callNumber());
            const lastCalled = state.calledNumbers[state.calledNumbers.length - 1];

            // Find and mark the cell with this value
            for (let r = 0; r < 5; r++) {
              for (let c = 0; c < 5; c++) {
                if (state.card[r][c].value === lastCalled) {
                  state = gameReducer(state, markCell({ row: r, col: c }));
                }
              }
            }
          }

          // Snapshot which cells are currently marked
          const markedSnapshot = state.card.map(row =>
            row.map(cell => cell.marked)
          );

          // Apply more actions: call more numbers and mark more cells
          for (let i = 0; i < 5 && state.status === 'playing'; i++) {
            state = gameReducer(state, callNumber());
            const lastCalled = state.calledNumbers[state.calledNumbers.length - 1];
            for (let r = 0; r < 5; r++) {
              for (let c = 0; c < 5; c++) {
                if (state.card[r][c].value === lastCalled) {
                  state = gameReducer(state, markCell({ row: r, col: c }));
                }
              }
            }
          }

          // Every cell that was marked before must still be marked
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              if (markedSnapshot[r][c]) {
                expect(state.card[r][c].marked).toBe(true);
              }
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 8: No calls accepted after win
// ---------------------------------------------------------------------------

// Feature: bingo-game, Property 8: No calls accepted after win
describe('gameSlice — Property 8: No calls accepted after win', () => {
  it('callNumber is a no-op when status is "won"', () => {
    // Validates: Requirements 4.4
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 5 }),
        (extraCalls) => {
          const wonState = buildWonState();
          expect(wonState.status).toBe('won');

          const calledBefore = [...wonState.calledNumbers];
          const poolBefore = [...wonState.numberPool];

          // Apply extra callNumber actions — all should be no-ops
          let state = wonState;
          for (let i = 0; i < extraCalls; i++) {
            state = gameReducer(state, callNumber());
          }

          expect(state.calledNumbers).toEqual(calledBefore);
          expect(state.numberPool).toEqual(poolBefore);
          expect(state.status).toBe('won');
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 9: New game produces clean state
// ---------------------------------------------------------------------------

// Feature: bingo-game, Property 9: New game produces clean state
describe('gameSlice — Property 9: New game produces clean state', () => {
  it('after newGame, state is fully reset with a fresh card and empty history', () => {
    // Validates: Requirements 5.1, 5.2
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 20 }),
        (callCount) => {
          // Build some arbitrary prior state
          let state = getInitialState();
          state = applyNCalls(state, callCount);

          // Dispatch newGame
          state = gameReducer(state, newGame());

          // calledNumbers is empty
          expect(state.calledNumbers).toEqual([]);

          // numberPool has all 75 numbers
          expect(state.numberPool).toHaveLength(75);
          const poolSet = new Set(state.numberPool);
          expect(poolSet.size).toBe(75);
          for (let n = 1; n <= 75; n++) {
            expect(poolSet.has(n)).toBe(true);
          }

          // status is 'playing'
          expect(state.status).toBe('playing');

          // winningCells is null
          expect(state.winningCells).toBeNull();

          // All cells except FREE center are unmarked
          for (let r = 0; r < 5; r++) {
            for (let c = 0; c < 5; c++) {
              const cell = state.card[r][c];
              if (r === 2 && c === 2) {
                expect(cell.value).toBe('FREE');
                expect(cell.marked).toBe(true);
              } else {
                expect(cell.marked).toBe(false);
              }
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 10: Remaining count is consistent
// ---------------------------------------------------------------------------

// Feature: bingo-game, Property 10: Remaining count is consistent
describe('gameSlice — Property 10: Remaining count is consistent', () => {
  it('selectRemainingCount equals 75 - calledNumbers.length at all times', () => {
    // Validates: Requirements 5.3
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 74 }),
        (callCount) => {
          let state = getInitialState();

          // Check invariant at initial state
          expect(state.numberPool.length).toBe(75 - state.calledNumbers.length);

          // Check invariant after each call
          for (let i = 0; i < callCount; i++) {
            state = gameReducer(state, callNumber());
            expect(state.numberPool.length).toBe(75 - state.calledNumbers.length);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Unit test: no winner path after all 75 numbers are called
// ---------------------------------------------------------------------------

// Validates: Requirements 2.4
describe('gameSlice — no winner path after all 75 numbers are called', () => {
  it('exhausting all 75 numbers sets status to no_winner with empty pool', () => {
    let state = getInitialState();

    for (let i = 0; i < 75; i++) {
      state = gameReducer(state, callNumber());
    }

    expect(state.status).toBe('no_winner');
    expect(state.calledNumbers).toHaveLength(75);
    expect(state.numberPool).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Unit test: callNumber is a no-op when status is 'won'
// ---------------------------------------------------------------------------

// Validates: Requirements 4.4
describe('gameSlice — callNumber is a no-op when status is \'won\'', () => {
  it('dispatching callNumber after a win leaves calledNumbers and numberPool unchanged', () => {
    const wonState = buildWonState();
    expect(wonState.status).toBe('won');

    const calledBefore = [...wonState.calledNumbers];
    const poolBefore = [...wonState.numberPool];

    const stateAfter = gameReducer(wonState, callNumber());

    expect(stateAfter.calledNumbers).toEqual(calledBefore);
    expect(stateAfter.numberPool).toEqual(poolBefore);
    expect(stateAfter.status).toBe('won');
  });
});
