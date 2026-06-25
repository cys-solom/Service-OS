import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getLocale } from 'next-intl/server';
import { RouteProgress }    from '@/components/ui/RouteProgress';
import { PageTransition }   from '@/components/ui/PageTransition';
import './globals.css';
import '../styles/overrides.css';
import '../styles/animations.css';
import '../styles/ai-tools.css';
import '../styles/tool-detail.css';
import '../styles/landing.css';
import '../styles/shared-nav.css';

export const metadata: Metadata = {
  title: 'Service Hub — 15,000+ AI Prompts + n8n Workflows',
  description: 'Your Ultimate AI Productivity Operating System. 15,000+ professional prompts + n8n Workflow automation. Get ChatGPT PLUS or Gemini Advanced FREE with your prompts subscription.',
  keywords: 'AI Prompts, ChatGPT prompts, n8n workflows, AI OS, prompt engineering, Gemini Pro, ChatGPT Plus free, Service Hub',
  openGraph: {
    title: 'Service Hub — The Ultimate AI Prompt & Automation System',
    description: '15,000+ Professional AI Prompts + n8n Workflow Automation. Free ChatGPT PLUS or Gemini Advanced with every subscription.',
    type: 'website',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#000000" />
        <meta name="color-scheme" content="dark" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=DM+Serif+Display:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Cairo:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <RouteProgress />
        <NextIntlClientProvider messages={messages}>
          <PageTransition>
            {children}
          </PageTransition>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
