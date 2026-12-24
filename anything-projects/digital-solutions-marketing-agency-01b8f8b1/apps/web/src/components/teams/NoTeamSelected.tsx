// @ts-nocheck
"use client";
import { Users } from "lucide-react";

export default function NoTeamSelected({ setShowCreateTeam }) {
  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-12 text-center">
      <Users size={64} className="mx-auto text-white/20 mb-6" />
      <h2 className="text-xl font-semibold text-white mb-2">
        No Team Selected
      </h2>
      <p className="text-white/60 mb-6">
        Select a team from the sidebar or create a new one to get started
      </p>
      <button
        onClick={() => setShowCreateTeam(true)}
        className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
      >
        Create Your First Team
      </button>
    </div>
  );
}
