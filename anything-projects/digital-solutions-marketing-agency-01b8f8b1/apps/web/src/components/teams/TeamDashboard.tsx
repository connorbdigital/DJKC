// @ts-nocheck
"use client";
import {
  Settings,
  BarChart3,
  FolderOpen,
  Users,
  Activity,
  Target,
  Plus,
  UserPlus,
} from "lucide-react";

const TeamHeader = ({ selectedTeam, teamProjects, totalTasks, completionRate }) => (
  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 mb-6">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">{selectedTeam.name}</h2>
        <p className="text-white/60">{selectedTeam.description || "No description provided"}</p>
      </div>
      <div className="flex items-center space-x-2 mt-4 sm:mt-0">
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            selectedTeam.plan_type === "enterprise"
              ? "bg-purple-500/20 text-purple-300"
              : selectedTeam.plan_type === "professional"
              ? "bg-blue-500/20 text-blue-300"
              : "bg-green-500/20 text-green-300"
          }`}
        >
          {selectedTeam.plan_type}
        </span>
        <button className="p-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-200">
          <Settings size={16} className="text-white" />
        </button>
      </div>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      <div className="text-center">
        <div className="text-2xl font-bold text-white">{selectedTeam.member_count || 0}</div>
        <div className="text-white/60 text-sm">Members</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-white">{teamProjects.length}</div>
        <div className="text-white/60 text-sm">Projects</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-white">{totalTasks}</div>
        <div className="text-white/60 text-sm">Tasks</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-[#9333EA]">{completionRate}%</div>
        <div className="text-white/60 text-sm">Complete</div>
      </div>
    </div>
  </div>
);

const TabNavigation = ({ activeTab, setActiveTab }) => {
    const tabs = [
        { id: "overview", label: "Overview", icon: BarChart3 },
        { id: "projects", label: "Projects", icon: FolderOpen },
        { id: "members", label: "Members", icon: Users },
        { id: "activity", label: "Activity", icon: Activity },
    ];
    return (
        <div className="flex space-x-1 mb-6">
        {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                activeTab === tab.id
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                    : "backdrop-blur-xl bg-white/10 border border-white/20 text-white/80 hover:bg-white/20"
                }`}
            >
                <Icon size={16} />
                <span className="hidden sm:inline">{tab.label}</span>
            </button>
            );
        })}
        </div>
    );
};

const OverviewTab = ({ teamProjects, completionRate, totalTasks, completedTasks }) => (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <FolderOpen size={18} className="mr-2" />
          Recent Projects
        </h3>
        {teamProjects.slice(0, 3).map((project) => (
          <div key={project.id} className="flex items-center justify-between py-3 border-b border-white/10 last:border-0">
            <div>
              <div className="text-white font-medium">{project.name}</div>
              <div className="text-white/60 text-sm">{project.status}</div>
            </div>
            <div className={`px-2 py-1 rounded-sm text-xs ${
                project.priority === "high" ? "bg-red-500/20 text-red-300"
                : project.priority === "medium" ? "bg-yellow-500/20 text-yellow-300"
                : "bg-green-500/20 text-green-300"
            }`}>
              {project.priority}
            </div>
          </div>
        ))}
      </div>
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Target size={18} className="mr-2" />
          Team Progress
        </h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-white/80">Overall Completion</span>
              <span className="text-white">{completionRate}%</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div
                className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] h-2 rounded-full transition-all duration-300"
                style={{ width: `${completionRate}%` }}
              ></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="text-center">
              <div className="text-xl font-bold text-green-400">{completedTasks}</div>
              <div className="text-white/60 text-sm">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-orange-400">{totalTasks - completedTasks}</div>
              <div className="text-white/60 text-sm">Remaining</div>
            </div>
          </div>
        </div>
      </div>
    </div>
);

const ProjectsTab = ({ teamProjects, setShowCreateProject }) => (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-white">Team Projects</h3>
        <button
          onClick={() => setShowCreateProject(true)}
          className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
        >
          <Plus size={16} />
          <span>New Project</span>
        </button>
      </div>
      {teamProjects.length === 0 ? (
        <div className="text-center py-12">
          <FolderOpen size={48} className="mx-auto text-white/20 mb-4" />
          <p className="text-white/60 mb-4">No projects in this team yet</p>
          <button
            onClick={() => setShowCreateProject(true)}
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            Create First Project
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {teamProjects.map((project) => (
            <div key={project.id} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all duration-200">
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold text-white">{project.name}</h4>
                <span className={`px-2 py-1 rounded-sm text-xs ${
                    project.priority === "high" ? "bg-red-500/20 text-red-300"
                    : project.priority === "medium" ? "bg-yellow-500/20 text-yellow-300"
                    : "bg-green-500/20 text-green-300"
                }`}>
                  {project.priority}
                </span>
              </div>
              <p className="text-white/60 text-sm mb-3 line-clamp-2">{project.description}</p>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/80">{project.completed_tasks || 0}/{project.total_tasks || 0} tasks</span>
                <span className={`px-2 py-1 rounded-sm text-xs ${
                    project.status === "active" ? "bg-green-500/20 text-green-300"
                    : project.status === "completed" ? "bg-blue-500/20 text-blue-300"
                    : "bg-gray-500/20 text-gray-300"
                }`}>
                  {project.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
);

const MembersTab = () => (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
        <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-white">Team Members</h3>
        <button className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
            <UserPlus size={16} />
            <span>Invite Member</span>
        </button>
        </div>
        <div className="text-center py-12">
        <Users size={48} className="mx-auto text-white/20 mb-4" />
        <p className="text-white/60">Member management coming soon</p>
        </div>
    </div>
);

const ActivityTab = () => (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-white mb-6">Recent Activity</h3>
        <div className="text-center py-12">
        <Activity size={48} className="mx-auto text-white/20 mb-4" />
        <p className="text-white/60">Activity feed coming soon</p>
        </div>
    </div>
);

export default function TeamDashboard({
  selectedTeam,
  projects,
  activeTab,
  setActiveTab,
  setShowCreateProject,
}) {
  const teamProjects = projects.filter((p) =>
    selectedTeam ? p.team_id === selectedTeam.id : false
  );
  const totalTasks = teamProjects.reduce((sum, p) => sum + (parseInt(p.total_tasks) || 0), 0);
  const completedTasks = teamProjects.reduce((sum, p) => sum + (parseInt(p.completed_tasks) || 0), 0);
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <>
      <TeamHeader 
        selectedTeam={selectedTeam} 
        teamProjects={teamProjects}
        totalTasks={totalTasks}
        completionRate={completionRate}
      />
      <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

      {activeTab === "overview" && (
        <OverviewTab 
            teamProjects={teamProjects}
            completionRate={completionRate}
            totalTasks={totalTasks}
            completedTasks={completedTasks}
        />
      )}
      {activeTab === "projects" && <ProjectsTab teamProjects={teamProjects} setShowCreateProject={setShowCreateProject} />}
      {activeTab === "members" && <MembersTab />}
      {activeTab === "activity" && <ActivityTab />}
    </>
  );
}
