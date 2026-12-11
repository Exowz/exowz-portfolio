import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { SITE_NAME, SITE_URL, OG_LOCALE, buildAlternates, buildOgImageUrl } from '@/lib/seo';
import { ThemeProvider } from '@/components/theme-provider';
import { Dock } from '@/components/dock/Dock';
import { MobileShell } from '@/components/mobile/MobileShell';
import { Header } from '@/components/header/Header';
import { CommandPaletteProvider } from '@/components/command/CommandPaletteProvider';
import { Desktop } from '@/components/desktop/Desktop';
import { AppFrame } from '@/components/shell/AppFrame';
import BootWrapper from '@/components/boot/BootWrapper';
import { BOOT_SKIP_SCRIPT } from '@/lib/boot';
import { Analytics } from '@vercel/analytics/next';
import "../globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const stanley = localFont({
  src: "../../../public/fonts/Stanley.otf",
  variable: "--font-stanley",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });
  const title = t('siteTitle');
  const description = t('siteDescription');

  return {
    title: { default: title, template: `%s · ${SITE_NAME}` },
    description,
    alternates: buildAlternates(locale, ''),
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale] ?? OG_LOCALE[routing.defaultLocale],
      url: `${SITE_URL}/${locale}`,
      title,
      description,
      images: [buildOgImageUrl({ title: SITE_NAME, subtitle: description })],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }

  // Enable static rendering (must be called before getMessages/getTranslations).
  setRequestLocale(locale);

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${geistMono.variable} ${stanley.variable} antialiased`}
      >
        {/* Before first paint: hide the boot cover for visitors who skip the intro. */}
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static first-party script, no user input */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_SKIP_SCRIPT }} />
        {/* Without JavaScript the intro cannot run, so never cover the server-rendered desktop. */}
        <noscript>
          <style>{'.boot-cover{display:none}'}</style>
        </noscript>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
        >
          <NextIntlClientProvider messages={messages}>
            <BootWrapper>
              <CommandPaletteProvider>
                <Header />
                {/* Persistent desktop (wallpaper, home content); route apps open over it. */}
                <Desktop />
                <AppFrame />
                {children}
                <Dock />
                <MobileShell />
              </CommandPaletteProvider>
            </BootWrapper>
          </NextIntlClientProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
