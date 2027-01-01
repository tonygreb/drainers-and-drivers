import { useEffect, useState } from "react";

/**
 * Set this to a short looping clip when the Higgsfield hero video is ready.
 * Leave it null to keep the still hero images.
 */
export const HERO_VIDEO_SRC: string | null = null;

const DESKTOP_POSTER = "/images/hero-desktop.webp";
const MOBILE_POSTER = "/images/hero-mobile.webp";

export default function HeroMedia() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  if (HERO_VIDEO_SRC) {
    return (
      <video
        className="dd-hero-media"
        autoPlay
        muted
        loop
        playsInline
        poster={isMobile ? MOBILE_POSTER : DESKTOP_POSTER}
        aria-hidden="true"
      >
        <source src={HERO_VIDEO_SRC} type="video/mp4" />
      </video>
    );
  }

  return (
    <picture className="dd-hero-media">
      <source
        media="(max-width: 767px)"
        type="image/webp"
        srcSet="/images/hero-mobile-780.webp 780w, /images/hero-mobile.webp 1080w"
        sizes="100vw"
      />
      <source
        media="(min-width: 768px)"
        type="image/webp"
        srcSet="/images/hero-desktop-1440.webp 1440w, /images/hero-desktop.webp 2400w"
        sizes="100vw"
      />
      <source media="(max-width: 767px)" srcSet="/images/hero-mobile.jpg" />
      <img
        src="/images/hero-desktop.jpg"
        alt=""
        width={2400}
        height={1400}
        decoding="async"
        fetchPriority="high"
      />
    </picture>
  );
}
