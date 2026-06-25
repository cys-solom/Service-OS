'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import { PromptCard } from './PromptCard';
import type { Prompt } from '@/data/types';

const PAGE = 24; // cards rendered per "page"
const PRELOAD = 2; // pages to keep rendered ahead of viewport

interface VirtualGridProps {
  prompts: Prompt[];
  viewMode: 'grid' | 'list';
  query: string;
}

export function VirtualGrid({ prompts, viewMode, query }: VirtualGridProps) {
  const [visiblePages, setVisiblePages] = useState(1);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset visible pages when the prompts list changes (new search/filter)
  const prevPromptsRef = useRef(prompts);
  useEffect(() => {
    if (prevPromptsRef.current !== prompts) {
      prevPromptsRef.current = prompts;
      setVisiblePages(1); // reset pagination without scrolling
    }
  }, [prompts]);

  const visibleCount = Math.min(visiblePages * PAGE, prompts.length);
  const visible = useMemo(
    () => prompts.slice(0, visibleCount),
    [prompts, visibleCount]
  );
  const hasMore = visibleCount < prompts.length;

  // IntersectionObserver — load more when sentinel enters viewport
  useEffect(() => {
    if (!hasMore || !sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisiblePages((p) => p + PRELOAD);
        }
      },
      { rootMargin: '400px' } // start loading 400px before bottom
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, visibleCount]);

  if (prompts.length === 0) return null;

  return (
    <div ref={containerRef}>
      <div
        id="prompts-grid"
        className={viewMode === 'list' ? 'list-view' : ''}
      >
        {visible.map((p, i) => (
          <PromptCard
            key={p.id}
            prompt={p}
            viewMode={viewMode}
            query={query}
            index={i}
          />
        ))}
      </div>

      {/* Sentinel + progress bar */}
      {hasMore && (
        <div ref={sentinelRef} className="vg-sentinel">
          <div className="vg-progress-bar">
            <div
              className="vg-progress-fill"
              style={{ width: `${(visibleCount / prompts.length) * 100}%` }}
            />
          </div>
          <div className="vg-sentinel-label">
            Showing {visibleCount.toLocaleString()} of {prompts.length.toLocaleString()}
            <span className="vg-loading-dots">
              <span /><span /><span />
            </span>
          </div>
        </div>
      )}

      {!hasMore && prompts.length > 0 && (
        <div className="vg-done">
          <span className="vg-done-icon">✓</span>
          All {prompts.length.toLocaleString()} prompts loaded
        </div>
      )}
    </div>
  );
}
