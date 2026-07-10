import { prisma } from "db";
import Link from "next/link";

export const revalidate = 60; // Revalidate every minute

export default async function TrendsPage() {
  let reports: any[] = [];
  try {
    reports = await prisma.dailyReport.findMany({
      orderBy: { date: "desc" },
      take: 30
    });
  } catch (err) {
    console.error("Failed to fetch reports:", err);
  }

  return (
    <div style={{ padding: "32px", fontFamily: "'Inter', sans-serif", color: "#E0E2E8", backgroundColor: "#101417", minHeight: "100vh" }}>
      <header style={{ marginBottom: "32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: 600, letterSpacing: "-0.02em", margin: 0 }}>Ecosystem Trends</h1>
          <p style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#8E9196", margin: "4px 0 0 0" }}>AGENT J — MACRO INTELLIGENCE</p>
        </div>
        <Link href="/" style={{ color: "#ADCADE", textDecoration: "none", fontSize: "14px" }}>← Back to Dashboard</Link>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "16px" }}>
        {reports.length === 0 ? (
          <div style={{ padding: "32px", border: "1px solid #42474C", backgroundColor: "#1A1D23", textAlign: "center", color: "#8E9196" }}>
            No trend reports generated yet.
          </div>
        ) : (
          reports.map((report) => (
            <div key={report.id} style={{ padding: "16px", border: "1px solid #42474C", backgroundColor: "#1A1D23" }}>
              <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "12px", color: "#5E7A8C", marginBottom: "8px" }}>
                {report.date.toLocaleDateString()}
              </div>
              <pre style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#E0E2E8", overflow: "auto", margin: 0 }}>
                {JSON.stringify(report.summary_json, null, 2)}
              </pre>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
