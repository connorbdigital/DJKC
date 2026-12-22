// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, ExternalLink, Calendar, Clock, Users, Star, ChevronLeft, ChevronRight, Tag, Code, Zap, CheckCircle, Quote } from "lucide-react";

export default function ProjectDetailPage({ params }) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [relatedProjects, setRelatedProjects] = useState([]);

  // Sample project data - in a real app, this would come from an API
  const projectData = [
    {
      id: 1,
      title: "EcoCommerce Platform",
      slug: "ecocommerce-platform",
      category: "E-commerce",
      technologies: ["React", "Node.js", "Stripe", "PostgreSQL"],
      description: "Sustainable e-commerce platform featuring carbon-neutral shipping calculations and eco-friendly product recommendations.",
      longDescription: "A comprehensive e-commerce solution built for environmentally conscious businesses. Features include real-time carbon footprint calculations, sustainable packaging options, and AI-powered eco-friendly product recommendations.",
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop",
      gallery: [
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1556745757-8d76bdb6984b?w=800&h=600&fit=crop"
      ],
      client: "GreenLeaf Retail",
      duration: "3 months",
      budget: "£15,000",
      year: "2024",
      status: "Completed",
      features: [
        "Carbon footprint calculator",
        "Sustainable product filtering",
        "Eco-friendly packaging options",
        "Customer sustainability dashboard",
        "Green shipping optimization"
      ],
      results: {
        traffic: "+150%",
        conversion: "+45%",
        sustainability: "Carbon neutral operations"
      },
      testimonial: {
        text: "The platform exceeded our expectations and helped us achieve carbon neutrality while increasing sales.",
        author: "Sarah Johnson",
        position: "CEO, GreenLeaf Retail"
      },
      liveUrl: "https://greenleaf-demo.com",
      githubUrl: null,
      tags: ["Sustainability", "E-commerce", "Analytics"],
      challenge: "GreenLeaf Retail wanted to create an e-commerce platform that would help them achieve carbon neutrality while maintaining competitive pricing and user experience. The main challenge was integrating complex carbon footprint calculations in real-time without affecting site performance.",
      solution: "We developed a sophisticated platform that calculates carbon footprints for every product and shipping option, provides eco-friendly alternatives, and gamifies sustainable shopping through a customer dashboard that tracks environmental impact.",
      timeline: [
        { phase: "Discovery & Planning", duration: "2 weeks", description: "Requirements gathering, market research, and technical planning" },
        { phase: "Design & Prototyping", duration: "3 weeks", description: "UI/UX design, wireframing, and interactive prototypes" },
        { phase: "Development", duration: "8 weeks", description: "Frontend and backend development, API integrations" },
        { phase: "Testing & Launch", duration: "1 week", description: "Quality assurance, performance optimization, and deployment" }
      ]
    },
    {
      id: 2,
      title: "MedConnect Telemedicine App",
      slug: "medconnect-app",
      category: "Mobile App",
      technologies: ["React Native", "Firebase", "WebRTC", "Stripe"],
      description: "HIPAA-compliant telemedicine application enabling secure video consultations and patient management.",
      longDescription: "A secure telemedicine platform connecting patients with healthcare providers through high-quality video calls, appointment scheduling, and integrated health records management.",
      image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=600&h=400&fit=crop",
      gallery: [
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop"
      ],
      client: "HealthTech Solutions",
      duration: "4 months",
      budget: "£25,000",
      year: "2024",
      status: "Completed",
      features: [
        "HD video consultations",
        "Appointment scheduling",
        "Patient health records",
        "Prescription management",
        "Insurance integration"
      ],
      results: {
        users: "10,000+ active users",
        satisfaction: "4.9/5 rating",
        availability: "99.9% uptime"
      },
      testimonial: {
        text: "This app revolutionized how we deliver healthcare to our patients, especially during the pandemic.",
        author: "Dr. Michael Chen",
        position: "Chief Medical Officer"
      },
      liveUrl: null,
      githubUrl: null,
      tags: ["Healthcare", "Security", "Video Calling"],
      challenge: "Creating a HIPAA-compliant telemedicine platform that could handle high-quality video calls while maintaining the highest security standards for patient data.",
      solution: "We built a comprehensive solution using end-to-end encryption for all communications, secure cloud infrastructure, and intuitive interfaces for both patients and healthcare providers.",
      timeline: [
        { phase: "Security Assessment", duration: "1 week", description: "HIPAA compliance review and security architecture planning" },
        { phase: "Design & Prototyping", duration: "3 weeks", description: "User experience design for patients and providers" },
        { phase: "Development", duration: "12 weeks", description: "Cross-platform app development with security focus" },
        { phase: "Testing & Certification", duration: "2 weeks", description: "Security testing, HIPAA compliance verification, and launch" }
      ]
    }
  ];

  const getTechnologyIcon = (tech) => {
    switch (tech) {
      case "React":
      case "React Native":
      case "Vue.js":
      case "Angular":
        return <Code className="w-4 h-4" />;
      case "Node.js":
      case "Python":
      case "Express.js":
        return <Zap className="w-4 h-4" />;
      default:
        return <Tag className="w-4 h-4" />;
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => 
      prev === project.gallery.length - 1 ? 0 : prev + 1
    );
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => 
      prev === 0 ? project.gallery.length - 1 : prev - 1
    );
  };

  useEffect(() => {
    // Simulate API call to fetch project by slug
    setLoading(true);
    setTimeout(() => {
      const foundProject = projectData.find(p => p.slug === params.slug);
      setProject(foundProject);
      
      // Set related projects (same category, excluding current)
      if (foundProject) {
        const related = projectData
          .filter(p => p.category === foundProject.category && p.id !== foundProject.id)
          .slice(0, 3);
        setRelatedProjects(related);
      }
      
      setLoading(false);
    }, 1000);
  }, [params.slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#9333EA] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Project Not Found</h1>
          <p className="text-white/70 mb-6">The project you're looking for doesn't exist.</p>
          <a
            href="/portfolio"
            className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
          >
            Back to Portfolio
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-[#0f0f25] via-[#1a1a3e] to-[#0f0f25] pt-20">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#9333EA]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-12">
        {/* Back Button */}
        <a
          href="/portfolio"
          className="inline-flex items-center space-x-2 text-white/70 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Portfolio</span>
        </a>

        {/* Project Header */}
        <div className="mb-12">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-4">
                <span className="px-3 py-1 bg-[#9333EA]/20 text-[#9333EA] rounded-full text-sm font-medium">
                  {project.category}
                </span>
                <span className="text-white/60 text-sm">{project.year}</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                {project.title}
              </h1>
              
              <p className="text-xl text-white/80 mb-6 leading-relaxed">
                {project.longDescription}
              </p>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                  <div className="flex items-center text-white/60 text-sm mb-1">
                    <Users className="w-4 h-4 mr-1" />
                    Client
                  </div>
                  <div className="text-white font-semibold">{project.client}</div>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                  <div className="flex items-center text-white/60 text-sm mb-1">
                    <Clock className="w-4 h-4 mr-1" />
                    Duration
                  </div>
                  <div className="text-white font-semibold">{project.duration}</div>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                  <div className="flex items-center text-white/60 text-sm mb-1">
                    <Calendar className="w-4 h-4 mr-1" />
                    Completed
                  </div>
                  <div className="text-white font-semibold">{project.year}</div>
                </div>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
                  <div className="flex items-center text-white/60 text-sm mb-1">
                    <Star className="w-4 h-4 mr-1" />
                    Status
                  </div>
                  <div className="text-green-400 font-semibold">{project.status}</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
                  >
                    <ExternalLink className="w-5 h-5" />
                    <span>View Live Site</span>
                  </a>
                )}
                <a
                  href="/book-consultation"
                  className="inline-flex items-center justify-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200"
                >
                  <span>Start Similar Project</span>
                </a>
              </div>
            </div>

            {/* Project Info Sidebar */}
            <div className="w-full lg:w-80 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
              <h3 className="text-white font-semibold text-lg mb-4">Project Details</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-white/60 text-sm mb-2">Technologies Used</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="flex items-center space-x-1 px-3 py-1 bg-white/10 text-white/80 rounded-lg text-sm font-medium"
                      >
                        {getTechnologyIcon(tech)}
                        <span>{tech}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-white/60 text-sm mb-2">Project Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-[#9333EA]/20 text-[#9333EA] rounded-full text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-white/60 text-sm mb-2">Key Results</h4>
                  <div className="space-y-2">
                    {Object.entries(project.results).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-white/80 text-sm capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <span className="text-white font-medium text-sm">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">Project Gallery</h2>
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="relative">
              <img
                src={project.gallery[currentImageIndex]}
                alt={`${project.title} - Image ${currentImageIndex + 1}`}
                className="w-full h-96 object-cover rounded-xl"
              />
              
              {/* Navigation Buttons */}
              {project.gallery.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
              
              {/* Image Indicators */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {project.gallery.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-3 h-3 rounded-full transition-colors ${
                      index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                    }`}
                  />
                ))}
              </div>
            </div>
            
            {/* Thumbnail Strip */}
            {project.gallery.length > 1 && (
              <div className="flex space-x-4 mt-4 overflow-x-auto">
                {project.gallery.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      index === currentImageIndex ? 'border-[#9333EA]' : 'border-transparent'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Project Details Sections */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Challenge */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-white mb-4">The Challenge</h2>
            <p className="text-white/80 leading-relaxed">{project.challenge}</p>
          </div>

          {/* Solution */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-white mb-4">Our Solution</h2>
            <p className="text-white/80 leading-relaxed">{project.solution}</p>
          </div>
        </div>

        {/* Features & Timeline */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Key Features */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Key Features</h2>
            <div className="space-y-3">
              {project.features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-400 shrink-0" />
                  <span className="text-white/80">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Project Timeline */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <h2 className="text-2xl font-bold text-white mb-6">Project Timeline</h2>
            <div className="space-y-4">
              {project.timeline?.map((phase, index) => (
                <div key={index} className="flex space-x-4">
                  <div className="shrink-0 w-8 h-8 bg-[#9333EA] text-white rounded-full flex items-center justify-center text-sm font-semibold">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-white font-semibold">{phase.phase}</h3>
                      <span className="text-white/60 text-sm">{phase.duration}</span>
                    </div>
                    <p className="text-white/70 text-sm">{phase.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Testimonial */}
        <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-8 mb-12">
          <div className="max-w-4xl mx-auto text-center">
            <Quote className="w-12 h-12 text-[#9333EA] mx-auto mb-4" />
            <blockquote className="text-2xl text-white font-medium mb-6 leading-relaxed">
              "{project.testimonial.text}"
            </blockquote>
            <div>
              <div className="text-white font-semibold">{project.testimonial.author}</div>
              <div className="text-white/70">{project.testimonial.position}</div>
            </div>
          </div>
        </div>

        {/* Related Projects */}
        {relatedProjects.length > 0 && (
          <div>
            <h2 className="text-3xl font-bold text-white mb-8 text-center">Related Projects</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {relatedProjects.map((relatedProject) => (
                <div
                  key={relatedProject.id}
                  className="group bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden hover:border-[#9333EA]/50 transition-all duration-300 hover:transform hover:scale-105"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={relatedProject.image}
                      alt={relatedProject.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-2">{relatedProject.title}</h3>
                    <p className="text-white/70 text-sm mb-4">{relatedProject.description}</p>
                    <a
                      href={`/portfolio/${relatedProject.slug}`}
                      className="inline-flex items-center space-x-2 text-[#9333EA] hover:text-white transition-colors"
                    >
                      <span>View Project</span>
                      <ArrowLeft className="w-4 h-4 rotate-180" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
            <h2 className="text-3xl font-bold text-white mb-4">
              Interested in a Similar Project?
            </h2>
            <p className="text-white/80 text-lg mb-6">
              Let's discuss how we can create something amazing for your business.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/book-consultation"
                className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-8 py-4 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105"
              >
                Book Free Consultation
              </a>
              <a
                href="/portfolio"
                className="backdrop-blur-xl bg-white/10 border border-white/20 text-white px-8 py-4 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200"
              >
                View More Projects
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}