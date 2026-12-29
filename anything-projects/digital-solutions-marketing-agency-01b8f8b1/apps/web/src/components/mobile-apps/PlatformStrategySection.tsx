// @ts-nocheck
import { Smartphone, Code, Globe, CheckCircle } from "lucide-react";

export default function PlatformStrategySection() {
  return (
    <section className="py-16 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Choose Your
            <span className="block bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
              Platform Strategy
            </span>
          </h2>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            We'll help you choose the right approach based on your needs,
            timeline, and budget
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-4">
                <Smartphone size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Native Apps</h3>
              <div className="text-2xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
                From £4,995
              </div>
              <div className="text-white/60 text-sm">12-16 weeks</div>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">
                  Maximum performance
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">
                  Full platform features
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">
                  iOS & Android optimized
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">
                  App Store featured
                </span>
              </li>
            </ul>

            <button className="w-full bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 text-white py-3 rounded-lg font-semibold hover:from-[#9333EA]/30 hover:to-[#4F46E5]/30 transition-all duration-200">
              Choose Native
            </button>
          </div>

          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300 relative">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <span className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-1 rounded-full text-sm font-semibold">
                Most Popular
              </span>
            </div>

            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-4">
                <Code size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Cross-Platform
              </h3>
              <div className="text-2xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
                From £3,495
              </div>
              <div className="text-white/60 text-sm">8-12 weeks</div>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">Single codebase</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">
                  Faster development
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">Cost effective</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">
                  Near-native performance
                </span>
              </li>
            </ul>

            <button className="w-full bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-3 rounded-lg font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200">
              Choose Cross-Platform
            </button>
          </div>

          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 hover:bg-white/20 transition-all duration-300">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center mx-auto mb-4">
                <Globe size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Progressive Web App
              </h3>
              <div className="text-2xl font-bold bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent mb-2">
                From £2,495
              </div>
              <div className="text-white/60 text-sm">6-10 weeks</div>
            </div>

            <ul className="space-y-3 mb-6">
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">
                  Web-based technology
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">Instant updates</span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">
                  Cross-platform compatible
                </span>
              </li>
              <li className="flex items-center space-x-2">
                <CheckCircle size={16} className="text-green-400" />
                <span className="text-white/80 text-sm">
                  Lower development cost
                </span>
              </li>
            </ul>

            <button className="w-full bg-linear-to-r from-[#9333EA]/20 to-[#4F46E5]/20 border border-[#9333EA]/30 text-white py-3 rounded-lg font-semibold hover:from-[#9333EA]/30 hover:to-[#4F46E5]/30 transition-all duration-200">
              Choose PWA
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
