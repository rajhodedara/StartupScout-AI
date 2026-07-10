"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function FindContactButton({ startupId }: { startupId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSearch = async () => {
    setLoading(true);
    try {
      await fetch(`http://localhost:3001/api/startups/${startupId}/find-contact`, {
        method: "POST",
      });
      router.refresh();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSearch}
      disabled={loading}
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "6px 12px",
        backgroundColor: "transparent",
        border: "1px solid #5E7A8C",
        color: "#5E7A8C",
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: "11px",
        fontWeight: 500,
        textDecoration: "none",
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        cursor: loading ? "not-allowed" : "pointer",
        opacity: loading ? 0.5 : 1,
      }}
    >
      {loading ? "SEARCHING..." : "FIND CONTACT (LINKEDIN)"}
    </button>
  );
}
