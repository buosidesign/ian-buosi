import { useMountEffect } from "./useMountEffect";

const MINIMUM_LOAD_TIME = 300;
const LOAD_FALLBACK_TIME = 5000;
const FINISH_DELAY = 1000;

export function usePageReveal() {
  useMountEffect(() => {
    const body = document.body;
    const root = document.documentElement;

    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    let finishTimeout = 0;
    const reveal = () => {
      if (body.classList.contains("has--loaded")) return;
      body.classList.add("has--loaded");
      finishTimeout = window.setTimeout(() => {
        body.classList.add("has--finished");
        root.classList.add("has--landed");
      }, FINISH_DELAY);
    };

    const startedAt = performance.now();
    const revealAfterMinimum = () => {
      const remaining = Math.max(
        0,
        MINIMUM_LOAD_TIME - (performance.now() - startedAt)
      );
      window.setTimeout(reveal, remaining);
    };

    if (document.readyState === "complete") {
      revealAfterMinimum();
    } else {
      window.addEventListener("load", revealAfterMinimum, { once: true });
    }
    const fallbackTimeout = window.setTimeout(reveal, LOAD_FALLBACK_TIME);

    return () => {
      window.clearTimeout(finishTimeout);
      window.clearTimeout(fallbackTimeout);
      window.removeEventListener("load", revealAfterMinimum);
      body.classList.remove("has--loaded", "has--finished");
      root.classList.remove("has--landed");
    };
  });
}
