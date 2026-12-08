import React from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import { UsFlag, GermanFlag } from './FlagIcons';
import styles from './Header.module.scss';

interface HeaderProps {
  currentLocale: string;
  currentPath?: string;
}

export function Header({ currentLocale, currentPath = '/' }: HeaderProps) {
  const t = useTranslations('Navigation');

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logoLink} aria-label={t('homeAriaLabel')}>
        <Image
          src="/images/Logo-Header.svg"
          alt="CREW Republic"
          width={157}
          height={146}
          priority
          className={styles.logoImage}
        />
      </Link>

      <nav className={styles.langSwitch} aria-label={t('languageSelection')}>
        <Link
          href={currentPath}
          locale="en"
          className={`${styles.flagBtn} ${currentLocale === 'en' ? styles.active : ''}`}
          aria-label={t('switchToEnglish')}
        >
          <UsFlag className={styles.flagIcon} />
        </Link>
        <Link
          href={currentPath}
          locale="de"
          className={`${styles.flagBtn} ${currentLocale === 'de' ? styles.active : ''}`}
          aria-label={t('switchToGerman')}
        >
          <GermanFlag className={styles.flagIcon} />
        </Link>
      </nav>
    </header>
  );
}
