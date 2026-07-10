import { prisma } from "db";
import Link from "next/link";
import { ApplicationCard } from "../../components/ApplicationCard";

export const revalidate = 0;

const STAGE_CONFIG = [
  { value: "INTERESTED", label: "INTERESTED", color: "#5E7A8C", description: "Startups on your radar" },
  { value: "APPLIED", label: "APPLIED", color: "#ADCADE", description: "Application submitted" },
  { value: "INTERVIEW", label: "INTERVIEW", color: "#F3BE57", description: "In interview process" },
  { value: "OFFER", label: "OFFER", color: "#E6B34D", description: "Received an offer" },
  { value: "REJECTED", label: "REJECTED", color: "#FFB4AB", description: "Didn't work out" },
] as const;

export default async function ApplicationsPage() {
  let applications: any[] = [];
  try {
    applications = await prisma.applicationCRM.findMany({
      include: {
        startup: {
          include: {
            OpportunityScore: true,
            FundingRound: true,
            HiringSignal: true,
          },
        },
      },
      orderBy: { updated_at: "desc" },
    });
  } catch (e: any) {
    console.warn("[StartupScout] DB unavailable — rendering empty state.", { code: e.code });
  }

  // Group applications by stage
  const grouped: Record<string, any[]> = {};
  for (const stage of STAGE_CONFIG) {
    grouped[stage.value] = applications.filter((a) => a.stage === stage.value);
  }

  const totalTracked = applications.length;
  const activeCount = applications.filter((a) => a.stage !== "REJECTED").length;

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

          {/* Navigation */}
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
            NAVIGATION
          </div>
          <nav style={{ padding: "0 8px" }}>
            {[
              { label: "SIGNAL DASHBOARD", href: "/" },
              { label: "APPLICATIONS", href: "/applications", active: true },
              { label: "TRENDS", href: "/trends" },
            ].map(({ label, href, active }) => (
              <Link
                key={href}
                href={href}
                style={{
                  display: "block",
                  padding: "8px 8px",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  fontWeight: active ? 500 : 400,
                  color: active ? "#ADCADE" : "#8E9196",
                  textDecoration: "none",
                  borderLeft: active
                    ? "2px solid #5E7A8C"
                    : "2px solid transparent",
                  backgroundColor: active
                    ? "rgba(94, 122, 140, 0.08)"
                    : "transparent",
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

          {/* Stats */}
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
                  backgroundColor: activeCount > 0 ? "#E6B34D" : "#5E7A8C",
                  display: "inline-block",
                }}
              />
              {totalTracked} TRACKED
            </div>
            <div style={{ color: "#8E9196", opacity: 0.5 }}>
              {activeCount} ACTIVE
            </div>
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
                Application Tracker
              </h1>
              <p
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  color: "#8E9196",
                  letterSpacing: "0.06em",
                }}
              >
                {totalTracked} APPLICATION{totalTracked !== 1 ? "S" : ""} IN PIPELINE
              </p>
            </div>
          </header>

          {/* Empty state */}
          {totalTracked === 0 ? (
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
                NO APPLICATIONS TRACKED
              </div>
              <div
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "14px",
                  color: "#C2C7CC",
                  textAlign: "center",
                  maxWidth: "400px",
                  lineHeight: "20px",
                }}
              >
                Start tracking startups from the{" "}
                <Link
                  href="/"
                  style={{
                    color: "#ADCADE",
                    textDecoration: "underline",
                  }}
                >
                  Signal Dashboard
                </Link>
                . Click &quot;Track Application&quot; on any startup&apos;s detail page to add it to your pipeline.
              </div>
            </div>
          ) : (
            /* Kanban Board */
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${STAGE_CONFIG.length}, minmax(220px, 1fr))`,
                gap: "8px",
                overflowX: "auto",
                paddingBottom: "16px",
              }}
            >
              {STAGE_CONFIG.map((stage) => {
                const stageApps = grouped[stage.value] || [];
                return (
                  <div
                    key={stage.value}
                    style={{
                      backgroundColor: "#1A1D23",
                      border: "1px solid #42474C",
                      display: "flex",
                      flexDirection: "column",
                      minHeight: "300px",
                    }}
                  >
                    {/* Column header */}
                    <div
                      style={{
                        padding: "12px",
                        borderBottom: `2px solid ${stage.color}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: "11px",
                            fontWeight: 500,
                            color: stage.color,
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            lineHeight: "14px",
                          }}
                        >
                          {stage.label}
                        </div>
                        <div
                          style={{
                            fontFamily: "'Inter', sans-serif",
                            fontSize: "10px",
                            color: "#8E9196",
                            lineHeight: "14px",
                            marginTop: "2px",
                          }}
                        >
                          {stage.description}
                        </div>
                      </div>
                      <div
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: "16px",
                          fontWeight: 500,
                          color: stageApps.length > 0 ? stage.color : "#42474C",
                          lineHeight: "20px",
                        }}
                      >
                        {stageApps.length}
                      </div>
                    </div>

                    {/* Cards */}
                    <div
                      style={{
                        flex: 1,
                        padding: "8px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        overflowY: "auto",
                      }}
                    >
                      {stageApps.length === 0 ? (
                        <div
                          style={{
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            padding: "24px 8px",
                            fontFamily: "'JetBrains Mono', monospace",
                            fontSize: "10px",
                            color: "#42474C",
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            textAlign: "center",
                          }}
                        >
                          EMPTY
                        </div>
                      ) : (
                        stageApps.map((app: any) => (
                          <ApplicationCard
                            key={app.id}
                            application={{
                              ...app,
                              updated_at: app.updated_at.toISOString(),
                            }}
                          />
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
