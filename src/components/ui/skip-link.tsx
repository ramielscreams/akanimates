"use client";

import { useEffect, useRef } from "react";

export function SkipLink() {
  const targetRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = document.getElementById("main-content");
    if (main) {
      targetRef.current = main;
    }
  }, []);

  return (
    <a
      href="#main-content"
      className="skip-link"
      onClick={(e) => {
        const target = targetRef.current ?? document.getElementById("main-content");
        if (target) {
          e.preventDefault();
          target.focus({ preventScroll: true });
          target.scrollIntoView({ behavior: "auto", block: "start" });
        }
      }}
    >
      Skip to main content
    </a>
  );
}