import { create } from 'zustand';

interface AppState {
  // TODO: Define your global state here
}

const useAppStore = create<AppState>()(() => ({
  // TODO: Define initial state and actions here
}));

export default useAppStore;
