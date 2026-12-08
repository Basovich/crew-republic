'use client';

import React, { useId, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

type Point = readonly [number, number];

const WAVE_ORIGIN_X = 121.7;
const WAVE_FREQ = 0.088;
const WAVE_MAX_AMP = 6.6;
const ANIMATION_SLOWDOWN_FACTOR = 1.15;

// Exact static SVG paths for JOIN THE CREW (viewBox 0 0 320.3 57.7)
const JOIN_PATHS = [
  'M15,44.5c0,1.2-.5,2-1.6,2h0c-1.2,0-1.7-.7-1.7-2v-12.6H0v13.9c0,7.5,3.5,11.8,11.6,11.8h3.7c8.4,0,12.5-4.9,12.5-12.7V.8h-12.8v43.7Z',
  'M61.8,15.8c0-9.5-4-15.8-13.9-15.8h-2.4c-9.8,0-13.9,6.2-13.9,15.8v26.6c0,9.7,5,15.2,14,15.2h2.4c8.5,0,13.9-5.6,13.9-15.2h0V15.8ZM48.9,14.5v28.7c0,1.7-.5,2.8-2.2,2.8s-2.3-1.1-2.3-2.8V14.5c0-2.1.7-3.2,2.3-3.2s2.3,1.1,2.3,3.2h0Z',
  'M65.6,56.8h12.4V.7h-12.4v56.1Z',
  'M100.4,27.9L94,.7h-12v56.1h10.7v-29.2l7.4,29.2h10.9V.7h-10.6v27.2Z',
];

const CREW_PATHS = [
  'M197.6,0h-2.3c-10.1,0-13.7,6.3-13.7,14.4v28.5c0,8.5,3.3,14.8,13.8,14.8h2.2c9.8,0,13.3-6.7,13.3-13.8v-11.6h-12.2v11.2c0,1.7-.4,2.9-2,2.9s-2.1-1-2.1-2.9V13.6c0-2,.5-2.8,2-2.8s2,1,2,2.8v8.7h12.3v-9.2c0-7.4-3.4-13.1-13.3-13.1Z',
  'M243.4,33.8c0-4.2-2.8-6.5-4.9-7.3,2.2-1,4.9-3.3,4.9-8.5v-7.4c0-6.7-3.8-9.9-9.3-9.9h-19.5v56.1h12.5v-23h1.7c1.6,0,2.1.8,2.1,2.7v16.3c0,2,.5,3.3,1,4h12.3v-.4c-.4-.8-.8-2-.8-4.1v-18.5ZM230.9,20.6c0,1.9-.7,2.7-2.3,2.7h-1.5v-12.8h1.8c1.6,0,2,.6,2,2.6v7.5Z',
  'M259.5,33.8h8.8v-11.9h-8.8v-9.6h11V.7h-23.3v56.1h23.7v-11.8h-11.4v-11.2Z',
  'M308.4.7l-2.7,34.5-3-34.5h-11.7l-3,34.8-2.5-34.8h-12.8l7.1,56.1h14.4l2.4-29.7,2.4,29.7h14.1l7.2-56.1h-11.9Z',
];

const THE_STATIC_POSITIVE_D =
  'M172,.5h-50.3v6.9h50.3V.5ZM125.8,44.7h7.2v-25.9h4.1v-6.8h-15.4v6.8h4.1v25.9ZM155.9,44.7V12h-7.2v11.9h-2.5v-11.9h-7.2v32.7h7.2v-13.2h2.5v13.2h7.2ZM165.4,31.3h5.1v-7h-5.1v-5.5h6.4v-6.8h-13.5v32.7h13.8v-6.9h-6.7v-6.5ZM121.7,56.8h50.3v-6.9h-50.3v6.9Z';

const TOP_BAR_POLY: readonly Point[] = [
  [172.0, 0.5],
  [121.7, 0.5],
  [121.7, 7.4],
  [172.0, 7.4],
];

const BOTTOM_BAR_POLY: readonly Point[] = [
  [121.7, 56.8],
  [172.0, 56.8],
  [172.0, 49.9],
  [121.7, 49.9],
];

const T_POLY: readonly Point[] = [
  [125.8, 44.7],
  [133.0, 44.7],
  [133.0, 18.8],
  [137.1, 18.8],
  [137.1, 12.0],
  [121.7, 12.0],
  [121.7, 18.8],
  [125.8, 18.8],
];

const H_POLY: readonly Point[] = [
  [155.9, 44.7],
  [155.9, 12.0],
  [148.7, 12.0],
  [148.7, 23.9],
  [146.2, 23.9],
  [146.2, 12.0],
  [139.0, 12.0],
  [139.0, 44.7],
  [146.2, 44.7],
  [146.2, 31.5],
  [148.7, 31.5],
  [148.7, 44.7],
];

const E_POLY: readonly Point[] = [
  [165.4, 31.3],
  [170.5, 31.3],
  [170.5, 24.3],
  [165.4, 24.3],
  [165.4, 18.8],
  [171.8, 18.8],
  [171.8, 12.0],
  [158.3, 12.0],
  [158.3, 44.7],
  [172.1, 44.7],
  [172.1, 37.8],
  [165.4, 37.8],
];

function subdivideHorizontalEdges(points: readonly Point[], step = 2): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    const dx = Math.abs(x2 - x1);
    if (dx > step && Math.abs(y2 - y1) < 0.01) {
      const segments = Math.ceil(dx / step);
      for (let s = 0; s < segments; s++) {
        const t = s / segments;
        out.push([x1 + (x2 - x1) * t, y1]);
      }
    } else {
      out.push([x1, y1]);
    }
  }
  return out;
}

