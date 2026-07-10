import { prisma } from "db";
import Link from "next/link";
import { SyncButton } from "../components/SyncButton";
import { SignalMeter } from "../components/SignalMeter";
import { StatusChip } from "../components/StatusChip";
import { SignalTable } from "../components/SignalTable";
import { LiveStatus } from "../components/LiveStatus";

export const revalidate = 0;

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const resolvedParams = await searchParams;
  const days = resolvedParams.days ? parseInt(resolvedParams.days, 10) : null;
  const dateFilter = days
    ? new Date(Date.now() - days * 24 * 60 * 60 * 1000)
    : null;

  let startups: any[] = [];
  try {
    startups = await prisma.startup.findMany({
      where: dateFilter ? { created_at: { gte: dateFilter } } : undefined,
      include: {
        FundingRound: true,
        HiringSignal: true,
        OpportunityScore: true,
        Contact: { include: { OutreachDraft: true } },
      },
      orderBy: { created_at: "desc" },
    });
  } catch (e: any) {
    // Collapsed into one log to avoid 4 separate Next.js dev overlay entries
    console.warn("[StartupScout] DB unavailable — rendering empty state.", {
      code: e.code,
      meta: e.meta,
    });
    // Fall through to render empty state
  }

  startups.sort((a, b) => {
    const scoreA = a.OpportunityScore[0]?.total || 0;
    const scoreB = b.OpportunityScore[0]?.total || 0;
    return scoreB - scoreA;
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
        backgroundColor: "#101417",
      }}
    >
      {/* ── Command Rail + Main Area ─────────────────────────── */}
      <div style={{ display: "flex", flex: 1 }}>
        {/* ── Left Command Rail ─────────────────────────────── */}
        <aside
          style={{
            width: "220px",
            flexShrink: 0,
            backgroundColor: "#1A1D23",
            borderRight: "1px solid #42474C",
            padding: "16px 0",
            display: "flex",
            flexDirection: "column",
            position: "sticky",
            top: 0,
            height: "100vh",
          }}
        >
          {/* Logo / Product ID */}
          <div
            style={{
              padding: "0 16px 16px",
              borderBottom: "1px solid #42474C",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                fontWeight: 400,
                color: "#8E9196",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                lineHeight: "14px",
                marginBottom: "4px",
              }}
            >
              SYSTEM
            </div>
            <div
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "18px",
                fontWeight: 600,
                color: "#E0E2E8",
                lineHeight: "24px",
              }}
            >
              StartupScout
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                color: "#5E7A8C",
                lineHeight: "14px",
              }}
            >
              INTELLIGENCE TERMINAL
            </div>
          </div>

          {/* Nav: Time filters */}
          <div
            style={{
              padding: "0 16px",
              marginBottom: "4px",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px",
              color: "#8E9196",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            TIME FILTER
          </div>
          <nav style={{ padding: "0 8px" }}>
            {[
              { label: "ALL TIME", href: "/" },
              { label: "LAST 5 DAYS", href: "/?days=5" },
              { label: "LAST 10 DAYS", href: "/?days=10" },
            ].map(({ label, href }) => {
              const isActive =
                href === "/"
                  ? !days
                  : href === `/?days=${days}`;
              return (
                <Link
                  key={href}
                  href={href}
                  style={{
                    display: "block",
                    padding: "8px 8px",
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: "11px",
                    fontWeight: isActive ? 500 : 400,
                    color: isActive ? "#ADCADE" : "#8E9196",
                    textDecoration: "none",
                    borderLeft: isActive
                      ? "2px solid #5E7A8C"
                      : "2px solid transparent",
                    backgroundColor: isActive
                      ? "rgba(94, 122, 140, 0.08)"
                      : "transparent",
                    transition: "border-color 0.15s ease, color 0.15s ease",
                    letterSpacing: "0.06em",
                  }}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Nav: Pages */}
          <div
            style={{
              padding: "0 16px",
              marginTop: "16px",
              marginBottom: "4px",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px",
              color: "#8E9196",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            MODULES
          </div>
          <nav style={{ padding: "0 8px" }}>
            {[
              { label: "◎ APPLICATIONS", href: "/applications" },
              { label: "◈ TRENDS", href: "/trends" },
            ].map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                style={{
                  display: "block",
                  padding: "8px 8px",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  fontWeight: 400,
                  color: "#8E9196",
                  textDecoration: "none",
                  borderLeft: "2px solid transparent",
                  backgroundColor: "transparent",
                  transition: "border-color 0.15s ease, color 0.15s ease",
                  letterSpacing: "0.06em",
                }}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Status indicator */}
          <div
            style={{
              padding: "12px 16px",
              borderTop: "1px solid #42474C",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px",
              color: "#8E9196",
              letterSpacing: "0.04em",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginBottom: "4px",
              }}
            >
              <span
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  backgroundColor: "#5E7A8C",
                  display: "inline-block",
                }}
              />
              MONITORING ACTIVE
            </div>
            <div style={{ color: "#8E9196", opacity: 0.5 }}>NEXT SCAN: 12H</div>
          </div>
        </aside>

        {/* ── Main Content ─────────────────────────────────────── */}
        <main style={{ flex: 1, padding: "16px", overflow: "auto" }}>
          {/* Header */}
          <header
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              marginBottom: "16px",
              paddingBottom: "16px",
              borderBottom: "1px solid #42474C",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div>
              <h1
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "24px",
                  fontWeight: 600,
                  lineHeight: "32px",
                  letterSpacing: "-0.02em",
                  color: "#E0E2E8",
                  marginBottom: "4px",
                }}
              >
                Signal Dashboard
              </h1>
              <p
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  color: "#8E9196",
                  letterSpacing: "0.06em",
                }}
              >
                {startups.length} SIGNAL{startups.length !== 1 ? "S" : ""} ACQUIRED
              </p>
            </div>

            <SyncButton />
          </header>
          
          <LiveStatus />

          {/* Table of startup signals */}
          {startups.length === 0 ? (
            <EmptyState />
          ) : (
            <SignalTable startups={startups} />
          )}
        </main>
      </div>
    </div>
  );
}

/* ── Empty State ───────────────────────────────────────────── */
function EmptyState() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px 16px",
        gap: "16px",
        border: "1px solid #42474C",
        backgroundColor: "#1A1D23",
      }}
    >
      {/* Signal meter in empty state (all inactive) */}
      <div style={{ display: "flex", gap: "3px", alignItems: "flex-end" }}>
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            style={{
              display: "block",
              width: "5px",
              height: `${8 + Math.floor((i / 9) * 12)}px`,
              backgroundColor: "transparent",
              border: "1px solid #8E9196",
            }}
          />
        ))}
      </div>
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "13px",
          fontWeight: 500,
          color: "#8E9196",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}
      >
        NO SIGNALS ACQUIRED
      </div>
      <div
        style={{
          fontFamily: "'Inter', sans-serif",
          fontSize: "14px",
          color: "#C2C7CC",
          textAlign: "center",
          maxWidth: "340px",
          lineHeight: "20px",
        }}
      >
        No startups discovered yet. Run the pipeline to begin ingestion from
        Indian startup news feeds.
      </div>
    </div>
  );
}
