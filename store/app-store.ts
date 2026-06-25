'use client';

import { create } from 'zustand';
import { SearchEngine } from '@/lib/search-engine';
import type { Prompt, FilterState, CurrentView, PromptsSubView, ViewMode } from '@/data/types';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppState {
  // Navigation
  currentView: CurrentView;
  promptsSubView: PromptsSubView;
  viewMode: ViewMode;
  currentPage: number;
  PAGE_SIZE: number;

  // Search engine
  engine: SearchEngine | null;
  results: Prompt[];

  // Command palette
  searchOpen: boolean;

  // Toast
  toasts: Toast[];

  // Admin
  isAdmin: boolean;

  // Init
  initEngine: (db: Prompt[]) => void;
  mergePrompts: (newPrompts: Prompt[]) => void;

  // Navigation
  navigateTo: (view: CurrentView) => void;
  setRouteView: (view: CurrentView) => void;
  setPromptsSubView: (tab: PromptsSubView) => void;
  setViewMode: (mode: ViewMode) => void;

  // Filters
  setFilter: (key: keyof FilterState, value: string) => void;
  handleSearch: (query: string) => void;
  resetFilters: () => void;
  getFilters: () => FilterState;

  // Pagination (kept for backwards compat, VirtualGrid handles auto-load)
  loadMore: () => void;

  // Command palette
  openSearch: () => void;
  closeSearch: () => void;

  // Toast
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;

  // Admin
  loginAdmin: (user: string, pass: string) => boolean;
  logoutAdmin: () => void;
}

/** Debounce timer for search */
let _searchTimer: ReturnType<typeof setTimeout> | null = null;

export const useAppStore = create<AppState>((set, get) => ({
  currentView: 'dashboard',
  promptsSubView: 'overview',
  viewMode: 'grid',
  currentPage: 1,
  PAGE_SIZE: 48,
  engine: null,
  results: [],
  searchOpen: false,
  toasts: [],
  isAdmin: false,

  initEngine(db) {
    const engine = new SearchEngine(db);
    set({ engine, results: engine.getResults() });
  },

  mergePrompts(newPrompts) {
    const { engine } = get();
    if (!engine) return;
    engine.mergePrompts(newPrompts);
    set({ results: engine.getResults() });
  },

  navigateTo(view) {
    set({ currentView: view, currentPage: 1 });
    if (view === 'library') {
      const { engine } = get();
      if (engine) set({ results: engine.getResults() });
    }
  },

  setRouteView(view) {
    set({ currentView: view, currentPage: 1 });
    if (view === 'library') {
      const { engine } = get();
      if (engine) set({ results: engine.getResults() });
    }
  },

  setPromptsSubView(tab) {
    set({ promptsSubView: tab, currentPage: 1, currentView: 'library' });
    const { engine } = get();
    if (engine) set({ results: engine.getResults() });
  },

  setViewMode(mode) {
    set({ viewMode: mode });
  },

  setFilter(key, value) {
    const { engine } = get();
    if (!engine) return;
    switch (key) {
      case 'goalCategory': engine.filterByGoalCategory(value); break;
      case 'jobRole':      engine.filterByJobRole(value); break;
      case 'tool':         engine.filterByTool(value); break;
      case 'industry':     engine.filterByIndustry(value); break;
      case 'useCase':      engine.filterByUseCase(value); break;
      case 'outputType':   engine.filterByOutputType(value); break;
      case 'userType':     engine.filterByUserType(value); break;
      case 'promptPack':   engine.filterByPromptPack(value); break;
      case 'workflowType': engine.filterByWorkflowType(value); break;
      case 'bestFor':      engine.filterByBestFor(value); break;
      case 'difficulty':   engine.filterByDifficulty(value); break;
      case 'timeSaved':    engine.filterByTimeSaved(value); break;
      case 'beginnerFriendly': engine.filterByBeginnerFriendly(value); break;
      case 'trending':     engine.filterByTrending(value); break;
      case 'mostPopular':  engine.filterByMostPopular(value); break;
      case 'qualityScore': engine.filterByQualityScore(value); break;
      case 'sortBy':       engine.sort(value); break;
      case 'query':        engine.search(value); break;
    }
    set({ results: engine.getResults(), currentPage: 1 });
  },

  /** Debounced full-text search — waits 250ms, does NOT force navigate */
  handleSearch(query) {
    if (_searchTimer) clearTimeout(_searchTimer);
    _searchTimer = setTimeout(() => {
      const { engine } = get();
      if (!engine) return;
      engine.search(query);
      set({ results: engine.getResults(), currentPage: 1 });
    }, 250);
  },

  resetFilters() {
    const { engine } = get();
    if (!engine) return;
    engine.reset();
    set({ results: engine.getResults(), currentPage: 1 });
  },

  getFilters() {
    const { engine } = get();
    return engine?.getFilters() ?? {
      query: '', goalCategory: 'all', jobRole: 'all', tool: 'all', sortBy: 'quality',
      industry: 'all', useCase: 'all', outputType: 'all', userType: 'all',
      promptPack: 'all', workflowType: 'all', bestFor: 'all', difficulty: 'all', timeSaved: 'all',
      beginnerFriendly: 'all', trending: 'all', mostPopular: 'all', qualityScore: 'all',
    };
  },

  loadMore() {
    set((s) => ({ currentPage: s.currentPage + 1 }));
  },

  openSearch()  { set({ searchOpen: true }); },
  closeSearch() { set({ searchOpen: false }); },

  showToast(message, type = 'success') {
    const id = Math.random().toString(36).slice(2);
    set((s) => ({ toasts: [...s.toasts, { id, message, type }] }));
    setTimeout(() => get().removeToast(id), 3500);
  },

  removeToast(id) {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
  },

  loginAdmin(user, pass) {
    if (user === 'admin' && pass === 'admin') {
      set({ isAdmin: true });
      return true;
    }
    return false;
  },

  logoutAdmin() {
    set({ isAdmin: false });
  },
}));
