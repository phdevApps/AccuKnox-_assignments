import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import dashboard, { initialState } from './dashboardSlice';
import { loadChanges, saveChanges } from './storage';

/** Creates the store with the user's saved changes, and saves them again whenever they change. */
export function createStore() {
  const store = configureStore({
    reducer: { dashboard },
    preloadedState: { dashboard: { ...initialState, changes: loadChanges() } },
  });

  let saved = store.getState().dashboard.changes;
  store.subscribe(() => {
    const { changes } = store.getState().dashboard;
    if (changes === saved) return;
    saved = changes;
    saveChanges(changes);
  });

  return store;
}

type Store = ReturnType<typeof createStore>;

export const useAppDispatch = useDispatch.withTypes<Store['dispatch']>();
export const useAppSelector = useSelector.withTypes<ReturnType<Store['getState']>>();
