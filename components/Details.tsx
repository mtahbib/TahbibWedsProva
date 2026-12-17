"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

const WEDDING = Date.UTC(2027, 0, 22, 13, 0, 0); // 7:00 PM Asia/Dhaka (UTC+6)
const PHONE = "+8801855976600";
const MAPS = "https://maps.app.goo.gl/yh19zWaEFYdHKjsS9";
const WHATSAPP = `https://wa.me/${PHONE.slice(1)}?text=${encodeURIComponent("Assalamu Alaikum. RSVP for the wedding of Umma Jamila Prova & Tahbib Manzoor on 22 January 2027: ")}`;

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Divider() {
  return (
    <svg viewBox="0 0 120 10" className="mx-auto my-6 w-28 text-wine" aria-hidden>
      <path d="M0 5h50M70 5h50" stroke="currentColor" strokeWidth="0.6" />
      <path d="M60 1l4 4-4 4-4-4z" fill="currentColor" />
      <circle cx="52" cy="5" r="1" fill="currentColor" />
      <circle cx="68" cy="5" r="1" fill="currentColor" />
    </svg>
  );
}

const btn =
  "flex items-center justify-center gap-2 rounded-full border border-gold/70 bg-wine px-5 py-3.5 font-sans text-[13px] uppercase tracking-[0.18em] text-ivory shadow-[inset_0_1px_0_rgba(255,230,180,0.25),0_8px_20px_-10px_rgba(82,9,24,0.7)] transition active:scale-[0.98] hover:bg-wine-dark";

