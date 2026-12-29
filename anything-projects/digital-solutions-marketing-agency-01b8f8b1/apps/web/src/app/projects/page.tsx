// @ts-nocheck
"use client";
import { useState, useEffect } from "react";
import { 
  FolderOpen, 
  Plus, 
  Calendar,
  Users,
  Clock,
  Target,
  TrendingUp,
  BarChart3,
  CheckCircle,
  AlertCircle,
  Filter,
  Search,
  Eye,
  Edit,
  Archive,
  Star,
  MessageCircle,
  Paperclip,
  ChevronRight,
  Download,
  Upload
} from "lucide-react";
import useUser from "@/utils/useUser";

export default function ProjectsPage() {
  const { data: user, loading: userLoading } = useUser();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // grid, list, kanban
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Form states
  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
    status: "active",
    priority: "medium",
    start_date: "",
    end_date: "",
    budget: "",
    client_name: "",
    client_email: ""
  });

  const [taskForm, setTaskForm] = useState({
    project_id: "",
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    due_date: "",
    estimated_hours: ""
  });

  useEffect(() => {
    if (user) {
      fetchProjects();
      fetchTasks();
    }
  }, [user]);

  const fetchProjects = async () => {
    try {
      const response = await fetch("/api/projects");
      const data = await response.json();
      if (data.success) {
        setProjects(data.projects);
        if (data.projects.length > 0 && !selectedProject) {
          setSelectedProject(data.projects[0]);
        }
      } else {
        setError(data.error || "Failed to fetch projects");
      }
    } catch (err) {
      setError("Network error while fetching projects");
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await fetch("/api/tasks");
      const data = await response.json();
      if (data.success) {
        setTasks(data.tasks);
      }
    } catch (err) {
      console.error("Error fetching tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(projectForm)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setProjects([data.project, ...projects]);
        setSelectedProject(data.project);
        setShowCreateProject(false);
        setProjectForm({
          name: "",
          description: "",
          status: "active",
          priority: "medium",
          start_date: "",
          end_date: "",
          budget: "",
          client_name: "",
          client_email: ""
        });
      } else {
        setError(data.error || "Failed to create project");
      }
    } catch (err) {
      setError("Network error while creating project");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskForm)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setTasks([data.task, ...tasks]);
        setShowCreateTask(false);
        setTaskForm({
          project_id: "",
          title: "",
          description: "",
          status: "todo",
          priority: "medium",
          due_date: "",
          estimated_hours: ""
        });
        fetchTasks(); // Refresh to get updated counts
      } else {
        setError(data.error || "Failed to create task");
      }
    } catch (err) {
      setError("Network error while creating task");
    } finally {
      setLoading(false);
    }
  };

  // Filter and search projects
  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "all" || project.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Get project tasks
  const projectTasks = selectedProject ? tasks.filter(task => task.project_id === selectedProject.id) : [];
  
  // Calculate project statistics
  const projectStats = {
    total: projects.length,
    active: projects.filter(p => p.status === 'active').length,
    completed: projects.filter(p => p.status === 'completed').length,
    onHold: projects.filter(p => p.status === 'on_hold').length
  };

  const taskStats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Authentication Required</h1>
          <p className="text-white/60 mb-6">Please sign in to access project management</p>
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

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Project Management</h1>
            <p className="text-white/60">Manage projects, track progress, and collaborate with your team</p>
          </div>
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <button
              onClick={() => setShowCreateTask(true)}
              className="flex items-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-all duration-200"
            >
              <Target size={16} />
              <span>New Task</span>
            </button>
            <button
              onClick={() => setShowCreateProject(true)}
              className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
            >
              <Plus size={16} />
              <span>New Project</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 mb-8">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-white">{projectStats.total}</div>
            <div className="text-white/60 text-sm">Total Projects</div>
          </div>
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-green-400">{projectStats.active}</div>
            <div className="text-white/60 text-sm">Active</div>
          </div>
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-blue-400">{projectStats.completed}</div>
            <div className="text-white/60 text-sm">Completed</div>
          </div>
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-orange-400">{projectStats.onHold}</div>
            <div className="text-white/60 text-sm">On Hold</div>
          </div>
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-white">{taskStats.total}</div>
            <div className="text-white/60 text-sm">Total Tasks</div>
          </div>
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-yellow-400">{taskStats.todo}</div>
            <div className="text-white/60 text-sm">To Do</div>
          </div>
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-purple-400">{taskStats.inProgress}</div>
            <div className="text-white/60 text-sm">In Progress</div>
          </div>
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-4 text-center">
            <div className="text-2xl font-bold text-green-400">{taskStats.completed}</div>
            <div className="text-white/60 text-sm">Done</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Projects Sidebar */}
          <div className="lg:col-span-1">
            <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
              {/* Search and Filter */}
              <div className="mb-4">
                <div className="relative mb-3">
                  <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search projects..."
                    className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  />
                </div>
                
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                >
                  <option value="all" className="bg-[#1a0d30] text-white">All Projects</option>
                  <option value="active" className="bg-[#1a0d30] text-white">Active</option>
                  <option value="completed" className="bg-[#1a0d30] text-white">Completed</option>
                  <option value="on_hold" className="bg-[#1a0d30] text-white">On Hold</option>
                </select>
              </div>

              <h2 className="text-lg font-semibold text-white mb-4 flex items-center">
                <FolderOpen size={20} className="mr-2" />
                Projects ({filteredProjects.length})
              </h2>
              
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-16 bg-white/5 rounded-lg animate-pulse"></div>
                  ))}
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="text-center py-8">
                  <FolderOpen size={48} className="mx-auto text-white/20 mb-4" />
                  <p className="text-white/60 text-sm">No projects found</p>
                  <button
                    onClick={() => setShowCreateProject(true)}
                    className="text-[#9333EA] hover:text-[#7C3AED] text-sm font-medium mt-2"
                  >
                    Create your first project
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredProjects.map(project => {
                    const projectTaskCount = tasks.filter(t => t.project_id === project.id).length;
                    const completedTaskCount = tasks.filter(t => t.project_id === project.id && t.status === 'completed').length;
                    const progressPercentage = projectTaskCount > 0 ? Math.round((completedTaskCount / projectTaskCount) * 100) : 0;

                    return (
                      <button
                        key={project.id}
                        onClick={() => setSelectedProject(project)}
                        className={`w-full text-left p-3 rounded-lg transition-all duration-200 ${
                          selectedProject?.id === project.id 
                            ? "bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30" 
                            : "hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-white text-sm truncate">{project.name}</span>
                          <span className={`px-2 py-1 rounded-sm text-xs ${
                            project.status === 'active' ? 'bg-green-500/20 text-green-300' :
                            project.status === 'completed' ? 'bg-blue-500/20 text-blue-300' :
                            project.status === 'on_hold' ? 'bg-orange-500/20 text-orange-300' :
                            'bg-gray-500/20 text-gray-300'
                          }`}>
                            {project.status.replace('_', ' ')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-white/60 mb-2">
                          <span>{projectTaskCount} tasks</span>
                          <span>{progressPercentage}% complete</span>
                        </div>
                        <div className="w-full bg-white/10 rounded-full h-1">
                          <div 
                            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] h-1 rounded-full transition-all duration-300"
                            style={{ width: `${progressPercentage}%` }}
                          ></div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {selectedProject ? (
              <>
                {/* Project Header */}
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 mb-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-1">{selectedProject.name}</h2>
                      <p className="text-white/60">{selectedProject.description || "No description provided"}</p>
                    </div>
                    <div className="flex items-center space-x-2 mt-4 sm:mt-0">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        selectedProject.priority === 'high' ? 'bg-red-500/20 text-red-300' :
                        selectedProject.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                        'bg-green-500/20 text-green-300'
                      }`}>
                        {selectedProject.priority} priority
                      </span>
                      <button className="p-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 transition-all duration-200">
                        <Edit size={16} className="text-white" />
                      </button>
                    </div>
                  </div>

                  {/* Project Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-xl font-bold text-white">{projectTasks.length}</div>
                      <div className="text-white/60 text-sm">Total Tasks</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-green-400">
                        {projectTasks.filter(t => t.status === 'completed').length}
                      </div>
                      <div className="text-white/60 text-sm">Completed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-[#9333EA]">
                        {projectTasks.length > 0 ? 
                          Math.round((projectTasks.filter(t => t.status === 'completed').length / projectTasks.length) * 100) : 0}%
                      </div>
                      <div className="text-white/60 text-sm">Progress</div>
                    </div>
                    <div className="text-center">
                      <div className="text-xl font-bold text-white">
                        {selectedProject.budget ? `£${parseInt(selectedProject.budget).toLocaleString()}` : '—'}
                      </div>
                      <div className="text-white/60 text-sm">Budget</div>
                    </div>
                  </div>
                </div>

                {/* Tab Navigation */}
                <div className="flex space-x-1 mb-6">
                  {[
                    { id: "overview", label: "Overview", icon: BarChart3 },
                    { id: "tasks", label: "Tasks", icon: Target },
                    { id: "files", label: "Files", icon: Paperclip },
                    { id: "team", label: "Team", icon: Users },
                    { id: "timeline", label: "Timeline", icon: Clock }
                  ].map(tab => {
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

                {/* Tab Content */}
                {activeTab === "overview" && (
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Recent Tasks */}
                    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
                      <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                        <Target size={18} className="mr-2" />
                        Recent Tasks
                      </h3>
                      {projectTasks.slice(0, 5).map(task => (
                        <div key={task.id} className="flex items-center justify-between py-3 border-b border-white/10 last:border-0">
                          <div className="flex items-center space-x-3">
                            <div className={`w-3 h-3 rounded-full ${
                              task.status === 'completed' ? 'bg-green-400' :
                              task.status === 'in_progress' ? 'bg-blue-400' :
                              'bg-gray-400'
                            }`}></div>
                            <div>
                              <div className="text-white font-medium text-sm">{task.title}</div>
                              <div className="text-white/60 text-xs">{task.status.replace('_', ' ')}</div>
                            </div>
                          </div>
                          <div className={`px-2 py-1 rounded-sm text-xs ${
                            task.priority === 'high' ? 'bg-red-500/20 text-red-300' :
                            task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                            'bg-green-500/20 text-green-300'
                          }`}>
                            {task.priority}
                          </div>
                        </div>
                      ))}
                      {projectTasks.length === 0 && (
                        <div className="text-center py-8 text-white/60">
                          <Target size={32} className="mx-auto mb-2 opacity-50" />
                          <p className="text-sm">No tasks created yet</p>
                        </div>
                      )}
                    </div>

                    {/* Project Progress */}
                    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
                      <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                        <TrendingUp size={18} className="mr-2" />
                        Project Progress
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-white/80">Overall Completion</span>
                            <span className="text-white">
                              {projectTasks.length > 0 ? 
                                Math.round((projectTasks.filter(t => t.status === 'completed').length / projectTasks.length) * 100) : 0}%
                            </span>
                          </div>
                          <div className="w-full bg-white/10 rounded-full h-2">
                            <div 
                              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] h-2 rounded-full transition-all duration-300"
                              style={{ width: `${projectTasks.length > 0 ? 
                                Math.round((projectTasks.filter(t => t.status === 'completed').length / projectTasks.length) * 100) : 0}%` }}
                            ></div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 pt-4">
                          <div className="text-center">
                            <div className="text-lg font-bold text-gray-400">
                              {projectTasks.filter(t => t.status === 'todo').length}
                            </div>
                            <div className="text-white/60 text-xs">To Do</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-blue-400">
                              {projectTasks.filter(t => t.status === 'in_progress').length}
                            </div>
                            <div className="text-white/60 text-xs">In Progress</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-green-400">
                              {projectTasks.filter(t => t.status === 'completed').length}
                            </div>
                            <div className="text-white/60 text-xs">Completed</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "tasks" && (
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-white">Project Tasks</h3>
                      <button
                        onClick={() => {
                          setTaskForm(prev => ({ ...prev, project_id: selectedProject.id }));
                          setShowCreateTask(true);
                        }}
                        className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
                      >
                        <Plus size={16} />
                        <span>Add Task</span>
                      </button>
                    </div>
                    
                    {projectTasks.length === 0 ? (
                      <div className="text-center py-12">
                        <Target size={48} className="mx-auto text-white/20 mb-4" />
                        <p className="text-white/60 mb-4">No tasks in this project yet</p>
                        <button
                          onClick={() => {
                            setTaskForm(prev => ({ ...prev, project_id: selectedProject.id }));
                            setShowCreateTask(true);
                          }}
                          className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
                        >
                          Create First Task
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {projectTasks.map(task => (
                          <div key={task.id} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all duration-200">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-semibold text-white">{task.title}</h4>
                              <div className="flex items-center space-x-2">
                                <span className={`px-2 py-1 rounded-sm text-xs ${
                                  task.priority === 'high' ? 'bg-red-500/20 text-red-300' :
                                  task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-300' :
                                  'bg-green-500/20 text-green-300'
                                }`}>
                                  {task.priority}
                                </span>
                                <span className={`px-2 py-1 rounded-sm text-xs ${
                                  task.status === 'completed' ? 'bg-green-500/20 text-green-300' :
                                  task.status === 'in_progress' ? 'bg-blue-500/20 text-blue-300' :
                                  'bg-gray-500/20 text-gray-300'
                                }`}>
                                  {task.status.replace('_', ' ')}
                                </span>
                              </div>
                            </div>
                            <p className="text-white/60 text-sm mb-3">{task.description}</p>
                            <div className="flex justify-between items-center text-xs text-white/50">
                              <span>
                                {task.due_date ? `Due: ${new Date(task.due_date).toLocaleDateString()}` : 'No due date'}
                              </span>
                              <span>
                                {task.estimated_hours ? `Est: ${task.estimated_hours}h` : ''}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "files" && (
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-white">Project Files</h3>
                      <button className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
                        <Upload size={16} />
                        <span>Upload File</span>
                      </button>
                    </div>
                    <div className="text-center py-12">
                      <Paperclip size={48} className="mx-auto text-white/20 mb-4" />
                      <p className="text-white/60">File management coming soon</p>
                    </div>
                  </div>
                )}

                {activeTab === "team" && (
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-white">Project Team</h3>
                      <button className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
                        <Users size={16} />
                        <span>Add Member</span>
                      </button>
                    </div>
                    <div className="text-center py-12">
                      <Users size={48} className="mx-auto text-white/20 mb-4" />
                      <p className="text-white/60">Team management coming soon</p>
                    </div>
                  </div>
                )}

                {activeTab === "timeline" && (
                  <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-6">Project Timeline</h3>
                    <div className="text-center py-12">
                      <Clock size={48} className="mx-auto text-white/20 mb-4" />
                      <p className="text-white/60">Timeline view coming soon</p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-12 text-center">
                <FolderOpen size={64} className="mx-auto text-white/20 mb-6" />
                <h2 className="text-xl font-semibold text-white mb-2">No Project Selected</h2>
                <p className="text-white/60 mb-6">Select a project from the sidebar or create a new one to get started</p>
                <button
                  onClick={() => setShowCreateProject(true)}
                  className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
                >
                  Create Your First Project
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Project Modal */}
      {showCreateProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowCreateProject(false)} />
          <div className="relative w-full max-w-lg backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-6">Create New Project</h3>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Project Name</label>
                <input
                  type="text"
                  value={projectForm.name}
                  onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  placeholder="Enter project name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Description</label>
                <textarea
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] resize-none"
                  placeholder="Describe the project"
                  rows="3"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Priority</label>
                  <select
                    value={projectForm.priority}
                    onChange={(e) => setProjectForm({ ...projectForm, priority: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  >
                    <option value="low" className="bg-[#1a0d30] text-white">Low</option>
                    <option value="medium" className="bg-[#1a0d30] text-white">Medium</option>
                    <option value="high" className="bg-[#1a0d30] text-white">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Budget (£)</label>
                  <input
                    type="number"
                    value={projectForm.budget}
                    onChange={(e) => setProjectForm({ ...projectForm, budget: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Start Date</label>
                  <input
                    type="date"
                    value={projectForm.start_date}
                    onChange={(e) => setProjectForm({ ...projectForm, start_date: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">End Date</label>
                  <input
                    type="date"
                    value={projectForm.end_date}
                    onChange={(e) => setProjectForm({ ...projectForm, end_date: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Client Name</label>
                  <input
                    type="text"
                    value={projectForm.client_name}
                    onChange={(e) => setProjectForm({ ...projectForm, client_name: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                    placeholder="Client name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Client Email</label>
                  <input
                    type="email"
                    value={projectForm.client_email}
                    onChange={(e) => setProjectForm({ ...projectForm, client_email: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                    placeholder="client@email.com"
                  />
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateProject(false)}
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
      )}

      {/* Create Task Modal */}
      {showCreateTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setShowCreateTask(false)} />
          <div className="relative w-full max-w-lg backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-6">Create New Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Project</label>
                <select
                  value={taskForm.project_id}
                  onChange={(e) => setTaskForm({ ...taskForm, project_id: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  required
                >
                  <option value="" className="bg-[#1a0d30] text-white">Select a project</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id} className="bg-[#1a0d30] text-white">
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Task Title</label>
                <input
                  type="text"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  placeholder="Enter task title"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Description</label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] resize-none"
                  placeholder="Describe the task"
                  rows="3"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Priority</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  >
                    <option value="low" className="bg-[#1a0d30] text-white">Low</option>
                    <option value="medium" className="bg-[#1a0d30] text-white">Medium</option>
                    <option value="high" className="bg-[#1a0d30] text-white">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Status</label>
                  <select
                    value={taskForm.status}
                    onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  >
                    <option value="todo" className="bg-[#1a0d30] text-white">To Do</option>
                    <option value="in_progress" className="bg-[#1a0d30] text-white">In Progress</option>
                    <option value="completed" className="bg-[#1a0d30] text-white">Completed</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Due Date</label>
                  <input
                    type="date"
                    value={taskForm.due_date}
                    onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/80 mb-2">Estimated Hours</label>
                  <input
                    type="number"
                    value={taskForm.estimated_hours}
                    onChange={(e) => setTaskForm({ ...taskForm, estimated_hours: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                    placeholder="0"
                    min="0"
                    step="0.5"
                  />
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateTask(false)}
                  className="flex-1 backdrop-blur-xl bg-white/10 border border-white/20 text-white py-3 rounded-lg hover:bg-white/20 transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50"
                >
                  {loading ? "Creating..." : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}