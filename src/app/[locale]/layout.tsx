import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { MotionProvider } from "@/components/motion-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";
import { TerminalLoader } from "@/components/terminal-loader";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { languageAlternates, localeUrl, siteUrl } from '@/lib/site';
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  const ogImage = { url: '/og-image.png', width: 1200, height: 630, alt: t('title') };

  return {
    metadataBase: new URL(siteUrl),
    title: t('title'),
    description: t('description'),
    alternates: { canonical: localeUrl(locale), languages: languageAlternates },
    keywords: ["Full Stack", "React", "Next.js", "TypeScript", "Node.js", "Desenvolvedor", "Developer", "Software Engineer"],
    authors: [{ name: "Tiago Pereira" }],
    creator: "Tiago Pereira",
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: localeUrl(locale),
      siteName: 'Tiago Pereira Portfolio',
      locale: locale === 'pt' ? 'pt_BR' : 'en_US',
      type: 'website',
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "pt")) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages();
  const t = await getTranslations({ locale, namespace: 'Nav' });

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        className="min-h-full flex flex-col"
        suppressHydrationWarning
      >
        <Script id="skip-loader" strategy="beforeInteractive">
          {`
            (function() {
              try {
                if (sessionStorage.getItem('hasVisited')) {
                  document.documentElement.classList.add('skip-loader');
                }
              } catch (e) {}
            })();
          `}
        </Script>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <NextIntlClientProvider messages={messages}>
            <MotionProvider>
              <TerminalLoader />
              <a
                href="#content"
                data-page-content
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-background focus:px-4 focus:py-2"
              >
                {t('skipToContent')}
              </a>
              <Navbar />
              <main id="content" tabIndex={-1} data-page-content className="flex-1">{children}</main>
              <Footer />
              <Toaster />
            </MotionProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
