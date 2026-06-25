'use client';

/* ──────────────────────────────────────────────────────────────────────────
   PromptBuilder — Under Development Screen
   Shows a polished "coming soon" state instead of the WIP builder UI.
────────────────────────────────────────────────────────────────────────── */

export function PromptBuilder() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '64px 32px',
      textAlign: 'center',
      gap: 28,
      minHeight: 420,
    }}>

      {/* Animated icon */}
      <div style={{
        width: 88,
        height: 88,
        borderRadius: '50%',
        background: 'rgba(93,214,44,0.08)',
        border: '2px solid rgba(93,214,44,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 38,
        animation: 'pb-pulse 2.4s ease-in-out infinite',
        position: 'relative',
      }}>
        🛠️
        {/* Orbiting dot */}
        <span style={{
          position: 'absolute',
          top: 6,
          right: 6,
          width: 12,
          height: 12,
          borderRadius: '50%',
          background: '#5DD62C',
          boxShadow: '0 0 8px rgba(93,214,44,0.6)',
          animation: 'pb-orbit 2.4s ease-in-out infinite',
        }} />
      </div>

      {/* Badge */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
        padding: '5px 14px',
        background: 'rgba(93,214,44,0.08)',
        border: '1px solid rgba(93,214,44,0.2)',
        borderRadius: 99,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: '#5DD62C',
      }}>
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: '#5DD62C',
          animation: 'pb-blink 1.2s ease-in-out infinite',
        }} />
        قيد التطوير
      </div>

      {/* Heading */}
      <div>
        <h2 style={{
          fontSize: 24,
          fontWeight: 800,
          color: '#F8F8F8',
          margin: 0,
          marginBottom: 10,
          letterSpacing: '-0.03em',
        }}>
          بانيّ البرومبتات الذكي
        </h2>
        <p style={{
          fontSize: 14,
          color: 'var(--text-muted)',
          margin: 0,
          lineHeight: 1.7,
          maxWidth: 360,
        }}>
          نعمل على بناء أداة متكاملة لتوليد برومبتات احترافية بالذكاء الاصطناعي.
          ستكون جاهزة قريباً مع تحديث قادم.
        </p>
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: 320 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 8,
          fontSize: 12,
          color: 'var(--text-muted)',
        }}>
          <span>تقدم التطوير</span>
          <span style={{ color: '#5DD62C', fontWeight: 700 }}>65%</span>
        </div>
        <div style={{
          height: 6,
          background: 'rgba(248,248,248,0.06)',
          borderRadius: 99,
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: '65%',
            background: 'linear-gradient(90deg,#5DD62C,#4bbf22)',
            borderRadius: 99,
            boxShadow: '0 0 12px rgba(93,214,44,0.4)',
            animation: 'pb-shimmer 2s ease-in-out infinite',
          }} />
        </div>
      </div>

      {/* Features coming */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 10,
        width: '100%',
        maxWidth: 380,
      }}>
        {[
          { icon: '✨', text: 'توليد بالذكاء الاصطناعي' },
          { icon: '🎯', text: 'تخصيص حسب المجال' },
          { icon: '📋', text: 'قوالب جاهزة للنسخ' },
          { icon: '🔄', text: 'تحسين البرومبت تلقائياً' },
        ].map((f) => (
          <div key={f.text} style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            background: 'rgba(248,248,248,0.03)',
            border: '1px solid rgba(248,248,248,0.06)',
            borderRadius: 10,
            fontSize: 12,
            color: 'var(--text-secondary)',
          }}>
            <span>{f.icon}</span>
            <span>{f.text}</span>
          </div>
        ))}
      </div>

      {/* Keyframes injected once */}
      <style>{`
        @keyframes pb-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(93,214,44,0); transform: scale(1); }
          50%       { box-shadow: 0 0 0 14px rgba(93,214,44,0.06); transform: scale(1.04); }
        }
        @keyframes pb-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }
        @keyframes pb-orbit {
          0%   { transform: translate(0,0); opacity: 1; }
          50%  { transform: translate(-2px, 2px); opacity: 0.6; }
          100% { transform: translate(0,0); opacity: 1; }
        }
        @keyframes pb-shimmer {
          0%   { filter: brightness(1); }
          50%  { filter: brightness(1.2); }
          100% { filter: brightness(1); }
        }
      `}</style>

    </div>
  );
}
