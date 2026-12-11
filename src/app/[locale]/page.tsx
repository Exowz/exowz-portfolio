import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buildRouteMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo' });
  return buildRouteMetadata({
    locale,
    path: '',
    title: t('home.title'),
    description: t('home.description'),
    absoluteTitle: true,
  });
}

export default function Home() {
  // The layout renders the desktop (and AppFrame for route apps), so the home
  // page itself only carries metadata.
  return null;
}
