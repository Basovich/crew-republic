import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { drukHeavy, drukTextHeavy } from "@/fonts/fonts";
import { Footer } from "@/components/Footer/Footer";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { AgeGate } from "@/components/AgeGate";
import { DrunkenSailorPreloader } from "@/components/DrunkenSailor/DrunkenSailorPreloader";
import { JackpotPreloader } from "@/components/Jackpot/JackpotPreloader";
import { FiresidePreloader } from "@/components/Fireside/FiresidePreloader";
import "@/styles/globals.scss";

const allowIndexing =
  process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" ||
  process.env.NEXT_PUBLIC_ALLOW_INDEXING === "1";

export const metadata: Metadata = {
  title: "CREW Republic",
  description: "Craft Beer Revolution",
  robots: allowIndexing
    ? {
        index: true,
        follow: true,
      }
    : {
        index: false,
        follow: false,
        nocache: true,
        googleBot: {
          index: false,
          follow: false,
          noimageindex: true,
          'max-video-preview': -1,
          'max-image-preview': 'none',
          'max-snippet': -1,
        },
      },
  appleWebApp: {
    title: "Crew Republic",
  },
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();

  const isProd = process.env.NODE_ENV === "production";
  const enableEtracker =
    isProd &&
    (process.env.NEXT_PUBLIC_ENABLE_ETRACKER === "true" ||
      process.env.NEXT_PUBLIC_ENABLE_ETRACKER === "1");
  const etrackerCode = process.env.NEXT_PUBLIC_ETRACKER_CODE || "1BEBdV";

  return (
    <html lang={locale} className={`${drukHeavy.variable} ${drukTextHeavy.variable}`}>
      <head>
        {enableEtracker && (
          <>
            <script
              type="text/javascript"
              dangerouslySetInnerHTML={{
                __html: '// var et_pagename = "";\n// var et_areas = "";',
              }}
            />
            <script
              id="_etLoader"
              type="text/javascript"
              charSet="UTF-8"
              data-block-cookies="true"
              data-secure-code={etrackerCode}
              src="//code.etracker.com/code/e.js"
              async
            />
          </>
        )}
      </head>
      <body>
        <NextIntlClientProvider messages={messages}>
          <SmoothScrollProvider>
            <AgeGate />
            <DrunkenSailorPreloader />
            <JackpotPreloader />
            <FiresidePreloader />
            {children}
            <Footer />
          </SmoothScrollProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
