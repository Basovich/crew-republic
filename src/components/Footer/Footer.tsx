'use client';

import React from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { useSmoothScroll } from '@/components/SmoothScrollProvider/SmoothScrollProvider';
import { UsFlag, GermanFlag } from '@/components/Header/FlagIcons';
import { Button } from '@/components/Button/Button';
import { FooterLogoAnimated } from './FooterLogoAnimated';
import styles from './Footer.module.scss';

export function Footer() {
  const t = useTranslations('Footer');
  const tNav = useTranslations('Navigation');
  const locale = useLocale();
  const pathname = usePathname();
  const { scrollToTop } = useSmoothScroll();

  const handleEmblemClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/' || pathname === '') {
      e.preventDefault();
      scrollToTop(true);
    }
  };

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.container}>
        {/* Top Logo */}
        <div className={styles.emblemWrapper}>
          <Link
            href="/"
            className={styles.emblemLink}
            aria-label={t('emblemAlt')}
            onClick={handleEmblemClick}
          >
            <FooterLogoAnimated className={styles.footerLogo} />
          </Link>
        </div>

        {/* Columns Section */}
        <div className={styles.columns}>
          {/* Column 1: WE ARE CREW */}
          <div className={`${styles.column} ${styles.colWeAreCrew}`}>
            <span className={styles.columnTagline}>{t('weAreCrew')}</span>
            <address className={styles.address}>
              <span>{t('companyName')}</span>
              <span>{t('street')}</span>
              <span>{t('city')}</span>
            </address>
            <div className={styles.actionWrapper}>
              <Link href="/contact" className={styles.drukLink}>
                {t('sendUsMessage')}
              </Link>
            </div>
          </div>

          {/* Column 2: OUR BEERS */}
          <div className={`${styles.column} ${styles.colOurBeers}`}>
            <span className={styles.columnTagline}>{t('ourBeers')}</span>
            <nav className={styles.linksNav} aria-label={t('ourBeers')}>
              <Link href="/brand-story" className={styles.drukLink}>
                {t('crewStory')}
              </Link>
              <Link href="/drunken-sailor" className={styles.drukLink}>
                {t('drunkenSailor')}
              </Link>
              <Link href="/jackpot" className={styles.drukLink}>
                {t('jackpot')}
              </Link>
              <Link href="/fireside" className={styles.drukLink}>
                {t('fireside')}
              </Link>
            </nav>
          </div>

          {/* Column 3: OUR SERVICE FOR YOU */}
          <div className={`${styles.column} ${styles.colOurService}`}>
            <span className={styles.columnTagline}>{t('ourService')}</span>
            <nav className={styles.linksNav} aria-label={t('ourService')}>
              <Link
                href="/privacy-policy"
                className={styles.drukLink}
              >
                {t('privacyPolicy')}
              </Link>
              <Link
                href="/imprint"
                className={styles.drukLink}
              >
                {t('imprint')}
              </Link>
            </nav>

            {/* Embedded Language Switcher */}
            <div className={styles.langSwitch} role="group" aria-label={t('switchLanguage')}>
              <Link
                href={pathname}
                locale="en"
                className={`${styles.flagBtn} ${locale === 'en' ? styles.active : ''}`}
                aria-label={tNav('switchToEnglish')}
              >
                <UsFlag className={styles.flagIcon} />
              </Link>
              <Link
                href={pathname}
                locale="de"
                className={`${styles.flagBtn} ${locale === 'de' ? styles.active : ''}`}
                aria-label={tNav('switchToGerman')}
              >
                <GermanFlag className={styles.flagIcon} />
              </Link>
            </div>
          </div>

          {/* Column 4: CREWMUNITY */}
          <div className={`${styles.column} ${styles.colCrewmunity}`}>
            <span className={styles.columnTagline}>{t('crewmunity')}</span>
            <div className={styles.linksNav}>
              <a
                href="https://www.instagram.com/crewrepublic/"
                target="_blank"
                rel="nofollow noopener noreferrer"
                className={styles.drukLink}
              >
                {t('instagram')}
              </a>
              <a
                href="https://www.facebook.com/CREWrepublic.de/"
                target="_blank"
                rel="nofollow noopener noreferrer"
                className={styles.drukLink}
              >
                {t('facebook')}
              </a>
              <a
                href="https://untappd.com/CREWrepublic"
                target="_blank"
                rel="nofollow noopener noreferrer"
                className={styles.drukLink}
              >
                {t('untappd')}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Giant Pill CTA Button */}
        <div className={styles.ctaWrapper}>
          <Button
            href="https://www.crew-republic-shop.de/"
            target="_blank"
            rel="nofollow noopener noreferrer"
            variant="primary"
            size="giant"
          >
            {t('buyBetterBeer')}
          </Button>
        </div>
      </div>
    </footer>
  );
}
