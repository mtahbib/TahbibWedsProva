"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import Ribbon from "./Ribbon";
import { playPeel } from "@/lib/sound";

/** 0 intro · 1 cover · 2 back · 3 seal off, flaps open · 4 ribbon · 5 untied */
type Step = 0 | 1 | 2 | 3 | 4 | 5;

const HINTS: Partial<Record<Step, string>> = {
  2: "Tap the seal to open",
  4: "Pull the ribbon or tap the bow",
};

// Fixed so server and client agree
const DUST = [
  [12, 70, 9, 0], [22, 30, 11, 2.5], [35, 82, 8, 4], [48, 18, 12, 1], [61, 76, 10, 3.2], [72, 40, 9, 5.5],
  [84, 66, 11, 1.8], [90, 24, 10, 6.1], [28, 55, 12, 7], [66, 12, 9, 4.6],
] as const;
const PETALS = [
  [14, 0, 6.5, 30], [30, 0.6, 7.2, -25], [46, 0.2, 6, 40], [58, 1.1, 7.6, -35], [72, 0.4, 6.8, 20], [86, 0.9, 7, -30], [38, 1.5, 8, 25],
] as const;

// Gatefold back: left flap overlaps with a curved edge, right flap sits beneath (viewBox 100 × 150)
const LEFT_FLAP = "M0,0 H47 C47,36 61,44 61,75 C61,106 47,114 47,150 H0 Z";
const RIGHT_FLAP = "M38,0 H100 V150 H38 Z";
// The seal straddles the seam; when broken, each piece stays stuck to its own flap
const SEAM_RIGHT = "M47,0 C47,36 61,44 61,75 C61,106 47,114 47,150 H100 V0 Z";
const SEAL = { x: 38.5, y: 58, size: 34 }; // centre (55.5, 75)

