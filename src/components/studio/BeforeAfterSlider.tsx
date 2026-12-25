"use client";

import { useCallback, useRef, useState } from "react";
import { MoveHorizontal, Maximize2 } from "lucide-react";
import type { FocusRegion } from "./ElementStudioPanel";
import { cn } from "@/lib/utils";

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
  afterFilter?: string;
  toolMode?: "compare" | "select";
  focusRegion?: FocusRegion | null;
  onFocusRegionChange?: (region: FocusRegion | null) => void;
  onExpand?: () => void;
}

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  beforeLabel = "Antes · Original",
  afterLabel = "Depois · Proposta",
  afterFilter,
  toolMode = "compare",
  focusRegion = null,
  onFocusRegionChange,
  onExpand,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);

  const getRelativePercent = useCallback((clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      x: Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)),
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = getRelativePercent(e.clientX, e.clientY);
    if (!pt) return;
    e.currentTarget.setPointerCapture(e.pointerId);

    if (toolMode === "select" && onFocusRegionChange) {
      setDragStart(pt);
      onFocusRegionChange({ x: pt.x, y: pt.y, w: 0, h: 0 });
      return;
    }

    setDragging(true);
    setPosition(pt.x);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pt = getRelativePercent(e.clientX, e.clientY);
    if (!pt) return;

    if (toolMode === "select" && dragStart && onFocusRegionChange) {
      onFocusRegionChange({
        x: Math.min(dragStart.x, pt.x),
        y: Math.min(dragStart.y, pt.y),
        w: Math.abs(pt.x - dragStart.x),
        h: Math.abs(pt.y - dragStart.y),
      });
      return;
    }

    if (!dragging) return;
    setPosition(pt.x);
  };

  const handlePointerUp = () => {
    setDragging(false);
    if (dragStart && focusRegion && (focusRegion.w < 4 || focusRegion.h < 4)) {
      onFocusRegionChange?.(null);
    }
    setDragStart(null);
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          "relative aspect-[16/9] w-full select-none overflow-hidden rounded-sm border border-[#D8CBB8] bg-[#171717] touch-none",
          toolMode === "select" ? "cursor-crosshair" : "cursor-ew-resize"
        )}
        aria-label="Comparador visual Antes e Depois"
      >
        {/* After (full background) */}
        <img
          src={afterImage}
          alt={afterLabel}
          draggable={false}
          style={afterFilter ? { filter: afterFilter } : undefined}
          className="h-full w-full object-cover transition-[filter] duration-500"
        />

        {/* Before (clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            clipPath:
              toolMode === "select"
                ? "inset(0 100% 0 0)"
                : `inset(0 ${100 - position}% 0 0)`,
          }}
        >
          <img
            src={beforeImage}
            alt={beforeLabel}
            draggable={false}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Selection Focus Region overlay */}
        {focusRegion && focusRegion.w > 1 && focusRegion.h > 1 && (
          <div
            className="pointer-events-none absolute border-2 border-dashed border-[#C5A46D] bg-[#C5A46D]/15 shadow-[0_0_0_9999px_rgba(23,23,23,0.32)]"
            style={{
              left: `${focusRegion.x}%`,
              top: `${focusRegion.y}%`,
              width: `${focusRegion.w}%`,
              height: `${focusRegion.h}%`,
            }}
          >
            <span className="absolute -top-6 left-0 rounded-sm bg-[#171717] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#C5A46D]">
              Região de foco
            </span>
          </div>
        )}

        {/* Labels */}
        {toolMode === "compare" && (
          <span className="pointer-events-none absolute left-4 top-4 rounded-sm border border-white/20 bg-[#171717]/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F6F3ED] backdrop-blur-sm">
            {beforeLabel}
          </span>
        )}
        <span className="pointer-events-none absolute right-4 top-4 rounded-sm border border-[#C5A46D]/60 bg-[#171717]/80 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#C5A46D] backdrop-blur-sm">
          {toolMode === "select" ? "Desenhe a área a editar" : afterLabel}
        </span>

        {/* Divider line & handle */}
        {toolMode === "compare" && (
          <div
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#C5A46D] shadow-[0_0_12px_rgba(23,23,23,0.45)]"
            style={{ left: `${position}%`, transform: "translateX(-50%)" }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#C5A46D] bg-[#171717] text-[#C5A46D] shadow-lg">
              <MoveHorizontal className="h-4 w-4" />
            </div>
          </div>
        )}

        {onExpand && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onExpand();
            }}
            className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-[#171717]/80 px-3 py-1.5 text-[11px] font-medium text-[#F6F3ED] backdrop-blur-sm transition-colors hover:border-[#C5A46D] hover:text-[#C5A46D] cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Grande formato
          </button>
        )}
      </div>

      {/* Accessible range slider control */}
      {toolMode === "compare" ? (
        <div className="flex items-center gap-4 px-1">
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#858585]">
            Antes
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(position)}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-label="Controlo deslizante Antes e Depois"
            className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-[#D8CBB8] accent-[#C5A46D]"
          />
          <span className="text-[11px] uppercase tracking-[0.14em] text-[#8A6D3B]">
            Depois ({Math.round(position)}%)
          </span>
        </div>
      ) : (
        <p className="px-1 text-[11px] text-[#858585]">
          Clique e arraste sobre a fotografia para marcar a zona exata (ex.: sofá, chão, teto) antes de clicar em <strong className="text-[#171717]">Aplicar com IA</strong>.
        </p>
      )}
    </div>
  );
}
