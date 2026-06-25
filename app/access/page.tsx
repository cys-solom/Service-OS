'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { LibraryType } from '@/lib/auth/useAccess';

/* ── Constants ──────────────────────────────────────────────────── */
const WA_NUM  = '201141661320';
const WA_BASE = `https://wa.me/${WA_NUM}?text=`;

const LIBS: Record<LibraryType, {
  name:   string;
  badge:  string;
  desc:   string;
  color:  string;
  glow:   string;
  waText: string;
  dest:   string;
}> = {
  prompts: {
    name:   'مكتبة البرومبتات',
    badge:  '15,000+ برومبت',
    desc:   'برومبتات احترافية مصنّفة لكل المجالات',
    color:  '#5DD62C',
    glow:   'rgba(93,214,44,.14)',
    waText: encodeURIComponent('مرحباً، أريد كود الوصول لمكتبة البرومبتات'),
    dest:   '/prompts',
  },
  workflows: {
    name:   'مكتبة قوالب n8n',
    badge:  '200+ قالب',
    desc:   'قوالب أتمتة جاهزة للتنفيذ الفوري',
    color:  '#5DD62C',
    glow:   'rgba(93,214,44,.14)',
    waText: encodeURIComponent('مرحباً، أريد كود الوصول لمكتبة قوالب n8n'),
    dest:   '/workflows',
  },
};

const STORAGE_KEY = (lib: LibraryType) => `sh_access_${lib}`;
const MAX_AGE_MS  = 30 * 24 * 60 * 60 * 1000;

function saveToken(lib: LibraryType, token: string) {
  localStorage.setItem(STORAGE_KEY(lib), JSON.stringify({ token, grantedAt: Date.now() }));
}
function hasAccess(lib: LibraryType): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY(lib));
    if (!raw) return false;
    const { grantedAt } = JSON.parse(raw);
    return Date.now() - grantedAt < MAX_AGE_MS;
  } catch { return false; }
}

/* ── OTP Boxes ──────────────────────────────────────────────────── */
function CodeBoxes({ value, onChange, disabled, color }: {
  value: string; onChange: (v: string) => void;
  disabled: boolean; color: string;
}) {
  const LEN  = 8;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const refs = Array.from({ length: LEN }, () => useRef<HTMLInputElement>(null));

  const handleChange = (i: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const ch = e.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-1);
    const arr = value.padEnd(LEN, ' ').split('').slice(0, LEN);
    arr[i] = ch || ' ';
    onChange(arr.join('').trimEnd());
    if (ch && i < LEN - 1) refs[i + 1].current?.focus();
  };
  const handleKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !refs[i].current?.value && i > 0)
      refs[i - 1].current?.focus();
  };
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text')
      .replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, LEN);
    onChange(pasted);
    refs[Math.min(pasted.length, LEN - 1)].current?.focus();
  };

  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', direction: 'ltr' }}>
      {Array.from({ length: LEN }, (_, i) => {
        const ch = value[i] ?? '';
        const filled = ch.trim() !== '';
        return (
          <input
            key={i} ref={refs[i]}
            type="text" inputMode="text" maxLength={1}
            value={ch === ' ' ? '' : ch}
            disabled={disabled}
            onChange={e => handleChange(i, e)}
            onKeyDown={e => handleKeyDown(i, e)}
            onPaste={handlePaste}
            aria-label={`الخانة ${i + 1}`}
            style={{
              width: 42, height: 52, textAlign: 'center',
              fontFamily: "'Inter', monospace", fontSize: 19, fontWeight: 800,
              background: filled ? `${color}12` : 'rgba(248,248,248,.04)',
              border: `1.5px solid ${filled ? color + '55' : 'rgba(248,248,248,.1)'}`,
              borderRadius: 10, color: filled ? color : 'rgba(248,248,248,.4)',
              outline: 'none', caretColor: color,
              transition: 'border-color .15s, background .15s, box-shadow .15s',
            }}
            onFocus={e => {
              e.target.style.borderColor = color;
              e.target.style.boxShadow   = `0 0 0 3px ${color}22`;
            }}
            onBlur={e => {
              const v = refs[i].current?.value ?? '';
              e.target.style.borderColor = v ? color + '55' : 'rgba(248,248,248,.1)';
              e.target.style.boxShadow   = 'none';
            }}
          />
        );
      })}
    </div>
  );
}

