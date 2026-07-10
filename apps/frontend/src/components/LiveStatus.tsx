"use client";

import { useEffect, useState } from "react";

export function LiveStatus() {
  const [status, setStatus] = useState({ pending: 0, processing: 0, completed: 0, failed: 0 });

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("http://localhost:3001/api/queue/status");
        if (res.ok) {
          const data = await res.json();
          setStatus(data);
        }
      } catch (e) {
        console.error("Failed to fetch queue status", e);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 3000); // poll every 3 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      display: "flex", gap: "16px", padding: "12px", border: "1px solid #42474C", backgroundColor: "#1A1D23", marginBottom: "16px", fontFamily: "'JetBrains Mono', monospace", fontSize: "11px", color: "#8E9196"
    }}>
      <div style={{ color: "#ADCADE" }}>PENDING: {status.pending}</div>
      <div style={{ color: "#5E7A8C" }}>PROCESSING: {status.processing}</div>
      <div style={{ color: "#E0E2E8" }}>COMPLETED: {status.completed}</div>
      <div style={{ color: "#FFB4AB" }}>FAILED: {status.failed}</div>
    </div>
  );
}
