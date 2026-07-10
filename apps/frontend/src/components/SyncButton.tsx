"use client";

import { useState } from "react";
import { fetchLatestStartups } from "../app/actions";

/**
 * SyncButton — DESIGN.md § Button — Primary
 * Steel (#1A1D23) background + 1px Active (#5E7A8C) top-border
 * Text color: Active (#5E7A8C)
 * Shape: 0px radius (sharp)
 * Font: Inter, data-sm size for label
 */
export function SyncButton() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [message, setMessage] = useState("");

  const handleSync = async () => {
    setIsSyncing(true);
    setMessage("ACQUIRING SIGNAL...");
    const result = await fetchLatestStartups();

    await new Promise((r) => setTimeout(r, 800));

    if (result.success) {
      setMessage("INGESTION STARTED — CHECK BACK IN 2–3 MIN");
    } else {
      setMessage(`ERR: ${result.error}`);
    }
    setIsSyncing(false);

    setTimeout(() => setMessage(""), 6000);
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "16px",
        marginTop: "12px",
      }}
    >
      <button
        onClick={handleSync}
        disabled={isSyncing}
        aria-busy={isSyncing}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "8px 20px",
          backgroundColor: "#1A1D23",   /* Steel */
          borderTop: "1px solid #5E7A8C",  /* Active */
          borderRight: "1px solid #42474C",
          borderBottom: "1px solid #42474C",
          borderLeft: "1px solid #42474C",
          borderRadius: 0,
          color: "#5E7A8C",              /* Active */
          fontFamily: "'Inter', sans-serif",
          fontSize: "11px",
          fontWeight: 500,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          cursor: isSyncing ? "not-allowed" : "pointer",
          opacity: isSyncing ? 0.6 : 1,
          transition: "border-color 0.15s ease",
        }}
        onMouseEnter={(e) => {
          if (!isSyncing) {
            (e.currentTarget as HTMLButtonElement).style.borderTopColor = "#ADCADE";
            (e.currentTarget as HTMLButtonElement).style.color = "#ADCADE";
          }
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.borderTopColor = "#5E7A8C";
          (e.currentTarget as HTMLButtonElement).style.color = "#5E7A8C";
        }}
      >
        {/* Pulsing dot while syncing */}
        {isSyncing && (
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
        {isSyncing ? "INGESTING..." : "◉  RUN PIPELINE"}
      </button>

      {message && (
        <span
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "11px",
            fontWeight: 400,
            color: "#C2C7CC",
            lineHeight: "14px",
          }}
        >
          {message}
        </span>
      )}
    </div>
  );
}
