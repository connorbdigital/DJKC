// @ts-nocheck
import { Lock } from "lucide-react";

export function DemoProjects() {
  return (
    <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6">
      <h3 className="text-xl font-bold text-white mb-6">Sample Projects</h3>
      <div className="space-y-4">
        <div className="p-4 bg-white/5 rounded-lg relative">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-white font-semibold">Demo E-commerce Site</h4>
            <span className="text-green-400 text-sm">95% Complete</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2 mb-2">
            <div className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] h-2 rounded-full w-[95%]"></div>
          </div>
          <p className="text-white/70 text-sm">
            Modern e-commerce platform with AI recommendations
          </p>

          <div className="absolute inset-0 bg-black/20 backdrop-blur-xs rounded-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <div className="text-center">
              <Lock size={20} className="text-white/60 mx-auto mb-1" />
              <span className="text-white/80 text-xs">
                View your real projects
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-white/5 rounded-lg relative">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-white font-semibold">Mobile Banking App</h4>
            <span className="text-yellow-400 text-sm">78% Complete</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2 mb-2">
            <div className="bg-linear-to-r from-[#06B6D4] to-[#3B82F6] h-2 rounded-full w-[78%]"></div>
          </div>
          <p className="text-white/70 text-sm">
            Secure banking app with biometric authentication
          </p>

          <div className="absolute inset-0 bg-black/20 backdrop-blur-xs rounded-lg flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
            <div className="text-center">
              <Lock size={20} className="text-white/60 mx-auto mb-1" />
              <span className="text-white/80 text-xs">
                View your real projects
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
