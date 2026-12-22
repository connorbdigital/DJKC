// @ts-nocheck
import { Lightbulb, Users, TrendingUp } from "lucide-react";

export default function Features() {
  const features = [
    {
      icon: Lightbulb,
      title: "Innovative Solutions",
      description: "Cutting-edge technologies and strategies to keep you ahead of the competition",
      gradient: "from-[#9333EA] to-[#4F46E5]"
    },
    {
      icon: Users,
      title: "Expert Team",
      description: "Dedicated professionals with years of experience in digital transformation",
      gradient: "from-[#4F46E5] to-[#9333EA]"
    },
    {
      icon: TrendingUp,
      title: "Measurable Results",
      description: "Data-driven approaches that deliver tangible outcomes for your business",
      gradient: "from-[#9333EA] to-[#4F46E5]"
    }
  ];

  return (
    <section className="py-20 px-6 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-6xl font-bold text-white mb-6">
            Why Choose{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Digital Solutions
            </span>
          </h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            We combine innovation, expertise, and proven methodologies to deliver exceptional digital experiences
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
              >
                {/* Icon */}
                <div className={`w-16 h-16 bg-linear-to-r ${feature.gradient} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon size={32} className="text-white" />
                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-linear-to-r group-hover:from-[#9333EA] group-hover:to-[#4F46E5] group-hover:bg-clip-text transition-all duration-300">
                  {feature.title}
                </h3>
                <p className="text-white/80 leading-relaxed">
                  {feature.description}
                </p>

                {/* Hover gradient border */}
                <div className={`absolute inset-0 bg-linear-to-r ${feature.gradient} rounded-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300 -z-10`}></div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}