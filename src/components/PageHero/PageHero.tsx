import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Header } from '@/components/Header/Header';
import { Heading } from '@/components/Heading';
import styles from './PageHero.module.scss';

interface PageHeroProps {
  currentLocale: string;
  currentPath?: string;
  line1: string;
  line2: string;
  imageSrc: string;
  imageAlt: string;
}

export function PageHero({
  currentLocale,
  currentPath = '/brand-story',
  line1,
  line2,
  imageSrc,
  imageAlt,
}: PageHeroProps) {
  const tCommon = useTranslations('Common');

  return (
    <section className={styles.heroSection} aria-label={tCommon('heroBannerAriaLabel')}>
      {/* Top Header with Logo and Language Switcher */}
      <Header currentLocale={currentLocale} currentPath={currentPath} />

      <div className={styles.heroCard}>
        {/* Background Image */}
        <div className={styles.imageWrapper}>
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1200px"
          />
        </div>

        {/* AI Marker Badge */}
        <div className={styles.aiBadge} aria-label={tCommon('aiBadge')} title={tCommon('aiBadge')}>
          <span>AI</span>
        </div>

        {/* Bottom Headline anchored to the bottom of the hero card */}
        <div className={styles.overlay}>
          <Heading level="h1" as="h1" className={styles.heading}>
            {line1 && <span className={styles.line}>{line1}</span>}
            {line2 && <span className={styles.line}>{line2}</span>}
          </Heading>
        </div>
      </div>
    </section>
  );
}
