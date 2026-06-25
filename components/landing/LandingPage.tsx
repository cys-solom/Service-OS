'use client';

import React, { useEffect, useRef, useCallback, useState } from 'react';
import Link from 'next/link';
import '../../styles/service-hub-landing.css';

/* Smooth-scroll to section without pushing a history entry */
function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
}

/* ── Pricing Modal ────────────────────────────────────────────────── */
const WA_NUM = '201141661320';
const PLANS_MODAL = [
  {
    id: 'prompts',
    icon: '📚',
    name: 'باقة البرومبتات',
    desc: '15,000+ برومبت احترافي مصنّف + هدية ChatGPT Plus أو Google AI Pro (Gemini Pro)',
    gift: 'ChatGPT Plus أو Google AI Pro (Gemini Pro) مجاناً',
    waText: 'مرحباً، أريد الاشتراك في باقة البرومبتات الاحترافية (15,000+)',
  },
  {
    id: 'n8n',
    icon: '⚙️',
    name: 'باقة قوالب n8n',
    desc: '200+ قالب أتمتة جاهز للتنفيذ + n8n Starter مجاناً لسنة',
    gift: 'n8n Starter لسنة كاملة مجاناً',
    waText: 'مرحباً، أريد الاشتراك في باقة قوالب n8n للأتمتة',
  },
];

function PricingModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20, animation: '_modal-bg .2s ease both',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#141414', border: '1px solid rgba(93,214,44,0.2)',
          borderRadius: 20, padding: '32px 28px', maxWidth: 480, width: '100%',
          animation: '_modal-in .25s cubic-bezier(0.22,1,0.36,1) both',
          position: 'relative',
        }}
      >
        <style>{`
          @keyframes _modal-bg { from { opacity:0 } to { opacity:1 } }
          @keyframes _modal-in { from { opacity:0; transform:translateY(20px) scale(.97) } to { opacity:1; transform:none } }
        `}</style>

        {/* Close */}
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, left: 16,
          background: 'rgba(248,248,248,0.06)', border: '1px solid rgba(248,248,248,0.1)',
          borderRadius: 8, width: 32, height: 32, cursor: 'pointer',
          color: '#fff', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>✕</button>

        {/* Title */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 24, marginBottom: 8 }}>🎁</div>
          <h3 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#F8F8F8', letterSpacing: '-0.03em' }}>
            اختر باقتك
          </h3>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'rgba(248,248,248,0.5)' }}>
            سيتم تحويلك لواتساب لإتمام الاشتراك
          </p>
        </div>

        {/* Plan cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {PLANS_MODAL.map(plan => (
            <a
              key={plan.id}
              href={`https://wa.me/${WA_NUM}?text=${encodeURIComponent(plan.waText)}`}
              target="_blank" rel="noopener noreferrer"
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 14,
                padding: '18px 20px',
                background: 'rgba(93,214,44,0.05)',
                border: '1px solid rgba(93,214,44,0.18)',
                borderRadius: 14, textDecoration: 'none',
                transition: 'all 0.2s ease', cursor: 'pointer',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(93,214,44,0.1)';
                (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(93,214,44,0.4)';
                (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(93,214,44,0.05)';
                (e.currentTarget as HTMLAnchorElement).style.borderColor = 'rgba(93,214,44,0.18)';
                (e.currentTarget as HTMLAnchorElement).style.transform = 'none';
              }}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                background: 'rgba(93,214,44,0.1)', border: '1px solid rgba(93,214,44,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
              }}>
                {plan.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#F8F8F8', marginBottom: 4 }}>
                  {plan.name}
                </div>
                <div style={{ fontSize: 12.5, color: 'rgba(248,248,248,0.55)', lineHeight: 1.5 }}>
                  {plan.desc}
                </div>
                <div style={{
                  marginTop: 8, fontSize: 11.5, color: '#5DD62C', fontWeight: 600,
                  display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  🎁 {plan.gift}
                </div>
              </div>
              <div style={{ color: '#5DD62C', fontSize: 20, alignSelf: 'center' }}>→</div>
            </a>
          ))}
        </div>

        <p style={{ margin: '20px 0 0', textAlign: 'center', fontSize: 12, color: 'rgba(248,248,248,0.3)' }}>
          تواصل عبر واتساب • نرد فوراً
        </p>
      </div>
    </div>
  );
}


/* ──────────────────────────────────────────────────────────────────
   CONSTANTS
────────────────────────────────────────────────────────────────── */
const WA = {
  prompts: `https://wa.me/${WA_NUM}?text=${encodeURIComponent('مرحباً، أريد الاشتراك في باقة البرومبتات الاحترافية (15,000+)')}`,
  n8n:     `https://wa.me/${WA_NUM}?text=${encodeURIComponent('مرحباً، أريد الاشتراك في باقة قوالب n8n الأتمتة')}`,
  general: `https://wa.me/${WA_NUM}?text=${encodeURIComponent('مرحباً، أريد الاستفسار عن خدماتكم')}`,
};

/* ──────────────────────────────────────────────────────────────────
   COUNTER — requestAnimationFrame, ease-out-cubic
────────────────────────────────────────────────────────────────── */
function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf: number;
    const t0 = performance.now();
    const dur = 1800;
    const tick = (now: number) => {
      const p = Math.min((now - t0) / dur, 1);
      const v = 1 - Math.pow(1 - p, 3); // ease-out-cubic
      el.textContent = Math.round(v * to).toLocaleString() + suffix;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

/* ──────────────────────────────────────────────────────────────────
   ICONS
────────────────────────────────────────────────────────────────── */
function WaIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden style={{ flexShrink: 0 }}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );
}

