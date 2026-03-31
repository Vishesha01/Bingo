import { configureStore } from '@reduxjs/toolkit';
import gameReducer from './gameSlice';
import { saveState, loadState } from './persistence';

const persistedState = loadState();

const store = configureStore({
  reducer: { game: gameReducer },
  ...(persistedState !== null ? { preloadedState: { game: persistedState } } : {}),
});

store.subscribe(() => {
  saveState(store.getState());
});

export default store;
