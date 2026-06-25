'use client';

export function WorkflowsPage() {
  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      direction: 'rtl',
    }}>
      <style>{`
        @keyframes _spin  { to { transform: rotate(360deg); } }
        @keyframes _pulse { 0%,100%{opacity:.4;transform:scale(.95)} 50%{opacity:1;transform:scale(1)} }
        @keyframes _bar   { from{width:0} to{width:72%} }
        @keyframes _fadein{ from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:none} }
        ._wf-card { animation: _fadein .4s ease both; }
        ._feat-li { animation: _fadein .4s ease both; }
        ._feat-li:nth-child(1){animation-delay:.05s}
        ._feat-li:nth-child(2){animation-delay:.1s}
        ._feat-li:nth-child(3){animation-delay:.15s}
        ._feat-li:nth-child(4){animation-delay:.2s}
      `}</style>

      <div className="_wf-card" style={{
        background: '#141414',
        border: '1px solid rgba(93,214,44,0.15)',
        borderRadius: 24,
        padding: '48px 40px',
        maxWidth: 520,
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 0 60px rgba(93,214,44,0.06)',
        position: 'relative',
        overflow: 'hidden',
      }}>

        {/* Glow */}
        <div style={{
          position: 'absolute', top: -60, left: '50%', transform: 'translateX(-50%)',
          width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle,rgba(93,214,44,0.08) 0%,transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* n8n Logo */}
        <div style={{
          width: 72, height: 72, borderRadius: 20,
          background: 'rgba(234,75,113,0.1)',
          border: '1px solid rgba(234,75,113,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 24px',
          animation: '_pulse 2.4s ease-in-out infinite',
        }}>
          <svg fill="#EA4B71" viewBox="0 0 24 24" width="40" height="40" xmlns="http://www.w3.org/2000/svg">
            <path d="M21.4737 5.6842c-1.1772 0-2.1663.8051-2.4468 1.8947h-2.8955c-1.235 0-2.289.893-2.492 2.111l-.1038.623a1.263 1.263 0 0 1-1.246 1.0555H11.289c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947s-2.1663.8051-2.4467 1.8947H4.973c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947C1.1311 9.4737 0 10.6047 0 12s1.131 2.5263 2.5263 2.5263c1.1772 0 2.1663-.8051 2.4468-1.8947h1.4223c.2804 1.0896 1.2696 1.8947 2.4467 1.8947 1.1772 0 2.1663-.8051 2.4468-1.8947h1.0008a1.263 1.263 0 0 1 1.2459 1.0555l.1038.623c.203 1.218 1.257 2.111 2.492 2.111h.3692c.2804 1.0895 1.2696 1.8947 2.4468 1.8947 1.3952 0 2.5263-1.131 2.5263-2.5263s-1.131-2.5263-2.5263-2.5263c-1.1772 0-2.1664.805-2.4468 1.8947h-.3692a1.263 1.263 0 0 1-1.246-1.0555l-.1037-.623A2.52 2.52 0 0 0 13.9607 12a2.52 2.52 0 0 0 .821-1.4794l.1038-.623a1.263 1.263 0 0 1 1.2459-1.0555h2.8955c.2805 1.0896 1.2696 1.8947 2.4468 1.8947 1.3952 0 2.5263-1.131 2.5263-2.5263s-1.131-2.5263-2.5263-2.5263m0 1.2632a1.263 1.263 0 0 1 1.2631 1.2631 1.263 1.263 0 0 1-1.2631 1.2632 1.263 1.263 0 0 1-1.2632-1.2632 1.263 1.263 0 0 1 1.2632-1.2631M2.5263 10.7368A1.263 1.263 0 0 1 3.7895 12a1.263 1.263 0 0 1-1.2632 1.2632A1.263 1.263 0 0 1 1.2632 12a1.263 1.263 0 0 1 1.2631-1.2632m6.3158 0A1.263 1.263 0 0 1 10.1053 12a1.263 1.263 0 0 1-1.2632 1.2632A1.263 1.263 0 0 1 7.579 12a1.263 1.263 0 0 1 1.2632-1.2632m10.1053 3.7895a1.263 1.263 0 0 1 1.2631 1.2632 1.263 1.263 0 0 1-1.2631 1.2631 1.263 1.263 0 0 1-1.2632-1.2631 1.263 1.263 0 0 1 1.2632-1.2632"/>
          </svg>
        </div>

        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'rgba(93,214,44,0.08)',
          border: '1px solid rgba(93,214,44,0.2)',
          borderRadius: 99, padding: '4px 14px',
          fontSize: 11, fontWeight: 700, color: '#5DD62C',
          letterSpacing: '.1em', textTransform: 'uppercase',
          marginBottom: 20,
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: '#5DD62C',
            boxShadow: '0 0 6px #5DD62C',
            animation: '_pulse 1.8s ease-in-out infinite',
          }} />
          قيد التطوير
        </div>

        {/* Title */}
        <h1 style={{
          fontSize: 28, fontWeight: 900, color: '#F8F8F8',
          letterSpacing: '-0.03em', margin: '0 0 12px',
          fontFamily: "'Cairo','Inter',system-ui,sans-serif",
        }}>
          مكتبة قوالب <span style={{ color: '#EA4B71' }}>n8n</span>
        </h1>

        <p style={{
          fontSize: 15, color: 'rgba(248,248,248,0.55)',
          lineHeight: 1.7, margin: '0 0 28px',
        }}>
          نعمل على تجميع وتنظيم أكثر من <strong style={{ color: '#F8F8F8' }}>200+ قالب أتمتة</strong> احترافي
          جاهز للاستيراد والتشغيل الفوري في n8n.
          ستكون المكتبة متاحة قريباً.
        </p>

        {/* Progress bar */}
        <div style={{ marginBottom: 28 }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            fontSize: 12, color: 'rgba(248,248,248,0.4)',
            marginBottom: 8,
          }}>
            <span>تقدم التطوير</span>
            <span>72%</span>
          </div>
          <div style={{
            height: 6, background: 'rgba(248,248,248,0.06)',
            borderRadius: 99, overflow: 'hidden',
          }}>
            <div style={{
              height: '100%', borderRadius: 99,
              background: 'linear-gradient(90deg,#5DD62C,#9eff6e)',
              boxShadow: '0 0 10px rgba(93,214,44,0.5)',
              animation: '_bar 1.2s cubic-bezier(0.22,1,0.36,1) .2s both',
            }} />
          </div>
        </div>

        {/* Feature list */}
        <ul style={{
          listStyle: 'none', margin: '0 0 32px', padding: 0,
          display: 'flex', flexDirection: 'column', gap: 10,
          textAlign: 'right',
        }}>
          {[
            ['⚡', '200+ قالب أتمتة جاهز للاستيراد الفوري'],
            ['🔗', 'تكامل مع ChatGPT · Notion · Google Sheets · Slack'],
            ['🏷️', 'تصنيف احترافي حسب الصناعة والاستخدام'],
            ['🎁', 'اشتراك n8n Starter مجاناً مع الباقة'],
          ].map(([icon, text], i) => (
            <li key={i} className="_feat-li" style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'rgba(248,248,248,0.03)',
              border: '1px solid rgba(248,248,248,0.06)',
              borderRadius: 10, padding: '10px 14px',
              fontSize: 13.5, color: 'rgba(248,248,248,0.7)',
            }}>
              <span style={{ fontSize: 16 }}>{icon}</span>
              {text}
            </li>
          ))}
        </ul>

        {/* CTA */}
        <a
          href="https://wa.me/201141661320?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D8%8C%20%D8%A3%D8%B1%D9%8A%D8%AF%20%D8%A7%D9%84%D8%A7%D8%B4%D8%AA%D8%B1%D8%A7%D9%83%20%D9%81%D9%8A%20%D8%A8%D8%A7%D9%82%D8%A9%20%D9%82%D9%88%D8%A7%D9%84%D8%A8%20n8n%20%D9%84%D9%84%D8%A3%D8%AA%D9%85%D8%AA%D8%A9"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: '#25D366',
            color: '#fff',
            border: 'none', borderRadius: 12,
            padding: '13px 28px',
            fontSize: 14, fontWeight: 700,
            fontFamily: "'Cairo',system-ui,sans-serif",
            textDecoration: 'none',
            cursor: 'pointer',
            transition: 'all .2s ease',
            boxShadow: '0 4px 20px rgba(37,211,102,0.3)',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px)';
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 8px 30px rgba(37,211,102,0.4)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLAnchorElement).style.transform = 'none';
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 4px 20px rgba(37,211,102,0.3)';
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          أخبرني عند الإطلاق
        </a>

        <p style={{ marginTop: 16, fontSize: 12, color: 'rgba(248,248,248,0.25)' }}>
          سنتواصل معك فور إطلاق المكتبة
        </p>
      </div>
    </div>
  );
}
