// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  Mail,
  Search,
  Download,
  Check,
  X,
  Clock,
  TrendingUp,
  Users,
  RefreshCw,
  Send,
  ChevronLeft,
  ChevronRight,
  MailOpen,
  Building,
  Phone,
  Tag,
  Eye,
} from "lucide-react";
import useUser from "@/utils/useUser";

const STATUS_COLORS = {
  pending: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  contacted: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  qualified: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  proposal_sent: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  converted: "bg-green-500/20 text-green-300 border-green-500/30",
  rejected: "bg-red-500/20 text-red-300 border-red-500/30",
  declined: "bg-red-500/20 text-red-300 border-red-500/30",
};

const TYPE_LABELS = {
  newsletter: "📧 Newsletter",
  digital_agency: "🏢 General Enquiry",
  free_assessment: "🎯 Free Assessment",
  "free-audit": "🔍 Free Audit",
  consultation: "📅 Consultation",
};

export default function AdminLeadsPage() {
  const { data: user, loading: userLoading } = useUser();
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    contacted: 0,
    active_pipeline: 0,
    converted: 0,
    newsletter: 0,
  });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedLead, setSelectedLead] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ totalPages: 1, total: 0 });
  const pageSize = 20;

  useEffect(() => {
    if (user) fetchLeads();
  }, [user, page, statusFilter, search]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      // Fetch with filters
      const params = new URLSearchParams({
        page,
        limit: pageSize,
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(search && { search }),
      });
      const res = await fetch(`/api/waitlist/entries?${params}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      const entries = data.entries || data.data?.entries || data.data || [];
      setErrorMessage("");
      setLeads(entries);
      setPagination(
        data.pagination || data.data?.pagination || { totalPages: 1, total: entries.length },
      );

      const totals = data.stats || data.data?.stats;
      if (totals) setStats((previous) => ({ ...previous, ...totals }));
    } catch (err) {
      setErrorMessage("Could not load leads. Check your admin access and try again.");
      console.error("Fetch leads error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Client-side type filter
  const filteredLeads =
    typeFilter === "all"
      ? leads
      : leads.filter((l) => l.waitlist_type === typeFilter);

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch("/api/waitlist/entries", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!response.ok) throw new Error("Lead status update failed");
      await fetchLeads();
    } catch (err) {
      setErrorMessage("Could not update that lead. Please refresh and try again.");
      console.error("Update status error:", err);
    }
  };

  const exportCSV = () => {
    const headers = [
      "ID",
      "Name",
      "Email",
      "Company",
      "Service",
      "Type",
      "Status",
      "Message",
      "Date",
    ];
    const rows = filteredLeads.map((l) => [
      l.id,
      l.name,
      l.email,
      l.company || "",
      l.marketing_service || "",
      l.waitlist_type || "",
      l.status,
      (l.message || "").replace(/,/g, ";"),
      new Date(l.created_at).toLocaleDateString("en-GB"),
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-white mb-4">Access Denied</h1>
          <a
            href="/account/signin"
            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <a
              href="/admin"
              className="text-white/50 hover:text-white text-sm transition-colors"
            >
              ← Admin
            </a>
            <span className="text-white/30">/</span>
            <div className="flex items-center gap-2">
              <Mail className="text-purple-400" size={20} />
              <h1 className="text-xl font-bold text-white">
                Email Captures & Leads
              </h1>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={fetchLeads}
              className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white/60 hover:text-white transition-all"
            >
              <RefreshCw size={15} />
            </button>
            <button
              onClick={exportCSV}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all"
            >
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {[
            {
              label: "Total Leads",
              value: stats.total,
              color: "from-purple-500 to-purple-600",
              icon: Users,
            },
            {
              label: "Pending",
              value: stats.pending,
              color: "from-yellow-500 to-orange-500",
              icon: Clock,
            },
            {
              label: "Contacted",
              value: stats.contacted,
              color: "from-blue-500 to-blue-600",
              icon: MailOpen,
            },
            {
              label: "Converted",
              value: stats.converted,
              color: "from-green-500 to-emerald-600",
              icon: TrendingUp,
            },
            {
              label: "Newsletter Subs",
              value: stats.newsletter,
              color: "from-pink-500 to-rose-600",
              icon: Mail,
            },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all"
            >
              <div
                className={`w-9 h-9 bg-linear-to-r ${s.color} rounded-lg flex items-center justify-center mb-3`}
              >
                <s.icon size={17} className="text-white" />
              </div>
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-white/50 text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-6 items-start">
          {/* Main Table */}
          <div className="flex-1 min-w-0">
            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-5">
              <div className="relative flex-1 min-w-[180px]">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                  size={15}
                />
                <input
                  type="text"
                  placeholder="Search name, email, company..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-9 pr-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-hidden focus:border-purple-500 text-sm"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-white/10 border border-white/20 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-hidden focus:border-purple-500"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="contacted">Contacted</option>
                <option value="qualified">Qualified</option>
                <option value="proposal_sent">Proposal sent</option>
                <option value="converted">Converted</option>
                <option value="declined">Declined</option>
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-white/10 border border-white/20 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-hidden focus:border-purple-500"
              >
                <option value="all">All Types</option>
                <option value="newsletter">Newsletter</option>
                <option value="digital_agency">General Enquiry</option>
                <option value="free_assessment">Free Assessment</option>
                <option value="free-audit">Free Audit</option>
              </select>
            </div>

            {/* Table */}
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : filteredLeads.length === 0 ? (
                <div className="text-center py-16">
                  <Mail size={36} className="text-white/20 mx-auto mb-3" />
                  <p className="text-white/40">No leads found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-white/5 border-b border-white/10">
                        {[
                          "Contact",
                          "Service",
                          "Type",
                          "Status",
                          "Date",
                          "Actions",
                        ].map((h) => (
                          <th
                            key={h}
                            className="text-left text-white/40 text-xs font-semibold px-4 py-3 uppercase tracking-wider"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredLeads.map((lead) => (
                        <tr
                          key={lead.id}
                          className={`hover:bg-white/5 transition-colors cursor-pointer ${selectedLead?.id === lead.id ? "bg-purple-500/10 border-l-2 border-purple-500" : ""}`}
                          onClick={() => setSelectedLead(lead)}
                        >
                          <td className="px-4 py-3">
                            <p className="text-white font-medium text-sm">
                              {lead.name}
                            </p>
                            <p className="text-white/50 text-xs">
                              {lead.email}
                            </p>
                            {lead.company && (
                              <p className="text-white/30 text-xs flex items-center gap-1 mt-0.5">
                                <Building size={10} />
                                {lead.company}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-white/60 text-sm max-w-[140px] truncate">
                            {lead.marketing_service || "—"}
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs bg-white/10 text-white/60 px-2 py-1 rounded-full">
                              {TYPE_LABELS[lead.waitlist_type] ||
                                lead.waitlist_type ||
                                "General"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`text-xs px-2.5 py-1 rounded-full border font-medium ${STATUS_COLORS[lead.status] || STATUS_COLORS.pending}`}
                            >
                              {lead.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-white/40 text-xs">
                            {new Date(lead.created_at).toLocaleDateString(
                              "en-GB",
                            )}
                          </td>
                          <td
                            className="px-4 py-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex gap-1.5">
                              <select
                                aria-label={`Lead stage for ${lead.name}`}
                                value={lead.status || "pending"}
                                onChange={(event) => updateStatus(lead.id, event.target.value)}
                                className="max-w-32 rounded-lg border border-white/10 bg-slate-900 px-2 py-1 text-xs text-white"
                              >
                                <option value="pending">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="qualified">Qualified</option>
                                <option value="proposal_sent">Proposal sent</option>
                                <option value="converted">Won</option>
                                <option value="declined">Lost</option>
                              </select>
                              <button
                                onClick={() =>
                                  updateStatus(lead.id, "contacted")
                                }
                                className="p-1.5 bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 rounded-lg transition-all"
                                title="Mark Contacted"
                              >
                                <MailOpen size={13} />
                              </button>
                              <button
                                onClick={() =>
                                  updateStatus(lead.id, "converted")
                                }
                                className="p-1.5 bg-green-500/20 hover:bg-green-500/40 text-green-300 rounded-lg transition-all"
                                title="Mark Converted"
                              >
                                <Check size={13} />
                              </button>
                              <a
                                href={`mailto:${lead.email}?subject=Following up from Pro Web Services&body=Hi ${lead.name},%0A%0A`}
                                className="p-1.5 bg-purple-500/20 hover:bg-purple-500/40 text-purple-300 rounded-lg transition-all"
                                title="Email"
                              >
                                <Send size={13} />
                              </a>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-white/10">
                  <p className="text-white/40 text-sm">
                    Page {page} of {pagination.totalPages}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white disabled:opacity-30 transition-all"
                    >
                      <ChevronLeft size={15} />
                    </button>
                    <button
                      onClick={() =>
                        setPage((p) => Math.min(pagination.totalPages, p + 1))
                      }
                      disabled={page === pagination.totalPages}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white disabled:opacity-30 transition-all"
                    >
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Detail Panel */}
          {selectedLead && (
            <div className="w-72 shrink-0">
              <div className="bg-white/5 border border-white/10 rounded-xl p-5 sticky top-24">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-semibold text-sm">
                    Lead Details
                  </h3>
                  <button
                    onClick={() => setSelectedLead(null)}
                    className="p-1 hover:bg-white/10 rounded-lg text-white/40 hover:text-white transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="w-12 h-12 bg-linear-to-r from-purple-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-lg font-bold mb-4">
                  {selectedLead.name?.[0]?.toUpperCase() || "?"}
                </div>

                <div className="space-y-3 mb-5 text-sm">
                  {[
                    { label: "Name", v: selectedLead.name },
                    { label: "Email", v: selectedLead.email },
                    { label: "Company", v: selectedLead.company || "—" },
                    {
                      label: "Service",
                      v: selectedLead.marketing_service || "—",
                    },
                    {
                      label: "Type",
                      v:
                        TYPE_LABELS[selectedLead.waitlist_type] ||
                        selectedLead.waitlist_type,
                    },
                    {
                      label: "Joined",
                      v: new Date(selectedLead.created_at).toLocaleString(
                        "en-GB",
                      ),
                    },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-white/40 text-xs">{item.label}</p>
                      <p className="text-white font-medium">{item.v}</p>
                    </div>
                  ))}
                  {selectedLead.message && (
                    <div>
                      <p className="text-white/40 text-xs">Message</p>
                      <p className="text-white/70 leading-relaxed text-xs">
                        {selectedLead.message}
                      </p>
                    </div>
                  )}
                </div>

                {/* Status Buttons */}
                <div className="mb-5">
                  <p className="text-white/40 text-xs mb-2">Update Status</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {["pending", "contacted", "converted", "declined"].map(
                      (s) => (
                        <button
                          key={s}
                          onClick={() => updateStatus(selectedLead.id, s)}
                          className={`text-xs px-2 py-2 rounded-lg font-medium capitalize border transition-all ${
                            selectedLead.status === s
                              ? (
                                  STATUS_COLORS[s] ||
                                    "bg-white/10 border-white/20 text-white"
                                ) + " ring-1 ring-current"
                              : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10"
                          }`}
                        >
                          {s}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                {/* Email Button */}
                <a
                  href={`mailto:${selectedLead.email}?subject=Your enquiry at Pro Web Services&body=Hi ${selectedLead.name},%0A%0AThank you for your interest in our services!%0A%0AKind regards,%0APro Web Services`}
                  className="flex items-center justify-center gap-2 w-full bg-linear-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-all"
                >
                  <Send size={14} /> Send Email
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
