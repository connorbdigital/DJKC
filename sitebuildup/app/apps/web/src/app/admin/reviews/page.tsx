// @ts-nocheck
"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * Reviews admin — approve/reject client reviews.
 * Approved reviews can be displayed on the site.
 */
export default function AdminReviewsPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("pending");

  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-reviews", filter],
    queryFn: async () => {
      const res = await fetch(`/api/reviews?status=${filter}&limit=100`);
      if (!res.ok) throw new Error("Failed to load reviews");
      return res.json();
    },
  });

  const updateReview = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await fetch("/api/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Failed to update review");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-reviews"] }),
  });

  const reviews = data?.reviews || [];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050510",
        fontFamily: "var(--font-body,'Plus Jakarta Sans',sans-serif)",
        padding: "24px",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "28px",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h1
              style={{
                fontFamily: "var(--font-heading,'Syne',sans-serif)",
                fontSize: "28px",
                fontWeight: 800,
                color: "#fff",
                margin: 0,
              }}
            >
              ⭐ Review Moderation
            </h1>
            <p
              style={{
                color: "rgba(255,255,255,0.5)",
                fontSize: "14px",
                margin: "4px 0 0",
              }}
            >
              Approve reviews to display them on your site
            </p>
          </div>
          <a
            href="/admin"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "10px",
              padding: "10px 16px",
              fontSize: "13px",
              color: "rgba(255,255,255,0.7)",
              textDecoration: "none",
            }}
          >
            ← Admin
          </a>
        </div>

        {/* Filter tabs */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "24px" }}>
          {["pending", "approved", "rejected"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              style={{
                background:
                  filter === s
                    ? "rgba(147,51,234,0.2)"
                    : "rgba(255,255,255,0.05)",
                border: `1px solid ${filter === s ? "rgba(147,51,234,0.4)" : "rgba(255,255,255,0.1)"}`,
                borderRadius: "100px",
                padding: "7px 18px",
                fontSize: "13px",
                color: filter === s ? "#c084fc" : "rgba(255,255,255,0.6)",
                cursor: "pointer",
                textTransform: "capitalize",
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Reviews list */}
        {isLoading ? (
          <p
            style={{
              color: "rgba(255,255,255,0.5)",
              textAlign: "center",
              padding: "40px",
            }}
          >
            Loading...
          </p>
        ) : error ? (
          <div
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: "12px",
              padding: "16px",
              color: "#f87171",
              fontSize: "14px",
            }}
          >
            {error.message}
          </div>
        ) : reviews.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div style={{ fontSize: "48px", marginBottom: "12px" }}>📭</div>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "15px" }}>
              No {filter} reviews
            </p>
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            {reviews.map((r) => (
              <div
                key={r.id}
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "16px",
                  padding: "20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    marginBottom: "10px",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <span style={{ color: "#f59e0b", fontSize: "14px" }}>
                        {"★".repeat(r.rating)}
                        {"☆".repeat(5 - r.rating)}
                      </span>
                      <span
                        style={{
                          color: "#fff",
                          fontSize: "14px",
                          fontWeight: 700,
                        }}
                      >
                        {r.client_name}
                      </span>
                      {r.client_company && (
                        <span
                          style={{
                            color: "rgba(255,255,255,0.4)",
                            fontSize: "12px",
                          }}
                        >
                          · {r.client_company}
                        </span>
                      )}
                    </div>
                    {r.service_type && (
                      <p
                        style={{
                          color: "rgba(255,255,255,0.4)",
                          fontSize: "12px",
                          margin: "4px 0 0",
                        }}
                      >
                        {r.service_type}
                      </p>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {r.status !== "approved" && (
                      <button
                        onClick={() =>
                          updateReview.mutate({ id: r.id, status: "approved" })
                        }
                        style={{
                          background: "rgba(34,197,94,0.12)",
                          border: "1px solid rgba(34,197,94,0.3)",
                          borderRadius: "8px",
                          padding: "7px 14px",
                          fontSize: "12px",
                          color: "#4ade80",
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        ✓ Approve
                      </button>
                    )}
                    {r.status !== "rejected" && (
                      <button
                        onClick={() =>
                          updateReview.mutate({ id: r.id, status: "rejected" })
                        }
                        style={{
                          background: "rgba(239,68,68,0.1)",
                          border: "1px solid rgba(239,68,68,0.3)",
                          borderRadius: "8px",
                          padding: "7px 14px",
                          fontSize: "12px",
                          color: "#f87171",
                          cursor: "pointer",
                        }}
                      >
                        ✕ Reject
                      </button>
                    )}
                  </div>
                </div>
                <p
                  style={{
                    color: "rgba(255,255,255,0.7)",
                    fontSize: "14px",
                    lineHeight: 1.6,
                    margin: 0,
                    fontStyle: "italic",
                  }}
                >
                  "{r.review_text}"
                </p>
                <p
                  style={{
                    color: "rgba(255,255,255,0.3)",
                    fontSize: "11px",
                    margin: "10px 0 0",
                  }}
                >
                  {new Date(r.created_at).toLocaleDateString("en-GB", {
                    dateStyle: "medium",
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
