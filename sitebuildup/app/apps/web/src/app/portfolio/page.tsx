// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  ExternalLink,
  Calendar,
  Tag,
  ArrowRight,
  Eye,
  Code,
  Zap,
  Star,
} from "lucide-react";
import Header from "@/components/Header";
import { BUSINESS, CASE_STUDIES } from "@/data/business";
import { SERVICE_COUNT, TIER_COUNT } from "@/data/priceList";
import Footer from "@/components/Footer";

export default function PortfolioPage() {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedTechnology, setSelectedTechnology] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid or list

  /* Nothing published, on purpose.
     This page used to list six projects that never happened — "EcoCommerce
     Platform", "MedConnect Telemedicine App", a "RestaurantPro POS System" with a
     live URL — each with a five-star testimonial and a revenue figure, none of
     which a client had ever said. Invented reviews are a trading-standards problem
     as well as a trust one, so the list is `CASE_STUDIES` in data/business.ts,
     which stays empty until there is a named client, a live URL and a dated metric
     measured a stated way. The page says so rather than filling the space. */
  const projectData = CASE_STUDIES;

  const categories = [
    { value: "all", label: "All Projects", count: projectData.length },
    {
      value: "Web Application",
      label: "Web Apps",
      count: projectData.filter((p) => p.category === "Web Application").length,
    },
    {
      value: "Mobile App",
      label: "Mobile Apps",
      count: projectData.filter((p) => p.category === "Mobile App").length,
    },
    {
      value: "E-commerce",
      label: "E-commerce",
      count: projectData.filter((p) => p.category === "E-commerce").length,
    },
  ];

  const technologies = [
    { value: "all", label: "All Technologies" },
    { value: "React", label: "React" },
    { value: "React Native", label: "React Native" },
    { value: "Vue.js", label: "Vue.js" },
    { value: "Angular", label: "Angular" },
    { value: "Node.js", label: "Node.js" },
    { value: "Python", label: "Python" },
    { value: "PostgreSQL", label: "PostgreSQL" },
    { value: "MongoDB", label: "MongoDB" },
  ];

  useEffect(() => {
    // Simulate API call
    setLoading(true);
    setTimeout(() => {
      setProjects(projectData);
      setFilteredProjects(projectData);
      setLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    let filtered = projects;

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (project) => project.category === selectedCategory,
      );
    }

    // Filter by technology
    if (selectedTechnology !== "all") {
      filtered = filtered.filter((project) =>
        project.technologies.includes(selectedTechnology),
      );
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (project) =>
          project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          project.description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          project.technologies.some((tech) =>
            tech.toLowerCase().includes(searchTerm.toLowerCase()),
          ) ||
          project.tags.some((tag) =>
            tag.toLowerCase().includes(searchTerm.toLowerCase()),
          ),
      );
    }

    setFilteredProjects(filtered);
  }, [projects, selectedCategory, selectedTechnology, searchTerm]);

  const clearFilters = () => {
    setSelectedCategory("all");
    setSelectedTechnology("all");
    setSearchTerm("");
  };

  const getTechnologyIcon = (tech) => {
    switch (tech) {
      case "React":
      case "React Native":
      case "Vue.js":
      case "Angular":
        return <Code className="w-3 h-3" />;
      case "Node.js":
      case "Python":
      case "Express.js":
        return <Zap className="w-3 h-3" />;
      default:
        return <Tag className="w-3 h-3" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "text-green-400 bg-green-400/20";
      case "In Progress":
        return "text-yellow-400 bg-yellow-400/20";
      case "Planning":
        return "text-blue-400 bg-blue-400/20";
      default:
        return "text-gray-400 bg-gray-400/20";
    }
  };

  return (
    <>
      <Header />
      <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25]">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Our Portfolio
            </h1>
            <p className="text-xl text-white/80 max-w-3xl mx-auto mb-8">
              Discover our latest projects showcasing innovative solutions
              across web development, mobile applications, and digital
              transformation initiatives.
            </p>

            {/* Facts, not claims. These four are checkable: the founding year, the
                price list, and the length of the call. The invented "50+ projects /
                40+ clients / 3 years / 98% success rate" that used to sit here were
                not — and a portfolio page is the worst place to be caught at it. */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="text-2xl font-bold text-white">{BUSINESS.foundedYear}</div>
                <div className="text-white/70 text-sm">Trading since</div>
              </div>
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="text-2xl font-bold text-white">{SERVICE_COUNT}</div>
                <div className="text-white/70 text-sm">Services priced</div>
              </div>
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="text-2xl font-bold text-white">{TIER_COUNT}</div>
                <div className="text-white/70 text-sm">Fixed-price tiers</div>
              </div>
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                <div className="text-2xl font-bold text-white">30 min</div>
                <div className="text-white/70 text-sm">Free call, no obligation</div>
              </div>
            </div>
          </div>

          {/* Filters — hidden while there is nothing to filter */}
          <div
            className={`bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8 ${
              projectData.length === 0 ? "hidden" : ""
            }`}
          >
            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50 w-5 h-5" />
              <input
                type="text"
                placeholder="Search projects, technologies, or features..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl pl-12 pr-4 py-4 text-white placeholder-white/50 focus:outline-hidden focus:ring-2 focus:ring-[#9333EA] focus:border-transparent"
              />
            </div>

            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              {/* Category Filter */}
              <div className="flex flex-wrap gap-2">
                <span className="text-white/70 text-sm font-medium mr-2 flex items-center">
                  <Filter className="w-4 h-4 mr-1" />
                  Category:
                </span>
                {categories.map((category) => (
                  <button
                    key={category.value}
                    onClick={() => setSelectedCategory(category.value)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      selectedCategory === category.value
                        ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                  >
                    {category.label} ({category.count})
                  </button>
                ))}
              </div>

              {/* Technology Filter */}
              <div className="flex items-center gap-4">
                <select
                  value={selectedTechnology}
                  onChange={(e) => setSelectedTechnology(e.target.value)}
                  className="bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
                >
                  {technologies.map((tech) => (
                    <option
                      key={tech.value}
                      value={tech.value}
                      className="bg-[#1a1a3e] text-white"
                    >
                      {tech.label}
                    </option>
                  ))}
                </select>

                {/* View Mode Toggle */}
                <div className="flex bg-white/10 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`px-3 py-1 rounded-sm text-sm font-medium transition-colors ${
                      viewMode === "grid"
                        ? "bg-[#9333EA] text-white"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    Grid
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`px-3 py-1 rounded-sm text-sm font-medium transition-colors ${
                      viewMode === "list"
                        ? "bg-[#9333EA] text-white"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    List
                  </button>
                </div>

                {/* Clear Filters */}
                {(selectedCategory !== "all" ||
                  selectedTechnology !== "all" ||
                  searchTerm) && (
                  <button
                    onClick={clearFilters}
                    className="text-white/70 hover:text-white text-sm font-medium underline"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Projects Grid/List */}
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-8 h-8 border-2 border-[#9333EA] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : projectData.length === 0 ? (
            <div className="text-center py-20 max-w-2xl mx-auto">
              <div className="text-6xl mb-4">📋</div>
              <h3 className="text-2xl font-bold text-white mb-2">
                No case studies published yet
              </h3>
              <p className="text-white/70 mb-6">
                We publish one only when the client agrees to be named, the site is
                live, and the result was measured a way we can explain. That is a
                short list, and it is short because we would rather show nothing
                than a story we cannot evidence. Ask on the call and we will walk
                you through recent builds, screenshots and all.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href="/book-consultation"
                  className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
                >
                  Book the free 30-minute call
                </a>
                <a
                  href="/contact"
                  className="bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-colors"
                >
                  Ask for references
                </a>
              </div>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-white mb-2">
                No projects found
              </h3>
              <p className="text-white/70 mb-6">
                Try adjusting your filters or search terms
              </p>
              <button
                onClick={clearFilters}
                className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div
              className={`${
                viewMode === "grid"
                  ? "grid md:grid-cols-2 lg:grid-cols-3 gap-8"
                  : "space-y-6"
              }`}
            >
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className={`group bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden hover:border-[#9333EA]/50 transition-all duration-300 hover:transform hover:scale-105 ${
                    viewMode === "list" ? "flex" : ""
                  }`}
                >
                  {/* Project Image */}
                  <div
                    className={`relative overflow-hidden ${
                      viewMode === "list"
                        ? "w-1/3 shrink-0"
                        : "aspect-video"
                    }`}
                  >
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Quick Actions */}
                    <div className="absolute top-4 right-4 flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 bg-white/20 backdrop-blur-sm rounded-lg text-white hover:bg-white/30 transition-colors"
                          title="View Live Site"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <a
                        href={`/portfolio/${project.slug}`}
                        className="p-2 bg-[#9333EA]/80 backdrop-blur-sm rounded-lg text-white hover:bg-[#9333EA] transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </a>
                    </div>

                    {/* Status Badge */}
                    <div className="absolute bottom-4 left-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}
                      >
                        {project.status}
                      </span>
                    </div>
                  </div>

                  {/* Project Info */}
                  <div className={`p-6 ${viewMode === "list" ? "flex-1" : ""}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300">
                          {project.title}
                        </h3>
                        <p className="text-[#9333EA] text-sm font-medium">
                          {project.category}
                        </p>
                      </div>
                      <div className="flex items-center text-white/60 text-sm">
                        <Calendar className="w-4 h-4 mr-1" />
                        {project.year}
                      </div>
                    </div>

                    <p className="text-white/80 text-sm mb-4 line-clamp-2">
                      {project.description}
                    </p>

                    {/* Technologies */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="flex items-center space-x-1 px-2 py-1 bg-white/10 text-white/80 rounded-md text-xs font-medium"
                        >
                          {getTechnologyIcon(tech)}
                          <span>{tech}</span>
                        </span>
                      ))}
                      {project.technologies.length > 4 && (
                        <span className="px-2 py-1 bg-white/10 text-white/60 rounded-md text-xs">
                          +{project.technologies.length - 4} more
                        </span>
                      )}
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 mb-4">
                      {project.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-[#9333EA]/20 text-[#9333EA] rounded-full text-xs font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Client & Rating */}
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-white/60 text-xs">Client</p>
                        <p className="text-white text-sm font-medium">
                          {project.client}
                        </p>
                      </div>
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-4 h-4 text-yellow-400 fill-current"
                          />
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <a
                      href={`/portfolio/${project.slug}`}
                      className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 px-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 flex items-center justify-center space-x-2"
                    >
                      <span>View Project</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Call to Action */}
          <div className="mt-16 text-center">
            <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8">
              <h2 className="text-3xl font-bold text-white mb-4">
                Ready to Start Your Project?
              </h2>
              <p className="text-white/80 text-lg mb-6">
                Let's discuss how we can bring your digital vision to life with
                our expertise and creativity.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <a
                  href="/book-consultation"
                  className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105"
                >
                  Book Free Consultation
                </a>
                <a
                  href="/contact"
                  className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200"
                >
                  Get in Touch
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