/* ── Step 1: Library Selector ───────────────────────────────────── */
function LibrarySelector({ onSelect }: { onSelect: (lib: LibraryType) => void }) {
  return (
    <div style={{
      minHeight: '100vh', background: '#0F0F0F',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, fontFamily: "'Cairo', system-ui, sans-serif", direction: 'rtl',
    }}>
      {/* Dot grid */}
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        backgroundImage: 'radial-gradient(circle, rgba(248,248,248,.05) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }} />

      {/* Glow center */}
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: 600, height: 600, borderRadius: '50%', pointerEvents: 'none', zIndex: 0,
        background: 'radial-gradient(circle, rgba(93,214,44,.07) 0%, transparent 65%)',
      }} />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 520 }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'linear-gradient(150deg,#5DD62C,#337418)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Inter',sans-serif", fontWeight: 900, fontSize: 13, color: '#0a130a',
              boxShadow: '0 0 0 1px rgba(93,214,44,.3), 0 4px 16px rgba(93,214,44,.22)',
            }}>SH</div>
            <div>
              <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 15, fontWeight: 800, color: '#F8F8F8', letterSpacing: -.3 }}>Service Hub</div>
              <div style={{ fontSize: 9, fontWeight: 600, color: 'rgba(248,248,248,.3)', letterSpacing: '.12em', textTransform: 'uppercase' }}>AI Platform</div>
            </div>
          </Link>
        </div>

        {/* Heading */}
        <h1 style={{
          fontFamily: "'Inter',sans-serif",
          fontSize: 26, fontWeight: 900, letterSpacing: -.6,
          color: '#F8F8F8', textAlign: 'center', margin: '0 0 8px',
        }}>
          اختر المكتبة
        </h1>
        <p style={{
          fontSize: 14, color: 'rgba(248,248,248,.38)',
          textAlign: 'center', margin: '0 0 36px',
          fontFamily: "'Tajawal',system-ui,sans-serif",
          lineHeight: 1.7,
        }}>
          كل مكتبة تحتاج كود وصول منفصل يصلك بعد الاشتراك
        </p>

        {/* Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {(Object.entries(LIBS) as [LibraryType, typeof LIBS[LibraryType]][]).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => onSelect(key)}
              style={{
                width: '100%',
                background: '#1c1c1c',
                border: `1px solid ${cfg.color}20`,
                borderRadius: 18,
                padding: '22px 28px',
                display: 'flex', alignItems: 'center', gap: 18,
                cursor: 'pointer', textAlign: 'right',
                transition: 'all .2s',
                position: 'relative', overflow: 'hidden',
              }}
              onMouseEnter={e => {
                const el = e.currentTarget;
                el.style.borderColor = cfg.color + '44';
                el.style.background  = cfg.color + '08';
                el.style.transform   = 'translateY(-2px)';
                el.style.boxShadow   = `0 12px 40px rgba(0,0,0,.4), 0 0 0 1px ${cfg.color}22`;
              }}
              onMouseLeave={e => {
                const el = e.currentTarget;
                el.style.borderColor = cfg.color + '20';
                el.style.background  = '#1c1c1c';
                el.style.transform   = 'none';
                el.style.boxShadow   = 'none';
              }}
            >
              {/* Top accent */}
              <div style={{
                position: 'absolute', top: 0, left: '15%', right: '15%', height: 1,
                background: `linear-gradient(90deg,transparent,${cfg.color}55,transparent)`,
              }} />

              {/* Icon */}
              <div style={{
                width: 52, height: 52, borderRadius: 14, flexShrink: 0,
                background: `${cfg.color}14`, border: `1px solid ${cfg.color}28`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: cfg.color,
              }}>
                {key === 'prompts' ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
                       strokeLinecap="round" strokeLinejoin="round" style={{ width: 24, height: 24 }}>
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
                       strokeLinecap="round" strokeLinejoin="round" style={{ width: 24, height: 24 }}>
                    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/>
                    <circle cx="18" cy="19" r="3"/>
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                  </svg>
                )}
              </div>

              {/* Text */}
              <div style={{ flex: 1 }}>
                <div style={{
                  fontSize: 9, fontWeight: 900, letterSpacing: '.16em',
                  textTransform: 'uppercase', color: cfg.color, marginBottom: 5,
                }}>
                  {cfg.badge}
                </div>
                <div style={{
                  fontFamily: "'Inter',sans-serif",
                  fontSize: 17, fontWeight: 800, color: '#F8F8F8',
                  letterSpacing: -.3, marginBottom: 4,
                }}>
                  {cfg.name}
                </div>
                <div style={{
                  fontSize: 13, color: 'rgba(248,248,248,.4)',
                  fontFamily: "'Tajawal',system-ui,sans-serif",
                }}>
                  {cfg.desc}
                </div>
              </div>

              {/* Arrow */}
              <div style={{ color: 'rgba(248,248,248,.25)', flexShrink: 0 }}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M7 13l4-4-4-4" stroke="currentColor" strokeWidth="1.6"
                        strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </button>
          ))}
        </div>

        {/* Back */}
        <div style={{ textAlign: 'center', marginTop: 28 }}>
          <Link href="/" style={{
            fontSize: 13, color: 'rgba(248,248,248,.22)',
            textDecoration: 'none', fontFamily: "'Tajawal',system-ui,sans-serif",
          }}>
            ← العودة للرئيسية
          </Link>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@700;800;900&family=Inter:wght@700;800;900&family=Tajawal:wght@400;500&display=swap');
      `}</style>
    </div>
  );
}

/* ── Step 2: Code Entry ─────────────────────────────────────────── */
function CodeEntry({ lib, onBack }: { lib: LibraryType; onBack: () => void }) {
  const router  = useRouter();
  const cfg     = LIBS[lib];

  const [code,    setCode]    = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [shake,   setShake]   = useState(false);

  /* If already has access, redirect immediately */
  useEffect(() => {
    if (hasAccess(lib)) router.replace(cfg.dest);
  }, [lib, cfg.dest, router]);

  const submit = async () => {
    const clean = code.trim().replace(/\s/g, '');
    if (clean.length < 3) { setError('أدخل الكود أولاً.'); return; }
    setError(''); setLoading(true);
    try {
      const res  = await fetch('/api/validate-access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean, library: lib }),
      });
      const data = await res.json() as { ok: boolean; token?: string; error?: string };
      if (data.ok && data.token) {
        saveToken(lib, data.token);
        router.push(cfg.dest);
      } else {
        const msgs: Record<string, string> = {
          invalid_code:  'الكود غير صحيح. تحقق وأعد المحاولة.',
          missing_fields:'أدخل الكود أولاً.',
          server_error:  'خطأ في الخادم. أعد المحاولة.',
        };
        setError(msgs[data.error ?? ''] ?? 'حدث خطأ. أعد المحاولة.');
        setShake(true); setTimeout(() => setShake(false), 500);
      }
    } catch {
      setError('تعذّر الاتصال. تحقق من الإنترنت.');
      setShake(true); setTimeout(() => setShake(false), 500);
    } finally { setLoading(false); }
  };

  const clean = code.trim().replace(/\s/g, '');
  const ready = clean.length >= 3 && !loading;

  return (
    <div style={{
      minHeight: '100vh', background: '#0F0F0F',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, fontFamily: "'Cairo',system-ui,sans-serif", direction: 'rtl',
    }}>
      {/* Glow */}
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: 700, height: 700, borderRadius: '50%', pointerEvents: 'none', zIndex: 0,
        background: `radial-gradient(circle, ${cfg.glow} 0%, transparent 65%)`,
      }} />
      <div style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
        backgroundImage: 'radial-gradient(circle, rgba(248,248,248,.05) 1px, transparent 1px)',
        backgroundSize: '28px 28px',
      }} />

      {/* Card */}
      <div style={{
        position: 'relative', zIndex: 1,
        width: '100%', maxWidth: 470,
        background: '#1c1c1c',
        border: `1px solid ${cfg.color}20`,
        borderRadius: 24, padding: '50px 42px',
        boxShadow: `0 40px 100px rgba(0,0,0,.65), 0 0 0 1px ${cfg.color}10`,
        animation: shake ? 'shake .45s ease' : undefined,
      }}>
        {/* Top accent */}
        <div style={{
          position: 'absolute', top: 0, left: '8%', right: '8%', height: 2,
          background: `linear-gradient(90deg,transparent,${cfg.color},transparent)`,
        }} />

        {/* Back button */}
        <button onClick={onBack} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 12.5, color: 'rgba(248,248,248,.3)',
          fontFamily: "'Tajawal',system-ui,sans-serif",
          marginBottom: 28, padding: 0, transition: 'color .15s',
        }}
        onMouseEnter={e => (e.currentTarget.style.color = 'rgba(248,248,248,.65)')}
        onMouseLeave={e => (e.currentTarget.style.color = 'rgba(248,248,248,.3)')}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M9 3L5 7l4 4" stroke="currentColor" strokeWidth="1.5"
                  strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          تغيير المكتبة
        </button>

        {/* Icon */}
        <div style={{
          width: 64, height: 64, borderRadius: 18, margin: '0 auto 20px',
          background: `${cfg.color}12`, border: `1px solid ${cfg.color}28`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: cfg.color,
        }}>
          {lib === 'prompts' ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
                 strokeLinecap="round" strokeLinejoin="round" style={{ width: 28, height: 28 }}>
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
                 strokeLinecap="round" strokeLinejoin="round" style={{ width: 28, height: 28 }}>
              <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/>
              <circle cx="18" cy="19" r="3"/>
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
            </svg>
          )}
        </div>

        {/* Titles */}
        <h2 style={{
          fontFamily: "'Inter',sans-serif",
          fontSize: 21, fontWeight: 900, letterSpacing: -.5,
          color: '#F8F8F8', textAlign: 'center', margin: '0 0 5px',
        }}>
          {cfg.name}
        </h2>
        <p style={{
          fontSize: 13.5, color: 'rgba(248,248,248,.35)',
          textAlign: 'center', margin: '0 0 30px',
          fontFamily: "'Tajawal',system-ui,sans-serif",
        }}>
          {cfg.desc}
        </p>

        {/* Code label */}
        <div style={{
          fontSize: 10, fontWeight: 900, letterSpacing: '.18em',
          textTransform: 'uppercase', color: cfg.color,
          textAlign: 'center', marginBottom: 14,
        }}>
          أدخل كود الوصول
        </div>

        {/* OTP boxes */}
        <CodeBoxes value={code} onChange={setCode} disabled={loading} color={cfg.color} />

        <p style={{
          fontSize: 11, color: 'rgba(248,248,248,.18)',
          textAlign: 'center', marginTop: 9, direction: 'ltr',
          fontFamily: "'Inter',monospace", letterSpacing: .5,
        }}>
          8 characters · letters &amp; numbers only
        </p>

        {/* Error */}
        {error && (
          <div style={{
            marginTop: 14, padding: '10px 16px',
            background: 'rgba(239,68,68,.07)', border: '1px solid rgba(239,68,68,.2)',
            borderRadius: 10, fontSize: 13.5, color: '#f87171',
            textAlign: 'center', fontFamily: "'Tajawal',system-ui,sans-serif",
            lineHeight: 1.6,
          }}>
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          onClick={submit}
          disabled={!ready}
          style={{
            width: '100%', height: 50, marginTop: 22,
            background: ready
              ? `linear-gradient(160deg,${cfg.color} 0%,${cfg.color}cc 100%)`
              : 'rgba(248,248,248,.05)',
            border: 'none', borderRadius: 13,
            fontSize: 15.5, fontWeight: 800,
            fontFamily: "'Cairo',system-ui,sans-serif",
            color: ready ? '#0a130a' : 'rgba(248,248,248,.18)',
            cursor: ready ? 'pointer' : 'not-allowed',
            transition: 'all .2s',
            boxShadow: ready ? `0 6px 24px ${cfg.color}40` : 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          }}
        >
          {loading ? (
            <>
              <span style={{
                width: 16, height: 16, borderRadius: '50%',
                border: '2px solid currentColor', borderTopColor: 'transparent',
                display: 'inline-block', animation: 'spin .6s linear infinite',
              }} />
              جاري التحقق...
            </>
          ) : `دخول ${cfg.name} →`}
        </button>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '26px 0 20px' }}>
          <div style={{ flex: 1, height: 1, background: 'rgba(248,248,248,.06)' }} />
          <span style={{ fontSize: 11, color: 'rgba(248,248,248,.18)', fontWeight: 700, letterSpacing: '.1em', textTransform: 'uppercase' }}>
            ليس لديك كود؟
          </span>
          <div style={{ flex: 1, height: 1, background: 'rgba(248,248,248,.06)' }} />
        </div>

        {/* WhatsApp */}
        <a
          href={`${WA_BASE}${cfg.waText}`}
          target="_blank" rel="noopener noreferrer"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9,
            width: '100%', height: 46,
            background: 'rgba(34,197,94,.06)', border: '1px solid rgba(34,197,94,.18)',
            borderRadius: 12, fontSize: 14, fontWeight: 700,
            fontFamily: "'Cairo',system-ui,sans-serif",
            color: '#4ade80', textDecoration: 'none', transition: 'background .18s',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(34,197,94,.12)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'rgba(34,197,94,.06)')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#4ade80" aria-hidden>
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          احصل على كودك عبر واتساب
        </a>
      </div>

      <style>{`
        @keyframes shake {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-8px)} 40%{transform:translateX(8px)}
          60%{transform:translateX(-5px)} 80%{transform:translateX(5px)}
        }
        @keyframes spin { to{transform:rotate(360deg)} }
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@700;800;900&family=Inter:wght@700;800;900&family=Tajawal:wght@400;500&display=swap');
      `}</style>
    </div>
  );
}

/* ── Main Page ──────────────────────────────────────────────────── */
function AccessPageInner() {
  const params  = useSearchParams();
  const libParam = params.get('lib') as LibraryType | null;

  /* Step: 'select' | 'code' */
  const [step, setStep] = useState<'select' | 'code'>(
    libParam === 'prompts' || libParam === 'workflows' ? 'code' : 'select'
  );
  const [selectedLib, setSelectedLib] = useState<LibraryType>(
    libParam === 'workflows' ? 'workflows' : 'prompts'
  );

  const handleSelect = (lib: LibraryType) => {
    setSelectedLib(lib);
    setStep('code');
  };

  if (step === 'select') return <LibrarySelector onSelect={handleSelect} />;
  return <CodeEntry lib={selectedLib} onBack={() => setStep('select')} />;
}

export default function AccessPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: '#0F0F0F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', border: '2px solid #5DD62C', borderTopColor: 'transparent', animation: 'spin .7s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    }>
      <AccessPageInner />
    </Suspense>
  );
}
