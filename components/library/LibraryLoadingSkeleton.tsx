/**
 * Global loading fallback — shown by Next.js when navigating between routes.
 * This prevents the "frozen/stuck" UI during route transitions.
 */
export default function GlobalLoading() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      <LoadingSpinner size={40} />
      <p
        style={{
          color: 'var(--text-muted)',
          fontSize: 13,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          fontWeight: 600,
        }}
      >
        Loading…
      </p>
    </div>
  );
}

function LoadingSpinner({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 50 50"
      style={{ animation: 'spin-loader 0.8s linear infinite' }}
    >
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke="rgba(93,214,44,0.2)"
        strokeWidth="4"
      />
      <circle
        cx="25"
        cy="25"
        r="20"
        fill="none"
        stroke="#5DD62C"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="31.4 94.2"
        strokeDashoffset="0"
      />
      <style>{`
        @keyframes spin-loader {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </svg>
  );
}
