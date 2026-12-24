// @ts-nocheck
"use client";
export default function CreateProjectModal({
  show,
  onClose,
  projectForm,
  setProjectForm,
  handleCreateProject,
  loading,
  teams,
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold text-white mb-6">
          Create New Project
        </h3>
        <form onSubmit={handleCreateProject} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Team
            </label>
            <select
              value={projectForm.team_id}
              onChange={(e) =>
                setProjectForm({ ...projectForm, team_id: e.target.value })
              }
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
              required
            >
              <option value="" className="bg-[#050510] text-white">
                Select a team
              </option>
              {teams.map((team) => (
                <option
                  key={team.id}
                  value={team.id}
                  className="bg-[#9333EA]/10 text-white"
                >
                  {team.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Project Name
            </label>
            <input
              type="text"
              value={projectForm.name}
              onChange={(e) =>
                setProjectForm({ ...projectForm, name: e.target.value })
              }
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
              placeholder="Enter project name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Description
            </label>
            <textarea
              value={projectForm.description}
              onChange={(e) =>
                setProjectForm({
                  ...projectForm,
                  description: e.target.value,
                })
              }
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] resize-none"
              placeholder="Describe the project"
              rows="3"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Priority
              </label>
              <select
                value={projectForm.priority}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    priority: e.target.value,
                  })
                }
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
              >
                <option value="low" className="bg-[#050510] text-white">
                  Low
                </option>
                <option value="medium" className="bg-[#050510] text-white">
                  Medium
                </option>
                <option value="high" className="bg-[#050510] text-white">
                  High
                </option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Budget
              </label>
              <input
                type="number"
                value={projectForm.budget}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, budget: e.target.value })
                }
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={projectForm.start_date}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    start_date: e.target.value,
                  })
                }
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={projectForm.end_date}
                onChange={(e) =>
                  setProjectForm({
                    ...projectForm,
                    end_date: e.target.value,
                  })
                }
                className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
              />
            </div>
          </div>
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 backdrop-blur-xl bg-white/10 border border-white/20 text-white py-3 rounded-lg hover:bg-white/20 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
