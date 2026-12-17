"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import Ribbon from "./Ribbon";
import { playPeel } from "@/lib/sound";

/** 0 intro · 1 cover · 2 back · 3 seal off, flaps open · 4 ribbon · 5 untied */
type Step = 0 | 1 | 2 | 3 | 4 | 5;

const HINTS: Partial<Record<Step, string>> = {
  1: "Tap to open",
  2: "Tap the seal",
  4: "Pull the ribbon to reveal the invitation",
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
    if (step !== 0) return;
    const t = go(1, 3400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (step >= 2) onWarm();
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
      className="paper fixed inset-0 z-40 flex h-svh flex-col items-center justify-center overflow-hidden overscroll-none select-none"
      exit={{ opacity: 0, transition: { duration: reduce ? 0.2 : 0.9, ease: "easeInOut" } }}
      onPointerMove={(e) => {
        px.set(e.clientX / window.innerWidth);
        py.set(e.clientY / window.innerHeight);
      }}
    >
      <button
        type="button"
        onClick={onDone}
        className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))] z-50 rounded-full px-3 py-2 font-sans text-[11px] uppercase tracking-[0.25em] text-wine/60 hover:text-wine"
      >
        Skip
      </button>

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
          <motion.button
            key="intro"
            type="button"
            onClick={() => setStep(1)}
            aria-label="Tahbib & Prova, 22 January 2027. Tap to continue"
            className="flex flex-col items-center px-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.7 } }}
          >
            <motion.div
              className="relative aspect-[650/480] w-[min(58vw,240px)]"
              initial={{ opacity: 0, scale: 0.94, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 1.6, ease: "easeOut" }}
            >
              <Image src="/img/tp-monogram.webp" alt="" fill sizes="240px" preload className="object-contain drop-shadow-[0_0_18px_rgba(200,160,75,0.45)]" />
              <div className="glint absolute inset-0" />
            </motion.div>
            <motion.p
              className="foil mt-6 font-script text-5xl leading-tight"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 1 }}
            >
              Tahbib &amp; Prova
            </motion.p>
            <motion.p
              className="mt-3 font-serif text-lg tracking-[0.3em] text-ink/80 uppercase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.7, duration: 1 }}
            >
              22 January 2027
            </motion.p>
          </motion.button>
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
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              style={{ perspective: 1400 }}
            >
              <motion.div style={{ rotateX: step < 3 ? tiltX : 0, rotateY: step < 3 ? tiltY : 0, transformStyle: "preserve-3d" }}>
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
                      <Flap path={RIGHT_FLAP} img="/img/paper-right.webp" origin="right" open={step >= 3} delay={0.95} />
                      <Flap path={LEFT_FLAP} img="/img/paper-left.webp" origin="left" open={step >= 3} delay={0.7} />
                      <motion.button
                        type="button"
                        onClick={openSeal}
                        disabled={step !== 2}
                        aria-label="Gold T & P seal. Tap to peel it open"
                        className="absolute left-[55.5%] top-1/2 aspect-square w-[34%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{ z: 3, transformOrigin: "18% 85%" }}
                        animate={
                          step >= 3
                            ? { rotateX: [0, -28, -70], rotateY: [0, 18, 40], rotate: [0, -6, -22], y: [0, -10, -180], scale: [1, 1.05, 0.85], opacity: [1, 1, 0] }
                            : { scale: step === 2 ? [1, 1.04, 1] : 1 }
                        }
                        transition={
                          step >= 3
                            ? { duration: 1.1, times: [0, 0.4, 1], ease: "easeInOut" }
                            : { duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 1.2 }
                        }
                      >
                        <Image src="/img/tp-seal.webp" alt="" fill sizes="120px" draggable={false} className="drop-shadow-[0_3px_5px_rgba(40,5,12,0.45)]" />
                      </motion.button>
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
                    className="font-sans text-[11px] uppercase tracking-[0.28em] text-wine/80"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: step === 2 ? 1.2 : step === 4 ? 0.4 : 1.4, duration: 0.6 } }}
                    exit={{ opacity: 0, transition: { duration: 0.25 } }}
                  >
                    <span className="hint inline-block">{hint}</span>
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
      {origin === "left" && <path d={path} fill="none" stroke="rgba(255,220,200,0.12)" strokeWidth="0.4" />}
    </motion.svg>
  );
}
