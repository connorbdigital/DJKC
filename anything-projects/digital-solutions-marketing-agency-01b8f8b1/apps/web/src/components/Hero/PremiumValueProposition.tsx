// @ts-nocheck
import {
  Target,
  TrendingUp,
  Shield,
  Clock,
  Users,
  CheckCircle,
  Award,
  Zap,
} from "lucide-react";

export function PremiumValueProposition() {
  return (
    <div className="mt-16 px-4 sm:px-0">
      {/* Main Value Proposition */}
      <div className="backdrop-blur-xl bg-linear-to-br from-white/10 via-white/5 to-white/10 border border-white/20 rounded-3xl p-8 mb-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
            Why Choose Our{" "}
            <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Enterprise Solutions
            </span>
          </h2>
          <p className="text-white/80 text-lg max-w-2xl mx-auto">
            We don't just build websites - we architect digital ecosystems that
            transform your business operations and accelerate growth.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <ValuePillar
            icon={Target}
            title="Strategic Partnership"
            description="Dedicated project teams with C-level strategy input"
            color="text-[#9333EA]"
          />
          <ValuePillar
            icon={TrendingUp}
            title="Measurable ROI"
            description="Guaranteed performance metrics with 300%+ average returns"
            color="text-[#06B6D4]"
          />
          <ValuePillar
            icon={Shield}
            title="Enterprise Security"
            description="Bank-grade security with SOC2 and ISO27001 compliance"
            color="text-[#4F46E5]"
          />
          <ValuePillar
            icon={Clock}
            title="White-Glove Service"
            description="24/7 priority support with 99.9% uptime SLA"
            color="text-[#9333EA]"
          />
        </div>
      </div>

      {/* Process Excellence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ProcessHighlight
          icon={Users}
          title="Dedicated Project Teams"
          description="Senior developers, UX specialists, and project managers assigned exclusively to your success."
          features={[
            "Technical Lead with 10+ years experience",
            "Dedicated UI/UX Designer",
            "Project Manager & QA Specialist",
            "Direct access to CTO for strategy",
          ]}
        />

        <ProcessHighlight
          icon={Award}
          title="Proven Delivery Framework"
          description="Our proprietary methodology ensures on-time, on-budget delivery with exceptional quality."
          features={[
            "Discovery & Strategy Phase (Week 1-2)",
            "Iterative Development Cycles",
            "Continuous Integration & Testing",
            "Staged Deployment & Optimization",
          ]}
        />
      </div>
    </div>
  );
}

function ValuePillar({ icon: Icon, title, description, color }) {
  return (
    <div className="text-center group">
      <div className="flex justify-center mb-4">
        <div className="p-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl group-hover:border-white/40 transition-all duration-300">
          <Icon className={`w-8 h-8 ${color}`} />
        </div>
      </div>
      <h3 className="text-white font-semibold mb-2">{title}</h3>
      <p className="text-white/70 text-sm leading-relaxed">{description}</p>
    </div>
  );
}

function ProcessHighlight({ icon: Icon, title, description, features }) {
  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/20 rounded-2xl p-6">
      <div className="flex items-start space-x-4 mb-4">
        <div className="p-2 bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 rounded-xl">
          <Icon className="w-6 h-6 text-[#9333EA]" />
        </div>
        <div>
          <h3 className="text-white text-lg font-semibold mb-2">{title}</h3>
          <p className="text-white/70 text-sm mb-4">{description}</p>
        </div>
      </div>

      <div className="space-y-2">
        {features.map((feature, index) => (
          <div key={index} className="flex items-start space-x-3">
            <CheckCircle className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
            <span className="text-white/80 text-sm">{feature}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
