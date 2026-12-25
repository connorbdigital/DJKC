// @ts-nocheck
"use client";
export default function CreateTeamModal({
  show,
  onClose,
  teamForm,
  setTeamForm,
  handleCreateTeam,
  loading,
}) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-white mb-6">Create New Team</h3>
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Team Name
            </label>
            <input
              type="text"
              value={teamForm.name}
              onChange={(e) =>
                setTeamForm({ ...teamForm, name: e.target.value })
              }
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
              placeholder="Enter team name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Description
            </label>
            <textarea
              value={teamForm.description}
              onChange={(e) =>
                setTeamForm({ ...teamForm, description: e.target.value })
              }
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] resize-none"
              placeholder="Describe your team's purpose"
              rows="3"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">
              Plan Type
            </label>
            <select
              value={teamForm.plan_type}
              onChange={(e) =>
                setTeamForm({ ...teamForm, plan_type: e.target.value })
              }
              className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
            >
              <option value="starter" className="bg-[#050510] text-white">
                Starter (5 members)
              </option>
              <option
                value="professional"
                className="bg-[#9333EA]/10 text-white"
              >
                Professional (15 members)
              </option>
              <option value="enterprise" className="bg-[#050510] text-white">
                Enterprise (50 members)
              </option>
            </select>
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
              {loading ? "Creating..." : "Create Team"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
