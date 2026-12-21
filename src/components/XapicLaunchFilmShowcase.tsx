import React, { useEffect, useRef } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';

interface XapicLaunchFilmShowcaseProps {
  onOpenClubModal: () => void;
  onExploreCollection: () => void;
  isClubMember: boolean;
}

const RING_COUNT = 4;

export const XapicLaunchFilmShowcase: React.FC<XapicLaunchFilmShowcaseProps> = ({
  onOpenClubModal,
  onExploreCollection,
  isClubMember,
}) => {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoWrapRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const revealRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const ringRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const videoEl = videoRef.current;
    const runwayEl = runwayRef.current;
    if (!videoEl || !runwayEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(runwayEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const renderFrame = () => {
      rafId = 0;
      const runway = runwayRef.current;
      const videoWrap = videoWrapRef.current;
      const aura = auraRef.current;
      const reveal = revealRef.current;
      const hint = hintRef.current;
      if (!runway || !videoWrap || !reveal) return;

      const rect = runway.getBoundingClientRect();
      const vh = window.innerHeight || 840;
      const stickyTravel = Math.max(1, runway.offsetHeight - vh);

      const entryProgress = Math.max(0, Math.min(1, (vh - rect.top) / vh));
      const p = Math.max(0, Math.min(1, -rect.top / stickyTravel));

      if (media.matches) {
        videoWrap.style.transform = 'scale(1) translateZ(0)';
        videoWrap.style.opacity = p > 0.65 ? '0.2' : '1';
        reveal.style.transform = 'scale(1) translateZ(0)';
        reveal.style.opacity = p > 0.5 ? '1' : '0';
        reveal.style.pointerEvents = p > 0.5 ? 'auto' : 'none';
        if (hint) hint.style.opacity = '0';
        return;
      }

      const approachScale = 0.85 + entryProgress * 0.15;
      const diveFactor = Math.min(1, p / 0.88);
      const infiniteScale = approachScale * Math.pow(5.8, diveFactor);

      let videoOpacity = 0.35 + entryProgress * 0.65;
      if (p > 0.52) {
        const fadeOut = Math.max(0, Math.min(1, (p - 0.52) / 0.32));
        videoOpacity = 1 - fadeOut;
      }

      videoWrap.style.transform = `scale(${infiniteScale.toFixed(4)}) translateZ(0)`;
      videoWrap.style.opacity = videoOpacity.toFixed(4);

      if (aura) {
        const auraScale = 0.75 + entryProgress * 0.25 + p * 0.85;
        const auraOpacity = 0.28 + Math.sin(p * Math.PI) * 0.5;
        aura.style.transform = `scale(${auraScale.toFixed(4)}) translateZ(0)`;
        aura.style.opacity = auraOpacity.toFixed(4);
      }

      for (let i = 0; i < RING_COUNT; i++) {
        const ring = ringRefs.current[i];
        if (!ring) continue;
        const rawCycle = (p * 2.6 + i / RING_COUNT) % 1;
        const ringScale = 0.12 * Math.pow(28, rawCycle);
        const ringOpacity = Math.sin(rawCycle * Math.PI) * (0.28 + entryProgress * 0.35);
        ring.style.transform = `scale(${ringScale.toFixed(4)}) translateZ(0)`;
        ring.style.opacity = Math.max(0, ringOpacity).toFixed(4);
      }

      const revealRaw = Math.max(0, Math.min(1, (p - 0.48) / 0.34));
      const revealEase = 1 - Math.pow(1 - revealRaw, 3);
      const revealScale = 0.52 + revealEase * 0.48;
      reveal.style.transform = `scale(${revealScale.toFixed(4)}) translateZ(0)`;
      reveal.style.opacity = revealEase.toFixed(4);
      reveal.style.pointerEvents = revealEase > 0.45 ? 'auto' : 'none';

      if (hint) {
        const hintAlpha = entryProgress * Math.max(0, 1 - p / 0.12);
        hint.style.opacity = hintAlpha.toFixed(4);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div id="launchFilmSection" className="w-full bg-[#0d0d0d] border-y border-[#dcdcdc]">
      <div
        aria-hidden="true"
        className="w-full h-16 sm:h-20 bg-gradient-to-b from-[#f5f5f5] via-[#1f1f1f] to-[#0d0d0d]"
      />

      <div ref={runwayRef} className="relative w-full h-[275vh] bg-[#0d0d0d]">
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#0d0d0d] flex items-center justify-center">
          {/* Monochrome + Cobalt Optical Aura */}
          <div
            ref={auraRef}
            aria-hidden="true"
            className="absolute w-[75vmin] h-[75vmin] rounded-full pointer-events-none will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(0,14,138,0.34) 44%, rgba(20,20,20,0.08) 70%, rgba(0,0,0,0) 80%)',
              filter: 'blur(42px)',
            }}
          />

          {/* Endless Concentric Optical Depth Rings */}
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            {Array.from({ length: RING_COUNT }).map((_, index) => (
              <div
                key={index}
                ref={(el) => {
                  ringRefs.current[index] = el;
                }}
                className="absolute w-[70vmin] h-[70vmin] rounded-full will-change-transform"
                style={{
                  border:
                    index % 2 === 0
                      ? '1px solid rgba(255, 255, 255, 0.30)'
                      : '1px solid rgba(0, 14, 138, 0.55)',
                  boxShadow:
                    index % 2 === 0
                      ? '0 0 36px rgba(255, 255, 255, 0.12)'
                      : '0 0 40px rgba(0, 14, 138, 0.25)',
                }}
              />
            ))}
          </div>

          {/* Seamless Infinite-Zoom Video Portal */}
          <div
            ref={videoWrapRef}
            className="relative z-10 w-full h-full flex items-center justify-center will-change-transform origin-center pointer-events-none"
          >
            <video
              ref={videoRef}
              className="w-full h-full object-contain bg-[#0d0d0d]"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster="/assets/aistudio/xapic-launch-poster.jpg"
              aria-label="XAPIC.IN 3D Glass Sphere Launch Film"
            >
              <source src="/assets/aistudio/xapic-launch-film.mp4" type="video/mp4" />
              <source
                src="/assets/aistudio/390fbc4e-1c79-4812-bf8f-717be13a55b2_1a6afaf4.mov"
                type="video/quicktime"
              />
            </video>
          </div>

          {/* Emerging Destination Behind the Sphere */}
          <div
            ref={revealRef}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center text-center px-6 will-change-transform opacity-0 pointer-events-none"
          >
            <p className="xiv-grotesk text-[11px] font-semibold uppercase tracking-[0.26em] text-[#b4beff] mb-3">
              Official Launch Film
            </p>
            <h3 className="font-black uppercase tracking-[-0.035em] leading-[0.95] text-4xl sm:text-6xl lg:text-7xl text-white max-w-3xl">
              Crafted Beyond
              <br />
              Seasons.
            </h3>
            <p className="xiv-grotesk mt-5 text-sm sm:text-base text-[#dcdcdc] max-w-lg leading-relaxed">
              Live preview open now — pure 220 GSM Tiruppur combed cotton ahead of the full
              collection release.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onOpenClubModal}
                className="inline-flex items-center gap-2 bg-[#000e8a] hover:bg-white hover:text-[#111111] text-white px-7 py-3.5 xiv-grotesk text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{isClubMember ? 'Club Privilege Active' : 'Unlock 15% Launch Pass'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onExploreCollection}
                className="inline-flex items-center gap-2 bg-[#d9d9d9] hover:bg-white text-[#111111] px-7 py-3.5 xiv-grotesk text-xs font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Back to Collection</span>
              </button>
            </div>
          </div>

          <div
            ref={hintRef}
            aria-hidden="true"
            className="absolute bottom-7 inset-x-0 z-20 flex flex-col items-center gap-1.5 text-white/75 pointer-events-none"
          >
            <span className="xiv-grotesk text-[10px] font-semibold uppercase tracking-[0.26em]">
              Scroll to Zoom Inside
            </span>
            <ChevronDown className="w-4 h-4 opacity-75" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="w-full h-16 sm:h-20 bg-gradient-to-b from-[#0d0d0d] via-[#1f1f1f] to-[#f5f5f5]"
      />
    </div>
  );
};
