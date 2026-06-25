'use client';

import { useAppStore } from '@/store/app-store';
import { useFavoritesStore } from '@/store/favorites-store';
import { Icon } from '@/lib/Icon';
import { PromptCard } from './PromptCard';

interface FavoritesTabProps {
  toolIcons: Record<string, string>;
}

export function FavoritesTab({ toolIcons: _toolIcons }: FavoritesTabProps) {
  const { engine, setPromptsSubView } = useAppStore();
  const { saved, clearAll } = useFavoritesStore();

  type PromptResult = NonNullable<ReturnType<NonNullable<typeof engine>['getById']>>;
  const savedPrompts = saved
    .map((id) => engine?.getById(id))
    .filter((p): p is PromptResult => Boolean(p));

  if (saved.length === 0) {
    return (
      <div className="fav-empty">
        <div className="fav-empty-icon">⭐</div>
        <h3 className="fav-empty-title">No saved prompts yet</h3>
        <p className="fav-empty-desc">
          Click the ⭐ on any prompt card to save it here for quick access.
        </p>
        <button className="btn btn-primary" onClick={() => setPromptsSubView('browse')}>
          <Icon name="library" size={14} /> Browse Prompts
        </button>
      </div>
    );
  }

  return (
    <div className="fav-wrap">
      <div className="fav-header">
        <div>
          <h2 className="fav-title">⭐ Saved Prompts</h2>
          <p className="fav-sub">{savedPrompts.length} prompt{savedPrompts.length !== 1 ? 's' : ''} saved</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={clearAll}>
          <Icon name="close" size={13} /> Clear all
        </button>
      </div>
      <div id="prompts-grid">
        {savedPrompts.map((p, i) => (
          <PromptCard key={p.id} prompt={p} viewMode="grid" query="" index={i} />
        ))}
      </div>
    </div>
  );
}
