"use client";

import { useState, useRef, useEffect } from "react";
import { trackApplication, removeApplication, type ApplicationStage } from "../app/actions";
import { useRouter } from "next/navigation";

const STAGES: { value: ApplicationStage; label: string }[] = [
  { value: "INTERESTED", label: "INTERESTED" },
  { value: "APPLIED", label: "APPLIED" },
  { value: "INTERVIEW", label: "INTERVIEW" },
  { value: "OFFER", label: "OFFER" },
  { value: "REJECTED", label: "REJECTED" },
];

interface TrackButtonProps {
  startupId: string;
  currentApplication?: {
    id: string;
    stage: string;
  } | null;
}

export function TrackButton({ startupId, currentApplication }: TrackButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const isTracked = !!currentApplication;

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const handleStageSelect = async (stage: ApplicationStage) => {
    setIsPending(true);
    setIsOpen(false);
    await trackApplication(startupId, stage);
    setIsPending(false);
    router.refresh();
  };

  const handleRemove = async () => {
    if (!currentApplication) return;
    setIsPending(true);
    setIsOpen(false);
    await removeApplication(currentApplication.id);
    setIsPending(false);
    router.refresh();
  };

  return (
    <div ref={dropdownRef} style={{ position: "relative", display: "inline-block" }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isPending}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "8px 20px",
          backgroundColor: isTracked ? "#1A1D23" : "#1A1D23",
          borderTop: `1px solid ${isTracked ? "#E6B34D" : "#5E7A8C"}`,
          borderRight: "1px solid #42474C",
          borderBottom: "1px solid #42474C",
          borderLeft: "1px solid #42474C",
          borderRadius: 0,
          color: isTracked ? "#E6B34D" : "#5E7A8C",
          fontFamily: "'Inter', sans-serif",
          fontSize: "11px",
          fontWeight: 500,
          letterSpacing: "0.08em",
          textTransform: "uppercase" as const,
          cursor: isPending ? "not-allowed" : "pointer",
          opacity: isPending ? 0.6 : 1,
          transition: "border-color 0.15s ease, color 0.15s ease",
        }}
        onMouseEnter={(e) => {
          if (!isPending) {
            (e.currentTarget as HTMLButtonElement).style.borderTopColor = isTracked ? "#F3BE57" : "#ADCADE";
            (e.currentTarget as HTMLButtonElement).style.color = isTracked ? "#F3BE57" : "#ADCADE";
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.borderTopColor = isTracked ? "#E6B34D" : "#5E7A8C";
          (e.currentTarget as HTMLButtonElement).style.color = isTracked ? "#E6B34D" : "#5E7A8C";
        }}
      >
        {isPending && (
          <span
            style={{
              width: "6px",
              height: "6px",
              backgroundColor: "#E6B34D",
              borderRadius: "50%",
              display: "inline-block",
              animation: "signal-pulse 0.8s ease-in-out infinite",
            }}
          />
        )}
        {isPending
          ? "UPDATING..."
          : isTracked
          ? `◉ TRACKING: ${currentApplication.stage}`
          : "◎ TRACK APPLICATION"}
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            right: 0,
            zIndex: 50,
            minWidth: "180px",
            backgroundColor: "#1C2024",
            border: "1px solid #42474C",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Stage options */}
          {STAGES.map(({ value, label }) => {
            const isCurrentStage = currentApplication?.stage === value;
            return (
              <button
                key={value}
                onClick={() => handleStageSelect(value)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "8px 12px",
                  backgroundColor: "transparent",
                  border: "none",
                  borderBottom: "1px solid #42474C",
                  color: isCurrentStage ? "#E6B34D" : "#C2C7CC",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  letterSpacing: "0.06em",
                  textAlign: "left" as const,
                  cursor: "pointer",
                  transition: "background-color 0.1s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(94, 122, 140, 0.08)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
                }}
              >
                <span style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  backgroundColor: isCurrentStage ? "#E6B34D" : "#42474C",
                  border: isCurrentStage ? "none" : "1px solid #8E9196",
                  display: "inline-block",
                  flexShrink: 0,
                }} />
                {label}
              </button>
            );
          })}

          {/* Remove tracking option */}
          {isTracked && (
            <button
              onClick={handleRemove}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 12px",
                backgroundColor: "transparent",
                border: "none",
                color: "#FFB4AB",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                letterSpacing: "0.06em",
                textAlign: "left" as const,
                cursor: "pointer",
                transition: "background-color 0.1s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(147, 0, 10, 0.1)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
              }}
            >
              <span style={{ fontSize: "10px" }}>✕</span>
              STOP TRACKING
            </button>
          )}
        </div>
      )}
    </div>
  );
}
