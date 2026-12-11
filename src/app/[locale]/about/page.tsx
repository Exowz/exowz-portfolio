import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buildRouteMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'pages.about' });
  return buildRouteMetadata({
    locale,
    path: 'about',
    title: t('title'),
    description: t('description'),
    badge: 'About',
  });
}

export default function AboutPage() {
  // Metadata and the static route only; AppFrame (in the layout) renders the content, on the server too.
  return null;
}
