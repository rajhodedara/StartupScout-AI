"use client";

import Link from "next/link";
import { SignalMeter } from "./SignalMeter";
import { StatusChip } from "./StatusChip";

export function SignalTable({ startups }: { startups: any[] }) {
  return (
    <div
      style={{
        backgroundColor: "#1A1D23",
        border: "1px solid #42474C",
        overflowX: "auto",
      }}
    >
      {/* Table header */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "minmax(160px,1fr) 100px 140px 140px 80px 120px",
          gap: 0,
          borderBottom: "1px solid #5E7A8C",
          backgroundColor: "#1A1D23",
        }}
      >
        {[
          "COMPANY",
          "SCORE",
          "INDUSTRY",
          "FUNDING",
          "HIRING",
          "ACTIONS",
        ].map((col) => (
          <div
            key={col}
            style={{
              padding: "8px 12px",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px",
              fontWeight: 400,
              color: "#8E9196",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              lineHeight: "14px",
              borderRight: "1px solid #42474C",
            }}
          >
            {col}
          </div>
        ))}
      </div>

      {/* Rows */}
      {startups.map((startup, idx) => {
        const score = Math.round(startup.OpportunityScore[0]?.total || 0);
        const funding = startup.FundingRound[0];
        const hiring = startup.HiringSignal[0];

        const hiringVariant =
          hiring?.status === "actively_hiring"
            ? "live"
            : hiring?.status
            ? "neutral"
            : "neutral";

        return (
          <div
            key={startup.id}
            style={{
              display: "grid",
              gridTemplateColumns:
                "minmax(160px,1fr) 100px 140px 140px 80px 120px",
              borderBottom:
                idx < startups.length - 1
                  ? "1px solid #42474C"
                  : "none",
              backgroundColor:
                idx % 2 === 0 ? "#1A1D23" : "#1C2024",
              transition: "background-color 0.1s ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor =
                "rgba(94, 122, 140, 0.08)";
              (e.currentTarget as HTMLElement).style.borderLeft =
                "2px solid rgba(94,122,140,0.2)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor =
                idx % 2 === 0 ? "#1A1D23" : "#1C2024";
              (e.currentTarget as HTMLElement).style.borderLeft = "";
            }}
          >
            {/* Company */}
            <div
              style={{
                padding: "12px",
                borderRight: "1px solid #42474C",
              }}
            >
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#E0E2E8",
                  lineHeight: "20px",
                  marginBottom: "2px",
                }}
              >
                {startup.name}
              </div>
              {startup.description && (
                <div
                  style={{
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "12px",
                    color: "#8E9196",
                    lineHeight: "16px",
                    overflow: "hidden",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                  }}
                >
                  {startup.description}
                </div>
              )}
            </div>

            {/* Score */}
            <div
              style={{
                padding: "12px",
                borderRight: "1px solid #42474C",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "16px",
                  fontWeight: 500,
                  lineHeight: "20px",
                  letterSpacing: "0.02em",
                  color: score >= 90 ? "#E6B34D" : "#ADCADE",
                }}
              >
                {score}
              </div>
              <SignalMeter score={score} segments={10} />
            </div>

            {/* Industry */}
            <div
              style={{
                padding: "12px",
                borderRight: "1px solid #42474C",
                display: "flex",
                alignItems: "center",
              }}
            >
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#C2C7CC",
                  lineHeight: "18px",
                }}
              >
                {startup.industry || "—"}
              </span>
            </div>

            {/* Funding */}
            <div
              style={{
                padding: "12px",
                borderRight: "1px solid #42474C",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
                justifyContent: "center",
              }}
            >
              {funding ? (
                <>
                  <span
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "13px",
                      fontWeight: 500,
                      color: "#E0E2E8",
                    }}
                  >
                    {funding.amount_raw ||
                      (funding.amount_usd
                        ? `$${Number(funding.amount_usd).toLocaleString()}`
                        : "—")}
                  </span>
                  <StatusChip label={funding.stage || "SEED"} variant="live" />
                </>
              ) : (
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "13px",
                    color: "#8E9196",
                  }}
                >
                  —
                </span>
              )}
            </div>

            {/* Hiring */}
            <div
              style={{
                padding: "12px",
                borderRight: "1px solid #42474C",
                display: "flex",
                alignItems: "center",
              }}
            >
              {hiring ? (
                <StatusChip
                  label={hiring.status === "actively_hiring" ? "LIVE" : "WATCH"}
                  variant={hiringVariant}
                />
              ) : (
                <StatusChip label="—" variant="neutral" />
              )}
            </div>

            {/* Actions */}
            <div
              style={{
                padding: "12px",
                display: "flex",
                alignItems: "center",
              }}
            >
              <Link
                href={`/startup/${startup.id}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "6px 12px",
                  backgroundColor: "#1A1D23",
                  borderTop: "1px solid #5E7A8C",
                  borderRight: "1px solid #42474C",
                  borderBottom: "1px solid #42474C",
                  borderLeft: "1px solid #42474C",
                  borderRadius: 0,
                  color: "#5E7A8C",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  fontWeight: 500,
                  textDecoration: "none",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                INTEL ›
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
