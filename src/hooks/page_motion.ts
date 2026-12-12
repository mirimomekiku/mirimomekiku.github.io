import { type RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap";

/** Scroll-driven transitions for every section. Skipped entirely under reduced motion. */
export function usePageMotion(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        /* section ledes + filters */
        gsap.utils.toArray<HTMLElement>(".section-lede").forEach((el) =>
          gsap.from(el, {
            y: 30,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          }),
        );

        /* tiles and project cards: staggered rise, panels follow a beat later */
        /* project cards rise through a CSS variable (applied as the `translate` property) so GSAP never touches
           the card's own 3D transform or its stepped hover transition */
        gsap.set(".card", { "--ty": "70px", opacity: 0 });
        ScrollTrigger.batch(".card", {
          start: "top 94%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, {
              "--ty": "0px",
              opacity: 1,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.1,
              overwrite: true,
              clearProps: "--ty,opacity",
            }),
        });

        gsap.set(".bento .tile, .art-card", { y: 60, opacity: 0 });
        ScrollTrigger.batch(".bento .tile, .art-card", {
          start: "top 92%",
          once: true,
          onEnter: (els) =>
            gsap.to(els, {
              y: 0,
              opacity: 1,
              duration: 1,
              ease: "power3.out",
              stagger: 0.12,
              clearProps: "transform,opacity",
            }),
        });

        /* footer */
        gsap.from(".footer-lists > div", {
          y: 40,
          opacity: 0,
          stagger: 0.1,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: ".footer-lists", start: "top 92%", once: true },
        });
      });
      return () => mm.revert();
    },
    { scope },
  );
}
