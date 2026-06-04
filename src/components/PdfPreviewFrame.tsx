import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

// A4 dimensions in pixels at 96dpi
const A4_SIZE_PX_AT_96DPI = {
  width: 794,
  height: 1122,
} as const;

type PdfPreviewFrameProps = {
  children: ReactNode;
};

export default function PdfPreviewFrame({ children }: PdfPreviewFrameProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  const [scale, setScale] = useState(1);

  const pageSize = useMemo(() => A4_SIZE_PX_AT_96DPI, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const recompute = () => {
      const availableWidth = viewport.clientWidth || window.innerWidth;
      if (!availableWidth) return;

      // Always scale to fit available width, but never exceed 100%
      const SAFE_FRACTION = 0.95; // Use 95% of available width for padding
      const MIN_SCALE = 0.1;
      const MAX_SCALE = 1;

      const safeWidth = availableWidth * SAFE_FRACTION;
      const computed = safeWidth / pageSize.width;
      const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, computed));
      setScale(nextScale);
    };

    recompute();

    resizeObserverRef.current = new ResizeObserver(() => {
      recompute();
    });

    resizeObserverRef.current.observe(viewport);
    window.addEventListener("resize", recompute, { passive: true });

    return () => {
      window.removeEventListener("resize", recompute);
      resizeObserverRef.current?.disconnect();
      resizeObserverRef.current = null;
    };
  }, [pageSize.height, pageSize.width]);

  const scaledWidth = pageSize.width * scale;
  const scaledHeight = pageSize.height * scale;

  return (
    <div ref={viewportRef} className="w-full flex justify-center overflow-hidden">
      <div
        className="shadow-lg bg-white overflow-hidden"
        style={{
          width: `${scaledWidth}px`,
          height: `${scaledHeight}px`,
          maxWidth: '100%',
        }}
      >
        <div
          style={{
            width: `${pageSize.width}px`,
            height: `${pageSize.height}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            background: "white",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
