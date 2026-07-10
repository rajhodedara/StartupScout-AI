"use client";

import { useState } from "react";
import { updateApplicationStage, removeApplication, type ApplicationStage } from "../app/actions";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SignalMeter } from "./SignalMeter";
import { StatusChip } from "./StatusChip";
import { ApplicationNotes } from "./ApplicationNotes";

const STAGES: { value: ApplicationStage; label: string }[] = [
  { value: "INTERESTED", label: "INTERESTED" },
  { value: "APPLIED", label: "APPLIED" },
  { value: "INTERVIEW", label: "INTERVIEW" },
  { value: "OFFER", label: "OFFER" },
  { value: "REJECTED", label: "REJECTED" },
];

interface ApplicationCardProps {
  application: {
    id: string;
    stage: string;
    notes: string | null;
    updated_at: string;
    startup: {
      id: string;
      name: string;
      industry: string | null;
      description: string | null;
      website: string | null;
      OpportunityScore: { total: number }[];
      FundingRound: { stage: string | null; amount_raw: string | null; amount_usd: number | null }[];
      HiringSignal: { status: string }[];
    };
  };
}

export function ApplicationCard({ application }: ApplicationCardProps) {
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const score = Math.round(application.startup.OpportunityScore[0]?.total || 0);
  const funding = application.startup.FundingRound[0];
  const hiring = application.startup.HiringSignal[0];

  const handleStageChange = async (newStage: ApplicationStage) => {
    setIsPending(true);
    await updateApplicationStage(application.id, newStage);
    setIsPending(false);
    router.refresh();
  };

  const handleRemove = async () => {
    setIsPending(true);
    await removeApplication(application.id);
    setIsPending(false);
    router.refresh();
  };

  const timeSinceUpdate = getRelativeTime(application.updated_at);

  return (
    <div
      style={{
        backgroundColor: "#1C2024",
        border: "1px solid #42474C",
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        opacity: isPending ? 0.5 : 1,
        transition: "opacity 0.2s ease, border-color 0.15s ease",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "rgba(94,122,140,0.4)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.borderColor = "#42474C";
      }}
    >
      {/* Header row: Company name + Score */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "8px" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Link
            href={`/startup/${application.startup.id}`}
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "14px",
              fontWeight: 600,
              color: "#E0E2E8",
              lineHeight: "20px",
              textDecoration: "none",
              display: "block",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {application.startup.name}
          </Link>
          {application.startup.industry && (
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                color: "#5E7A8C",
                lineHeight: "14px",
                marginTop: "2px",
              }}
            >
              {application.startup.industry}
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "13px",
              fontWeight: 500,
              color: score >= 90 ? "#E6B34D" : "#ADCADE",
            }}
          >
            {score}
          </span>
          <SignalMeter score={score} segments={5} />
        </div>
      </div>

      {/* Metadata chips */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
        {funding && (
          <StatusChip
            label={funding.amount_raw || (funding.amount_usd ? `$${Number(funding.amount_usd).toLocaleString()}` : "FUNDED")}
            variant="live"
          />
        )}
        {hiring && (
          <StatusChip
            label={hiring.status === "actively_hiring" ? "HIRING" : "WATCH"}
            variant={hiring.status === "actively_hiring" ? "live" : "neutral"}
          />
        )}
      </div>

      {/* Notes */}
      <ApplicationNotes
        applicationId={application.id}
        initialNotes={application.notes || ""}
      />

      {/* Footer: Stage selector + Actions */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginTop: "4px" }}>
        {/* Stage dropdown */}
        <select
          value={application.stage}
          onChange={(e) => handleStageChange(e.target.value as ApplicationStage)}
          disabled={isPending}
          style={{
            padding: "4px 8px",
            backgroundColor: "#0D0F12",
            border: "1px solid #42474C",
            borderRadius: 0,
            color: "#ADCADE",
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.04em",
            cursor: "pointer",
            outline: "none",
          }}
        >
          {STAGES.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {/* Updated timestamp */}
          <span
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "10px",
              color: "#8E9196",
              letterSpacing: "0.04em",
            }}
          >
            {timeSinceUpdate}
          </span>

          {/* Remove button */}
          <button
            onClick={handleRemove}
            disabled={isPending}
            style={{
              padding: "2px 6px",
              backgroundColor: "transparent",
              border: "1px solid #42474C",
              borderRadius: 0,
              color: "#8E9196",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "10px",
              cursor: "pointer",
              transition: "color 0.15s ease, border-color 0.15s ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = "#FFB4AB";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "#FFB4AB";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.color = "#8E9196";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "#42474C";
            }}
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}

function getRelativeTime(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return "JUST NOW";
  if (diffMins < 60) return `${diffMins}M AGO`;
  if (diffHours < 24) return `${diffHours}H AGO`;
  if (diffDays < 7) return `${diffDays}D AGO`;
  return date.toLocaleDateString();
}
