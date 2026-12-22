"use client";
import { useEffect } from "react";
// Content stays visible without JS; motion is opted in only once this runs.
export function Reveal() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.motion = "on";
    const items = [...document.querySelectorAll("[data-reveal]")];
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          // A fast jump can skip elements, so everything before this one shows too.
          for (const el of items.splice(0, items.indexOf(e.target) + 1)) {
            el.classList.add("in");
            io.unobserve(el);
          }
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    items.forEach((el) => io.observe(el));
    const spy = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const link = document.querySelector(
            `.pf-nav a[href="#${e.target.id}"]`,
          );
          if (e.isIntersecting) link?.setAttribute("aria-current", "true");
          else link?.removeAttribute("aria-current");
        }),
      { rootMargin: "-45% 0px -55% 0px" },
    );
    document
      .querySelectorAll(".pf-section[id]")
      .forEach((el) => spy.observe(el));
    return () => {
      io.disconnect();
      spy.disconnect();
      delete root.dataset.motion;
    };
  }, []);
  return null;
}
