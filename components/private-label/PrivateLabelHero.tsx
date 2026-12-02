"use client";

import Image, { getImageProps, type ImageLoader } from "next/image";
import Link from "next/link";
import { useRef } from "react";
import ArrowIcon from "@/components/site/ArrowIcon";
import { usePrivateContent } from "./PrivateContent";
import motion from "@/data/private-label-hero-motion.json";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { HeroFrameSequence, selectHeroTier, type HeroFrame } from "@/lib/hero-frame-sequence";
import { createHeroRenderer } from "@/lib/hero-bottle-renderer";
import { navigateToAnchor, scrollToPosition } from "@/lib/scroll";
import common from "./PrivateLabel.module.css";
import styles from "./PrivateLabelHero.module.css";

const desktopPosterSizes = "(max-width: 1600px) 100vw, 1600px";
const openMedia = "(min-width: 860px) and (prefers-reduced-motion: reduce)";
const inlinePosterMedia = "(max-width: 480px) and (max-resolution: 2dppx)";
const networkPosterMedia = "(min-width: 480.01px) and (max-width: 859px), (max-width: 480px) and (min-resolution: 2.001dppx)";
const mobilePosterSizes = "(max-width: 584px) 62vw, 347px";
const mobilePosters = (format: "avif" | "webp") => [360, 480, 685].map(width => `/media/private-label/hero/bottle-open-mobile-${width}.${format} ${width}w`).join(", ");

const lastFrame = motion.frames.length - 1;
const canvasBounds = new Map(motion.tiers.map((tier) => {
  const poses = tier.sheets.flatMap((sheet) => sheet.poses);
  return [tier.width, {
    width: Math.max(...poses.map((pose) => pose.width)),
    height: Math.max(...poses.map((pose) => pose.height)),
  }] as const;
}));
const posterLoader: ImageLoader = ({ src, width }) => {
  const tier = selectHeroTier(motion.tiers, width, 1);
  return tier.width === motion.width ? src : src.replace(/\.webp$/, `-${tier.width}.webp`);
};

