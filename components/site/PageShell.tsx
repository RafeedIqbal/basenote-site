"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { getHashTarget, scrollToAnchor } from "@/lib/scroll";

export default function PageShell({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let alive = true;
    let frame = 0;
    const alignHash = () => {
      if (!alive || !getHashTarget(window.location.hash)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        frame = requestAnimationFrame(() => {
          if (!alive) return;
          const target = getHashTarget(window.location.hash);
          if (!target) return;
          scrollToAnchor(target);
        });
      });
    };
    // Pin spacers must exist before resolving a hash loaded from another page.
    void document.fonts.ready.then(alignHash);
    window.addEventListener("load", alignHash, { once: true });
    window.addEventListener("hashchange", alignHash);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("load", alignHash);
      window.removeEventListener("hashchange", alignHash);
    };
  }, []);
  useEffect(() => {
    const loops = rootRef.current?.querySelectorAll<HTMLElement>("[data-loop]");
    if (!loops?.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.loop = "play";
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.5 },
    );
    loops.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const root = rootRef.current;
        if (!root) return;
        const fold = window.innerHeight * 0.9;
        const pending = new Map<Element, gsap.core.Tween>();
        gsap.utils
          .toArray<HTMLElement>("[data-reveal]", root)
          .forEach((element) => {
            // Server-rendered content already on screen must not vanish when hydration
            // starts its reveal; page heroes get a CSS entrance from first paint instead.
            if (element.getBoundingClientRect().top < fold || element.contains(document.activeElement)) return;
            // Fade with opacity alone: `visibility: hidden` would take the links, fields and
            // FAQ toggles in a waiting block out of the tab order and in-page search.
            pending.set(element, gsap.fromTo(
              element,
              { opacity: 0, y: 26 },
              {
                opacity: 1,
                y: 0,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: element,
                  start: "top 90%",
                  once: true,
                },
              },
            ));
          });
        // Content reached by keyboard, skip link or hash is shown at once, not after a scroll.
        const show = (node: EventTarget | null) => {
          let element = node instanceof Element ? node.closest("[data-reveal]") : null;
          while (element) {
            pending.get(element)?.progress(1);
            pending.delete(element);
            element = element.parentElement?.closest("[data-reveal]") ?? null;
          }
        };
        const showFocused = (event: FocusEvent) => show(event.target);
        const showHashTarget = () => show(getHashTarget(window.location.hash));
        root.addEventListener("focusin", showFocused);
        window.addEventListener("hashchange", showHashTarget);
        showHashTarget();
        return () => {
          root.removeEventListener("focusin", showFocused);
          window.removeEventListener("hashchange", showHashTarget);
        };
      });
      return () => media.revert();
    },
    { scope: rootRef },
  );
  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
