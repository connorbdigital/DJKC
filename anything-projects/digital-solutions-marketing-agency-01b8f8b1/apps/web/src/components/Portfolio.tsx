// @ts-nocheck
import {
  ExternalLink,
  ArrowRight,
  Code,
  Zap,
  Tag,
  Star,
  TrendingUp,
  Brain,
  Smartphone,
  Shield,
  Globe,
} from "lucide-react";

export default function Portfolio() {
  // Current market insights from 2024-2025
  const marketInsights = [
    {
      title: "AI Integration Surge",
      value: "+230%",
      description: "AI implementations in web apps increased by 230% in 2024",
      icon: Brain,
      trend: "up",
    },
    {
      title: "PWA Adoption",
      value: "£10.4B",
      description:
        "Progressive Web Apps market projected to reach £10.4B by 2027",
      icon: Smartphone,
      trend: "up",
    },
    {
      title: "5G Deployment",
      value: "1.4B",
      description: "1.4 billion devices expected on 5G networks by 2025",
      icon: Globe,
      trend: "up",
    },
    {
      title: "Cybersecurity Focus",
      value: "+45%",
      description: "Security investment increased 45% following major breaches",
      icon: Shield,
      trend: "up",
    },
  ];

  const projects = [
    {
      title: "EcoCommerce Platform",
      slug: "ecocommerce-platform",
      description:
        "AI-powered sustainable e-commerce platform with carbon-neutral shipping calculations and eco-friendly recommendations built with Next.js 14",
      image:
        "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop&q=80",
      category: "E-commerce",
      results: "+150% conversions",
      tech: ["Next.js 14", "AI/ML", "Stripe", "Vercel"],
      year: "2024",
      status: "Recently Completed",
      insights:
        "Leveraged AI for personalised product recommendations, resulting in 40% higher basket values",
    },
    {
      title: "MedConnect Telemedicine",
      slug: "medconnect-app",
      description:
        "HIPAA-compliant telemedicine application with secure video consultations, AI diagnostics, and patient management using React Native",
      image:
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=600&h=400&fit=crop&q=80",
      category: "Healthcare",
      results: "25K+ users",
      tech: ["React Native", "WebRTC", "AI Diagnostics", "Blockchain"],
      year: "2024",
      status: "Recently Completed",
      insights:
        "Implemented blockchain for secure health records, reducing data breaches by 95%",
    },
    {
      title: "FinanceFlow AI Dashboard",
      slug: "financeflow-dashboard",
      description:
        "Advanced AI-powered financial analytics dashboard with predictive modelling, real-time fraud detection, and automated ESG reporting",
      image:
        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop&q=80",
      category: "FinTech",
      results: "94% accuracy",
      tech: ["Python", "TensorFlow", "React", "AWS"],
      year: "2024",
      status: "Recently Completed",
      insights:
        "AI models now detect fraud 3x faster than traditional methods, saving £2M annually",
    },
    {
      title: "SmartCity IoT Network",
      slug: "smartcity-iot",
      description:
        "5G-enabled IoT ecosystem for smart city management with edge computing, digital twins, and real-time analytics for urban optimisation",
      image:
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop&q=80",
      category: "Smart Cities",
      results: "35% efficiency gain",
      tech: ["IoT", "5G", "Edge Computing", "Digital Twins"],
      year: "2024",
      status: "Recently Completed",
      insights:
        "5G connectivity reduced latency by 90%, enabling real-time traffic optimisation",
    },
  ];

  const getTechnologyIcon = (tech) => {
    switch (tech) {
      case "React":
      case "React Native":
      case "Next.js 14":
        return <Code className="w-3 h-3" />;
      case "AI/ML":
      case "AI Diagnostics":
      case "TensorFlow":
        return <Brain className="w-3 h-3" />;
      case "5G":
      case "IoT":
        return <Globe className="w-3 h-3" />;
      case "Python":
      case "Node.js":
        return <Zap className="w-3 h-3" />;
      default:
        return <Tag className="w-3 h-3" />;
    }
  };

  return (
    <section id="portfolio" className="py-20 px-6 relative">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-[#4F46E5]/10 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-6xl font-bold text-white mb-6">
            Featured{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Projects
            </span>
          </h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto mb-8">
            Discover our latest work showcasing cutting-edge solutions with
            2024's most advanced technologies
          </p>

          {/* Market Insights Section */}
          <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-6 max-w-6xl mx-auto mb-12">
            <h3 className="text-white font-semibold text-xl mb-6 flex items-center justify-center">
              <TrendingUp className="mr-2" size={24} />
              2024-2025 Tech Market Insights
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {marketInsights.map((insight, index) => (
                <div
                  key={index}
                  className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-xl p-4 text-center"
                >
                  <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-3">
                    <insight.icon size={24} className="text-white" />
                  </div>
                  <div className="text-2xl font-bold text-white mb-1">
                    {insight.value}
                  </div>
                  <div className="text-white font-semibold text-sm mb-2">
                    {insight.title}
                  </div>
                  <div className="text-white/70 text-xs leading-relaxed">
                    {insight.description}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 text-center">
              <p className="text-white/60 text-sm">
                ✨ <strong>Key Trend:</strong> AI integration and 5G adoption
                are driving unprecedented innovation in web development
              </p>
            </div>
          </div>

          {/* View Full Portfolio CTA */}
          <div className="bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-2xl p-6 max-w-2xl mx-auto mb-12">
            <h3 className="text-white font-semibold text-lg mb-2">
              ✨ Explore Our Complete Portfolio
            </h3>
            <p className="text-white/80 mb-4">
              View detailed case studies, interactive galleries, and
              comprehensive project insights from our latest work.
            </p>
            <a
              href="/portfolio"
              className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 transform hover:scale-105"
            >
              <span>View Full Portfolio</span>
              <ArrowRight size={16} />
            </a>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {projects.map((project, index) => (
            <div
              key={index}
              className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl overflow-hidden hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
            >
              {/* Project Image */}
              <div className="relative overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent"></div>

                {/* Category Badge */}
                <div className="absolute top-4 left-4">
                  <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-3 py-1 rounded-full text-sm font-semibold">
                    {project.category}
                  </span>
                </div>

                {/* Results Badge */}
                <div className="absolute top-4 right-4">
                  <span className="backdrop-blur-xl bg-white/20 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    {project.results}
                  </span>
                </div>

                {/* Status & Year */}
                <div className="absolute bottom-4 left-4 flex items-center space-x-2">
                  <span className="px-2 py-1 bg-green-400/20 text-green-400 rounded-full text-xs font-medium">
                    {project.status}
                  </span>
                  <span className="px-2 py-1 bg-white/20 text-white rounded-full text-xs font-medium">
                    {project.year}
                  </span>
                </div>
              </div>

              {/* Project Content */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-bold text-white group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300">
                    {project.title}
                  </h3>
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className="w-3 h-3 text-yellow-400 fill-current"
                      />
                    ))}
                  </div>
                </div>

                <p className="text-white/80 mb-4 line-clamp-2">
                  {project.description}
                </p>

                {/* Tech Stack */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tech.map((tech, techIndex) => (
                    <span
                      key={techIndex}
                      className="flex items-center space-x-1 bg-white/10 text-white/80 px-2 py-1 rounded-sm text-xs font-medium"
                    >
                      {getTechnologyIcon(tech)}
                      <span>{tech}</span>
                    </span>
                  ))}
                </div>

                {/* Key Insight */}
                {project.insights && (
                  <div className="bg-linear-to-r from-[#9333EA]/10 to-[#4F46E5]/10 rounded-lg p-3 mb-4 border border-[#9333EA]/20">
                    <div className="flex items-start space-x-2">
                      <TrendingUp
                        size={16}
                        className="text-[#9333EA] mt-0.5 shrink-0"
                      />
                      <p className="text-white/90 text-sm leading-relaxed">
                        {project.insights}
                      </p>
                    </div>
                  </div>
                )}

                {/* View Project Button */}
                <a
                  href={`/portfolio/${project.slug}`}
                  className="flex items-center space-x-2 text-white group-hover:text-[#9333EA] transition-colors duration-300"
                >
                  <span className="font-semibold">View Project Details</span>
                  <ArrowRight
                    size={16}
                    className="group-hover:translate-x-1 transition-transform duration-300"
                  />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* View All Projects CTA */}
        <div className="text-center mt-16">
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-white mb-4">
              Ready to Start Your Project?
            </h3>
            <p className="text-white/80 mb-6">
              Let's collaborate to bring your digital vision to life with
              cutting-edge 2024 technology including AI integration, 5G
              optimization, and advanced security measures.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/portfolio"
                className="inline-flex items-center justify-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/20 transition-all duration-200"
              >
                <span>View All Projects</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="/book-consultation"
                className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <span>Book Free Consultation</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
