---
name: crew-animations
description: >-
  Use this skill whenever implementing, configuring, or debugging animations,
  smooth scrolling, or interactive visual effects using GSAP, ScrollTrigger,
  Lenis, and Lottie in the CREW Republic Next.js application.
---

# GSAP, Lenis & Lottie Animation Guide for CREW Republic

This skill provides production-ready patterns and best practices for creating smooth, performant, and leak-free animations in Next.js (App Router, React 19) using **Lenis**, **GSAP**, and **Lottie**.

---

## 1. Smooth Scrolling with Lenis + GSAP ScrollTrigger Integration

To ensure ScrollTrigger and Lenis work in complete harmony without jitter or double requestAnimationFrame loops, manage Lenis via a dedicated client provider synchronizing with `gsap.ticker`.

### Provider Pattern: `SmoothScrollProvider.tsx`

```tsx
'use client';

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Respect user preference for reduced motion
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenisRef.current = lenis;

    // Connect Lenis scroll to GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    // Drive Lenis directly via GSAP ticker
    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateTicker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateTicker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <>{children}</>;
}
```

---

## 2. GSAP Animations with `@gsap/react` (`useGSAP`)

Always use `useGSAP` from `@gsap/react` instead of standard `useEffect`. It automatically handles context scoping and cleanup on component unmount.

### Component Pattern: `AnimatedSection.tsx`

```tsx
'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import styles from './AnimatedSection.module.scss';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function AnimatedSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Elements are queried ONLY within containerRef scope
      gsap.from('.fade-item', {
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 80%',
          end: 'bottom 20%',
          toggleActions: 'play none none reverse',
        },
        opacity: 0,
        y: 40,
        stagger: 0.15,
        duration: 0.8,
        ease: 'power3.out',
      });
    },
    { scope: containerRef }
  );

  return (
    <section ref={containerRef} className={styles.section}>
      <h2 className="fade-item">Handcrafted Craft Beer</h2>
      <p className="fade-item">Revolution in every bottle.</p>
    </section>
  );
}
```

---

## 3. Lottie Animations: Optimized Integration

Lottie animations can be heavy. Follow these rules to protect performance:
1. **Dynamic Import**: Always import player dynamically (`ssr: false`) to keep the initial JS bundle small.
2. **IntersectionObserver**: Automatically pause playback when scrolled out of view.

### Pattern: `LazyLottie.tsx`

```tsx
'use client';

import { useRef, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const DotLottiePlayer = dynamic(
  () =>
    import('@lottiefiles/dotlottie-react').then(
      (mod) => mod.DotLottieReact
    ),
  { ssr: false }
);

interface LazyLottieProps {
  src: string;
  autoplay?: boolean;
  loop?: boolean;
  className?: string;
  width?: number | string;
  height?: number | string;
}

export function LazyLottie({
  src,
  autoplay = true,
  loop = true,
  className,
  width = 300,
  height = 300,
}: LazyLottieProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { rootMargin: '100px' }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width, height, minHeight: height }}
    >
      {isInView && (
        <DotLottiePlayer
          src={src}
          autoplay={autoplay}
          loop={loop}
          style={{ width: '100%', height: '100%' }}
        />
      )}
    </div>
  );
}
```

---

## 4. Animation Checklist
- [ ] No `ScrollTrigger` updates outside the `lenis.on('scroll')` sync.
- [ ] Every GSAP animation is inside `useGSAP` with a scoped `ref`.
- [ ] `prefers-reduced-motion` is checked and respected.
- [ ] Lottie animations are lazy-loaded and reserve aspect ratio (CLS = 0).
- [ ] All animated elements are wrapped in client components (`'use client'`).
