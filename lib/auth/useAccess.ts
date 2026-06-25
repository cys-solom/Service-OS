'use client';

import { useState, useEffect, useCallback } from 'react';

export type LibraryType = 'prompts' | 'workflows';

const STORAGE_KEY = (lib: LibraryType) => `sh_access_${lib}`;
const MAX_AGE_MS  = 30 * 24 * 60 * 60 * 1000; // 30 days

interface StoredAccess {
  token: string;
  grantedAt: number;
}

function readStored(lib: LibraryType): StoredAccess | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(lib));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAccess;
    if (Date.now() - parsed.grantedAt > MAX_AGE_MS) {
      localStorage.removeItem(STORAGE_KEY(lib));
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * useAccess — manages access-code state for a given library.
 *
 * Returns:
 *   granted   — whether the user has a valid stored token
 *   loading   — true while verifying stored token on mount
 *   error     — last validation error message
 *   validate  — async function to submit a code
 *   revoke    — clears stored access (logout from library)
 */
export function useAccess(library: LibraryType) {
  const [granted,  setGranted]  = useState(false);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState<string | null>(null);
  const [submitting, setSub]    = useState(false);

  /* On mount — check localStorage */
  useEffect(() => {
    const stored = readStored(library);
    setGranted(!!stored);
    setLoading(false);
  }, [library]);

  /** Submit a code to the server */
  const validate = useCallback(async (code: string) => {
    setError(null);
    setSub(true);
    try {
      const res  = await fetch('/api/validate-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim(), library }),
      });
      const data = await res.json() as { ok: boolean; token?: string; error?: string };

      if (data.ok && data.token) {
        const stored: StoredAccess = { token: data.token, grantedAt: Date.now() };
        localStorage.setItem(STORAGE_KEY(library), JSON.stringify(stored));
        setGranted(true);
      } else {
        const msgs: Record<string, string> = {
          invalid_code:    'الكود غير صحيح. تحقق من الكود وأعد المحاولة.',
          missing_fields:  'أدخل الكود أولاً.',
          invalid_library: 'خطأ في النظام.',
          server_error:    'خطأ في الخادم. حاول مجدداً.',
        };
        setError(msgs[data.error ?? ''] ?? 'حدث خطأ. أعد المحاولة.');
      }
    } catch {
      setError('تعذّر الاتصال بالخادم. تحقق من الاتصال.');
    } finally {
      setSub(false);
    }
  }, [library]);

  /** Clear access token */
  const revoke = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY(library));
    setGranted(false);
  }, [library]);

  return { granted, loading, error, submitting, validate, revoke };
}
