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
        const auraOpacity = 0.3 + Math.sin(p * Math.PI) * 0.55;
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
    <div id="launchFilmSection" className="w-full bg-black border-t border-b border-[#E5E5E5]">
      <div
        aria-hidden="true"
        className="w-full h-16 sm:h-20 bg-gradient-to-b from-white via-[#1A1A1A] to-black"
      />

      <div ref={runwayRef} className="relative w-full h-[275vh] bg-black">
        <div className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-black flex items-center justify-center">
          {/* Sky-Blue / Amber / Vermilion Cosmic Aura */}
          <div
            ref={auraRef}
            aria-hidden="true"
            className="absolute w-[75vmin] h-[75vmin] rounded-full pointer-events-none will-change-transform"
            style={{
              background:
                'radial-gradient(circle, rgba(250,152,25,0.34) 0%, rgba(253,73,0,0.22) 42%, rgba(206,230,243,0.14) 68%, rgba(0,0,0,0) 78%)',
              filter: 'blur(38px)',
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
                      ? '1px solid rgba(253, 73, 0, 0.36)'
                      : '1px solid rgba(206, 230, 243, 0.32)',
                  boxShadow:
                    index % 2 === 0
                      ? '0 0 40px rgba(253, 73, 0, 0.14), inset 0 0 24px rgba(250, 152, 25, 0.1)'
                      : '0 0 40px rgba(206, 230, 243, 0.14), inset 0 0 24px rgba(75, 119, 168, 0.1)',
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
              className="w-full h-full object-contain bg-black"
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
            <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#FA9819] mb-3">
              04 · Official Launch Film
            </p>
            <h3 className="editorial-display text-4xl sm:text-6xl lg:text-7xl text-white max-w-3xl">
              Crafted Beyond Seasons.
            </h3>
            <p className="editorial-serif mt-4 text-base sm:text-xl text-[#D2E5F7] max-w-xl leading-relaxed">
              Live preview open now — pure 220 GSM Tiruppur combed cotton ahead of the official
              full collection release.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onOpenClubModal}
                className="inline-flex items-center gap-2 bg-[#FD4900] hover:bg-[#FA9819] text-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{isClubMember ? 'Club Privilege Active' : 'Unlock 15% Launch Pass'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={onExploreCollection}
                className="inline-flex items-center gap-2 bg-white text-black hover:bg-[#CEE6F3] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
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
            <span className="text-[10px] font-semibold uppercase tracking-[0.26em]">
              Scroll to Zoom Inside
            </span>
            <ChevronDown className="w-4 h-4 opacity-75" />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="w-full h-16 sm:h-20 bg-gradient-to-b from-black via-[#1A1A1A] to-white"
      />
    </div>
  );
};