const SUB_TOP_BAR = subdivideHorizontalEdges(TOP_BAR_POLY);
const SUB_BOTTOM_BAR = subdivideHorizontalEdges(BOTTOM_BAR_POLY);
const SUB_T = subdivideHorizontalEdges(T_POLY);
const SUB_H = subdivideHorizontalEdges(H_POLY);
const SUB_E = subdivideHorizontalEdges(E_POLY);

const WIPE_XS = Array.from({ length: 27 }, (_, i) => 119.0 + i * 2.2);

function waveY(x: number, amp: number, phase: number): number {
  if (amp === 0) return 0;
  return amp * Math.sin((x - WAVE_ORIGIN_X) * WAVE_FREQ - phase);
}

function polyToPath(points: readonly Point[], amp: number, phase: number): string {
  let d = '';
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i];
    const wy = y + waveY(x, amp, phase);
    d += i === 0 ? `M${x.toFixed(1)},${wy.toFixed(2)}` : `L${x.toFixed(1)},${wy.toFixed(2)}`;
  }
  return `${d}Z`;
}

function buildFlagBoxPoly(pad: number): Point[] {
  const top = 0.5 - pad;
  const bottom = 56.8 + pad;
  const raw: readonly Point[] = [
    [121.7, top],
    [172.1, top],
    [172.1, bottom],
    [121.7, bottom],
  ];
  return subdivideHorizontalEdges(raw);
}

function buildWipeClipPaths(
  wipeProgress: number,
  amp: number,
  phase: number
): { positiveClipD: string; invertedClipD: string } {
  const splitBaseY = -14 + wipeProgress * 88;

  let posTop = 'M119,-28L176.2,-28';
  for (let i = WIPE_XS.length - 1; i >= 0; i--) {
    const x = WIPE_XS[i];
    const sy = splitBaseY + waveY(x, amp, phase);
    posTop += `L${x.toFixed(1)},${sy.toFixed(2)}`;
  }
  posTop += 'Z';

  let invBottom = '';
  for (let i = 0; i < WIPE_XS.length; i++) {
    const x = WIPE_XS[i];
    const sy = splitBaseY + waveY(x, amp, phase);
    invBottom += i === 0 ? `M${x.toFixed(1)},${sy.toFixed(2)}` : `L${x.toFixed(1)},${sy.toFixed(2)}`;
  }
  invBottom += 'L176.2,86L119,86Z';

  return { positiveClipD: posTop, invertedClipD: invBottom };
}

interface FooterLogoAnimatedProps {
  className?: string;
}

