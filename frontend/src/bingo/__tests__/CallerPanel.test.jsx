import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import CallerPanel from '../CallerPanel';
import gameReducer from '../gameSlice';

// Requirements: 4.4

afterEach(cleanup);

describe('CallerPanel', () => {
  it('Call Number button is disabled when status is "won"', () => {
    const store = configureStore({
      reducer: { game: gameReducer },
      preloadedState: {
        game: {
          card: [],
          calledNumbers: [],
          numberPool: [],
          status: 'won',
          winningCells: null,
        },
      },
    });

    render(
      <Provider store={store}>
        <CallerPanel />
      </Provider>
    );

    const button = screen.getByRole('button', { name: /call number/i });
    expect(button).toBeDisabled();
  });
});
