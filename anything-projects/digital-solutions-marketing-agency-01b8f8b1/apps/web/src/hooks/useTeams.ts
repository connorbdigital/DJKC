// @ts-nocheck
"use client";
import { useState, useEffect } from "react";

export default function useTeams(user) {
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateTeam, setShowCreateTeam] = useState(false);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const [teamForm, setTeamForm] = useState({
    name: "",
    description: "",
    plan_type: "starter",
  });
  const [projectForm, setProjectForm] = useState({
    team_id: "",
    name: "",
    description: "",
    priority: "medium",
    start_date: "",
    end_date: "",
    budget: "",
  });

  useEffect(() => {
    if (user) {
      fetchTeams();
      fetchProjects();
    }
  }, [user]);

  const fetchTeams = async () => {
    try {
      const response = await fetch("/api/teams");
      const data = await response.json();
      if (data.success) {
        setTeams(data.teams);
        if (data.teams.length > 0 && !selectedTeam) {
          setSelectedTeam(data.teams[0]);
        }
      } else {
        setError(data.error || "Failed to fetch teams");
      }
    } catch (err) {
      setError("Network error while fetching teams");
    }
  };

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/projects");
      const data = await response.json();
      if (data.success) {
        setProjects(data.projects);
      }
    } catch (err) {
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(teamForm),
      });
      const data = await response.json();
      if (data.success) {
        setTeams([data.team, ...teams]);
        setSelectedTeam(data.team);
        setShowCreateTeam(false);
        setTeamForm({ name: "", description: "", plan_type: "starter" });
      } else {
        setError(data.error || "Failed to create team");
      }
    } catch (err) {
      setError("Network error while creating team");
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
        body: JSON.stringify(projectForm),
      });

      const data = await response.json();

      if (data.success) {
        setProjects([data.project, ...projects]);
        setShowCreateProject(false);
        setProjectForm({
          team_id: "",
          name: "",
          description: "",
          priority: "medium",
          start_date: "",
          end_date: "",
          budget: "",
        });
        fetchProjects(); // Refresh to get updated counts
      } else {
        setError(data.error || "Failed to create project");
      }
    } catch (err) {
      setError("Network error while creating project");
    } finally {
      setLoading(false);
    }
  };

  return {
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
  };
}
