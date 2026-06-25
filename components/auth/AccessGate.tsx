'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LibraryType } from '@/lib/auth/useAccess';

const STORAGE_KEY = (lib: LibraryType) => `sh_access_${lib}`;
const MAX_AGE_MS  = 30 * 24 * 60 * 60 * 1000;

function hasAccess(lib: LibraryType): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(lib));
    if (!raw) return false;
    const { grantedAt } = JSON.parse(raw);
    return Date.now() - grantedAt < MAX_AGE_MS;
  } catch { return false; }
}

/**
 * AccessGate — checks localStorage for a valid token.
 * If no token: redirects to /access?lib=X.
 * Shows children immediately on SSR to avoid hydration mismatch.
 */
export function AccessGate({
  library,
  children,
}: {
  library: LibraryType;
  children: React.ReactNode;
}) {
  const router = useRouter();
  // Start as "granted" to avoid SSR flash; gate check runs client-side only
  const [checked, setChecked] = useState(false);
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    const ok = hasAccess(library);
    setGranted(ok);
    setChecked(true);
    if (!ok) {
      router.replace(`/access?lib=${library}`);
    }
  }, [library, router]);

  // Server-side or before check: render children (avoids white flash)
  if (!checked) {
    return <>{children}</>;
  }

  // After check: if no access show spinner while redirect is in-flight
  if (!granted) {
    return (
      <div style={{
        minHeight: '100vh', background: '#0F0F0F',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 16,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: '50%',
          border: '2.5px solid #5DD62C',
          borderTopColor: 'transparent',
          animation: 'spin .7s linear infinite',
        }} />
        <span style={{ fontSize: 13, color: 'rgba(248,248,248,.4)', fontFamily: "'Cairo', sans-serif" }}>
          جارٍ التحقق من الوصول…
        </span>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  return <>{children}</>;
}
