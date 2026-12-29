// @ts-nocheck
import { Shield, Award, Users, TrendingUp, Clock, Star } from "lucide-react";

export function HeroTrustIndicators() {
  return (
    <div className="mt-12 px-4 sm:px-0">
      {/* Tech stack row — real tools, no invented client logos */}
      <div className="mb-8">
        <p className="text-white/60 text-sm text-center lg:text-left mb-4">
          Built with industry-standard technology:
        </p>
        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 opacity-70">
          {[
            "React",
            "Next.js",
            "React Native",
            "Stripe",
            "OpenAI",
            "n8n",
            "PostgreSQL",
          ].map((tech) => (
            <span
              key={tech}
              className="h-8 px-4 bg-white/10 border border-white/15 rounded-lg flex items-center"
            >
              <span className="text-white/80 text-xs font-semibold">
                {tech}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Trust Metrics — honest, verifiable facts only */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <TrustMetric
          icon={TrendingUp}
          value="2019"
          label="Founded"
          color="text-[#9333EA]"
        />
        <TrustMetric
          icon={Award}
          value="6"
          label="Core Services"
          color="text-[#06B6D4]"
        />
        <TrustMetric
          icon={Star}
          value="33"
          label="Free Guides"
          color="text-[#4F46E5]"
        />
        <TrustMetric
          icon={Clock}
          value="30 min"
          label="Free Strategy Call"
          color="text-[#9333EA]"
        />
        <TrustMetric
          icon={Shield}
          value="Fixed"
          label="Price Quotes"
          color="text-[#06B6D4]"
        />
        <TrustMetric
          icon={Users}
          value="1 day"
          label="Response Time"
          color="text-[#4F46E5]"
        />
      </div>

      {/* Security & Compliance Badges */}
      <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-6">
        <div className="flex items-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg px-3 py-2">
          <Shield className="w-4 h-4 text-blue-400" />
          <span className="text-white/80 text-xs font-medium">
            GDPR Compliant
          </span>
        </div>
        <div className="flex items-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg px-3 py-2">
          <Award className="w-4 h-4 text-[#9333EA]" />
          <span className="text-white/80 text-xs font-medium">
            Fixed-Price Quotes
          </span>
        </div>
        <div className="flex items-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 rounded-lg px-3 py-2">
          <Star className="w-4 h-4 text-yellow-400" />
          <span className="text-white/80 text-xs font-medium">
            Late-Delivery Guarantee
          </span>
        </div>
      </div>
    </div>
  );
}

function TrustMetric({ icon: Icon, value, label, color }) {
  return (
    <div className="text-center">
      <div className="flex flex-col items-center space-y-1">
        <Icon className={`w-5 h-5 ${color}`} />
        <div className={`text-lg sm:text-xl font-bold ${color}`}>{value}</div>
        <div className="text-white/60 text-xs leading-tight">{label}</div>
      </div>
    </div>
  );
}
