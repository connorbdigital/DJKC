// @ts-nocheck
"use client";
import { Users, Crown } from "lucide-react";

export default function TeamSidebar({
  teams,
  loading,
  selectedTeam,
  setSelectedTeam,
  setShowCreateTeam,
  user,
}) {
  return (
    <div className="lg:col-span-1">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Users size={20} className="mr-2" />
          Your Teams
        </h2>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-16 bg-white/5 rounded-lg animate-pulse"
              ></div>
            ))}
          </div>
        ) : teams.length === 0 ? (
          <div className="text-center py-8">
            <Users size={48} className="mx-auto text-white/20 mb-4" />
            <p className="text-white/60 text-sm">No teams yet</p>
            <button
              onClick={() => setShowCreateTeam(true)}
              className="text-[#9333EA] hover:text-[#7C3AED] text-sm font-medium mt-2"
            >
              Create your first team
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {teams.map((team) => (
              <button
                key={team.id}
                onClick={() => setSelectedTeam(team)}
                className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                  selectedTeam?.id === team.id
                    ? "bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30"
                    : "hover:bg-white/5"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-white text-sm">
                    {team.name}
                  </span>
                  {team.user_role === "owner" || team.owner_id === user.id ? (
                    <Crown size={14} className="text-yellow-400" />
                  ) : null}
                </div>
                <div className="flex items-center space-x-3 text-xs text-white/60">
                  <span>{team.member_count || 0} members</span>
                  <span>{team.active_projects || 0} projects</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