/* ChatGPT official logo */
function ChatGPTLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 41 41" fill="none" aria-label="ChatGPT" style={{ flexShrink:0 }}>
      <path d="M37.532 16.87a9.963 9.963 0 00-.856-8.184 10.078 10.078 0 00-10.855-4.835 9.964 9.964 0 00-7.505-3.360 10.079 10.079 0 00-9.612 6.977 9.967 9.967 0 00-6.664 4.834 10.08 10.08 0 001.24 11.817 9.965 9.965 0 00.856 8.185 10.079 10.079 0 0010.855 4.835 9.965 9.965 0 007.504 3.36 10.079 10.079 0 009.617-6.981 9.967 9.967 0 006.663-4.834 10.079 10.079 0 00-1.243-11.814zM22.498 37.886a7.474 7.474 0 01-4.799-1.735c.061-.033.168-.091.237-.134l7.964-4.6a1.294 1.294 0 00.655-1.134V19.054l3.366 1.944a.12.12 0 01.066.092v9.299a7.505 7.505 0 01-7.49 7.496zM6.392 31.006a7.471 7.471 0 01-.894-5.023c.06.036.162.099.237.141l7.964 4.6a1.297 1.297 0 001.308 0l9.724-5.614v3.888a.12.12 0 01-.048.103l-8.051 4.649a7.504 7.504 0 01-10.24-2.744zM4.297 13.62A7.469 7.469 0 018.2 10.333c0 .068-.004.19-.004.274v9.201a1.294 1.294 0 00.654 1.132l9.723 5.614-3.366 1.944a.12.12 0 01-.114.012L6.044 23.86a7.504 7.504 0 01-1.747-10.24zm27.658 6.437l-9.724-5.615 3.367-1.943a.121.121 0 01.114-.012l9.048 5.222a7.498 7.498 0 01-1.158 13.528v-9.476a1.293 1.293 0 00-.647-1.704zm3.35-5.043c-.059-.037-.162-.099-.236-.141l-7.965-4.6a1.298 1.298 0 00-1.308 0l-9.723 5.614v-3.888a.12.12 0 01.048-.103l8.05-4.645a7.497 7.497 0 0111.135 7.763zm-21.063 6.929l-3.367-1.944a.12.12 0 01-.065-.092v-9.299a7.497 7.497 0 0112.293-5.756 6.94 6.94 0 00-.236.134l-7.965 4.6a1.294 1.294 0 00-.654 1.132l-.006 11.225zm1.829-3.943l4.33-2.501 4.332 2.498v4.999l-4.331 2.5-4.331-2.5V18z" fill="#10a37f"/>
    </svg>
  );
}

/* Gemini official logo */
function GeminiLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 192 192" aria-label="Gemini" style={{ flexShrink:0 }}>
      <defs>
        <linearGradient id="gem-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1C69FF"/>
          <stop offset="100%" stopColor="#a259ff"/>
        </linearGradient>
      </defs>
      <path d="M96 8C96 8 78 68 18 96C78 124 96 184 96 184C96 184 114 124 174 96C114 68 96 8 96 8Z" fill="url(#gem-g)"/>
    </svg>
  );
}

