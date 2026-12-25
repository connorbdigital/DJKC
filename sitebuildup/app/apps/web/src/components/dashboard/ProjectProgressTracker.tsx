// @ts-nocheck
"use client";

import { useState } from "react";
import {
  CheckCircle,
  Circle,
  Clock,
  AlertCircle,
  FileText,
  MessageSquare,
  Upload,
  Calendar,
} from "lucide-react";

export default function ProjectProgressTracker({ project }) {
  const [activePhase, setActivePhase] = useState(2);

  const phases = [
    {
      id: 1,
      name: "Discovery & Planning",
      status: "completed",
      progress: 100,
      tasks: [
        { name: "Initial consultation", completed: true },
        { name: "Requirements gathering", completed: true },
        { name: "Project scope defined", completed: true },
        { name: "Timeline agreed", completed: true },
      ],
      dueDate: "2025-01-10",
      completedDate: "2025-01-10",
    },
    {
      id: 2,
      name: "Design & Development",
      status: "in_progress",
      progress: 65,
      tasks: [
        { name: "Wireframes approved", completed: true },
        { name: "UI design completed", completed: true },
        { name: "Frontend development", completed: false, inProgress: true },
        { name: "Backend API setup", completed: false },
        { name: "Database integration", completed: false },
      ],
      dueDate: "2025-02-15",
      completedDate: null,
    },
    {
      id: 3,
      name: "Testing & Review",
      status: "pending",
      progress: 0,
      tasks: [
        { name: "Quality assurance testing", completed: false },
        { name: "User acceptance testing", completed: false },
        { name: "Performance optimization", completed: false },
        { name: "Security audit", completed: false },
      ],
      dueDate: "2025-02-28",
      completedDate: null,
    },
    {
      id: 4,
      name: "Launch & Deployment",
      status: "pending",
      progress: 0,
      tasks: [
        { name: "Final client approval", completed: false },
        { name: "Production deployment", completed: false },
        { name: "SSL certificate setup", completed: false },
        { name: "Training session", completed: false },
      ],
      dueDate: "2025-03-10",
      completedDate: null,
    },
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="text-green-400" size={24} />;
      case "in_progress":
        return <Clock className="text-blue-400 animate-pulse" size={24} />;
      case "pending":
        return <Circle className="text-white/30" size={24} />;
      default:
        return <AlertCircle className="text-yellow-400" size={24} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 border-green-500/30 text-green-400";
      case "in_progress":
        return "bg-blue-500/20 border-blue-500/30 text-blue-400";
      case "pending":
        return "bg-white/5 border-white/10 text-white/50";
      default:
        return "bg-yellow-500/20 border-yellow-500/30 text-yellow-400";
    }
  };

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Project Progress</h2>
          <div className="text-right">
            <div className="text-3xl font-bold text-[#9333EA]">
              {Math.round(
                phases.reduce((acc, phase) => acc + phase.progress, 0) /
                  phases.length,
              )}
              %
            </div>
            <div className="text-white/60 text-sm">Overall Complete</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
          <div
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.round(phases.reduce((acc, phase) => acc + phase.progress, 0) / phases.length)}%`,
            }}
          ></div>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {phases.map((phase, index) => (
          <div key={phase.id} className="relative pb-8 last:pb-0">
            {/* Connector Line */}
            {index < phases.length - 1 && (
              <div className="absolute left-[12px] top-[40px] w-0.5 h-full bg-white/10"></div>
            )}

            {/* Phase Card */}
            <div
              className={`bg-white/5 border rounded-xl p-6 transition-all cursor-pointer hover:bg-white/10 ${
                activePhase === phase.id
                  ? "border-[#9333EA]/50 bg-[#9333EA]/10"
                  : "border-white/10"
              }`}
              onClick={() => setActivePhase(phase.id)}
            >
              <div className="flex items-start gap-4">
                {/* Status Icon */}
                <div className="shrink-0 mt-1">
                  {getStatusIcon(phase.status)}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-white font-semibold text-lg mb-1">
                        {phase.name}
                      </h3>
                      <div className="flex items-center gap-3 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(phase.status)}`}
                        >
                          {phase.status === "in_progress"
                            ? "In Progress"
                            : phase.status.charAt(0).toUpperCase() +
                              phase.status.slice(1)}
                        </span>
                        <span className="text-white/60 flex items-center gap-1">
                          <Calendar size={14} />
                          Due: {new Date(phase.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white">
                        {phase.progress}%
                      </div>
                      <div className="text-white/50 text-xs">Complete</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-white/10 rounded-full h-2 mb-4 overflow-hidden">
                    <div
                      className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] h-full rounded-full transition-all duration-500"
                      style={{ width: `${phase.progress}%` }}
                    ></div>
                  </div>

                  {/* Tasks - Show when active */}
                  {activePhase === phase.id && (
                    <div className="space-y-2 mt-4">
                      {phase.tasks.map((task, taskIndex) => (
                        <div
                          key={taskIndex}
                          className="flex items-center gap-3 p-3 bg-white/5 rounded-lg"
                        >
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center ${
                              task.completed
                                ? "bg-green-500/20"
                                : task.inProgress
                                  ? "bg-blue-500/20"
                                  : "bg-white/10"
                            }`}
                          >
                            {task.completed ? (
                              <CheckCircle
                                size={14}
                                className="text-green-400"
                              />
                            ) : task.inProgress ? (
                              <Clock
                                size={14}
                                className="text-blue-400 animate-pulse"
                              />
                            ) : (
                              <Circle size={14} className="text-white/30" />
                            )}
                          </div>
                          <span
                            className={`flex-1 ${
                              task.completed
                                ? "text-white/60 line-through"
                                : "text-white"
                            }`}
                          >
                            {task.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button className="bg-white/10 border border-white/20 rounded-xl p-4 hover:bg-white/20 transition-all flex items-center gap-3">
          <FileText size={20} className="text-[#9333EA]" />
          <span className="text-white font-medium">View Files</span>
        </button>
        <button className="bg-white/10 border border-white/20 rounded-xl p-4 hover:bg-white/20 transition-all flex items-center gap-3">
          <MessageSquare size={20} className="text-[#9333EA]" />
          <span className="text-white font-medium">Send Message</span>
        </button>
        <button className="bg-white/10 border border-white/20 rounded-xl p-4 hover:bg-white/20 transition-all flex items-center gap-3">
          <Upload size={20} className="text-[#9333EA]" />
          <span className="text-white font-medium">Upload Files</span>
        </button>
      </div>
    </div>
  );
}
