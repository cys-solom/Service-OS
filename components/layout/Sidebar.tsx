'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useAppStore } from '@/store/app-store';
import { Icon } from '@/lib/Icon';
import type { CurrentView } from '@/data/types';

interface SidebarProps {
  currentView: CurrentView;
}

/* Only 2 sections: Prompts & n8n Workflows */
const NAV_ITEMS = [
  { view: 'library'   as CurrentView, href: '/prompts',   icon: 'library',  labelKey: 'nav_library'   },
  { view: 'workflows' as CurrentView, href: '/workflows', icon: 'workflow', labelKey: 'nav_workflows'  },
];

export function Sidebar({ currentView }: SidebarProps) {
  const t        = useTranslations();
  const pathname = usePathname();
  const { navigateTo } = useAppStore();

  const isPromptsActive   = currentView === 'library'   || pathname.startsWith('/prompts');
  const isWorkflowsActive = currentView === 'workflows' || pathname.startsWith('/workflows');

  return (
    <aside id="sidebar" className="sidebar">

      {/* ── Brand ── */}
      <Link href="/" className="sidebar-brand">
        <div className="sidebar-logo" style={{
          background: 'linear-gradient(150deg,#5DD62C,#337418)',
          fontSize: 11,
          letterSpacing: -0.5,
        }}>
          SH
        </div>
        <div className="sidebar-brand-text">
          <div className="sidebar-brand-name">Service Hub</div>
          <div className="sidebar-brand-sub">AI & Automation OS</div>
        </div>
      </Link>

      {/* ── Nav ── */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-label">WORKSPACE</div>

        {/* Prompts */}
        <Link
          className={`sidebar-item${isPromptsActive ? ' active' : ''}`}
          href="/prompts"
          onClick={() => navigateTo('library')}
        >
          <span className="sidebar-item-icon">
            <Icon name="library" size={16} />
          </span>
          <span className="sidebar-item-label">{t(NAV_ITEMS[0].labelKey as Parameters<typeof t>[0])}</span>
          {isPromptsActive && <span className="sidebar-item-indicator" />}
        </Link>

        {/* n8n Workflows */}
        <Link
          className={`sidebar-item${isWorkflowsActive ? ' active' : ''}`}
          href="/workflows"
          onClick={() => navigateTo('workflows')}
        >
          <span className="sidebar-item-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="3" cy="8" r="2" stroke="currentColor" strokeWidth="1.3"/>
              <circle cx="13" cy="3" r="2" stroke="currentColor" strokeWidth="1.3"/>
              <circle cx="13" cy="13" r="2" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M5 7.5l6-4M5 8.5l6 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          </span>
          <span className="sidebar-item-label">n8n Workflows</span>
          {isWorkflowsActive && <span className="sidebar-item-indicator" />}
        </Link>

        {/* Back to Landing */}
        <div className="sidebar-section-label" style={{ marginTop: 16 }}>NAVIGATION</div>
        <Link
          className={`sidebar-item${pathname === '/' ? ' active' : ''}`}
          href="/"
        >
          <span className="sidebar-item-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 8l6-6 6 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M4 6v7h8V6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <span className="sidebar-item-label">Home</span>
          {pathname === '/' && <span className="sidebar-item-indicator" />}
        </Link>
      </nav>

      {/* ── Footer ── */}
      <div className="sidebar-footer">
        <div className="sidebar-footer-brand">
          <div className="sidebar-footer-dot" style={{ background: '#5DD62C' }} />
          <span>SERVICE HUB v1.0</span>
        </div>
        <div className="sidebar-footer-version">AI OS</div>
      </div>
    </aside>
  );
}