export function FooterLogoAnimated({ className }: FooterLogoAnimatedProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement>(null);
  const joinRef = useRef<SVGGElement>(null);
  const crewRef = useRef<SVGGElement>(null);
  const theMoveRef = useRef<SVGGElement>(null);
  const posGroupRef = useRef<SVGGElement>(null);
  const invGroupRef = useRef<SVGGElement>(null);
  const posPathRef = useRef<SVGPathElement>(null);
  const invPathRef = useRef<SVGPathElement>(null);
  const posClipPathRef = useRef<SVGPathElement>(null);
  const invClipPathRef = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const svg = svgRef.current;
      const joinEl = joinRef.current;
      const crewEl = crewRef.current;
      const theMoveEl = theMoveRef.current;
      const posGroupEl = posGroupRef.current;
      const invGroupEl = invGroupRef.current;
      const posPathEl = posPathRef.current;
      const invPathEl = invPathRef.current;
      const posClipPathEl = posClipPathRef.current;
      const invClipPathEl = invClipPathRef.current;

      if (
        !svg ||
        !joinEl ||
        !crewEl ||
        !theMoveEl ||
        !posGroupEl ||
        !invGroupEl ||
        !posPathEl ||
        !invPathEl ||
        !posClipPathEl ||
        !invClipPathEl
      ) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        {
          animate: '(prefers-reduced-motion: no-preference)',
          reduceMotion: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const reduceMotion = Boolean(context.conditions?.reduceMotion);
          if (reduceMotion) {
            gsap.set([joinEl, crewEl, theMoveEl], { y: 0 });
            posGroupEl.style.display = 'inline';
            invGroupEl.style.display = 'none';
            posPathEl.setAttribute('d', THE_STATIC_POSITIVE_D);
            posClipPathEl.setAttribute('d', 'M119,-28H176.2V86H119Z');
            return;
          }

          const state = {
            amp: WAVE_MAX_AMP,
            phase: 0.4,
            wipe: 0,
            flagPad: 1.4,
          };

          let prevKey = '';

          const renderTheWave = () => {
            const key = `${state.amp.toFixed(3)}|${state.phase.toFixed(3)}|${state.wipe.toFixed(3)}|${state.flagPad.toFixed(2)}`;
            if (key === prevKey) return;
            prevKey = key;

            const amp = state.amp < 0.01 ? 0 : state.amp;
            const wipe = state.wipe;

            if (amp === 0 && wipe >= 0.999) {
              posGroupEl.style.display = 'inline';
              invGroupEl.style.display = 'none';
              posPathEl.setAttribute('d', THE_STATIC_POSITIVE_D);
              posClipPathEl.setAttribute('d', 'M119,-28H176.2V86H119Z');
              return;
            }

            const tPath = polyToPath(SUB_T, amp, state.phase);
            const hPath = polyToPath(SUB_H, amp, state.phase);
            const ePath = polyToPath(SUB_E, amp, state.phase);

            if (wipe <= 0.001) {
              posGroupEl.style.display = 'none';
              invGroupEl.style.display = 'inline';
              const flagBox = polyToPath(buildFlagBoxPoly(state.flagPad), amp, state.phase);
              invPathEl.setAttribute('d', `${flagBox}${tPath}${hPath}${ePath}`);
              invClipPathEl.setAttribute('d', 'M119,-28H176.2V86H119Z');
              return;
            }

            if (wipe >= 0.999) {
              posGroupEl.style.display = 'inline';
              invGroupEl.style.display = 'none';
              const topBar = polyToPath(SUB_TOP_BAR, amp, state.phase);
              const bottomBar = polyToPath(SUB_BOTTOM_BAR, amp, state.phase);
              posPathEl.setAttribute('d', `${topBar}${tPath}${hPath}${ePath}${bottomBar}`);
              posClipPathEl.setAttribute('d', 'M119,-28H176.2V86H119Z');
              return;
            }

            // Transition phase (frames 55-60): waving curtain wipe between inverted flag and positive THE
            posGroupEl.style.display = 'inline';
            invGroupEl.style.display = 'inline';
            const topBar = polyToPath(SUB_TOP_BAR, amp, state.phase);
            const bottomBar = polyToPath(SUB_BOTTOM_BAR, amp, state.phase);
            const flagBox = polyToPath(buildFlagBoxPoly(state.flagPad), amp, state.phase);
            posPathEl.setAttribute('d', `${topBar}${tPath}${hPath}${ePath}${bottomBar}`);
            invPathEl.setAttribute('d', `${flagBox}${tPath}${hPath}${ePath}`);

            const { positiveClipD, invertedClipD } = buildWipeClipPaths(wipe, amp, state.phase);
            posClipPathEl.setAttribute('d', positiveClipD);
            invClipPathEl.setAttribute('d', invertedClipD);
          };

          // Apply initial hidden offsets immediately so there is no flash when entering the viewport
          gsap.set([joinEl, crewEl], { y: -62 });
          gsap.set(theMoveEl, { y: 76 });
          renderTheWave();

          const tl = gsap.timeline({
            paused: true,
            onUpdate: renderTheWave,
          });

          // Initial hidden state (frames 00-05)
          tl.set(joinEl, { y: -62 }, 0)
            .set(crewEl, { y: -62 }, 0)
            .set(theMoveEl, { y: 76 }, 0)
            .set(state, { amp: WAVE_MAX_AMP, phase: 0.4, wipe: 0, flagPad: 1.4 }, 0);

          // Phase 1: JOIN drops in from top (frames 06-16)
          tl.fromTo(
            joinEl,
            { y: -62 },
            {
              y: 0,
              duration: 0.44,
              ease: 'power3.out',
              immediateRender: false,
            },
            0.22
          );

          // Phase 2: THE rises from bottom as inverted waving flag (frames 17-27)
          tl.fromTo(
            theMoveEl,
            { y: 76 },
            {
              y: 0,
              duration: 0.46,
              ease: 'power3.out',
              immediateRender: false,
            },
            0.68
          );

          // Phase 3: CREW drops in from top (frames 28-38)
          tl.fromTo(
            crewEl,
            { y: -62 },
            {
              y: 0,
              duration: 0.44,
              ease: 'power3.out',
              immediateRender: false,
            },
            1.16
          );

          // Phase 4: Continuous wave travel (frames 17-80)
          tl.fromTo(
            state,
            { phase: 0.4 },
            {
              phase: 11.4,
              duration: 2.75,
              ease: 'none',
              immediateRender: false,
            },
            0.68
          );

          // Phase 4b: Waving curtain wipe from inverted flag to positive THE (frames 55-60)
          tl.fromTo(
            state,
            { wipe: 0, flagPad: 1.4 },
            {
              wipe: 1,
              flagPad: 0,
              duration: 0.28,
              ease: 'power1.inOut',
              immediateRender: false,
            },
            2.26
          );

          // Phase 5: Wave dampens smoothly to static logo (frames 61-80)
          tl.fromTo(
            state,
            { amp: WAVE_MAX_AMP },
            {
              amp: 0,
              duration: 0.88,
              ease: 'sine.inOut',
              immediateRender: false,
            },
            2.52
          );

          // Slow animation down by 15%
          tl.timeScale(1 / ANIMATION_SLOWDOWN_FACTOR);

          let hasPlayed = false;
          const observer = new IntersectionObserver(
            ([entry]) => {
              if (entry.isIntersecting && !hasPlayed) {
                hasPlayed = true;
                tl.play();
                observer.disconnect();
              }
            },
            { threshold: 0.15 }
          );

          observer.observe(svg);

          return () => {
            observer.disconnect();
          };
        }
      );

      return () => {
        mm.revert();
      };
    },
    { scope: svgRef }
  );

  const joinClipId = `join-clip-${uid}`;
  const crewClipId = `crew-clip-${uid}`;
  const theStageClipId = `the-stage-clip-${uid}`;
  const thePosClipId = `the-pos-clip-${uid}`;
  const theInvClipId = `the-inv-clip-${uid}`;

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320.3 57.7"
      width={592}
      height={106}
      className={className}
      aria-hidden="true"
      focusable="false"
      overflow="visible"
    >
      <defs>
        <clipPath id={joinClipId}>
          <rect x="-1" y="0" width="115" height="58.2" />
        </clipPath>
        <clipPath id={crewClipId}>
          <rect x="180" y="0" width="142" height="58.2" />
        </clipPath>
        <clipPath id={theStageClipId}>
          <rect x="118" y="-26" width="59" height="91.5" />
        </clipPath>
        <clipPath id={thePosClipId}>
          <path ref={posClipPathRef} d="M119,-28H176.2V86H119Z" />
        </clipPath>
        <clipPath id={theInvClipId}>
          <path ref={invClipPathRef} d="M119,-28H176.2V86H119Z" />
        </clipPath>
      </defs>

      {/* JOIN */}
      <g clipPath={`url(#${joinClipId})`}>
        <g ref={joinRef}>
          {JOIN_PATHS.map((d, idx) => (
            <path key={idx} d={d} fill="#ffffff" />
          ))}
        </g>
      </g>

      {/* THE */}
      <g clipPath={`url(#${theStageClipId})`}>
        <g ref={theMoveRef}>
          <g ref={invGroupRef} clipPath={`url(#${theInvClipId})`} style={{ display: 'none' }}>
            <path ref={invPathRef} d="" fill="#ffffff" fillRule="evenodd" />
          </g>
          <g ref={posGroupRef} clipPath={`url(#${thePosClipId})`}>
            <path ref={posPathRef} d={THE_STATIC_POSITIVE_D} fill="#ffffff" />
          </g>
        </g>
      </g>

      {/* CREW */}
      <g clipPath={`url(#${crewClipId})`}>
        <g ref={crewRef}>
          {CREW_PATHS.map((d, idx) => (
            <path key={idx} d={d} fill="#ffffff" />
          ))}
        </g>
      </g>
    </svg>
  );
}
