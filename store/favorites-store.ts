'use client';

import { create } from 'zustand';

interface FavoritesState {
  saved: string[];
  toggleSave: (id: string) => void;
  isSaved: (id: string) => boolean;
  clearAll: () => void;
  count: () => number;
}

const STORAGE_KEY = 'sh_favorites';

function load(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function persist(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {}
}

export const useFavoritesStore = create<FavoritesState>((set, get) => ({
  saved: load(),

  toggleSave(id) {
    const curr = get().saved;
    const next = curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id];
    persist(next);
    set({ saved: next });
  },

  isSaved(id) {
    return get().saved.includes(id);
  },

  clearAll() {
    persist([]);
    set({ saved: [] });
  },

  count() {
    return get().saved.length;
  },
}));
