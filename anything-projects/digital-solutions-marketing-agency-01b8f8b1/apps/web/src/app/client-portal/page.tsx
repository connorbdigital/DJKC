// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  Clock,
  CheckCircle,
  FileText,
  MessageSquare,
  Download,
  Upload,
  Calendar,
  User,
  TrendingUp,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import useUser from "@/utils/useUser";
import FloatingAIButton from "@/components/ai/FloatingAIButton";

export default function ClientPortalPage() {
  const { data: user, loading: userLoading } = useUser();
  const [activeTab, setActiveTab] = useState("overview");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch client projects
  useEffect(() => {
    if (user) {
      fetchClientData();
    }
  }, [user]);

  const fetchClientData = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/client-portal/projects");
      if (!response.ok) {
        throw new Error(`Failed to fetch client data: ${response.status}`);
      }
      const data = await response.json();
      setProjects(data.projects || []);
    } catch (error) {
      console.error("Error fetching client data:", error);
      setError("Failed to load client data");
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-[#9333EA] animate-spin mx-auto mb-4" />
          <p className="text-white/80">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <User className="w-16 h-16 text-[#9333EA] mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-white mb-4">
            Access Required
          </h1>
          <p className="text-white/70 mb-6">
            Please sign in to access your client portal.
          </p>
          <a
            href="/account/signin"
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "overview", name: "Overview", icon: BarChart3 },
    { id: "projects", name: "Projects", icon: FileText },
    { id: "files", name: "Files", icon: Download },
    { id: "messages", name: "Messages", icon: MessageSquare },
    { id: "invoices", name: "Invoices", icon: TrendingUp },
  ];

  const getProjectStats = () => {
    const activeProjects = projects.filter((p) => p.status === "active").length;
    const completedProjects = projects.filter(
      (p) => p.status === "completed",
    ).length;
    const totalTasks = projects.reduce(
      (sum, p) => sum + (p.tasks?.length || 0),
      0,
    );
    const completedTasks = projects.reduce(
      (sum, p) =>
        sum + (p.tasks?.filter((t) => t.status === "completed")?.length || 0),
      0,
    );

    return {
      activeProjects,
      completedProjects,
      totalTasks,
      completedTasks,
      progress:
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    };
  };

  const stats = getProjectStats();

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      {/* Header */}
      <div className="bg-white/5 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Welcome back, {user.name || "Client"}!
              </h1>
              <p className="text-white/70 mt-1">
                Track your projects and stay connected with your team
              </p>
            </div>
            <button
              onClick={fetchClientData}
              className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex overflow-x-auto space-x-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg p-1">
          {tabs.map((tab) => {
            const IconComponent = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                <IconComponent className="w-4 h-4" />
                <span className="font-medium">{tab.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        {activeTab === "overview" && (
          <OverviewTab
            stats={stats}
            projects={projects}
            loading={loading}
            error={error}
          />
        )}
        {activeTab === "projects" && (
          <ProjectsTab projects={projects} loading={loading} error={error} />
        )}
        {activeTab === "files" && (
          <FilesTab projects={projects} loading={loading} />
        )}
        {activeTab === "messages" && (
          <MessagesTab projects={projects} loading={loading} />
        )}
        {activeTab === "invoices" && (
          <InvoicesTab projects={projects} loading={loading} />
        )}
      </div>

      {/* Add Floating AI Button with highest z-index */}
      <FloatingAIButton />
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ stats, projects, loading, error }) {
  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="w-8 h-8 text-[#9333EA] animate-spin mx-auto mb-4" />
        <p className="text-white/70">Loading your overview...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-4" />
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <FileText className="w-5 h-5 text-[#9333EA]" />
            <span className="text-2xl font-bold text-white">
              {stats.activeProjects}
            </span>
          </div>
          <p className="text-white/70 text-sm">Active Projects</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <CheckCircle className="w-5 h-5 text-green-400" />
            <span className="text-2xl font-bold text-white">
              {stats.completedProjects}
            </span>
          </div>
          <p className="text-white/70 text-sm">Completed Projects</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-5 h-5 text-yellow-400" />
            <span className="text-2xl font-bold text-white">
              {stats.totalTasks}
            </span>
          </div>
          <p className="text-white/70 text-sm">Total Tasks</p>
        </div>

        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <span className="text-2xl font-bold text-white">
              {stats.progress}%
            </span>
          </div>
          <p className="text-white/70 text-sm">Overall Progress</p>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <h3 className="text-xl font-bold text-white mb-4">Recent Projects</h3>
        {projects.length === 0 ? (
          <p className="text-white/70 text-center py-8">No projects found</p>
        ) : (
          <div className="space-y-4">
            {projects.slice(0, 3).map((project) => (
              <div
                key={project.id}
                className="flex items-center justify-between p-4 bg-white/5 rounded-lg"
              >
                <div>
                  <h4 className="font-semibold text-white">{project.name}</h4>
                  <p className="text-white/70 text-sm">{project.description}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      project.status === "active"
                        ? "bg-green-400/20 text-green-400"
                        : project.status === "completed"
                          ? "bg-blue-400/20 text-blue-400"
                          : "bg-yellow-400/20 text-yellow-400"
                    }`}
                  >
                    {project.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Projects Tab Component
function ProjectsTab({ projects, loading, error }) {
  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="w-8 h-8 text-[#9333EA] animate-spin mx-auto mb-4" />
        <p className="text-white/70">Loading your projects...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-8 h-8 text-red-400 mx-auto mb-4" />
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Your Projects</h2>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <p className="text-white/70">No projects found</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">
                    {project.name}
                  </h3>
                  <p className="text-white/70 text-sm">{project.description}</p>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    project.status === "active"
                      ? "bg-green-400/20 text-green-400"
                      : project.status === "completed"
                        ? "bg-blue-400/20 text-blue-400"
                        : "bg-yellow-400/20 text-yellow-400"
                  }`}
                >
                  {project.status}
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Priority:</span>
                  <span
                    className={`font-medium ${
                      project.priority === "high"
                        ? "text-red-400"
                        : project.priority === "medium"
                          ? "text-yellow-400"
                          : "text-green-400"
                    }`}
                  >
                    {project.priority}
                  </span>
                </div>

                {project.start_date && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">Start Date:</span>
                    <span className="text-white">
                      {new Date(project.start_date).toLocaleDateString()}
                    </span>
                  </div>
                )}

                {project.end_date && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">Due Date:</span>
                    <span className="text-white">
                      {new Date(project.end_date).toLocaleDateString()}
                    </span>
                  </div>
                )}

                {project.budget && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">Budget:</span>
                    <span className="text-white">
                      £{parseFloat(project.budget).toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="pt-4 border-t border-white/10">
                  <a
                    href={`/client-portal/projects/${project.id}`}
                    className="block w-full text-center bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-2 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
                  >
                    View Details
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Files Tab Component
function FilesTab({ projects, loading }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // Collect all files from all projects
    const allFiles = projects.flatMap((p) => p.files || []);
    setFiles(allFiles);
  }, [projects]);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/files", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const newFile = await response.json();
        setFiles((prev) => [newFile, ...prev]);
      }
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="w-8 h-8 text-[#9333EA] animate-spin mx-auto mb-4" />
        <p className="text-white/70">Loading files...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Project Files</h2>
        <label className="cursor-pointer">
          <input
            type="file"
            className="hidden"
            onChange={handleFileUpload}
            disabled={uploading}
          />
          <div className="flex items-center gap-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all">
            <Upload className="w-4 h-4" />
            {uploading ? "Uploading..." : "Upload File"}
          </div>
        </label>
      </div>

      {files.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {files.map((file) => (
            <div
              key={file.id}
              className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4 hover:bg-white/20 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <FileText className="w-10 h-10 text-[#9333EA]" />
                <a
                  href={file.url}
                  download
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Download className="w-4 h-4 text-white/60" />
                </a>
              </div>
              <h3 className="text-white font-semibold mb-1 truncate">
                {file.name}
              </h3>
              <p className="text-white/60 text-sm">{file.size}</p>
              <p className="text-white/40 text-xs mt-2">
                {new Date(file.uploadedAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-white/30 mx-auto mb-4" />
            <p className="text-white/70">No files uploaded yet</p>
            <p className="text-white/50 text-sm mt-2">
              Upload project files, mockups, or assets here
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// Messages Tab Component
function MessagesTab({ projects, loading }) {
  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="w-8 h-8 text-[#9333EA] animate-spin mx-auto mb-4" />
        <p className="text-white/70">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Messages & Updates</h2>
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <div className="text-center py-12">
          <MessageSquare className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <p className="text-white/70">Communication center coming soon</p>
          <p className="text-white/50 text-sm mt-2">
            Chat with your project team and receive updates here
          </p>
        </div>
      </div>
    </div>
  );
}

// Invoices Tab Component
function InvoicesTab({ projects, loading }) {
  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="w-8 h-8 text-[#9333EA] animate-spin mx-auto mb-4" />
        <p className="text-white/70">Loading invoices...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Invoices & Payments</h2>
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <div className="text-center py-12">
          <TrendingUp className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <p className="text-white/70">Billing dashboard coming soon</p>
          <p className="text-white/50 text-sm mt-2">
            View invoices, payment status, and billing history here
          </p>
        </div>
      </div>
    </div>
  );
}
