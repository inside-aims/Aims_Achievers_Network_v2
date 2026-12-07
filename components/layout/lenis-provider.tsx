"use client";

import { useSyncExternalStore } from "react";
import { ReactLenis } from "lenis/react";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

// Smooth scrolling for the public site. Turned off for people who ask for reduced motion,
// and anchor links (#organizers) glide to their target, clearing the sticky nav.
const LenisProvider = ({ children }: { children: React.ReactNode }) => {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );

  if (reduced) return <>{children}</>;

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.12,
        wheelMultiplier: 1,
        anchors: { offset: -88 },
        // Let nested scroll areas (menus, dialogs, carousels) scroll natively
        prevent: (node) => node.closest("[data-lenis-prevent], [role='dialog']") !== null,
      }}
    >
      {children}
    </ReactLenis>
  );
};

export default LenisProvider;
