// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Send,
  Download,
  Eye,
  Plus,
  Search,
  Filter,
  CheckCircle,
  Clock,
  AlertCircle,
  DollarSign,
  Calendar,
  Mail,
  Printer,
  Edit,
  Trash2,
  X,
} from "lucide-react";
import useUser from "@/utils/useUser";

export default function InvoicesPage() {
  const { data: user, loading: userLoading } = useUser();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [emailSending, setEmailSending] = useState(false);

  useEffect(() => {
    if (user) {
      fetchInvoices();
    }
  }, [user]);

  const fetchInvoices = async () => {
    try {
      const response = await fetch("/api/admin/invoices");
      if (response.ok) {
        const data = await response.json();
        setInvoices(data.invoices || []);
      }
    } catch (error) {
      console.error("Error fetching invoices:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmail = async (invoice) => {
    if (!invoice.client_email) {
      alert("No email address for this invoice");
      return;
    }

    setEmailSending(true);
    try {
      const response = await fetch("/api/admin/invoices/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId: invoice.id }),
      });

      if (response.ok) {
        alert(
          `Invoice #${invoice.invoice_number} sent to ${invoice.client_email}`,
        );
        // Update invoice status
        setInvoices((prev) =>
          prev.map((inv) =>
            inv.id === invoice.id ? { ...inv, status: "sent" } : inv,
          ),
        );
      } else {
        alert("Failed to send invoice");
      }
    } catch (error) {
      console.error("Error sending invoice:", error);
      alert("Failed to send invoice");
    } finally {
      setEmailSending(false);
    }
  };

  const handleDownloadPDF = async (invoice) => {
    try {
      const response = await fetch(`/api/admin/invoices/pdf?id=${invoice.id}`);
      if (response.ok) {
        // Open in a new tab so the user can print/save as PDF from the browser
        const blob = await response.blob();
        const url = window.URL.createObjectURL(
          new Blob([await blob.text()], { type: "text/html" }),
        );
        const printWindow = window.open(url, "_blank");
        if (!printWindow) {
          // Popup blocked — fall back to direct download link
          const a = document.createElement("a");
          a.href = url;
          a.download = `Invoice-${invoice.invoice_number}.html`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        setTimeout(() => window.URL.revokeObjectURL(url), 60000);
      }
    } catch (error) {
      console.error("Error downloading invoice:", error);
    }
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoice_number
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      invoice.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.client_email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filterStatus === "all" || invoice.status === filterStatus;

    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status) => {
    const styles = {
      draft: { bg: "bg-gray-500/20", text: "text-gray-400", icon: Clock },
      sent: { bg: "bg-blue-500/20", text: "text-blue-400", icon: Send },
      paid: {
        bg: "bg-green-500/20",
        text: "text-green-400",
        icon: CheckCircle,
      },
      overdue: { bg: "bg-red-500/20", text: "text-red-400", icon: AlertCircle },
    };

    const { bg, text, icon: Icon } = styles[status] || styles.draft;

    return (
      <span
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${bg} ${text}`}
      >
        <Icon className="w-3 h-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const totalStats = {
    total: invoices.reduce(
      (sum, inv) => sum + parseFloat(inv.total_amount || 0),
      0,
    ),
    paid: invoices
      .filter((inv) => inv.status === "paid")
      .reduce((sum, inv) => sum + parseFloat(inv.total_amount || 0), 0),
    pending: invoices
      .filter((inv) => inv.status === "sent")
      .reduce((sum, inv) => sum + parseFloat(inv.total_amount || 0), 0),
    overdue: invoices
      .filter((inv) => inv.status === "overdue")
      .reduce((sum, inv) => sum + parseFloat(inv.total_amount || 0), 0),
  };

  if (userLoading || loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white">Loading invoices...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                <FileText className="w-8 h-8" />
                Invoices
              </h1>
              <p className="text-white/60 mt-1">
                Create, send, and track invoices
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity"
            >
              <Plus className="w-5 h-5" />
              New Invoice
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Total Invoiced</p>
                <p className="text-2xl font-bold text-white mt-1">
                  £{totalStats.total.toLocaleString()}
                </p>
              </div>
              <DollarSign className="w-10 h-10 text-purple-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Paid</p>
                <p className="text-2xl font-bold text-green-400 mt-1">
                  £{totalStats.paid.toLocaleString()}
                </p>
              </div>
              <CheckCircle className="w-10 h-10 text-green-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Pending</p>
                <p className="text-2xl font-bold text-blue-400 mt-1">
                  £{totalStats.pending.toLocaleString()}
                </p>
              </div>
              <Clock className="w-10 h-10 text-blue-400" />
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/60 text-sm">Overdue</p>
                <p className="text-2xl font-bold text-red-400 mt-1">
                  £{totalStats.overdue.toLocaleString()}
                </p>
              </div>
              <AlertCircle className="w-10 h-10 text-red-400" />
            </div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search invoices..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder-white/40 focus:outline-hidden focus:border-purple-500"
            />
          </div>
          <div className="flex gap-2">
            {["all", "draft", "sent", "paid", "overdue"].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-3 rounded-xl font-medium transition-all ${
                  filterStatus === status
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                    : "bg-white/5 text-white/60 hover:bg-white/10"
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Invoices Table */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase">
                    Invoice #
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase">
                    Client
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase">
                    Due Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-white/60 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors"
                  >
                    <td className="px-6 py-4 text-white font-mono">
                      {invoice.invoice_number}
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-white font-medium">
                          {invoice.client_name}
                        </div>
                        <div className="text-white/60 text-sm">
                          {invoice.client_email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-white/80">
                      {new Date(invoice.invoice_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-white/80">
                      {new Date(invoice.due_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-white font-semibold">
                      £{parseFloat(invoice.total_amount).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(invoice.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedInvoice(invoice)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye className="w-4 h-4 text-white/60" />
                        </button>
                        <button
                          onClick={() => handleSendEmail(invoice)}
                          disabled={emailSending}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
                          title="Send Email"
                        >
                          <Send className="w-4 h-4 text-blue-400" />
                        </button>
                        <button
                          onClick={() => handleDownloadPDF(invoice)}
                          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4 text-green-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredInvoices.length === 0 && (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 text-white/20 mx-auto mb-4" />
              <p className="text-white/60">No invoices found</p>
            </div>
          )}
        </div>
      </div>

      {/* Invoice Preview Modal */}
      {selectedInvoice && (
        <InvoicePreviewModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          onSend={handleSendEmail}
          onDownload={handleDownloadPDF}
        />
      )}

      {/* Create Invoice Modal */}
      {showCreateModal && (
        <CreateInvoiceModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchInvoices();
          }}
        />
      )}
    </div>
  );
}

function InvoicePreviewModal({ invoice, onClose, onSend, onDownload }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto bg-linear-to-br from-slate-900 to-purple-900 rounded-2xl border border-white/10">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        <div className="p-8">
          {/* Invoice Header */}
          <div className="border-b border-white/10 pb-6 mb-6">
            <h2 className="text-3xl font-bold text-white mb-2">Invoice</h2>
            <p className="text-white/60">#{invoice.invoice_number}</p>
          </div>

          {/* Invoice Details */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-white/60 text-sm mb-2">From</h3>
              <p className="text-white font-semibold">SiteBuildUp</p>
              <p className="text-white/80 text-sm">hello@sitebuildup.co.uk</p>
              <p className="text-white/80 text-sm">07842 630368</p>
            </div>
            <div>
              <h3 className="text-white/60 text-sm mb-2">To</h3>
              <p className="text-white font-semibold">{invoice.client_name}</p>
              <p className="text-white/80 text-sm">{invoice.client_email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-white/60 text-sm mb-1">Invoice Date</h3>
              <p className="text-white">
                {new Date(invoice.invoice_date).toLocaleDateString()}
              </p>
            </div>
            <div>
              <h3 className="text-white/60 text-sm mb-1">Due Date</h3>
              <p className="text-white">
                {new Date(invoice.due_date).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Line Items */}
          <div className="mb-8">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-4 py-3 text-left text-white/60 text-sm">
                    Description
                  </th>
                  <th className="px-4 py-3 text-right text-white/60 text-sm">
                    Qty
                  </th>
                  <th className="px-4 py-3 text-right text-white/60 text-sm">
                    Rate
                  </th>
                  <th className="px-4 py-3 text-right text-white/60 text-sm">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoice.items?.map((item, idx) => (
                  <tr key={idx} className="border-b border-white/5">
                    <td className="px-4 py-3 text-white">{item.description}</td>
                    <td className="px-4 py-3 text-right text-white/80">
                      {item.quantity}
                    </td>
                    <td className="px-4 py-3 text-right text-white/80">
                      £{item.rate}
                    </td>
                    <td className="px-4 py-3 text-right text-white font-semibold">
                      £{item.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total */}
          <div className="flex justify-end mb-8">
            <div className="w-64">
              <div className="flex justify-between py-2 border-t border-white/10">
                <span className="text-white/60">Subtotal</span>
                <span className="text-white">£{invoice.subtotal}</span>
              </div>
              {invoice.tax > 0 && (
                <div className="flex justify-between py-2">
                  <span className="text-white/60">VAT (20%)</span>
                  <span className="text-white">£{invoice.tax}</span>
                </div>
              )}
              <div className="flex justify-between py-3 border-t border-white/10">
                <span className="text-white font-bold text-lg">Total</span>
                <span className="text-white font-bold text-lg">
                  £{invoice.total_amount}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              onClick={() => onDownload(invoice)}
              className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold transition-colors"
            >
              <Download className="w-5 h-5" />
              Download PDF
            </button>
            <button
              onClick={() => onSend(invoice)}
              className="flex items-center gap-2 px-6 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
            >
              <Send className="w-5 h-5" />
              Send to Client
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateInvoiceModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    client_name: "",
    client_email: "",
    invoice_date: new Date().toISOString().split("T")[0],
    due_date: "",
    items: [{ description: "", quantity: 1, rate: 0 }],
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  const addLineItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { description: "", quantity: 1, rate: 0 }],
    }));
  };

  const removeLineItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateLineItem = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch("/api/admin/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        onSuccess();
      } else {
        alert("Failed to create invoice");
      }
    } catch (error) {
      console.error("Error creating invoice:", error);
      alert("Failed to create invoice");
    } finally {
      setSaving(false);
    }
  };

  const subtotal = formData.items.reduce(
    (sum, item) => sum + item.quantity * item.rate,
    0,
  );
  const tax = subtotal * 0.2;
  const total = subtotal + tax;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="relative max-w-4xl w-full my-8 bg-linear-to-br from-slate-900 to-purple-900 rounded-2xl border border-white/10 p-8">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-white" />
        </button>

        <h2 className="text-2xl font-bold text-white mb-6">
          Create New Invoice
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white/80 text-sm mb-2">
                Client Name
              </label>
              <input
                type="text"
                required
                value={formData.client_name}
                onChange={(e) =>
                  setFormData({ ...formData, client_name: e.target.value })
                }
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-hidden focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-white/80 text-sm mb-2">
                Client Email
              </label>
              <input
                type="email"
                required
                value={formData.client_email}
                onChange={(e) =>
                  setFormData({ ...formData, client_email: e.target.value })
                }
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-hidden focus:border-purple-500"
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white/80 text-sm mb-2">
                Invoice Date
              </label>
              <input
                type="date"
                required
                value={formData.invoice_date}
                onChange={(e) =>
                  setFormData({ ...formData, invoice_date: e.target.value })
                }
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-hidden focus:border-purple-500"
              />
            </div>
            <div>
              <label className="block text-white/80 text-sm mb-2">
                Due Date
              </label>
              <input
                type="date"
                required
                value={formData.due_date}
                onChange={(e) =>
                  setFormData({ ...formData, due_date: e.target.value })
                }
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-hidden focus:border-purple-500"
              />
            </div>
          </div>

          {/* Line Items */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="text-white/80 text-sm">Line Items</label>
              <button
                type="button"
                onClick={addLineItem}
                className="flex items-center gap-1 text-purple-400 hover:text-purple-300 text-sm"
              >
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>
            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    placeholder="Description"
                    required
                    value={item.description}
                    onChange={(e) =>
                      updateLineItem(index, "description", e.target.value)
                    }
                    className="col-span-6 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-hidden focus:border-purple-500"
                  />
                  <input
                    type="number"
                    placeholder="Qty"
                    required
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateLineItem(
                        index,
                        "quantity",
                        parseFloat(e.target.value),
                      )
                    }
                    className="col-span-2 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-hidden focus:border-purple-500"
                  />
                  <input
                    type="number"
                    placeholder="Rate"
                    required
                    min="0"
                    step="0.01"
                    value={item.rate}
                    onChange={(e) =>
                      updateLineItem(index, "rate", parseFloat(e.target.value))
                    }
                    className="col-span-3 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-hidden focus:border-purple-500"
                  />
                  {formData.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLineItem(index)}
                      className="col-span-1 p-2 hover:bg-red-500/20 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Total Preview */}
          <div className="bg-white/5 rounded-xl p-4">
            <div className="flex justify-between text-white/60 text-sm mb-2">
              <span>Subtotal:</span>
              <span>£{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-white/60 text-sm mb-2">
              <span>VAT (20%):</span>
              <span>£{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-white/10">
              <span>Total:</span>
              <span>£{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-white/80 text-sm mb-2">
              Notes (optional)
            </label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-hidden focus:border-purple-500"
              placeholder="Payment terms, additional information..."
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create Invoice"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
