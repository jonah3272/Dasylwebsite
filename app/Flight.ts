"use client";
import { useEffect } from "react";
import { quietMode } from "./Motion";
import { projects, imagePath } from "./projects";

// Native links keep full server-rendered case studies and browser history.
// Give only the clicked image the same transition name as the incoming cover.
export function useProjectFlight() {
  useEffect(() => {
    let tile: HTMLElement | null = null,
      waiting: number | undefined;
    let during: Animation | undefined;
    const cover = document.querySelector<HTMLElement>(".case-cover");
    const warm = new Set<string>();
    function find(e: Event) {
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>(
        "a[data-project]",
      );
      return link && link.origin === location.origin ? link : null;
    }
    function preload(e: Event) {
      const slug = find(e)?.dataset.project;
      if (!slug || warm.has(slug)) return;
      const p = projects.find((q) => q.slug === slug);
      if (!p) return;
      warm.add(slug);
      const img = new Image();
      img.fetchPriority = "low";
      img.src = imagePath(p.cover || p.slug);
    }
    function clean() {
      clearTimeout(waiting);
      during?.cancel();
      if (tile) tile.style.removeProperty("view-transition-name");
      cover?.style.removeProperty("view-transition-name");
      document.documentElement.classList.remove("in-flight");
    }
    function depart(e: MouseEvent) {
      const link = find(e);
      if (
        !link ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.shiftKey ||
        link.target === "_blank"
      )
        return;
      if (quietMode()) return;
      const source =
        link.querySelector<HTMLElement>(
          ".cover,.current .primary,.next-image,.duet-visual",
        ) ||
        link
          .closest(".duet")
          ?.querySelector<HTMLElement>(
            '[data-project="' + link.dataset.project + '"] .duet-visual',
          ) ||
        link
          .closest(".stage,.installation,.rack")
          ?.querySelector<HTMLElement>(
            ".current .primary,.chosen,.print-scene[data-current=true] .plate",
          ) ||
        link;
      const r = source.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return;
      clean();
      tile = source;
      if (cover) cover.style.viewTransitionName = "none";
      tile.style.viewTransitionName = "project-cover";
      document.documentElement.classList.add("in-flight");
      const scale = Math.min(1.1, window.innerWidth / r.width);
      during = tile.animate([{ scale: "1" }, { scale: String(scale) }], {
        duration: 600,
        easing: "cubic-bezier(.15,.8,.24,1)",
        fill: "forwards",
      });
      waiting = window.setTimeout(clean, 5000);
      try {
        sessionStorage.setItem(
          "ds-flight",
          JSON.stringify({
            path: link.pathname,
            at: Date.now(),
            x: r.left,
            y: r.top,
            w: r.width,
            h: r.height,
          }),
        );
      } catch {}
    }
    // Browsers without cross-document View Transitions animate from the same bounds.
    if (cover) {
      try {
        const data = JSON.parse(sessionStorage.getItem("ds-flight") || "null");
        sessionStorage.removeItem("ds-flight");
        if (
          !quietMode() &&
          data?.path === location.pathname &&
          Date.now() - data.at < 12000 &&
          (!("onpagereveal" in window) ||
            !CSS.supports("view-transition-name: project-cover"))
        ) {
          const dest = cover.getBoundingClientRect();
          const dx = data.x + data.w / 2 - dest.left - dest.width / 2;
          const dy = data.y + data.h / 2 - dest.top - dest.height / 2;
          const k = Math.max(
            0.15,
            Math.min(data.w / dest.width, data.h / dest.height),
          );
          cover.animate(
            [
              {
                transform:
                  "translate(" + dx + "px," + dy + "px) scale(" + k + ")",
              },
              { transform: "none" },
            ],
            { duration: 760, easing: "cubic-bezier(.19,.84,.16,1)" },
          );
        }
      } catch {}
    }
    window.addEventListener("pageshow", clean);
    document.addEventListener("pointerover", preload, { passive: true });
    document.addEventListener("focusin", preload);
    document.addEventListener("click", depart);
    return () => {
      clean();
      window.removeEventListener("pageshow", clean);
      document.removeEventListener("pointerover", preload);
      document.removeEventListener("focusin", preload);
      document.removeEventListener("click", depart);
    };
  }, []);
}