function CheckSvg({ color = '#5DD62C' }: { color?: string }) {
  return (
    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden>
      <path d="M1.5 4l2 2 3-3" stroke={color} strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.5"
            strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────
   DATA
────────────────────────────────────────────────────────────────── */
const PROMPT_FEATS = [
  ['تصنيف متقدم حسب الهدف',   'مقسّمة عبر التسويق والمبيعات والبرمجة والإدارة والتصميم وغيرها.'],
  ['منهجية RCTOF المتقدمة',  'كل برومبت بإطار Role-Context-Task-Output-Filter لأفضل نتيجة.'],
  ['بحث فوري وذكي',           'تصفح 15,000+ برومبت في ثوانٍ مع محرك بحث دقيق وسريع.'],
  ['نسخ وتخصيص فوري',         'انسخ أي برومبت بنقرة وعدّله حسب احتياجك بسهولة تامة.'],
  ['دعم عربي وإنجليزي كامل', 'محتوى احترافي في كلا اللغتين مع واجهة ثنائية اللغة.'],
  ['تحديثات مستمرة',          'برومبتات جديدة تُضاف باستمرار تواكب آخر نماذج الذكاء الاصطناعي.'],
] as const;

const N8N_FEATS = [
  ['استيراد بنقرة واحدة',      'ملفات JSON جاهزة تُستورد مباشرة في حساب n8n الخاص بك.'],
  ['تكامل مع نماذج الذكاء',    'ربط ChatGPT وGemini وClaude في سير عمل آلية متكاملة.'],
  ['تقارير وإشعارات تلقائية',  'أرسل تقارير جدولية عبر واتساب والبريد والرسائل.'],
  ['تزامن قواعد البيانات',     'تزامن تلقائي بين Sheets وAirtable وNotion وغيرها.'],
  ['سير عمل متعددة الخطوات',  'سيناريوهات بخطوات متعددة وشروط ديناميكية معقدة.'],
  ['توثيق تقني مفصّل',         'كل قالب مصحوب بشرح يُيسّر التعديل والتخصيص.'],
] as const;

const PROMPT_LIST = [
  'وصول كامل لـ 15,000+ برومبت',
  'تصنيف متقدم حسب التخصص والهدف',
  'بحث ذكي وفوري داخل المكتبة',
  'دعم عربي وإنجليزي كامل',
  'تحديثات دورية تلقائية',
] as const;

const N8N_LIST = [
  '200+ قالب أتمتة جاهز للاستيراد',
  'ربط متقدم مع نماذج الذكاء الاصطناعي',
  'تقارير وإشعارات تلقائية',
  'ملفات JSON نظيفة وسهلة التخصيص',
  'شرح تقني مفصّل لكل قالب',
] as const;

/* ──────────────────────────────────────────────────────────────────
   LANDING PAGE
────────────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const [modalOpen, setModalOpen] = useState(false);

  /* Scroll-reveal */
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('sr-on'); io.unobserve(e.target); }
      }),
      { threshold: 0.06, rootMargin: '0px 0px -48px 0px' }
    );
    document.querySelectorAll('.sr').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* Active nav link on scroll */
  useEffect(() => {
    const sections = document.querySelectorAll('section[id], header[id]');
    const links    = document.querySelectorAll('.nav-link');
    const onScroll = () => {
      let current = '';
      sections.forEach(sec => {
        const top = (sec as HTMLElement).offsetTop - 90;
        if (window.scrollY >= top) current = sec.id;
      });
      links.forEach(link => {
        link.classList.toggle('active', (link as HTMLAnchorElement).hash === `#${current}`);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="lp" dir="rtl" lang="ar">
      {/* Pricing Modal */}
      {modalOpen && <PricingModal onClose={() => setModalOpen(false)} />}

      {/* Ambient */}
      <div className="lp-glow lp-glow--tr" aria-hidden />
      <div className="lp-glow lp-glow--bl" aria-hidden />
      <div className="lp-dots" aria-hidden />

      {/* ════════════════════════════════════════════════════════════
          NAV
      ═════════════════════════════════════════════════════════════*/}
      <nav className="nav" aria-label="التنقل الرئيسي">
        <div className="nav-inner">

          {/* Brand */}
          <Link href="/" className="nav-brand">
            <div className="nav-mark">SH</div>
            <div>
              <span className="nav-name">Service Hub</span>
              <span className="nav-sub">AI Platform</span>
            </div>
          </Link>

          {/* Pill nav — center */}
          <div className="nav-links" role="list">
            <button className="nav-link" role="listitem" onClick={() => scrollTo('prompts')}>البرومبتات</button>
            <button className="nav-link" role="listitem" onClick={() => scrollTo('n8n')}>أتمتة n8n</button>
            <button className="nav-link" role="listitem" onClick={() => scrollTo('pricing')}>الباقات</button>
          </div>

          {/* Actions — right */}
          <div className="nav-actions">
            <Link href="/access" className="btn btn-ghost btn-sm">
              تصفح المكتبة
            </Link>
            <button
              className="btn btn-green btn-sm"
              onClick={() => scrollTo('pricing')}
            >
              اشترك الآن
            </button>
          </div>

        </div>
      </nav>

      {/* ════════════════════ HERO ════════════════════ */}
      <header className="hero">

        {/* Service Hub brand title + neon line */}
        <div style={{ marginBottom: 24, textAlign: 'center' }}>
          <div style={{
            fontSize: 'clamp(42px,8vw,72px)',
            fontWeight: 900,
            letterSpacing: '-0.04em',
            lineHeight: 1,
            color: '#F8F8F8',
            fontFamily: "'Cairo','Inter',system-ui,sans-serif",
          }}>
            Service <span style={{ color: '#5DD62C' }}>Hub</span>
          </div>
          {/* Animated neon underline */}
          <div style={{ position: 'relative', height: 4, margin: '10px auto 0', maxWidth: 220, borderRadius: 99, overflow: 'hidden', background: 'rgba(93,214,44,0.12)' }}>
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(90deg,transparent,#5DD62C,#9eff6e,#5DD62C,transparent)',
              backgroundSize: '200% 100%',
              borderRadius: 99,
              animation: '_neon-slide 2s linear infinite',
              boxShadow: '0 0 12px rgba(93,214,44,0.7)',
            }} />
          </div>
        </div>

        <style>{`
          @keyframes _neon-slide {
            0%   { background-position: 200% center; }
            100% { background-position: -200% center; }
          }
        `}</style>

        {/* H1 */}
        <h1 className="hero-h1">
          أدوات الذكاء الاصطناعي{' '}
          <span className="hero-grad">التي يحتاجها المحترفون</span>
        </h1>

        {/* Sub */}
        <p className="hero-sub">
          مكتبة ضخمة من البرومبتات الاحترافية وقوالب الأتمتة — كل ما تحتاجه
          لتوفير الوقت وتضخيم إنتاجيتك في مكان واحد.
          <br />
          <span style={{ color: 'var(--green)', fontWeight: 600 }}>هدية</span> اشتراك ChatGPT Plus أو Google AI Pro (Gemini Pro) مع كل باقة.
        </p>

        {/* CTAs */}
        <div className="hero-ctas">
          <button className="btn btn-green btn-lg" onClick={() => scrollTo('pricing')}>
            اشترك الآن
            <ArrowIcon />
          </button>
          <Link href="/access" className="btn btn-ghost btn-lg">
            تصفح المكتبة
          </Link>
          <a
            href="https://www.services-hub.store/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-lg"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 7,
              border: '1px solid rgba(93,214,44,0.2)',
              color: 'var(--green)',
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
              <polyline points="15 3 21 3 21 9"/>
              <line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
            اشتراكات البرامج
          </a>
        </div>

      </header>


      {/* ── Stats strip ── */}
      <div className="stats sr" role="group" aria-label="إحصائيات المنصة">
        {([
          [15000, '+', 'برومبت احترافي'],
          [200,   '+', 'قالب أتمتة n8n'],
          [100,   '%', 'تحديثات مستمرة'],
          [24,   '/7', 'دعم فني متاح'],
        ] as [number, string, string][]).map(([n, s, l], i) => (
          <div key={i} className="stat">
            <div className="stat-line" aria-hidden />
            <div className="stat-num"><Counter to={n} suffix={s} /></div>
            <div className="stat-lbl">{l}</div>
          </div>
        ))}
      </div>

      {/* ════════════════════════════════════════════════════════════
          PROMPTS SECTION
      ═════════════════════════════════════════════════════════════*/}
      <section className="sec sr" id="prompts" aria-labelledby="h2-prompts">
        <div className="sec-hd sr">
          <div className="sec-label">مكتبة البرومبتات</div>
          <h2 className="sec-h2" id="h2-prompts">
            15,000+ برومبت مصنّف ومنظّم
          </h2>
          <p className="sec-sub">
            أكبر مكتبة برومبتات احترافية عربية وإنجليزية، مبنية على منهجية RCTOF
            لضمان أفضل استجابة من نماذج الذكاء الاصطناعي.
          </p>
        </div>

        <div className="bento">
          {PROMPT_FEATS.map(([title, desc], i) => (
            <div key={i} className={`bento-cell sr sr--${(i % 4) + 1 as 1|2|3|4}`}>
              <div className="bento-num" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </div>
              <h3 className="bento-title">{title}</h3>
              <p className="bento-desc">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          N8N SECTION
      ═════════════════════════════════════════════════════════════*/}
      <section className="sec sec-alt sr" id="n8n" aria-labelledby="h2-n8n">
        <div className="sec-hd sr">
          <div className="sec-label" style={{ color: 'var(--purple)' }}>
            <span style={{ background: 'var(--purple)' }} />
            أتمتة n8n
          </div>
          <h2 className="sec-h2" id="h2-n8n">
            200+ قالب أتمتة جاهز للتنفيذ
          </h2>
          <p className="sec-sub">
            سيناريوهات أتمتة متكاملة جاهزة للاستيراد والتشغيل الفوري، تربط تطبيقاتك
            بالذكاء الاصطناعي وتلغي المهام المتكررة نهائياً.
          </p>
        </div>

        <div className="bento bento--purple">
          {N8N_FEATS.map(([title, desc], i) => (
            <div key={i} className={`bento-cell sr sr--${(i % 4) + 1 as 1|2|3|4}`}>
              <div className="bento-num" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </div>
              <h3 className="bento-title">{title}</h3>
              <p className="bento-desc">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          PRICING
      ═════════════════════════════════════════════════════════════*/}
      <section className="sec sr" id="pricing" aria-labelledby="h2-pricing">
        <div className="lp-wrap">
          <div className="sec-hd">
            <div className="sec-label">الباقات والأسعار</div>
            <h2 className="sec-h2" id="h2-pricing">
              باقتان لتسريع إنتاجيتك
            </h2>
            <p className="sec-sub">
              اختر الباقة المناسبة واحصل على اشتراك مجاني في أدوات الذكاء الاصطناعي.
              الطلب والتفعيل الفوري عبر واتساب.
            </p>
          </div>
        </div>

        <div className="plans">

          {/* ── Plan A: Prompts ── */}
          <article className="plan plan-featured sr" aria-labelledby="plan-a-name">

            <div className="plan-tag plan-tag--green">
              <span className="plan-tag-dot" />
              الأكثر طلباً
            </div>

            <h3 className="plan-name" id="plan-a-name">باقة البرومبتات</h3>

            {/* Price */}
            <div style={{
              display: 'flex', alignItems: 'baseline', gap: 6,
              margin: '12px 0 4px',
            }}>
              <span style={{
                fontSize: 44, fontWeight: 900, lineHeight: 1,
                color: '#F8F8F8', letterSpacing: '-0.03em',
                fontFamily: "'Cairo',system-ui,sans-serif",
              }}>650</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--green)' }}>ج.م</span>
              <span style={{
                fontSize: 12, color: 'var(--txt-40)', marginRight: 4,
                borderRight: '1px solid rgba(248,248,248,0.1)', paddingRight: 8,
              }}>دفعة واحدة</span>
            </div>
            <p className="plan-desc">
              وصول كامل لمكتبة 15,000+ برومبت احترافي، مع هدية اشتراك مجاني
              في أداة ذكاء اصطناعي من اختيارك.
            </p>

            {/* Gift */}
            <div className="gift gift--green">
              <span className="gift-label gift-label--green">🎁 هدية مشمولة مع الباقة</span>
              <div className="gift-row">
                <ChatGPTLogo />
                <div><strong>ChatGPT Plus</strong> — اشتراك مجاني لمدة شهر كامل</div>
              </div>
              <div className="gift-or">أو</div>
              <div className="gift-row">
                <GeminiLogo />
                <div><strong>Google AI Pro (Gemini Pro)</strong> — اشتراك مجاني لمدة سنة كاملة</div>
              </div>
            </div>

            <div className="plan-divider" />

            {/* Features */}
            <ul className="plan-list" aria-label="مميزات الباقة">
              {PROMPT_LIST.map((f, i) => (
                <li key={i} className="plan-li">
                  <div className="plan-li-icon plan-li-icon--green">
                    <CheckSvg />
                  </div>
                  {f}
                </li>
              ))}
            </ul>

            {/* CTA */}
            <a href={WA.prompts} target="_blank" rel="noopener noreferrer"
               className="btn btn-wa btn-md btn-full" id="cta-plan-prompts">
              <WaIcon />
              اطلب الباقة عبر واتساب
            </a>
          </article>

          {/* ── Plan B: n8n ── */}
          <article className="plan sr sr--1" aria-labelledby="plan-b-name">

            <div className="plan-tag plan-tag--green">
              <span className="plan-tag-dot" />
              أتمتة متقدمة
            </div>

            <h3 className="plan-name" id="plan-b-name">باقة قوالب n8n</h3>

            {/* Price */}
            <div style={{
              display: 'flex', alignItems: 'baseline', gap: 6,
              margin: '12px 0 4px',
            }}>
              <span style={{
                fontSize: 44, fontWeight: 900, lineHeight: 1,
                color: '#F8F8F8', letterSpacing: '-0.03em',
                fontFamily: "'Cairo',system-ui,sans-serif",
              }}>2,000</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--green)' }}>ج.م</span>
              <span style={{
                fontSize: 12, color: 'var(--txt-40)', marginRight: 4,
                borderRight: '1px solid rgba(248,248,248,0.1)', paddingRight: 8,
              }}>دفعة واحدة</span>
            </div>
            <p className="plan-desc">
              200+ قالب أتمتة جاهز للتنفيذ الفوري، مع اشتراك مجاني في
              n8n Starter لسنة كاملة.
            </p>

            {/* Gift */}
            <div className="gift gift--green">
              <span className="gift-label gift-label--green">🎁 هدية مشمولة مع الباقة</span>
              <div className="gift-row">
                {/* n8n official logo — from simpleicons.org */}
                <span style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:28, height:28, borderRadius:7, background:'rgba(234,75,113,0.12)', border:'1px solid rgba(234,75,113,0.25)', flexShrink:0 }}>
                  <svg fill="#EA4B71" role="img" viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg" aria-label="n8n">
                    <path d="M21.4737 5.6842c-1.1772 0-2.1663.8051-2.4468 1.8947h-2.8955c-1.235 0-2.289.893-2.492 2.111l-.1038.623a1.263 1.263 0 0 1-1.246 1.0555H11.289c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947s-2.1663.8051-2.4467 1.8947H4.973c-.2805-1.0896-1.2696-1.8947-2.4468-1.8947C1.1311 9.4737 0 10.6047 0 12s1.131 2.5263 2.5263 2.5263c1.1772 0 2.1663-.8051 2.4468-1.8947h1.4223c.2804 1.0896 1.2696 1.8947 2.4467 1.8947 1.1772 0 2.1663-.8051 2.4468-1.8947h1.0008a1.263 1.263 0 0 1 1.2459 1.0555l.1038.623c.203 1.218 1.257 2.111 2.492 2.111h.3692c.2804 1.0895 1.2696 1.8947 2.4468 1.8947 1.3952 0 2.5263-1.131 2.5263-2.5263s-1.131-2.5263-2.5263-2.5263c-1.1772 0-2.1664.805-2.4468 1.8947h-.3692a1.263 1.263 0 0 1-1.246-1.0555l-.1037-.623A2.52 2.52 0 0 0 13.9607 12a2.52 2.52 0 0 0 .821-1.4794l.1038-.623a1.263 1.263 0 0 1 1.2459-1.0555h2.8955c.2805 1.0896 1.2696 1.8947 2.4468 1.8947 1.3952 0 2.5263-1.131 2.5263-2.5263s-1.131-2.5263-2.5263-2.5263m0 1.2632a1.263 1.263 0 0 1 1.2631 1.2631 1.263 1.263 0 0 1-1.2631 1.2632 1.263 1.263 0 0 1-1.2632-1.2632 1.263 1.263 0 0 1 1.2632-1.2631M2.5263 10.7368A1.263 1.263 0 0 1 3.7895 12a1.263 1.263 0 0 1-1.2632 1.2632A1.263 1.263 0 0 1 1.2632 12a1.263 1.263 0 0 1 1.2631-1.2632m6.3158 0A1.263 1.263 0 0 1 10.1053 12a1.263 1.263 0 0 1-1.2632 1.2632A1.263 1.263 0 0 1 7.579 12a1.263 1.263 0 0 1 1.2632-1.2632m10.1053 3.7895a1.263 1.263 0 0 1 1.2631 1.2632 1.263 1.263 0 0 1-1.2631 1.2631 1.263 1.263 0 0 1-1.2632-1.2631 1.263 1.263 0 0 1 1.2632-1.2632"/>
                  </svg>
                </span>

                <div>
                  <strong>n8n Starter</strong> — اشتراك مجاني لمدة سنة كاملة
                  <div style={{ fontSize: 12, color: 'var(--txt-40)', marginTop: 4 }}>
                    2,500 عملية شهرياً · سير عمل لا محدودة
                  </div>
                </div>
              </div>
            </div>

            <div className="plan-divider" />

            {/* Features */}
            <ul className="plan-list" aria-label="مميزات الباقة">
              {N8N_LIST.map((f, i) => (
                <li key={i} className="plan-li">
                  <div className="plan-li-icon plan-li-icon--green">
                    <CheckSvg />
                  </div>
                  {f}
                </li>
              ))}
            </ul>

            {/* CTA — Coming Soon */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              background: 'rgba(248,248,248,0.04)',
              border: '1px solid rgba(248,248,248,0.1)',
              borderRadius: 12, padding: '13px 20px',
              cursor: 'not-allowed',
            }}>
              <span style={{ fontSize: 16 }}>⏳</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'rgba(248,248,248,0.4)', fontFamily: "'Cairo',system-ui,sans-serif" }}>
                متوفرة قريباً
              </span>
            </div>
          </article>

        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          CTA BANNER
      ═════════════════════════════════════════════════════════════*/}
      <section className="cta-sec sr" id="contact" aria-labelledby="h2-cta">
        <div className="cta-box">
          <div className="cta-glow" aria-hidden />
          <h2 className="cta-h2" id="h2-cta">جاهز للبدء؟</h2>
          <p className="cta-sub">
            تواصل معنا الآن عبر واتساب لاختيار الباقة وتفعيلها فوراً.
            نرد في أسرع وقت ممكن.
          </p>
          <div className="cta-actions">
            <a href={WA.general} target="_blank" rel="noopener noreferrer"
               className="btn btn-wa btn-lg" id="cta-main">
              <WaIcon />
              تواصل معنا — 01141661320
            </a>
            <button className="btn btn-ghost btn-lg" id="cta-browse" onClick={() => scrollTo('pricing')}>
              استعرض الباقات
            </button>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          FOOTER
      ═════════════════════════════════════════════════════════════*/}
      <footer className="lp-footer" aria-label="تذييل الصفحة">
        <div className="footer-main">

          {/* Brand */}
          <Link href="/" className="nav-brand">
            <div className="nav-mark">SH</div>
            <div>
              <span className="nav-name">Service Hub</span>
              <span className="nav-sub">AI Platform</span>
            </div>
          </Link>

          {/* Pill nav */}
          <nav className="footer-nav" aria-label="روابط التذييل">
            <Link href="/">الرئيسية</Link>
            <Link href="/prompts">المكتبة</Link>
            <Link href="/workflows">الأتمتة</Link>
            <button className="link-btn" onClick={() => scrollTo('pricing')}>الباقات</button>
          </nav>

          {/* CTA */}
          <a href={WA.general} target="_blank" rel="noopener noreferrer"
             className="btn btn-green-ghost btn-sm">
            <WaIcon />
            واتساب
          </a>

        </div>
        <div className="footer-bottom">
          <p className="footer-copy">© 2026 Service Hub. جميع الحقوق محفوظة.</p>
        </div>
      </footer>

    </div>
  );
}
