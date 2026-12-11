import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { buildRouteMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'settings' });

  return buildRouteMetadata({
    locale,
    path: 'settings',
    title: t('title'),
    description: t('description'),
    badge: 'Settings',
  });
}

export default function SettingsPage() {
  // Metadata and the static route only; AppFrame (in the layout) renders the content, on the server too.
  return null;
}
