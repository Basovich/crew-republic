import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { PasswordGate } from '@/components/PasswordGate';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Protected Access | CREW Republic',
  robots: {
    index: false,
    follow: false,
  },
};

interface UnlockPageProps {
  params: Promise<{ locale: string }>;
}

export default async function UnlockPage({ params }: UnlockPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return <PasswordGate />;
}

