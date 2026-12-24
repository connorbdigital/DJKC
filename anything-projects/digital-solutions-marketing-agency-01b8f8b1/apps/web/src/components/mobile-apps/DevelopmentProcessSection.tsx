// @ts-nocheck
import { ArrowRight, CheckCircle } from "lucide-react";

export default function DevelopmentProcessSection({ developmentProcess }) {
  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Our Development
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Process
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            From concept to App Store launch, we guide you through every step
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
          {developmentProcess.map((step, index) => (
            <div
              key={step.step}
              className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 text-center relative"
            >
              <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-xl font-bold">
                  {step.step}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                {step.title}
              </h3>
              <p className="text-white/70 text-sm mb-3 leading-relaxed">
                {step.description}
              </p>
              <div className="text-[#9333EA] text-xs font-medium mb-3">
                {step.duration}
              </div>

              <div className="text-left">
                <div className="text-white/60 text-xs mb-2">Deliverables:</div>
                <ul className="space-y-1">
                  {step.deliverables.map((deliverable, i) => (
                    <li
                      key={i}
                      className="text-white/70 text-xs flex items-center space-x-1"
                    >
                      <CheckCircle
                        size={10}
                        className="text-green-400 shrink-0"
                      />
                      <span>{deliverable}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {index < developmentProcess.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2">
                  <ArrowRight size={20} className="text-white/40" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
