"use client";

import Image from "next/image";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

// SVG space is the card: 100 × 150, knot at (50, 75)
const KNOT = { x: 50, y: 75 };
const HANDLE = { x: 64, y: 97 };

export default function Ribbon({ active, untied, onUntie }: { active: boolean; untied: boolean; onUntie: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(300);
  const [touched, setTouched] = useState(false);
  const milestone = useRef(0);
  const onUntieRef = useRef(onUntie);
  useEffect(() => {
    onUntieRef.current = onUntie;
  });
  useLayoutEffect(() => setW(box.current?.offsetWidth ?? 300), []);

  const threshold = w * 0.4;
  const x = useMotionValue(0);
  const p = useTransform(x, [0, threshold], [0, 1], { clamp: true });
  const loopScale = useTransform(p, [0, 1], [1, 0.42]);
  const leftLoopRot = useTransform(p, [0, 1], [0, 22]);
  const rightLoopRot = useTransform(p, [0, 1], [0, -34]);
  const knotScale = useTransform(p, [0, 1], [1, 0.7]);
  const rightTail = useTransform(x, (v) => {
    const e = HANDLE.x + (v * 100) / w;
    return `M${KNOT.x},${KNOT.y + 1} C53,84 ${56 + (v * 40) / w},91 ${e},${HANDLE.y}`;
  });
  const leftTail = useTransform(p, (v) => `M${KNOT.x},${KNOT.y + 1} C47,84 ${44 + v * 5},89 ${37 + v * 9},${97 - v * 10}`);

  useMotionValueEvent(p, "change", (v) => {
    const m = Math.floor(v * 4);
    if (m > milestone.current) navigator.vibrate?.(8);
    milestone.current = m;
  });

  const release = () => {
    if (x.get() >= threshold * 0.9) untie();
    else animate(x, 0, { type: "spring", stiffness: 320, damping: 24 });
  };
  const untie = () => {
    if (!active) return;
    navigator.vibrate?.([10, 40, 18]);
    onUntie();
  };

  // The ribbon pulls itself loose after a short pause; a guest's own drag or tap takes over
  useEffect(() => {
    if (!active || touched) return;
    let pull: ReturnType<typeof animate> | undefined;
    let cancelled = false;
    const t = setTimeout(() => {
      pull = animate(x, threshold, { duration: 1.1, ease: [0.45, 0, 0.25, 1] });
      pull.then(() => {
        if (cancelled) return;
        navigator.vibrate?.([10, 40, 18]);
        onUntieRef.current();
      });
    }, 700);
    return () => {
      cancelled = true;
      clearTimeout(t);
      pull?.stop();
    };
  }, [active, touched, threshold, x]);

  return (
    <div ref={box} className="absolute inset-0" style={{ perspective: 900 }}>
      {/* The invitation, under vellum */}
      {/* Shares layoutId with the card on the details page, so it glides there instead of appearing twice */}
      <motion.div
        layoutId="invitation-card"
        className="absolute inset-0 overflow-hidden rounded-[3px] bg-ivory shadow-[0_24px_50px_-18px_rgba(82,9,24,0.45),0_2px_6px_rgba(0,0,0,0.1)]"
      >
        <Image src="/img/invitation-card.webp" alt="" fill sizes="340px" draggable={false} className="object-cover" />
      </motion.div>
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden
          className={`absolute inset-y-0 w-1/2 ${side === "left" ? "left-0 rounded-l-[3px]" : "right-0 rounded-r-[3px]"}`}
          style={{
            transformOrigin: side,
            background:
              side === "left"
                ? "linear-gradient(100deg, rgba(255,253,248,0.78), rgba(250,246,238,0.62) 70%, rgba(255,255,255,0.8))"
                : "linear-gradient(260deg, rgba(255,253,248,0.78), rgba(250,246,238,0.62) 70%, rgba(255,255,255,0.8))",
            backdropFilter: "blur(2.5px)",
            WebkitBackdropFilter: "blur(2.5px)",
            boxShadow: side === "left" ? "inset -1px 0 0 rgba(255,255,255,0.9), 2px 0 6px rgba(0,0,0,0.06)" : "inset 1px 0 0 rgba(255,255,255,0.9)",
          }}
          animate={untied ? { rotateY: side === "left" ? -150 : 150, opacity: 0 } : { rotateY: 0, opacity: 1 }}
          transition={{ duration: 1.3, delay: untied ? 0.55 + (side === "right" ? 0.12 : 0) : 0, ease: [0.45, 0, 0.2, 1] }}
        />
      ))}

      {/* Ribbon: falls away once untied */}
      <motion.div
        className="absolute inset-0"
        animate={untied ? { y: "120vh", rotate: 9 } : { y: 0, rotate: 0 }}
        transition={{ duration: 1.25, delay: 0.25, ease: [0.55, 0, 0.9, 0.5] }}
      >
        <svg viewBox="0 0 100 150" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="satin" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9c2440" />
              <stop offset="0.45" stopColor="#780f27" />
              <stop offset="1" stopColor="#4a0716" />
            </linearGradient>
            <linearGradient id="satin-loop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#a52a47" />
              <stop offset="0.55" stopColor="#780f27" />
              <stop offset="1" stopColor="#520918" />
            </linearGradient>
          </defs>
          <rect x="-1" y="72.6" width="102" height="4.8" fill="url(#satin)" />
          <rect x="-1" y="73" width="102" height="0.5" fill="rgba(255,220,225,0.25)" />
          <motion.path d={leftTail} stroke="url(#satin)" strokeWidth="4.2" fill="none" />
          <motion.path d={rightTail} stroke="url(#satin)" strokeWidth="4.2" fill="none" />
          <motion.g animate={{ opacity: untied ? 0 : 1, scale: untied ? 0.3 : 1 }} transition={{ duration: 0.3 }} style={{ originX: 0.5, originY: 0.5 }}>
            <motion.path
              d="M50,75 C42,63 30,61 29,69 C28,78 40,80 50,75 Z"
              fill="url(#satin-loop)"
              stroke="#4a0716"
              strokeWidth="0.4"
              style={{ scale: loopScale, rotate: leftLoopRot, originX: 1, originY: 0.5 }}
            />
            <motion.path
              d="M50,75 C58,63 70,61 71,69 C72,78 60,80 50,75 Z"
              fill="url(#satin-loop)"
              stroke="#4a0716"
              strokeWidth="0.4"
              style={{ scale: loopScale, rotate: rightLoopRot, originX: 0, originY: 0.5 }}
            />
            <motion.rect x="46.6" y="71.6" width="6.8" height="7" rx="2.2" fill="#6a0b22" stroke="#4a0716" strokeWidth="0.4" style={{ scale: knotScale }} />
          </motion.g>
        </svg>

        {/* Tap alternative: the bow itself */}
        <button
          type="button"
          onClick={untie}
          disabled={!active}
          aria-label="Untie the ribbon"
          className="absolute left-1/2 top-1/2 h-[16%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        />

        {/* Draggable ribbon end */}
        <motion.button
          type="button"
          aria-label="Ribbon end. Drag right to untie, or press Enter"
          disabled={!active}
          drag={active ? "x" : false}
          dragConstraints={{ left: 0, right: w * 0.55 }}
          dragElastic={0.08}
          dragMomentum={false}
          onDragStart={() => setTouched(true)}
          onDragEnd={release}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && untie()}
          className="absolute -ml-7 -mt-7 size-14 touch-none rounded-full outline-offset-2"
          style={{ x, left: `${HANDLE.x}%`, top: `${(HANDLE.y / 150) * 100}%` }}
        >
          {active && !touched && (
            <span aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="absolute size-9 animate-ping rounded-full border border-gold/70" />
              <span className="finger absolute left-1/2 top-1/2 -ml-3 -mt-3 size-6 rounded-full bg-ivory/85 shadow-[0_2px_8px_rgba(82,9,24,0.35)] ring-1 ring-gold/60" />
            </span>
          )}
        </motion.button>
      </motion.div>
    </div>
  );
}
