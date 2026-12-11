import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buildRouteMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'colophon' });

  return buildRouteMetadata({
    locale,
    path: 'colophon',
    title: t('title'),
    description: t('intro'),
    badge: 'Colophon',
  });
}

export default function ColophonPage() {
  // Metadata and the static route only; AppFrame (in the layout) renders the content, on the server too.
  return null;
}
