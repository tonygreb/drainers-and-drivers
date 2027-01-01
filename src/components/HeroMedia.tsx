import { useEffect, useRef, useState } from "react";

const DESKTOP_VIDEO = "/videos/drainersanddrivers-hero-loop.mp4";
const MOBILE_VIDEO = "/videos/drainersanddrivers-hero-loop-mobile.mp4";
const DESKTOP_POSTER = "/images/hero-loop-poster.webp";
const MOBILE_POSTER = "/images/hero-hf-mobile.webp";

function useHeroPlayback() {
  const [isMobile, setIsMobile] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setIsMobile(mobile.matches);
      setReduceMotion(
        motion.matches || document.documentElement.classList.contains("dd-a11y-reduce"),
      );
    };
    update();
    mobile.addEventListener("change", update);
    motion.addEventListener("change", update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      mobile.removeEventListener("change", update);
      motion.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  return { isMobile, reduceMotion };
}

function HeroStill() {
  return (
    <picture className="dd-hero-media">
      <source
        media="(max-width: 767px)"
        type="image/webp"
        srcSet="/images/hero-hf-mobile-780.webp 780w, /images/hero-hf-mobile.webp 1080w"
        sizes="100vw"
      />
      <source
        media="(min-width: 768px)"
        type="image/webp"
        srcSet="/images/hero-hf-desktop-1440.webp 1440w, /images/hero-hf-desktop.webp 2400w"
        sizes="100vw"
      />
      <source media="(max-width: 767px)" srcSet="/images/hero-hf-mobile.jpg" />
      <img
        src="/images/hero-hf-desktop.jpg"
        alt=""
        width={2400}
        height={1400}
        decoding="async"
        fetchPriority="high"
      />
    </picture>
  );
}

export default function HeroMedia() {
  const { isMobile, reduceMotion } = useHeroPlayback();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduceMotion) return;
    video.muted = true;
    video.defaultMuted = true;
    const play = video.play();
    if (play) play.catch(() => undefined);
  }, [isMobile, reduceMotion]);

  if (reduceMotion) return <HeroStill />;

  return (
    <video
      key={isMobile ? "mobile" : "desktop"}
      ref={videoRef}
      className="dd-hero-media"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={isMobile ? MOBILE_POSTER : DESKTOP_POSTER}
      aria-hidden="true"
    >
      <source src={isMobile ? MOBILE_VIDEO : DESKTOP_VIDEO} type="video/mp4" />
    </video>
  );
}
