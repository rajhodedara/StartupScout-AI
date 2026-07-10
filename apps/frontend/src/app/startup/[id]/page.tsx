import { prisma } from "db";
import Link from "next/link";
import { SignalMeter } from "../../../components/SignalMeter";
import { StatusChip } from "../../../components/StatusChip";
import { TrackButton } from "../../../components/TrackButton";
import { buildAllRoleSearchUrls, buildLinkedInPeopleSearch } from "../../../lib/founderSearch";

export default async function StartupDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  let startup = null;
  try {
    startup = await prisma.startup.findUnique({
      where: { id: resolvedParams.id },
      include: {
        FundingRound: true,
        HiringSignal: true,
        OpportunityScore: true,
        Contact: { include: { OutreachDraft: true } },
        EventLog: { orderBy: { created_at: "desc" }, take: 10 },
        ApplicationCRM: { take: 1 },
      },
    });
  } catch (e: any) {
    console.warn(`[StartupScout] DB unavailable — rendering 404 state for ${resolvedParams.id}.`, { code: e.code });
  }

  if (!startup) {
    return (
      <div
        style={{
          padding: "16px",
          backgroundColor: "#101417",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          alignItems: "flex-start",
        }}
      >
        <BackLink />
        <div
          style={{
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: "16px",
            color: "#FFB4AB",
          }}
        >
          ERR_404: SIGNAL NOT FOUND
        </div>
      </div>
    );
  }

  const score = Math.round(startup.OpportunityScore[0]?.total || 0);
  const funding = startup.FundingRound[0];
  const hiring = startup.HiringSignal[0];
  const contacts = startup.Contact;
  const currentApplication = startup.ApplicationCRM?.[0] || null;

  return (
    <div
      style={{
        backgroundColor: "#101417",
        minHeight: "100vh",
        padding: "16px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <BackLink />
        <TrackButton
          startupId={resolvedParams.id}
          currentApplication={currentApplication ? { id: currentApplication.id, stage: currentApplication.stage } : null}
        />
      </div>

      {/* ── Module 1: Identity Block ─────────────────────── */}
      <section
        style={{
          backgroundColor: "#1A1D23",
          border: "1px solid #42474C",
          marginTop: "16px",
          marginBottom: "8px",
          padding: "16px",
        }}
      >
        {/* Header row */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
            marginBottom: "16px",
          }}
        >
          {/* Company identity */}
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                color: "#8E9196",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                lineHeight: "14px",
                marginBottom: "4px",
              }}
            >
              INTELLIGENCE REPORT
            </div>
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
              {startup.name}
            </h1>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "13px",
                fontWeight: 500,
                color: "#5E7A8C",
                lineHeight: "18px",
              }}
            >
              {startup.industry || "TECHNOLOGY"}
            </div>
          </div>

          {/* Score block */}
          <div
            style={{
              backgroundColor: "#1C2024",
              border: "1px solid #42474C",
              padding: "16px 20px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "8px",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                color: "#8E9196",
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                lineHeight: "14px",
              }}
            >
              OPP SCORE
            </div>
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "32px",
                fontWeight: 500,
                lineHeight: "40px",
                letterSpacing: "0.02em",
                color: score >= 90 ? "#E6B34D" : "#ADCADE",
              }}
            >
              {score}
            </div>
            <SignalMeter score={score} segments={10} />
            <StatusChip
              label={score >= 90 ? "HIGH SIGNAL" : score >= 50 ? "MEDIUM" : "LOW"}
              variant={score >= 90 ? "high" : score >= 50 ? "live" : "neutral"}
            />
          </div>
        </div>

        {/* Description */}
        {startup.description && (
          <p
            style={{
              fontFamily: "'Inter', sans-serif",
              fontSize: "14px",
              fontWeight: 400,
              lineHeight: "20px",
              color: "#C2C7CC",
              marginBottom: "16px",
            }}
          >
            {startup.description}
          </p>
        )}

        {/* Problem */}
        {startup.problem && (
          <div style={{ marginBottom: "16px" }}>
            <SectionLabel>PROBLEM SOLVED</SectionLabel>
            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "14px",
                lineHeight: "20px",
                color: "#E0E2E8",
                marginTop: "8px",
              }}
            >
              {startup.problem}
            </p>
          </div>
        )}

        {/* Metadata chips row */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "12px" }}>
          {funding && (
            <>
              <StatusChip
                label={funding.stage || "SEED"}
                variant="live"
              />
              <StatusChip
                label={
                  funding.amount_raw ||
                  (funding.amount_usd
                    ? `$${Number(funding.amount_usd).toLocaleString()}`
                    : "UNDISCLOSED")
                }
                variant="live"
              />
            </>
          )}
          {hiring && (
            <StatusChip
              label={`HIRING: ${hiring.status?.toUpperCase().replace("_", " ") || "ACTIVE"}`}
              variant={hiring.status === "actively_hiring" ? "live" : "neutral"}
            />
          )}
          {startup.hq && (
            <StatusChip label={`HQ: ${startup.hq}`} variant="neutral" />
          )}
          {startup.website && (
            <a
              href={startup.website}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "2px 8px",
                border: "1px solid #42474C",
                backgroundColor: "transparent",
                color: "#ADCADE",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                textDecoration: "none",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                transition: "border-color 0.15s ease",
              }}
            >
              WEBSITE ↗
            </a>
          )}
          {startup.founder_search_url && (
            <a
              href={startup.founder_search_url}
              target="_blank"
              rel="noreferrer"
              title="Google X-ray search for this company's founder/CTO on LinkedIn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "2px 8px",
                border: "1px solid #5E7A8C",
                backgroundColor: "transparent",
                color: "#ADCADE",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                textDecoration: "none",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                transition: "border-color 0.15s ease",
              }}
            >
              SEARCH FOUNDER ↗
            </a>
          )}
          {startup.company_linkedin_url && (
            <a
              href={startup.company_linkedin_url}
              target="_blank"
              rel="noreferrer"
              title="Best-guess LinkedIn company page — may 404, not verified"
              style={{
                display: "inline-flex",
                alignItems: "center",
                padding: "2px 8px",
                border: "1px solid #42474C",
                backgroundColor: "transparent",
                color: "#8E9196",
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: "11px",
                textDecoration: "none",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                transition: "border-color 0.15s ease",
              }}
            >
              CO. LINKEDIN (GUESS) ↗
            </a>
          )}
        </div>
      </section>

      {/* ── Two-column layout: Tech Stack + Hiring Intel ─── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "8px",
          marginBottom: "8px",
        }}
      >
        {/* Tech Stack module */}
        {startup.tech_stack.length > 0 && (
          <Module label="TECH STACK">
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", paddingTop: "8px" }}>
              {startup.tech_stack.map((tech: string) => (
                <StatusChip key={tech} label={tech} variant="neutral" />
              ))}
            </div>
          </Module>
        )}

        {/* Hiring signal module */}
        {hiring && (
          <Module label="HIRING INTELLIGENCE">
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "8px" }}>
              <DataRow label="STATUS" value={hiring.status?.replace("_", " ").toUpperCase() || "—"} />
              {hiring.probability != null && (
                <DataRow
                  label="INTENT SCORE"
                  value={String(Math.round(hiring.probability * 100))}
                  highlight={hiring.probability >= 0.75}
                />
              )}
              {hiring.signals_json && (
                <div>
                  <div
                    style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "11px",
                      color: "#8E9196",
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      marginBottom: "4px",
                    }}
                  >
                    SIGNALS
                  </div>
                  <p
                    style={{
                      fontFamily: "'Inter', sans-serif",
                      fontSize: "12px",
                      color: "#C2C7CC",
                      lineHeight: "16px",
                    }}
                  >
                    {Array.isArray(hiring.signals_json)
                      ? (hiring.signals_json as string[]).join(" · ")
                      : String(hiring.signals_json)}
                  </p>
                </div>
              )}
            </div>
          </Module>
        )}
      </div>

      {/* ── People Search ──────────────────────────────────── */}
      <Module label="FIND PEOPLE ON LINKEDIN">
        <div
          style={{
            paddingTop: "12px",
            display: "flex",
            flexDirection: "column",
            gap: "6px",
          }}
        >
          <div
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "11px",
              color: "#8E9196",
              marginBottom: "8px",
              lineHeight: "16px",
            }}
          >
            Google X-ray searches — click to open results in a new tab and find the right person yourself.
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {buildAllRoleSearchUrls(startup.name).map((item) => (
              <a
                key={item.label}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "5px 10px",
                  border: "1px solid #5E7A8C",
                  backgroundColor: "transparent",
                  color: "#ADCADE",
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  textDecoration: "none",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  transition: "border-color 0.15s ease, color 0.15s ease",
                }}
              >
                {item.label} ↗
              </a>
            ))}
          </div>
          {/* Per-contact LinkedIn People Search if contacts were extracted */}
          {contacts.length > 0 && (
            <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
              <div
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: "11px",
                  color: "#8E9196",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  marginBottom: "4px",
                }}
              >
                EXTRACTED CONTACTS — SEARCH DIRECTLY:
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {contacts.map((contact: any) => (
                  <a
                    key={contact.id}
                    href={buildLinkedInPeopleSearch(contact.name, startup.name)}
                    target="_blank"
                    rel="noreferrer"
                    title={contact.role || ""}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "5px 10px",
                      border: "1px solid #42474C",
                      backgroundColor: "transparent",
                      color: "#E0E2E8",
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: "11px",
                      textDecoration: "none",
                      letterSpacing: "0.04em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span style={{ color: "#ADCADE" }}>↗</span>
                    {contact.name}
                    {contact.role && (
                      <span style={{ color: "#5E7A8C", fontSize: "10px" }}>
                        · {contact.role}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </Module>

      {/* ── Extracted Contacts + Outreach ───────────────────── */}
      {contacts.length > 0 && (
        <Module label="EXTRACTED CONTACTS & OUTREACH DRAFTS">
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", paddingTop: "12px" }}>
            {contacts.map((contact: any) => {
              const draft = contact.OutreachDraft[0];
              return (
                <div
                  key={contact.id}
                  style={{
                    backgroundColor: "#1C2024",
                    border: "1px solid #42474C",
                    padding: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: "12px",
                      marginBottom: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "'Inter', sans-serif",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "#E0E2E8",
                        lineHeight: "20px",
                      }}
                    >
                      {contact.name}
                    </span>
                    <StatusChip label={contact.role || "CONTACT"} variant="live" />
                    {contact.public_email && (
                      <span
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: "11px",
                          color: "#5E7A8C",
                          letterSpacing: "0.04em",
                        }}
                      >
                        {contact.public_email}
                      </span>
                    )}
                    <a
                      href={buildLinkedInPeopleSearch(contact.name, startup.name)}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: "11px",
                        color: "#ADCADE",
                        letterSpacing: "0.04em",
                        textDecoration: "underline",
                        marginLeft: "8px",
                      }}
                    >
                      Search LinkedIn ↗
                    </a>
                  </div>

                  {draft && (
                    <div>
                      <div
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: "11px",
                          color: "#5E7A8C",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                          lineHeight: "14px",
                          marginBottom: "8px",
                          borderLeft: "2px solid #5E7A8C",
                          paddingLeft: "8px",
                        }}
                      >
                        SUGGESTED OUTREACH
                      </div>
                      <pre
                        style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: "12px",
                          color: "#C2C7CC",
                          lineHeight: "18px",
                          whiteSpace: "pre-wrap",
                          wordBreak: "break-word",
                          backgroundColor: "#101417",
                          border: "1px solid #42474C",
                          padding: "12px",
                          borderRadius: 0,
                        }}
                      >
                        {draft.body}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Module>
      )}

      {/* ── Agent Execution Logs ──────────────────────────────── */}
      {startup.EventLog && startup.EventLog.length > 0 && (
        <Module label="AGENT EXECUTION LOGS">
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px" }}>
            {startup.EventLog.map((log: any) => (
              <div key={log.id} style={{ display: "flex", gap: "12px", borderBottom: "1px solid #42474C", paddingBottom: "8px" }}>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#5E7A8C" }}>
                  {log.created_at.toLocaleTimeString()}
                </span>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#ADCADE", width: "120px", flexShrink: 0 }}>
                  [{log.event_type}]
                </span>
                <span style={{ fontFamily: "'Inter', sans-serif", fontSize: "12px", color: "#C2C7CC" }}>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </Module>
      )}
    </div>
  );
}

/* ── Shared sub-components (detail page only) ───────────── */

function BackLink() {
  return (
    <Link
      href="/"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "11px",
        color: "#5E7A8C",
        textDecoration: "none",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
      }}
    >
      ← SIGNAL DASHBOARD
    </Link>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "11px",
        color: "#8E9196",
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        lineHeight: "14px",
      }}
    >
      {children}
      <span
        style={{
          flex: 1,
          height: "1px",
          backgroundColor: "#42474C",
        }}
      />
    </div>
  );
}

function Module({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        backgroundColor: "#1A1D23",
        border: "1px solid #42474C",
        padding: "16px",
        marginBottom: "8px",
      }}
    >
      <SectionLabel>{label}</SectionLabel>
      {children}
    </section>
  );
}

function DataRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        gap: "8px",
        borderBottom: "1px solid #42474C",
        paddingBottom: "6px",
      }}
    >
      <span
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "11px",
          color: "#8E9196",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "13px",
          fontWeight: 500,
          color: highlight ? "#E6B34D" : "#ADCADE",
        }}
      >
        {value}
      </span>
    </div>
  );
}
