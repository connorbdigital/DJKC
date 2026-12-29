// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  Calendar,
  Clock,
  CheckCircle,
  AlertCircle,
  User,
  FileText,
  MessageSquare,
  TrendingUp,
  Target,
  RefreshCw,
  Download,
  Upload,
  BarChart3,
  Users,
} from "lucide-react";
import useUser from "@/utils/useUser";
import MessageCenter from "@/components/MessageCenter";

export default function ProjectDetailPage({ params }) {
  const { data: user, loading: userLoading } = useUser();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const projectId = params.id;

  useEffect(() => {
    if (user && projectId) {
      fetchProjectData();
    }
  }, [user, projectId]);

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/client-portal/projects/${projectId}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch project: ${response.status}`);
      }

      const data = await response.json();
      setProject(data.project);
      setTasks(data.tasks || []);
      setActivity(data.activity || []);
    } catch (error) {
      console.error("Error fetching project:", error);
      setError("Failed to load project details");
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
            Please sign in to access project details.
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

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-[#9333EA] animate-spin mx-auto mb-4" />
          <p className="text-white/80">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-white mb-4">
            Project Not Found
          </h1>
          <p className="text-white/70 mb-6">
            {error ||
              "This project could not be found or you do not have access to it."}
          </p>
          <a
            href="/client-portal"
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            Back to Portal
          </a>
        </div>
      </div>
    );
  }

  const getTaskStats = () => {
    const todoTasks = tasks.filter((t) => t.status === "todo").length;
    const inProgressTasks = tasks.filter(
      (t) => t.status === "in_progress",
    ).length;
    const completedTasks = tasks.filter((t) => t.status === "completed").length;
    const totalTasks = tasks.length;

    return {
      todo: todoTasks,
      inProgress: inProgressTasks,
      completed: completedTasks,
      total: totalTasks,
      progress:
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    };
  };

  const taskStats = getTaskStats();

  const tabs = [
    { id: "overview", name: "Overview", icon: BarChart3 },
    { id: "tasks", name: "Tasks", icon: CheckCircle },
    { id: "messages", name: "Messages", icon: MessageSquare },
    { id: "files", name: "Files", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      {/* Header */}
      <div className="bg-white/5 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center space-x-4 mb-4">
            <a
              href="/client-portal"
              className="flex items-center space-x-2 text-white/70 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Portal</span>
            </a>
          </div>

          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                {project.name}
              </h1>
              <p className="text-white/70 mb-4">{project.description}</p>

              <div className="flex flex-wrap items-center space-x-4 text-sm text-white/60">
                {project.team_name && (
                  <div className="flex items-center space-x-1">
                    <Users className="w-4 h-4" />
                    <span>{project.team_name}</span>
                  </div>
                )}
                {project.created_by_name && (
                  <div className="flex items-center space-x-1">
                    <User className="w-4 h-4" />
                    <span>Created by {project.created_by_name}</span>
                  </div>
                )}
                {project.start_date && (
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-4 h-4" />
                    <span>
                      Started{" "}
                      {new Date(project.start_date).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="text-right">
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  project.status === "active"
                    ? "bg-green-400/20 text-green-400"
                    : project.status === "completed"
                      ? "bg-blue-400/20 text-blue-400"
                      : "bg-yellow-400/20 text-yellow-400"
                }`}
              >
                {project.status}
              </span>
              <div className="mt-2 text-sm text-white/60">
                Priority:{" "}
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
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="w-5 h-5 text-[#9333EA]" />
              <span className="text-2xl font-bold text-white">
                {taskStats.progress}%
              </span>
            </div>
            <p className="text-white/70 text-sm">Progress</p>
          </div>

          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-2xl font-bold text-white">
                {taskStats.completed}
              </span>
            </div>
            <p className="text-white/70 text-sm">Completed</p>
          </div>

          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-5 h-5 text-yellow-400" />
              <span className="text-2xl font-bold text-white">
                {taskStats.inProgress}
              </span>
            </div>
            <p className="text-white/70 text-sm">In Progress</p>
          </div>

          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-5 h-5 text-blue-400" />
              <span className="text-2xl font-bold text-white">
                {taskStats.total}
              </span>
            </div>
            <p className="text-white/70 text-sm">Total Tasks</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-white">
              Project Progress
            </h3>
            <span className="text-white/70">
              {taskStats.progress}% Complete
            </span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-3">
            <div
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] h-3 rounded-full transition-all duration-500"
              style={{ width: `${taskStats.progress}%` }}
            />
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto space-x-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg p-1 mb-6">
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

        {/* Tab Content */}
        {activeTab === "overview" && (
          <OverviewTab project={project} tasks={tasks} taskStats={taskStats} />
        )}
        {activeTab === "tasks" && <TasksTab tasks={tasks} />}
        {activeTab === "messages" && <MessagesTab projectId={projectId} />}
        {activeTab === "files" && <FilesTab project={project} />}
      </div>
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ project, tasks, taskStats }) {
  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Project Details */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Project Details</h3>
          <div className="space-y-3">
            {project.budget && (
              <div className="flex items-center justify-between">
                <span className="text-white/70">Budget:</span>
                <span className="text-white font-medium">
                  £{parseFloat(project.budget).toLocaleString()}
                </span>
              </div>
            )}
            {project.start_date && (
              <div className="flex items-center justify-between">
                <span className="text-white/70">Start Date:</span>
                <span className="text-white">
                  {new Date(project.start_date).toLocaleDateString()}
                </span>
              </div>
            )}
            {project.end_date && (
              <div className="flex items-center justify-between">
                <span className="text-white/70">Due Date:</span>
                <span className="text-white">
                  {new Date(project.end_date).toLocaleDateString()}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-white/70">Created:</span>
              <span className="text-white">
                {new Date(project.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Task Breakdown */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
          <h3 className="text-xl font-bold text-white mb-4">Task Breakdown</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                <span className="text-white/70">To Do</span>
              </div>
              <span className="text-white font-medium">{taskStats.todo}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                <span className="text-white/70">In Progress</span>
              </div>
              <span className="text-white font-medium">
                {taskStats.inProgress}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                <span className="text-white/70">Completed</span>
              </div>
              <span className="text-white font-medium">
                {taskStats.completed}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Tasks */}
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <h3 className="text-xl font-bold text-white mb-4">Recent Tasks</h3>
        {tasks.length === 0 ? (
          <p className="text-white/70 text-center py-8">No tasks found</p>
        ) : (
          <div className="space-y-3">
            {tasks.slice(0, 5).map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <CheckCircle
                    className={`w-5 h-5 ${
                      task.status === "completed"
                        ? "text-green-400"
                        : task.status === "in_progress"
                          ? "text-yellow-400"
                          : "text-gray-400"
                    }`}
                  />
                  <div>
                    <h4 className="text-white font-medium">{task.title}</h4>
                    {task.assigned_to_name && (
                      <p className="text-white/60 text-sm">
                        Assigned to {task.assigned_to_name}
                      </p>
                    )}
                  </div>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    task.status === "completed"
                      ? "bg-green-400/20 text-green-400"
                      : task.status === "in_progress"
                        ? "bg-yellow-400/20 text-yellow-400"
                        : "bg-gray-400/20 text-gray-400"
                  }`}
                >
                  {task.status.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Tasks Tab Component
function TasksTab({ tasks }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">All Tasks</h2>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
          <div className="text-center py-12">
            <CheckCircle className="w-12 h-12 text-white/30 mx-auto mb-4" />
            <p className="text-white/70">No tasks found for this project</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-white/70 text-sm">{task.description}</p>
                  )}
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${
                    task.status === "completed"
                      ? "bg-green-400/20 text-green-400"
                      : task.status === "in_progress"
                        ? "bg-yellow-400/20 text-yellow-400"
                        : "bg-gray-400/20 text-gray-400"
                  }`}
                >
                  {task.status.replace("_", " ")}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Priority:</span>
                  <span
                    className={`font-medium ${
                      task.priority === "high"
                        ? "text-red-400"
                        : task.priority === "medium"
                          ? "text-yellow-400"
                          : "text-green-400"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>

                {task.assigned_to_name && (
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">Assigned to:</span>
                    <span className="text-white">{task.assigned_to_name}</span>
                  </div>
                )}

                {task.due_date && (
                  <div className="flex items-center justify-between">
                    <span className="text-white/70">Due:</span>
                    <span className="text-white">
                      {new Date(task.due_date).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Files Tab Component
function FilesTab({ project }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Project Files</h2>
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <div className="text-center py-12">
          <FileText className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <p className="text-white/70">File sharing feature coming soon</p>
          <p className="text-white/50 text-sm mt-2">
            Project files and documents will be available here
          </p>
        </div>
      </div>
    </div>
  );
}

// Messages Tab Component
function MessagesTab({ projectId }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Project Messages</h2>
      </div>

      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-lg p-6">
        <MessageCenter
          projectId={projectId}
          className="bg-transparent border-0 shadow-none"
        />
      </div>
    </div>
  );
}
