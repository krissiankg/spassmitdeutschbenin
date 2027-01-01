"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";

/**
 * Bande du Nouvel An, en haut de l'accueil : un panneau à volets, comme dans les gares
 * allemandes, passe de 2026 à 2027 puis souhaite la bonne année en allemand et en français,
 * sous un feu d'artifice. La scène se joue une fois (environ 12 s) puis s'arrête.
 */
const COLS = 12;
const BOARDS = {
  bye: ["TSCHÜSS", "        2026"],
  de: ["FROHES NEUES", "JAHR    2027"],
  fr: ["BONNE ANNÉE", "À TOUS  2027"],
};
const LETTERS = "ABCDEFGHJKLMNOPRSTUVWÄÖÜÉ";
const DIGITS = "0123456789";
// Or, blanc, et les couleurs des deux drapeaux.
const COLORS = ["#F3D26B", "#D4AF37", "#FFFFFF", "#FF4B3E", "#17B26A"];

// La bande fermée le reste tant que le visiteur navigue sur le site sans recharger.
let dismissed = false;

const STEP_MS = 75;

function Flap({ char, index }) {
  const [view, setView] = useState({ prev: char, cur: char, tick: 0 });
  const shown = useRef(char);

  useEffect(() => {
    if (shown.current === char) return undefined;
    const show = (next) => {
      const prev = shown.current;
      shown.current = next;
      setView((v) => ({ prev, cur: next, tick: v.tick + 1 }));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(char);
      return undefined;
    }
    const pool = /\d/.test(char) ? DIGITS : LETTERS;
    const steps = 4 + (index % COLS) / 2;
    let n = 0;
    let timer = setTimeout(function turn() {
      n += 1;
      if (n >= steps) return show(char);
      show(pool[Math.floor(Math.random() * pool.length)]);
      timer = setTimeout(turn, STEP_MS);
      return undefined;
    }, (index % COLS) * 35);
    return () => clearTimeout(timer);
  }, [char, index]);

  const { prev, cur, tick } = view;
  return (
    <span className="ny-flap">
      <span className="ny-half ny-top"><span>{cur}</span></span>
      <span className="ny-half ny-bottom"><span>{prev}</span></span>
      {tick > 0 && (
        <span key={tick} className="contents">
          <span className="ny-half ny-top ny-fall"><span>{prev}</span></span>
          <span className="ny-half ny-bottom ny-land"><span>{cur}</span></span>
        </span>
      )}
    </span>
  );
}

/** Lance `count` fusées sur le canvas ; rend une fonction d'arrêt. */
function launchFireworks(canvas, count) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.scale(dpr, dpr);

  const size = Math.min(1, 0.6 + w / 2400);
  const rockets = Array.from({ length: count }, (_, i) => ({
    at: i * 620 + Math.random() * 260,
    // Alternance gauche / droite pour remplir tout le ciel.
    x: w * (i % 2 ? 0.55 + Math.random() * 0.4 : 0.05 + Math.random() * 0.4),
    y: h + 4,
    top: h * (0.1 + Math.random() * 0.22),
    color: COLORS[i % COLORS.length],
  }));
  let sparks = [];
  let raf = 0;
  const start = performance.now();
  let last = start;

  const burst = ({ x, y, color }) => {
    for (let i = 0; i < 64; i += 1) {
      const angle = (i / 64) * Math.PI * 2;
      const speed = (i % 2 ? 250 : 155) * size * (0.85 + Math.random() * 0.3);
      sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, fade: 0.5 + Math.random() * 0.35, color: i % 5 ? color : "#FFFFFF" });
    }
  };

  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    // On efface doucement l'image précédente : c'est ce qui dessine les traînées.
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = Math.min(1, dt * 7);
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";

    let waiting = false;
    for (const r of rockets) {
      if (r.done) continue;
      waiting = true;
      if (now - start < r.at) continue;
      r.y -= (r.y - r.top) * 3.2 * dt + 30 * dt;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = r.color;
      ctx.fillRect(r.x - 1, r.y, 2, 7);
      if (r.y <= r.top + 6) {
        r.done = true;
        burst(r);
      }
    }
    for (const s of sparks) {
      const drag = 1 - 1.5 * dt;
      s.vx *= drag;
      s.vy = s.vy * drag + 70 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= s.fade * dt;
      if (s.life <= 0) continue;
      ctx.globalAlpha = s.life;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    sparks = sparks.filter((s) => s.life > 0);
    if (waiting || sparks.length) raf = requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, w, h);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}

export default function NewYearBand() {
  const [open, setOpen] = useState(() => !dismissed);
  const [board, setBoard] = useState("bye");
  const canvas = useRef(null);
  const stop = useRef(() => {});

  const play = useCallback(() => {
    stop.current();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setBoard("fr");
      return;
    }
    setBoard("bye");
    let endFireworks = () => {};
    const timers = [
      setTimeout(() => setBoard("de"), 1300),
      setTimeout(() => { if (canvas.current) endFireworks = launchFireworks(canvas.current, 14); }, 2100),
      setTimeout(() => setBoard("fr"), 6200),
    ];
    stop.current = () => {
      timers.forEach(clearTimeout);
      endFireworks();
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    play();
    return () => stop.current();
  }, [open, play]);

  if (!open) return null;
  const cells = BOARDS[board].map((row) => row.padEnd(COLS).split("")).flat();

  return (
    <section aria-label="Vœux du Nouvel An" className="relative overflow-hidden bg-[#00142e] text-white">
      <canvas ref={canvas} aria-hidden className="ny-sky pointer-events-none absolute inset-0 h-full w-full" />
      <button
        type="button"
        onClick={() => { dismissed = true; setOpen(false); }}
        className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4AF37]"
        aria-label="Fermer les vœux du Nouvel An"
      >
        <X size={22} />
      </button>
      <div className="relative mx-auto grid max-w-7xl items-center gap-7 px-4 pb-10 pt-14 sm:px-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14 lg:py-20">
        <div aria-hidden className="ny-board">
          {cells.map((c, i) => <Flap key={i} char={c} index={i} />)}
        </div>
        <div className="ny-message lg:pr-8">
          <p className="sr-only">Bonne année 2027 à tous ! Frohes neues Jahr!</p>
          <p className="max-w-md text-2xl font-extrabold leading-snug sm:text-3xl">
            Nous vous préparons bien des surprises tout au long de cette année.
          </p>
          <p className="mt-3 max-w-md text-lg text-white/80">
            Toute l&apos;équipe de Spass Mit Deutsch Bénin vous souhaite santé, joie et réussite.
          </p>
          <button
            type="button"
            onClick={play}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/30 bg-[#00142e]/60 px-5 py-3 font-bold hover:border-[#D4AF37] hover:text-[#F3D26B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] motion-reduce:hidden"
          >
            <Sparkles size={18} /> Revoir le feu d&apos;artifice
          </button>
        </div>
      </div>
    </section>
  );
}
