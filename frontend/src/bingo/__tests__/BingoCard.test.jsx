import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';

afterEach(cleanup);
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import BingoCard from '../BingoCard';
import gameReducer, { markCell } from '../gameSlice';

// Requirements: 3.1, 3.2, 3.3, 6.1, 6.2

function makeStore(preloadedState) {
  return configureStore({
    reducer: { game: gameReducer },
    preloadedState,
  });
}

/** Build a minimal 5×5 card for testing */
function makeCard(overrides = {}) {
  return Array.from({ length: 5 }, (_, r) =>
    Array.from({ length: 5 }, (_, c) => {
      if (r === 2 && c === 2) return { value: 'FREE', marked: true, winning: false };
      return { value: r * 5 + c + 1, marked: false, winning: false, ...overrides };
    })
  );
}

describe('BingoCard', () => {
  it('renders the BINGO header letters', () => {
    const store = makeStore({ game: { card: makeCard(), calledNumbers: [], numberPool: [], status: 'playing', winningCells: null } });
    render(<Provider store={store}><BingoCard /></Provider>);
    for (const letter of ['B', 'I', 'N', 'G', 'O']) {
      expect(screen.getAllByText(letter).length).toBeGreaterThan(0);
    }
  });

  it('renders a container with bingo-card class', () => {
    const store = makeStore({ game: { card: makeCard(), calledNumbers: [], numberPool: [], status: 'playing', winningCells: null } });
    const { container } = render(<Provider store={store}><BingoCard /></Provider>);
    expect(container.querySelector('.bingo-card')).not.toBeNull();
  });

  it('renders 25 cells (5×5 grid)', () => {
    const store = makeStore({ game: { card: makeCard(), calledNumbers: [], numberPool: [], status: 'playing', winningCells: null } });
    render(<Provider store={store}><BingoCard /></Provider>);
    expect(screen.getAllByRole('button').length).toBe(25);
  });

  it('dispatches markCell when clicking a called cell', () => {
    const card = makeCard();
    // Use a value that won't partially match other labels — row 4, col 4 = value 25
    const calledValue = card[4][4].value;
    const store = makeStore({ game: { card, calledNumbers: [calledValue], numberPool: [], status: 'playing', winningCells: null } });
    const dispatchSpy = vi.spyOn(store, 'dispatch');

    render(<Provider store={store}><BingoCard /></Provider>);
    const btn = screen.getByLabelText(`${calledValue}`);
    fireEvent.click(btn);

    expect(dispatchSpy).toHaveBeenCalledWith(markCell({ row: 4, col: 4 }));
  });

  it('adds invalid-click class temporarily when clicking an uncalled cell', () => {
    vi.useFakeTimers();
    const card = makeCard();
    const store = makeStore({ game: { card, calledNumbers: [], numberPool: [], status: 'playing', winningCells: null } });
    const { container } = render(<Provider store={store}><BingoCard /></Provider>);

    // Click cell (4,4) — value 25, not in calledNumbers
    const btn = screen.getByLabelText(`${card[4][4].value}`);
    fireEvent.click(btn);

    expect(container.querySelector('.invalid-click')).not.toBeNull();

    act(() => {
      vi.advanceTimersByTime(201);
    });
    expect(container.querySelector('.invalid-click')).toBeNull();

    vi.useRealTimers();
  });
});