export default function Opening({ onDone, onWarm }: { onDone: () => void; onWarm: () => void }) {
  const [step, setStep] = useState<Step>(0);
  const reduce = useReducedMotion();
  const ms = (n: number) => (reduce ? 120 : n);

  // Pointer-driven light and a whisper of tilt on the cover
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.4);
  const tiltX = useSpring(useTransform(py, [0, 1], [5, -5]), { stiffness: 60, damping: 15 });
  const tiltY = useSpring(useTransform(px, [0, 1], [-6, 6]), { stiffness: 60, damping: 15 });
  const lightX = useTransform(px, (v) => v * 100);
  const lightY = useTransform(py, (v) => v * 100);
  const sheen = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, rgba(255,236,190,0.38), transparent 46%)`;

  const go = (next: Step, after: number) => setTimeout(() => setStep(next), ms(after));

  useEffect(() => {
    if (step !== 1) return;
    const t = go(2, 1050);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (step >= 1) onWarm();
  }, [step, onWarm]);

  const openSeal = () => {
    if (step !== 2) return;
    navigator.vibrate?.(12);
    playPeel();
    setStep(3);
    go(4, 2100);
  };

  const untie = () => {
    setStep(5);
    setTimeout(onDone, ms(2600));
  };

  const hint = HINTS[step];

  return (
    <motion.div
      className="palace fixed inset-0 z-40 flex h-dvh flex-col items-center justify-center overflow-hidden overscroll-none select-none"
      exit={{ opacity: 0, transition: { duration: reduce ? 0.2 : 0.9, ease: "easeInOut" } }}
      onPointerMove={(e) => {
        px.set(e.clientX / window.innerWidth);
        py.set(e.clientY / window.innerHeight);
      }}
    >
      {step > 0 && (
        <button type="button" onClick={onDone} className="skip-reveal">
          Skip to details
        </button>
      )}

      {step === 5 &&
        !reduce &&
        PETALS.map(([l, delay, d, sway], i) => (
          <span
            key={i}
            aria-hidden
            className="petal z-50"
            style={{ left: `${l}%`, ["--delay" as string]: `${0.8 + delay}s`, ["--d" as string]: `${d}s`, ["--sway" as string]: `${sway}px` }}
          />
        ))}

      <AnimatePresence mode="wait">
        {step === 0 ? (
          <motion.section
            key="intro"
            className="welcome"
            exit={{ opacity: 0, scale: reduce ? 1 : 1.04, transition: { duration: 0.35 } }}
          >
            <div className="crest">
              <Image src="/img/tp-monogram.webp" alt="" fill sizes="130px" preload className="object-contain" />
              <div className="glint absolute inset-0" />
            </div>
            <p className="eyebrow">The wedding of</p>
            <h1>Tahbib <span>&amp;</span> Prova</h1>
            <svg viewBox="0 0 240 26" className="flourish" aria-hidden>
              <g fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M0 13h91c14 0 15-11 8-9s3 19 21 9c18-10 28 7 21 9s-6-9 8-9h91"/>
                <path d="M86 13c21 0 22 18 34 0s13 0 34 0"/>
              </g>
              <path fill="currentColor" d="M120 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9"/>
            </svg>
            <time dateTime="2027-01-22">22 January 2027</time>
            <p className="city">Dhaka, Bangladesh</p>
            <button type="button" className="open-invitation" onClick={() => setStep(1)}>
              <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.4" fill="none" aria-hidden>
                <rect x="2" y="5" width="20" height="14" rx="2"/>
                <path d="m3 6 9 7 9-7M3 18l6.5-7M21 18l-6.5-7" />
              </svg>
              Open invitation
            </button>
          </motion.section>
        ) : (
          <motion.div key="stage" className="relative flex flex-col items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {!reduce && step === 1 && (
              <div aria-hidden className="pointer-events-none absolute -inset-16">
                {DUST.map(([l, t, d, delay], i) => (
                  <span key={i} className="dust" style={{ left: `${l}%`, top: `${t}%`, ["--d" as string]: `${d}s`, ["--delay" as string]: `${delay}s` }} />
                ))}
              </div>
            )}

            {/* Rise into view */}
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{ perspective: 1400 }}
            >
              <motion.div style={{ rotateX: !reduce && step < 3 ? tiltX : 0, rotateY: !reduce && step < 3 ? tiltY : 0, transformStyle: "preserve-3d" }}>
                <div className="relative aspect-[2/3] w-[min(74vw,330px,40svh)]" style={{ transformStyle: "preserve-3d" }}>
                  {/* Soft shadow that develops beneath */}
                  <motion.div
                    aria-hidden
                    className="absolute -bottom-6 left-[8%] right-[8%] h-10 rounded-[50%] bg-wine-dark/40 blur-xl"
                    initial={{ opacity: 0, scaleX: 0.6 }}
                    animate={{ opacity: step >= 4 ? 0.35 : 1, scaleX: 1 }}
                    transition={{ duration: 1.6, delay: 0.4 }}
                  />

                  {/* What lies inside: vellum-wrapped card with ribbon */}
                  {step >= 1 && (
                    <motion.div
                      className="absolute inset-0"
                      style={{ visibility: step >= 3 ? "visible" : "hidden" }}
                      initial={{ y: 0 }}
                      animate={{ y: step >= 3 ? -14 : 0, scale: step >= 4 ? 1.03 : 1 }}
                      transition={{ duration: 1.2, delay: step === 3 ? 0.9 : 0, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Ribbon active={step === 4} untied={step === 5} onUntie={untie} />
                    </motion.div>
                  )}

                  {/* The folder itself: front cover, flips to the sealed back */}
                  <motion.div
                    className="absolute inset-0"
                    style={{ transformStyle: "preserve-3d", pointerEvents: step >= 4 ? "none" : "auto" }}
                    animate={{ rotateY: step >= 2 ? 180 : 0, opacity: step >= 4 ? 0 : 1 }}
                    transition={{ rotateY: { duration: 1.2, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.6 } }}
                  >
                    <button
                      type="button"
                      onClick={() => step === 1 && setStep(2)}
                      aria-label="Invitation cover with gold T & P monogram. Tap to turn it over"
                      disabled={step !== 1}
                      className="absolute inset-0 overflow-hidden rounded-[3px] shadow-[0_30px_60px_-20px_rgba(82,9,24,0.55),0_4px_10px_rgba(0,0,0,0.12)]"
                      style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                    >
                      <Image src="/img/invitation-front.webp" alt="" fill sizes="330px" preload draggable={false} className="object-cover" />
                      <div aria-hidden className="glint absolute left-[4.6%] top-[26.7%] h-[44.2%] w-[89.8%] opacity-70" />
                      <motion.div aria-hidden className="absolute inset-0 mix-blend-soft-light" style={{ background: sheen }} />
                    </button>

                    <div
                      className="absolute inset-0"
                      style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transformStyle: "preserve-3d" }}
                    >
                      <Flap path={RIGHT_FLAP} img="/img/paper-right.webp" origin="right" open={step >= 3} delay={0.75} />
                      <Flap path={LEFT_FLAP} img="/img/paper-left.webp" origin="left" open={step >= 3} delay={0.5} />
                      <button
                        type="button"
                        onClick={openSeal}
                        disabled={step !== 2}
                        aria-label="Gold T & P seal. Tap to break it open"
                        className="absolute left-[55.5%] top-1/2 aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{ transform: "translateZ(3px)" }}
                      >
                        {step === 2 && !reduce && (
                          <span aria-hidden className="absolute -inset-1 animate-ping rounded-full border border-gold/60 [animation-duration:2.4s]" />
                        )}
                        {step === 3 && (
                          <motion.span
                            aria-hidden
                            className="absolute inset-0 rounded-full"
                            style={{ boxShadow: "0 0 0 2px rgba(246,227,168,0.9), 0 0 28px 8px rgba(246,227,168,0.55)" }}
                            initial={{ scale: 0.9, opacity: 1 }}
                            animate={{ scale: 1.7, opacity: 0 }}
                            transition={{ duration: 0.7, ease: "easeOut" }}
                          />
                        )}
                      </button>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>

            <div className="mt-12 h-6" aria-live="polite">
              <AnimatePresence mode="wait">
                {hint && (
                  <motion.p
                    key={hint}
                    className="reveal-hint"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: step === 2 ? 1.2 : step === 4 ? 0.4 : 1.4, duration: 0.6 } }}
                    exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  >
                    <span className="inline-block">{hint}</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Flap({ path, img, origin, open, delay }: { path: string; img: string; origin: "left" | "right"; open: boolean; delay: number }) {
  const id = `flap-${origin}`;
  const left = origin === "left";
  return (
    <motion.svg
      viewBox="0 0 100 150"
      className="absolute inset-0 h-full w-full overflow-visible"
      style={{ transformOrigin: `${origin} center`, z: origin === "left" ? 2 : 1 }}
      animate={{ rotateY: open ? (origin === "left" ? -158 : 158) : 0, opacity: open ? [1, 1, 0] : 1 }}
      transition={{ duration: 1.5, delay, ease: [0.45, 0, 0.2, 1], opacity: { duration: 1.5, delay, times: [0, 0.75, 1] } }}
      aria-hidden
    >
      <defs>
        <filter id={`${id}-blur`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="1.1" />
        </filter>
        <clipPath id={id}>
          <path d={path} />
        </clipPath>
        <clipPath id={`${id}-seal`}>
          <path d={left ? path : SEAM_RIGHT} />
        </clipPath>
        <filter id={`${id}-lift`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0.4" dy="0.9" stdDeviation="0.9" floodColor="#28050c" floodOpacity="0.45" />
        </filter>
      </defs>
      {origin === "left" && <path d={path} transform="translate(1.2 0.6)" fill="rgba(30,2,8,0.35)" filter={`url(#${id}-blur)`} />}
      <image
        href={img}
        x={origin === "left" ? 0 : 38}
        y="0"
        width={origin === "left" ? 61 : 62}
        height="150"
        preserveAspectRatio="xMidYMid slice"
        clipPath={`url(#${id})`}
      />
      {left && <path d={path} fill="none" stroke="rgba(255,220,200,0.12)" strokeWidth="0.4" />}
      {/* Hidden once the flap turns past edge-on, so the seal never shows through the inside */}
      <motion.g filter={`url(#${id}-lift)`} animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.08, delay: open ? delay + 0.6 : 0 }}>
        <image href="/img/tp-seal.webp" x={SEAL.x} y={SEAL.y} width={SEAL.size} height={SEAL.size} clipPath={`url(#${id}-seal)`} />
      </motion.g>
    </motion.svg>
  );
}
