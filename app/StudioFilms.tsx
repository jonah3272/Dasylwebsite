"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { motionPreference } from "./Motion";

const studies = [
  {
    file: "therapy-bags",
    title: ["Therapy Bags", "Therapy Bags"],
    duration: "00:13",
    heading: ["A forest to go.", "Un bosque para llevar."],
    copy: [
      "A forest, a mountain, an ocean, a volcano and a desert. I explored each landscape with AI, then built five posters around the same clear bag.",
      "Un bosque, una montaña, un océano, un volcán y un desierto. Exploré cada paisaje con IA y diseñé cinco afiches con la misma bolsa transparente.",
    ],
    description: [
      "Dasyl sets the type, selects a forest image and composes five landscape posters.",
      "Dasyl compone el título, elige la imagen del bosque y arma cinco afiches de paisajes.",
    ],
  },
  {
    file: "botanicals",
    title: ["Botanical studies", "Estudios botánicos"],
    duration: "00:20",
    heading: ["Petal by petal.", "Pétalo a pétalo."],
    copy: [
      "How soon can you recognize a flower? In this series of five animations, a few strokes of pink and gold give the orchid away before it opens.",
      "¿En qué momento reconoces una flor? En esta serie de cinco animaciones, unos trazos de rosa y dorado delatan a la orquídea antes de que se abra.",
    ],
    description: [
      "Five flowers take shape in fine, bright lines on black.",
      "Cinco flores toman forma con trazos de distintos colores sobre negro.",
    ],
  },
];

export function StudioFilms({ es }: { es: boolean }) {
  const [index, select] = useState(0);
  const root = useRef<HTMLElement>(null);
  const manual = useRef(false);
  const screen = useRef<HTMLDivElement>(null);
  const locale = es ? 1 : 0;

  useEffect(() => {
    const section = root.current!;
    const motion = motionPreference();
    const videos = section.querySelectorAll("video");
    let visible = false;
    const sync = () => {
      const current = videos[index];
      if (!visible || document.hidden || (motion.matches && !manual.current)) {
        current.pause();
        return;
      }
      if (!current.src) current.src = current.dataset.src!;
      current.muted = true;
      current.play().catch(() => {
        // Low power mode may restrict playback. Keep the artwork visible.
        if (current.paused) current.removeAttribute("data-playing");
      });
    };
    const changeMotion = () => {
      manual.current = false;
      sync();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.12 });
    observer.observe(screen.current!);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", changeMotion);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", changeMotion);
      const video = videos[index];
      video.pause();
      video.removeAttribute("data-playing");
      video.closest("button")?.style.removeProperty("--elapsed");
    };
  }, [index]);

  function choose(next: number) {
    manual.current = true;
    const video = root.current!.querySelectorAll("video")[next];
    if (!video.src) video.src = video.dataset.src!;
    if (video.readyState) video.currentTime = 0;
    video.muted = true;
    // Explicit selection also works when the device blocks autoplay.
    video.play().catch(() => {});
    select(next);
  }

  return (
    <section className="films" ref={root} id="studio-films" aria-labelledby="film-heading">
      <h3 id="film-heading">{es ? "En el estudio" : "In the studio"}</h3>
      <div className="film-notes">
        {studies.map((study, n) => (
          <div key={study.file} aria-hidden={n !== index}>
            <h4 className="emphasis">{study.heading[locale]}</h4>
            <p>{study.copy[locale]}</p>
            {n === 0 && (
              <a href="https://www.instagram.com/p/DEXUIXHuAsq/" target="_blank" rel="noopener noreferrer">
                {es ? "Ver los cinco afiches" : "See all five posters"} <ArrowUpRight size="1em" aria-hidden="true" />
              </a>
            )}
          </div>
        ))}
      </div>
      <div className="film-pair" ref={screen}>
        {studies.map((study, n) => (
          <button
            type="button"
            key={study.file}
            aria-pressed={index === n}
            aria-label={study.title[locale]}
            aria-describedby={study.file + "-description"}
            onClick={() => choose(n)}
          >
            <span className="film-image">
              <video
                muted
                playsInline
                preload="none"
                aria-hidden="true"
                disablePictureInPicture
                data-src={`/studio/${study.file}.mp4`}
                onPlaying={(e) => { e.currentTarget.dataset.playing = ""; }}
                onError={(e) => e.currentTarget.removeAttribute("data-playing")}
                onTimeUpdate={({ currentTarget: video }) => {
                  const progress = video.currentTime / video.duration || 0;
                  video.closest("button")?.style.setProperty("--elapsed", String(progress));
                }}
                onEnded={() => {
                  if (n !== index) return;
                  manual.current = false;
                  if (!motionPreference().matches) select((n + 1) % studies.length);
                  else root.current?.querySelectorAll("video")[n].removeAttribute("data-playing");
                }}
              />
              <img
                src={`/studio/${study.file}.webp`}
                loading="lazy"
                decoding="async"
                width="720"
                height="900"
                alt={study.description[locale]}
                id={study.file + "-description"}
              />
            </span>
            <span className="film-caption">
              {study.title[locale]}
              <span>{study.duration}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
