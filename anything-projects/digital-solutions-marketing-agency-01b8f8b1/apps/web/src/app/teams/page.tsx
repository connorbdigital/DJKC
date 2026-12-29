// @ts-nocheck
"use client";
import useUser from "@/utils/useUser";
import useTeams from "@/hooks/useTeams";
import UnauthenticatedTeamsPage from "@/components/teams/UnauthenticatedTeamsPage";
import CreateTeamModal from "@/components/teams/CreateTeamModal";
import CreateProjectModal from "@/components/teams/CreateProjectModal";
import TeamSidebar from "@/components/teams/TeamSidebar";
import TeamDashboard from "@/components/teams/TeamDashboard";
import NoTeamSelected from "@/components/teams/NoTeamSelected";
import { Plus, FolderOpen } from "lucide-react";

export default function TeamsPage() {
  const { data: user, loading: userLoading } = useUser();
  const {
    teams,
    projects,
    loading,
    error,
    showCreateTeam,
    setShowCreateTeam,
    showCreateProject,
    setShowCreateProject,
    selectedTeam,
    setSelectedTeam,
    activeTab,
    setActiveTab,
    teamForm,
    setTeamForm,
    projectForm,
    setProjectForm,
    handleCreateTeam,
    handleCreateProject,
  } = useTeams(user);

  if (userLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <UnauthenticatedTeamsPage />;
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
              Team Collaboration
            </h1>
            <p className="text-white/60">
              Manage teams, projects, and collaborate effectively
            </p>
          </div>
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <button
              onClick={() => setShowCreateProject(true)}
              className="flex items-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-all duration-200"
            >
              <FolderOpen size={16} />
              <span>New Project</span>
            </button>
            <button
              onClick={() => setShowCreateTeam(true)}
              className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
            >
              <Plus size={16} />
              <span>Create Team</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-4 gap-6">
          <TeamSidebar
            teams={teams}
            loading={loading}
            selectedTeam={selectedTeam}
            setSelectedTeam={setSelectedTeam}
            setShowCreateTeam={setShowCreateTeam}
            user={user}
          />

          <div className="lg:col-span-3">
            {selectedTeam ? (
              <TeamDashboard
                selectedTeam={selectedTeam}
                projects={projects}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                setShowCreateProject={setShowCreateProject}
              />
            ) : (
              <NoTeamSelected setShowCreateTeam={setShowCreateTeam} />
            )}
          </div>
        </div>
      </div>

      <CreateTeamModal
        show={showCreateTeam}
        onClose={() => setShowCreateTeam(false)}
        teamForm={teamForm}
        setTeamForm={setTeamForm}
        handleCreateTeam={handleCreateTeam}
        loading={loading}
      />

      <CreateProjectModal
        show={showCreateProject}
        onClose={() => setShowCreateProject(false)}
        projectForm={projectForm}
        setProjectForm={setProjectForm}
        handleCreateProject={handleCreateProject}
        loading={loading}
        teams={teams}
      />
    </div>
  );
}