export default function PrivateLabelHero({ mobilePoster }: { mobilePoster: string }) {
  const { privateLabel } = usePrivateContent();
  const content = privateLabel.hero;
  const root = useRef<HTMLElement>(null);
  const openSource = useRef<HTMLSourceElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  const leaders = useRef<SVGSVGElement>(null);
  const labels = useRef<HTMLUListElement>(null);

  useGSAP(() => {
    const section = root.current;
    const viewport = stage.current;
    const figure = art.current;
    const surface = canvas.current;
    const heading = copy.current;
    const buttons = actions.current;
    const svg = leaders.current;
    const list = labels.current;
    if (!section || !viewport || !figure || !surface || !heading || !buttons || !svg || !list) return;
    const groups = Array.from(svg.querySelectorAll("g"));
    const paths = groups.map((group) => group.querySelector("path"));
    const dots = groups.map((group) => group.querySelector("circle"));
    const items = Array.from(list.children) as HTMLLIElement[];
    const media = gsap.matchMedia();
    let activeTrigger: ScrollTrigger | undefined;
    let activeIndex = 0;
    let resume: { progress: number } | null = null;
    let restoreFrame = 0;
    const rememberPosition = () => {
      if (activeTrigger) {
        resume = window.scrollY > activeTrigger.start - window.innerHeight && window.scrollY < activeTrigger.end + window.innerHeight
          ? { progress: activeIndex / lastFrame }
          : null;
        return;
      }
      const bounds = section.getBoundingClientRect();
      resume = bounds.top < window.innerHeight && bounds.bottom > 0
        ? { progress: activeIndex / lastFrame }
        : null;
    };
    window.addEventListener("scroll", rememberPosition, { passive: true });

    media.add({
      all: "all",
      mobile: "(max-width: 859px)",
      reduced: "(prefers-reduced-motion: reduce)",
    }, (match) => {
      const saved = resume;
      resume = null;
      const mobile = Boolean(match.conditions?.mobile);
      const reduced = Boolean(match.conditions?.reduced);
      const renderer = reduced ? null : createHeroRenderer(surface);
      let disposed = false;
      let sequence: HeroFrameSequence | null = null;
      let trigger: ScrollTrigger | undefined;
      let resizeFrame = 0;
      let current = reduced ? lastFrame : 0;
      let progress = 0;
      let size = { width: 0, height: 0 };
      let imageWidth = 0;
      let imageHeight = 0;
      let density = window.devicePixelRatio || 1;
      let tier = motion.tiers[0];
      const staticView = () => section.dataset.heroStatic === "true";

      const layout = (index: number, image?: HeroFrame | null) => {
        const frame = motion.frames[index];
        const { width, height } = size;
        if (!width || !height) return;
        const left = mobile ? width / 2 - frame.center * imageWidth : (width - imageWidth) / 2;
        const top = mobile ? height * 0.13 : (height - imageHeight) / 2;
        if (image && renderer) {
          const crop = image.crop;
          const scale = imageWidth / image.sourceWidth;
          const ratio = Math.min(density, 1 / scale);
          const bounds = canvasBounds.get(image.sourceWidth)!;
          // Keep a stable bottle-sized backing store. Moving its origin on
          // device pixels avoids resampling the transparent layer during scroll.
          const backingWidth = Math.ceil(bounds.width * scale * ratio) + 2;
          const backingHeight = Math.ceil(bounds.height * scale * ratio) + 2;
          if (surface.width !== backingWidth) surface.width = backingWidth;
          if (surface.height !== backingHeight) surface.height = backingHeight;
          surface.style.width = `${backingWidth / ratio}px`;
          surface.style.height = `${backingHeight / ratio}px`;
          const x = left + crop.left * scale;
          const y = top + crop.top * scale;
          const originX = Math.floor(x * density) / density;
          const originY = Math.floor(y * density) / density;
          surface.style.transform = `translate3d(${originX}px, ${originY}px, 0)`;
          renderer.draw(image, (x - originX) * ratio, (y - originY) * ratio, crop.width * scale * ratio, crop.height * scale * ratio);
        }
        // Every leader uses camera-projected coordinates from this exact frame.
        content.callouts.forEach((callout, i) => {
          const source = frame.anchors[callout.id];
          const anchor = [left + source[0] * imageWidth, top + source[1] * imageHeight];
          const endpoint = mobile ? callout.mobileEnd : callout.end;
          const end = mobile
            ? [endpoint[0] * width, endpoint[1] * height]
            : [left + endpoint[0] * imageWidth, top + endpoint[1] * imageHeight];
          const amount = reduced || staticView()
            ? 1
            : gsap.utils.clamp(0, 1, (index / lastFrame - callout.reveal) / 0.13);
          const group = groups[i];
          const path = paths[i];
          const dot = dots[i];
          const elbow = mobile && callout.id !== "oil"
            ? [anchor[0], end[1]]
            : [anchor[0] + (end[0] - anchor[0]) * 0.45, end[1]];
          path?.setAttribute("d", `M${anchor[0]},${anchor[1]} L${elbow[0]},${elbow[1]} L${end[0]},${end[1]}`);
          path?.style.setProperty("stroke-dashoffset", String(1 - amount));
          dot?.setAttribute("cx", String(anchor[0]));
          dot?.setAttribute("cy", String(anchor[1]));
          group.style.opacity = String(amount);
          items[i].style.opacity = String(amount);
        });
      };

      const measure = () => {
        const rect = figure.getBoundingClientRect();
        const pixelRatio = window.devicePixelRatio || 1;
        if (rect.width === size.width && rect.height === size.height && density === pixelRatio) return;
        size = { width: rect.width, height: rect.height };
        density = pixelRatio;
        imageHeight = mobile ? size.height * 0.8 : Math.min(size.height, size.width * motion.height / motion.width);
        imageWidth = imageHeight * motion.width / motion.height;
        tier = selectHeroTier(motion.tiers, imageWidth, density);
        svg.setAttribute("viewBox", `0 0 ${size.width} ${size.height}`);
        content.callouts.forEach((callout, i) => {
          const x = mobile ? callout.mobileText[0] * size.width : (size.width - imageWidth) / 2 + callout.text[0] * imageWidth;
          const y = mobile ? callout.mobileText[1] * size.height : (size.height - imageHeight) / 2 + callout.text[1] * imageHeight;
          items[i].style.left = `${x}px`;
          items[i].style.top = `${y}px`;
        });
        if (sequence) {
          sequence.setTier(tier);
          sequence.redraw();
        } else {
          layout(current);
        }
      };

      const restoreCopy = () => {
        heading.style.removeProperty("opacity");
        heading.style.removeProperty("transform");
        buttons.style.removeProperty("pointer-events");
      };

      const showStatic = () => {
        section.dataset.heroStatic = "true";
        if (openSource.current) openSource.current.media = "all";
        delete section.dataset.heroReady;
        delete surface.dataset.frame;
        delete surface.dataset.resolution;
        delete surface.dataset.source;
        trigger?.kill(true);
        trigger = undefined;
        activeTrigger = undefined;
        sequence?.dispose();
        sequence = null;
        current = lastFrame;
        activeIndex = lastFrame;
        restoreCopy();
        measure();
        layout(current);
        ScrollTrigger.refresh();
      };

      surface.addEventListener("webglcontextlost", showStatic);
      section.dataset.heroStatic = String(reduced || !renderer);
      if (openSource.current) openSource.current.media = staticView() ? "all" : openMedia;
      measure();

      if (!staticView()) {
        sequence = new HeroFrameSequence(
          content.frames,
          motion.frames.length,
          tier,
          (index, image) => {
            if (disposed) return;
            current = index;
            surface.dataset.frame = String(index);
            surface.dataset.resolution = String(image.sourceWidth);
            surface.dataset.source = image.source;
            section.dataset.heroReady = "true";
            layout(index, image);
            rememberPosition();
          },
          showStatic,
        );
        const update = (value: number) => {
          progress = value;
          if ((window.devicePixelRatio || 1) !== density) measure();
          if (!mobile) {
            const opacity = 1 - gsap.utils.clamp(0, 1, value / 0.24);
            heading.style.opacity = String(opacity);
            heading.style.transform = `translateY(${-18 * (1 - opacity)}px)`;
            // Faded CTAs ignore clicks but stay focusable; focusing them scrolls the copy back.
            buttons.style.pointerEvents = opacity < 0.05 ? "none" : "";
          }
          const frame = Math.min(1, value / 0.9) * lastFrame;
          activeIndex = Math.round(frame);
          sequence?.request(frame);
        };
        trigger = ScrollTrigger.create({
          id: "private-label-hero",
          trigger: mobile ? figure : section,
          start: mobile ? "top 82%" : "top top",
          end: mobile ? "top 14%" : () => `+=${Math.round(window.innerHeight * 1.75)}`,
          pin: mobile ? false : viewport,
          scrub: true,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => update(self.progress),
          onRefresh: (self) => {
            measure();
            update(self.progress);
          },
        });
        activeTrigger = trigger;
        // Prime the full-density overview on entry. A phone keeps its compact
        // poster and defers the complete clip until the visitor actually scrolls.
        const bounds = section.getBoundingClientRect();
        let nearHero = bounds.bottom >= -400 && bounds.top <= window.innerHeight + 400;
        let engaged = !mobile || window.scrollY > 0;
        // A hidden tab defers or suspends media work, which would read as a
        // failed decoder. Load and judge the clips only while the page shows.
        const syncLoading = () => {
          const visible = document.visibilityState === "visible";
          if (nearHero && visible) sequence?.prime();
          sequence?.setActive(nearHero && engaged && visible);
        };
        const onVisibility = () => {
          if (document.visibilityState === "visible") sequence?.retry();
          syncLoading();
        };
        document.addEventListener("visibilitychange", onVisibility);
        const onFirstScroll = () => { engaged = true; syncLoading(); };
        if (!engaged) window.addEventListener("scroll", onFirstScroll, { passive: true, once: true });
        syncLoading();
        const observer = new IntersectionObserver(([entry]) => {
          nearHero = entry.isIntersecting;
          syncLoading();
        }, { rootMargin: "400px" });
        observer.observe(section);
        update(trigger.progress);

        const focusCopy = () => {
          if (trigger && !mobile && progress > 0) {
            scrollToPosition(trigger.start);
            update(0);
          }
        };
        heading.addEventListener("focusin", focusCopy);
        match.add(() => () => {
          observer.disconnect();
          document.removeEventListener("visibilitychange", onVisibility);
          window.removeEventListener("scroll", onFirstScroll);
          heading.removeEventListener("focusin", focusCopy);
        });
      } else {
        current = lastFrame;
        activeIndex = lastFrame;
        layout(current);
      }

      if (saved) {
        restoreFrame = requestAnimationFrame(() => {
          if (disposed) return;
          ScrollTrigger.refresh();
          if (trigger) {
            scrollToPosition(trigger.start + saved.progress * 0.9 * (trigger.end - trigger.start));
          } else {
            const target = saved.progress > 0.2 ? figure : section;
            scrollToPosition(target.getBoundingClientRect().top + window.scrollY - 72);
          }
          ScrollTrigger.update();
          rememberPosition();
        });
      }

      const resize = new ResizeObserver(() => {
        cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(measure);
      });
      resize.observe(figure);
      // Moving between displays can change pixel density without resizing the figure.
      let densityQuery = window.matchMedia(`(resolution: ${density}dppx)`);
      const densityChanged = () => {
        densityQuery.removeEventListener("change", densityChanged);
        measure();
        densityQuery = window.matchMedia(`(resolution: ${density}dppx)`);
        densityQuery.addEventListener("change", densityChanged);
      };
      densityQuery.addEventListener("change", densityChanged);
      return () => {
        disposed = true;
        cancelAnimationFrame(restoreFrame);
        cancelAnimationFrame(resizeFrame);
        resize.disconnect();
        densityQuery.removeEventListener("change", densityChanged);
        surface.removeEventListener("webglcontextlost", showStatic);
        sequence?.dispose();
        renderer?.dispose();
        trigger?.kill(true);
        activeTrigger = undefined;
        restoreCopy();
        delete section.dataset.heroReady;
        delete section.dataset.heroStatic;
        delete surface.dataset.frame;
        delete surface.dataset.resolution;
        delete surface.dataset.source;
        surface.removeAttribute("style");
        items.forEach((item) => item.removeAttribute("style"));
        groups.forEach((group) => group.removeAttribute("style"));
      };
    });
    return () => {
      window.removeEventListener("scroll", rememberPosition);
      cancelAnimationFrame(restoreFrame);
      media.revert();
    };
  }, { scope: root });

  // The preload and picture use identical media rules so the first visible still loads once.
  const closedPoster = getImageProps({ loader: posterLoader, src: content.image, alt: "", fill: true, sizes: desktopPosterSizes }).props;
  const openPoster = getImageProps({ loader: posterLoader, src: content.openImage, alt: "", fill: true, sizes: desktopPosterSizes }).props;

  return (
    <section id="hero" ref={root} className={styles.hero} aria-labelledby="private-label-title">
      <link rel="preload" as="image" href={closedPoster.src} imageSrcSet={closedPoster.srcSet} imageSizes={desktopPosterSizes} fetchPriority="high" media="(min-width: 860px) and (prefers-reduced-motion: no-preference)" />
      <link rel="preload" as="image" href="/media/private-label/hero/bottle-open-mobile-480.avif" type="image/avif" imageSrcSet={mobilePosters("avif")} imageSizes={mobilePosterSizes} fetchPriority="high" media={networkPosterMedia} />
      <link rel="preload" as="image" href={openPoster.src} imageSrcSet={openPoster.srcSet} imageSizes={desktopPosterSizes} fetchPriority="high" media={openMedia} />
      <div ref={stage} className={styles.stage}>
        <div className={styles.background} aria-hidden="true" />
        <div ref={copy} className={styles.copy}>
          <span className={common.eyebrow}>{privateLabel.eyebrow}</span>
          <h1 id="private-label-title">{content.title}</h1>
          <p>{content.description}</p>
          <div ref={actions} className={common.actions}>
            <Link href={privateLabel.contactHref} className={common.primaryButton}>
              {content.primary}<ArrowIcon />
            </Link>
            <Link href="#client-journey" className={common.textLink} onClick={navigateToAnchor}>
              {content.secondary}<span aria-hidden="true">↓</span>
            </Link>
          </div>
        </div>
        <figure ref={art} className={styles.art} aria-label={content.imageAlt}>
          <picture>
            <source media={inlinePosterMedia} type="image/avif" srcSet={mobilePoster} />
            <source media="(max-width: 859px)" type="image/avif" srcSet={mobilePosters("avif")} sizes={mobilePosterSizes} />
            <source media="(max-width: 859px)" srcSet={mobilePosters("webp")} sizes={mobilePosterSizes} />
            <source ref={openSource} media={openMedia} srcSet={openPoster.srcSet} sizes={desktopPosterSizes} />
            <Image loader={posterLoader} className={styles.poster} src={content.image} alt="" fill sizes={desktopPosterSizes} loading="eager" fetchPriority="high" />
          </picture>
          <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />
          <svg ref={leaders} className={styles.leaders} viewBox="0 0 1920 1080" aria-hidden="true">
            {content.callouts.map((callout) => (
              <g key={callout.id}>
                <path pathLength="1" strokeDasharray="1" />
                <circle r="2.2" />
              </g>
            ))}
          </svg>
          <ul ref={labels} className={styles.labels} aria-label="Fragrance components">
            {content.callouts.map((callout) => (
              <li key={callout.id} data-callout={callout.id}>{callout.label}</li>
            ))}
          </ul>
        </figure>
      </div>
    </section>
  );
}
