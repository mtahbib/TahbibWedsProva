"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Opening from "./Opening";
import { setMusic } from "@/lib/sound";

const loadDetails = () => import("./Details");
const Details = dynamic(loadDetails, { ssr: false });

export default function Experience() {
  const [opened, setOpened] = useState(false);
  const [music, setMusicOn] = useState(true);
  const musicRef = useRef(true);

  // Music is on by default. Browsers block sound until the first interaction,
  // so if autoplay is refused, start on the visitor's first tap or key press.
  useEffect(() => {
    // Only these count as a gesture that may start audio (pointerdown does not on phones)
    const events = ["touchend", "click", "keydown"] as const;
    const start = () => {
      if (!musicRef.current) return off();
      setMusic(true).then((ok) => ok && off());
    };
    const off = () => events.forEach((e) => window.removeEventListener(e, start, true));
    setMusic(true).then((ok) => {
      if (!ok) events.forEach((e) => window.addEventListener(e, start, true));
    });
    return off;
  }, []);

  const toggleMusic = () => {
    musicRef.current = !music;
    void setMusic(!music);
    setMusicOn(!music);
  };

  return (
    <MotionConfig reducedMotion="user">
      <button
        type="button"
        onClick={toggleMusic}
        aria-pressed={music}
        aria-label={music ? "Mute music" : "Play music"}
        className="fixed right-4 top-[max(1rem,env(safe-area-inset-top))] z-50 grid size-11 place-items-center rounded-full border border-gold/50 bg-ivory/80 text-wine shadow-[0_4px_18px_rgba(82,9,24,0.15)] backdrop-blur"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M9 18V5l11-2v13" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="17.5" cy="16" r="2.5" />
          {!music && <path d="M3 3l18 18" strokeLinecap="round" />}
        </svg>
      </button>

      {opened && <Details />}
      <AnimatePresence>
        {!opened && <Opening key="opening" onDone={() => setOpened(true)} onWarm={loadDetails} />}
      </AnimatePresence>
    </MotionConfig>
  );
}
