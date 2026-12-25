// @ts-nocheck
import { CheckCircle, Code, Palette, Smartphone, Zap, Shield, Search } from "lucide-react";

const iconMap = {
  Code,
  Smartphone,
  Search,
  Zap,
  Shield,
  Palette,
};

export function TechnologySection({ technologies }) {
  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Cutting-Edge
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Technology Stack
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            We use the latest technologies to ensure your website is fast,
            secure, and future-proof
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {technologies.map((tech, index) => {
            const IconComponent = iconMap[tech.icon];
            return (
              <div
                key={index}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-lg flex items-center justify-center">
                    {IconComponent && <IconComponent size={24} className="text-white" />}
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    {tech.name}
                  </h3>
                </div>

                <p className="text-white/70 text-sm mb-4 leading-relaxed">
                  {tech.description}
                </p>

                <ul className="space-y-2">
                  {tech.benefits.map((benefit, benefitIndex) => (
                    <li
                      key={benefitIndex}
                      className="flex items-center space-x-2"
                    >
                      <CheckCircle
                        size={14}
                        className="text-green-400 shrink-0"
                      />
                      <span className="text-white/60 text-sm">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