export default function Details() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const data = { title: "Tahbib & Prova · 22 January 2027", text: "You are invited to the wedding of Umma Jamila Prova & Tahbib Manzoor.", url: location.href };
    if (navigator.share) {
      await navigator.share(data).catch(() => {});
    } else {
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <main className="paper min-h-svh">
      <div className="invitation-spread">
        <section className="mx-auto w-full max-w-md px-6">
          <motion.button
            type="button"
            onClick={() => dialog.current?.showModal()}
            aria-label="View the invitation card full screen"
            layoutId="invitation-card"
            className="relative z-[45] block aspect-[2/3] w-full overflow-hidden rounded-[3px] shadow-[0_30px_60px_-24px_rgba(82,9,24,0.55),0_2px_8px_rgba(0,0,0,0.08)]"
            transition={{ layout: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } }}
          >
            <Image
              src="/img/invitation-card.webp"
              alt="Ivory wedding invitation framed in burgundy botanical filigree, inviting guests to the wedding of Umma Jamila Prova and Tahbib Manzoor on Friday 22 January 2027"
              fill
              sizes="(max-width: 448px) 100vw, 448px"
              className="object-cover"
              draggable={false}
            />
          </motion.button>
          <p className="mt-3 text-center font-sans text-[11px] uppercase tracking-[0.25em] text-ink/50">Tap the card to enlarge</p>
        </section>

        <dialog
          ref={dialog}
          onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
          className="m-auto max-h-none max-w-none bg-transparent p-0"
          aria-label="Invitation card"
        >
          <div className="relative aspect-[2/3] w-[min(94vw,57svh)]">
            <Image src="/img/invitation-card.webp" alt="Wedding invitation card, full size" fill sizes="100vw" unoptimized className="object-contain" />
          </div>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="fixed left-4 top-4 rounded-full border border-gold/60 bg-wine-dark/80 px-4 py-2 font-sans text-xs uppercase tracking-[0.2em] text-ivory"
          >
            Close
          </button>
        </dialog>

        <section className="mx-auto max-w-md px-6 text-center text-[17px] leading-relaxed">
          <Reveal>
            <p lang="ar" dir="rtl" className="font-arabic text-2xl text-ink">
              بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
            </p>
            <p className="mt-3 tracking-[0.15em]">Assalamu Alaikum</p>
            <Divider />
            <p className="text-xl font-semibold">Md. Hanif &amp; Nigat Sultana Koli</p>
            <p className="mt-1 italic text-ink/80">
              Request the honour of your presence and blessings at the wedding of their beloved daughter
            </p>
          </Reveal>

          <Reveal className="my-8">
            <h1>
              <span className="text-wine block font-script text-[clamp(2.6rem,12vw,3.4rem)] leading-tight">Umma Jamila Prova</span>
              <span className="my-1 block font-serif text-lg italic text-ink/70">with</span>
              <span className="text-wine block font-script text-[clamp(2.6rem,12vw,3.4rem)] leading-tight">Tahbib Manzoor</span>
            </h1>
            <p className="mt-4 text-ink/80">Youngest son of</p>
            <p className="text-lg font-semibold">Mohammad Manzoorul Islam &amp; Fahmida Banu</p>
          </Reveal>

          <Reveal>
            <Divider />
            <p className="text-xl font-semibold">Friday, 22 January 2027</p>
            <p className="text-lg">7:00 PM onwards</p>
            <Divider />
            <p className="text-xl font-semibold">Xinxian Restaurant</p>
            <address className="not-italic">
              House #7, Road No. 8
              <br />
              Dhaka 1205
            </address>
          </Reveal>
        </section>

      </div>

      <section className="guest-actions">
        <Reveal className="flex flex-wrap justify-center gap-3">
          <a className={btn} href={MAPS} target="_blank" rel="noopener">View location</a>
          <a className={btn} href="/wedding.ics" download="Tahbib-Prova-Wedding.ics">Add to calendar</a>
        </Reveal>
        <Countdown />
        <Reveal>
          <h2 className="font-script text-6xl text-wine">Kindly RSVP</h2>
          <p className="my-5 text-xl font-semibold">Md. Hanif · <a href={`tel:${PHONE}`}>01855976600</a></p>
          <div className="flex flex-wrap justify-center gap-3">
            <a className={btn} href={`tel:${PHONE}`}>Call RSVP</a>
            <a className={btn} href={WHATSAPP} target="_blank" rel="noopener">WhatsApp RSVP</a>
          </div>
          <button type="button" className="mt-6 font-sans text-xs uppercase tracking-widest text-wine underline underline-offset-4" onClick={share}>
            {copied ? "Link copied" : "Share invitation"}
          </button>
        </Reveal>
      </section>

      <section className="mx-auto max-w-md px-8 pb-16 text-center">
        <Reveal>
          <blockquote className="text-xl italic leading-relaxed text-ink/85">
            “With the grace of Allah, we begin this new chapter of our lives. Your presence and prayers will make our celebration even more meaningful.”
          </blockquote>
          <p className="mt-6 font-script text-5xl leading-[1.3]">
            <span className="foil px-[0.12em]">Tahbib</span>
            <span className="foil mx-[0.18em] px-[0.1em] text-[0.65em]">&amp;</span>
            <span className="foil px-[0.12em]">Prova</span>
          </p>
        </Reveal>
      </section>

      <footer className="bg-wine-dark px-6 pb-[max(3rem,env(safe-area-inset-bottom))] pt-12 text-center text-ivory">
        <div className="relative mx-auto aspect-[650/480] w-24">
          <Image src="/img/tp-monogram.webp" alt="T & P monogram" fill sizes="96px" className="object-contain" />
        </div>
        <p lang="ar" dir="rtl" className="mx-auto mt-6 max-w-sm font-arabic text-2xl leading-loose text-gold">
          بارك الله لكما وبارك عليكما وجمع بينكما في خير
        </p>
        <p className="mx-auto mt-3 max-w-sm italic text-ivory/80">
          May Allah bless you both, shower His blessings upon you, and unite you in goodness.
        </p>
      </footer>
    </main>
  );
}

function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const left = Math.max(0, WEDDING - (now ?? WEDDING));
  const parts = [
    ["Days", Math.floor(left / 864e5)],
    ["Hours", Math.floor(left / 36e5) % 24],
    ["Minutes", Math.floor(left / 6e4) % 60],
    ["Seconds", Math.floor(left / 1e3) % 60],
  ] as const;

  return (
    <section className="countdown my-14 px-5 py-12 text-center text-ivory" aria-label="Countdown to the wedding">
      <Reveal>
        <h2 className="font-sans text-[11px] uppercase tracking-[0.3em]">Until Our Celebration</h2>
        <div className="mx-auto mt-6 grid max-w-lg grid-cols-4 divide-x divide-gold/50" role="timer" aria-live="off">
          {parts.map(([label, n]) => (
            <div key={label}>
              <div className="font-serif text-4xl text-[#ffe2a8] md:text-5xl font-medium tabular-nums">{now === null ? "–" : String(n).padStart(2, "0")}</div>
              <div className="mt-1 font-sans text-[10px] uppercase tracking-[0.1em]">{label}</div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
