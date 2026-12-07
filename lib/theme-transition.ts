import { flushSync } from "react-dom";

type Point = { x: number; y: number };

// Centre of an element in viewport coordinates, used as the origin of the reveal
export function centreOf(el: Element): Point {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}

// Switches theme with a circle that grows from `origin` until it covers the screen.
// Falls back to an instant switch without View Transitions support or with reduced motion.
export function revealTheme(apply: (theme: string) => void, theme: string, origin: Point) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (typeof document.startViewTransition !== "function" || reduced) {
    apply(theme);
    return;
  }

  const w = window.visualViewport?.width ?? window.innerWidth;
  const h = window.visualViewport?.height ?? window.innerHeight;
  const radius = Math.hypot(Math.max(origin.x, w - origin.x), Math.max(origin.y, h - origin.y));

  document
    .startViewTransition(() => flushSync(() => apply(theme)))
    .ready.then(() =>
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${origin.x}px ${origin.y}px)`,
            `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
          ],
        },
        { duration: 500, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
      ),
    );
}
