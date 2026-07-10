"use client";

import { useState } from "react";
import { updateApplicationNotes } from "../app/actions";

interface ApplicationNotesProps {
  applicationId: string;
  initialNotes: string;
}

export function ApplicationNotes({ applicationId, initialNotes }: ApplicationNotesProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    if (notes === initialNotes) return;
    setIsSaving(true);
    await updateApplicationNotes(applicationId, notes);
    setIsSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Corner label — DESIGN.md Input Field spec */}
      <div
        style={{
          position: "absolute",
          top: "4px",
          right: "8px",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "9px",
          color: isSaving ? "#E6B34D" : saved ? "#5E7A8C" : "#8E9196",
          letterSpacing: "0.08em",
          textTransform: "uppercase" as const,
          transition: "color 0.2s ease",
          pointerEvents: "none",
        }}
      >
        {isSaving ? "SAVING..." : saved ? "✓ SAVED" : "NOTES"}
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        onBlur={handleSave}
        placeholder="Add notes about this application..."
        rows={2}
        style={{
          width: "100%",
          padding: "16px 12px 8px",
          backgroundColor: "#0D0F12",       /* Void */
          border: "1px solid #1A1D23",       /* Steel */
          borderRadius: 0,
          color: "#E0E2E8",
          fontFamily: "'Inter', sans-serif",
          fontSize: "12px",
          lineHeight: "16px",
          resize: "vertical",
          outline: "none",
          transition: "border-color 0.15s ease",
          minHeight: "48px",
        }}
        onFocus={(e) => {
          (e.currentTarget as HTMLTextAreaElement).style.borderColor = "#5E7A8C";  /* Active */
        }}
        onBlurCapture={(e) => {
          (e.currentTarget as HTMLTextAreaElement).style.borderColor = "#1A1D23";  /* Steel */
        }}
      />
    </div>
  );
}
