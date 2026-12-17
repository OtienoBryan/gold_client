import { useEffect, useRef } from "react";

export function GlowCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Don't show on touch devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let raf: number;
    let rx = -100, ry = -100; // ring position (lagged)
    let mx = -100, my = -100; // mouse position

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${mx}px, ${my}px)`;
      }
    };

    const animate = () => {
      rx += (mx - rx) * 0.12;
      ry += (my - ry) * 0.12;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${rx}px, ${ry}px)`;
      }
      raf = requestAnimationFrame(animate);
    };

    const onEnter = () => {
      dotRef.current?.classList.remove("opacity-0");
      ringRef.current?.classList.remove("opacity-0");
    };
    const onLeave = () => {
      dotRef.current?.classList.add("opacity-0");
      ringRef.current?.classList.add("opacity-0");
    };

    // Grow ring on clickable elements
    const onOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      const isClickable = el.closest("a,button,[role=button],input,select,textarea,label");
      ringRef.current?.classList.toggle("scale-[2.2]", !!isClickable);
      ringRef.current?.classList.toggle("opacity-40", !!isClickable);
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseenter", onEnter);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseover", onOver);
    raf = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseenter", onEnter);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Don't render on touch devices
  if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) return null;

  return (
    <>
      {/* Small dot — snaps to cursor */}
      <div
        ref={dotRef}
        className="pointer-events-none fixed top-0 left-0 z-[99999] opacity-0 transition-opacity duration-300"
        style={{ willChange: "transform", marginLeft: "-4px", marginTop: "-4px" }}
      >
        <div className="w-2 h-2 rounded-full bg-yellow-400" style={{ boxShadow: "0 0 8px 3px rgba(234,179,8,0.9), 0 0 20px 6px rgba(234,179,8,0.4)" }} />
      </div>

      {/* Larger ring — lags behind */}
      <div
        ref={ringRef}
        className="pointer-events-none fixed top-0 left-0 z-[99998] opacity-0 transition-[opacity,transform] duration-300"
        style={{ willChange: "transform", marginLeft: "-18px", marginTop: "-18px" }}
      >
        <div
          className="w-9 h-9 rounded-full border border-yellow-400/60"
          style={{ boxShadow: "0 0 12px 2px rgba(234,179,8,0.25), inset 0 0 8px 1px rgba(234,179,8,0.08)" }}
        />
      </div>
    </>
  );
}
