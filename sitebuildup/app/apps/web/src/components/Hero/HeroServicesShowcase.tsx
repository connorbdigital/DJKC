// @ts-nocheck
import {
  Code,
  Paintbrush,
  Brain,
  TrendingUp,
  Smartphone,
  Shield,
  ArrowRight,
} from "lucide-react";
import { fromLabel } from "@/data/priceList";

export function HeroServicesShowcase() {
  const services = [
    {
      icon: Code,
      title: "Web Development",
      description:
        "Custom websites and web applications with modern technologies",
      price: fromLabel("web-development"),
      gradient: "from-[#9333EA]/20 via-[#4F46E5]/10 to-transparent",
      glowGradient: "from-[#9333EA]/10 to-[#4F46E5]/10",
      borderColor: "border-[#9333EA]/40",
      iconGradient: "from-[#9333EA] to-[#4F46E5]",
      priceColor: "text-[#9333EA]",
    },
    {
      icon: Smartphone,
      title: "Mobile Apps",
      description: "Native iOS & Android apps with seamless user experiences",
      price: fromLabel("mobile-app-development"),
      gradient: "from-[#4F46E5]/20 via-[#06B6D4]/10 to-transparent",
      glowGradient: "from-[#4F46E5]/10 to-[#06B6D4]/10",
      borderColor: "border-[#4F46E5]/40",
      iconGradient: "from-[#4F46E5] to-[#06B6D4]",
      priceColor: "text-[#4F46E5]",
    },
    {
      icon: Brain,
      title: "AI & Automation",
      description: "Intelligent chatbots and process automation solutions",
      price: fromLabel("ai-chatbot-integration"),
      gradient: "from-[#06B6D4]/20 via-[#8B5CF6]/10 to-transparent",
      glowGradient: "from-[#06B6D4]/10 to-[#8B5CF6]/10",
      borderColor: "border-[#06B6D4]/40",
      iconGradient: "from-[#06B6D4] to-[#8B5CF6]",
      priceColor: "text-[#06B6D4]",
    },
    {
      icon: TrendingUp,
      title: "Digital Marketing",
      description: "SEO, social media, and performance advertising strategies",
      price: fromLabel("seo-marketing"),
      gradient: "from-[#8B5CF6]/20 via-[#EC4899]/10 to-transparent",
      glowGradient: "from-[#8B5CF6]/10 to-[#EC4899]/10",
      borderColor: "border-[#8B5CF6]/40",
      iconGradient: "from-[#8B5CF6] to-[#EC4899]",
      priceColor: "text-[#8B5CF6]",
    },
    {
      icon: Paintbrush,
      title: "UI/UX Design",
      description: "User-centered design creating engaging digital experiences",
      price: fromLabel("design-services"),
      gradient: "from-[#EC4899]/20 via-[#F59E0B]/10 to-transparent",
      glowGradient: "from-[#EC4899]/10 to-[#F59E0B]/10",
      borderColor: "border-[#EC4899]/40",
      iconGradient: "from-[#EC4899] to-[#F59E0B]",
      priceColor: "text-[#EC4899]",
    },
    {
      icon: Shield,
      title: "Hosting & Support",
      description: "Hosting, maintenance and the support plan that keeps it up",
      price: fromLabel("hosting-support"),
      gradient: "from-[#F59E0B]/20 via-[#EF4444]/10 to-transparent",
      glowGradient: "from-[#F59E0B]/10 to-[#EF4444]/10",
      borderColor: "border-[#F59E0B]/40",
      iconGradient: "from-[#F59E0B] to-[#EF4444]",
      priceColor: "text-[#F59E0B]",
    },
  ];

  return (
    <div className="mt-16 pt-8 border-t border-white/10">
      <div className="text-center mb-12">
        <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
          Complete Digital Solutions
        </h2>
        <p className="text-white/80 text-lg max-w-2xl mx-auto">
          From concept to launch, we provide everything you need to succeed
          online
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {services.map((service, index) => (
          <div
            key={index}
            className={`group relative backdrop-blur-xl bg-linear-to-br ${service.gradient} border border-white/20 rounded-2xl p-4 sm:p-6 hover:${service.borderColor} transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer overflow-hidden`}
          >
            {/* Animated background overlay */}
            <div
              className={`absolute inset-0 bg-linear-to-r ${service.glowGradient} rounded-2xl blur-lg group-hover:blur-xl transition-all duration-500 opacity-0 group-hover:opacity-100`}
            ></div>

            {/* Shimmer effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-700">
              <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/10 to-transparent transform -skew-x-12 translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000 ease-out"></div>
            </div>

            <div className="relative z-10">
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 bg-linear-to-r ${service.iconGradient} rounded-xl flex items-center justify-center mb-4 shadow-lg group-hover:shadow-xl transition-shadow duration-300`}
              >
                <service.icon
                  size={24}
                  className="text-white group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-white/95">
                {service.title}
              </h3>
              <p className="text-white/70 text-sm leading-relaxed mb-4 group-hover:text-white/80 transition-colors duration-300">
                {service.description}
              </p>
              <div className="flex items-center justify-between">
                <div className={`${service.priceColor} text-sm font-medium`}>
                  {service.price}
                </div>
                <ArrowRight
                  size={16}
                  className="text-white/40 group-hover:text-white/70 group-hover:translate-x-1 transition-all duration-300"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mt-12">
        <a
          href="/services"
          className="group inline-flex items-center space-x-2 text-white hover:text-[#9333EA] transition-colors duration-300"
        >
          <span className="text-lg font-medium">
            View All Services & Pricing
          </span>
          <ArrowRight
            size={20}
            className="group-hover:translate-x-2 transition-transform duration-300"
          />
        </a>
      </div>
    </div>
  );
}
